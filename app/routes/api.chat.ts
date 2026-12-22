import type { ActionFunctionArgs } from '@remix-run/cloudflare';
import { createDataStream, generateId } from 'ai';
import type { FileMap } from '~/lib/.server/llm/constants';
import { createSummary } from '~/lib/.server/llm/create-summary';
import { createReasoningRewriteTransform } from '~/lib/.server/llm/data-stream-parts';
import { classifyLLMError } from '~/lib/.server/llm/errors';
import {
  MAX_BUILD_SEGMENTS,
  MAX_UNSTARTED_PASSES,
  resolveSiteAlreadyLive,
  responseNeedsContinue,
} from '~/lib/.server/llm/response-continue';
import { getFilePaths, selectContext } from '~/lib/.server/llm/select-context';
import { StreamRecoveryManager } from '~/lib/.server/llm/stream-recovery';
import { streamText, type Messages, type StreamingOptions } from '~/lib/.server/llm/stream-text';
import { extractPropertiesFromMessage } from '~/lib/.server/llm/utils';
import { CONTINUE_FOLLOWUP_PROMPT, CONTINUE_PROMPT } from '~/lib/common/prompts/prompts';
import { MCPService } from '~/lib/services/mcpService';
import type { ContextAnnotation, ProgressAnnotation } from '~/types/context';
import type { DesignScheme } from '~/types/design-scheme';
import type { IProviderSetting } from '~/types/model';
import { WORK_DIR } from '~/utils/constants';
import { createScopedLogger } from '~/utils/logger';

export async function action(args: ActionFunctionArgs) {
  return chatAction(args);
}

const logger = createScopedLogger('api.chat');

function parseCookies(cookieHeader: string): Record<string, string> {
  const cookies: Record<string, string> = {};

  const items = cookieHeader.split(';').map((cookie) => cookie.trim());

  items.forEach((item) => {
    const [name, ...rest] = item.split('=');

    if (name && rest) {
      const decodedName = decodeURIComponent(name.trim());
      const decodedValue = decodeURIComponent(rest.join('=').trim());
      cookies[decodedName] = decodedValue;
    }
  });

  return cookies;
}

async function chatAction({ context, request }: ActionFunctionArgs) {
  const streamRecovery = new StreamRecoveryManager({
    timeout: 90000, // 90 seconds - allow ample time for reasoning models & multi-file synthesis
    maxRetries: 2,
    onTimeout: () => {
      logger.warn('Stream timeout - attempting recovery');
    },
  });

  const {
    messages,
    files,
    promptId,
    contextOptimization,
    supabase,
    chatMode,
    designScheme,
    studioSettings,
    maxLLMSteps,
  } = await request.json<{
    messages: Messages;
    files: any;
    promptId?: string;
    contextOptimization: boolean;
    chatMode: 'discuss' | 'build';
    designScheme?: DesignScheme;
    studioSettings?: {
      temperature?: number;
      customInstructions?: string;
      systemPreset?: string;
      soul?: string;
      memory?: string;
      stackedPresets?: string[];
      siteAlreadyLive?: boolean;
    };
    supabase?: {
      isConnected: boolean;
      hasSelectedProject: boolean;
      credentials?: {
        anonKey?: string;
        supabaseUrl?: string;
      };
    };
    maxLLMSteps: number;
  }>();

  const cookieHeader = request.headers.get('Cookie');
  const apiKeys = JSON.parse(parseCookies(cookieHeader || '').apiKeys || '{}');

  const providerSettings: Record<string, IProviderSetting> = JSON.parse(
    parseCookies(cookieHeader || '').providers || '{}',
  );

  const cumulativeUsage = {
    completionTokens: 0,
    promptTokens: 0,
    totalTokens: 0,
  };

  let progressCounter: number = 1;

  try {
    const mcpService = MCPService.getInstance();
    const totalMessageContent = messages.reduce((acc, message) => acc + message.content, '');
    logger.debug(`Total message length: ${totalMessageContent.split(' ').length}, words`);

    const dataStream = createDataStream({
      async execute(dataStream) {
        streamRecovery.startMonitoring();

        const filePaths = getFilePaths(files || {});

        let filteredFiles: FileMap | undefined = undefined;
        let summary: string | undefined = undefined;
        let messageSliceId = 0;

        const processedMessages = await mcpService.processToolInvocations(messages, dataStream);

        const siteAlreadyLive = resolveSiteAlreadyLive({
          previewLive: Boolean(studioSettings?.siteAlreadyLive),
          workspaceFileCount: filePaths.length,
          messages: processedMessages as any,
        });
        const resolvedStudioSettings = {
          ...studioSettings,
          siteAlreadyLive,
        };

        dataStream.writeData({
          type: 'progress',
          label: `intake-${progressCounter}`,
          status: 'complete',
          order: progressCounter++,
          message: siteAlreadyLive
            ? `Follow-up on a live site · ${filePaths.length} workspace files · ${processedMessages.length} messages`
            : `New build · ${filePaths.length} workspace files · ${processedMessages.length} messages`,
        } satisfies ProgressAnnotation);

        if (processedMessages.length > 3) {
          messageSliceId = processedMessages.length - 3;
        }

        if (filePaths.length > 12 && contextOptimization) {
          logger.debug('Generating Chat Summary');
          dataStream.writeData({
            type: 'progress',
            label: `summary-${progressCounter}`,
            status: 'in-progress',
            order: progressCounter++,
            message: 'Summarising the conversation so the follow-up stays in budget',
          } satisfies ProgressAnnotation);

          try {
            summary = await createSummary({
              messages: [...processedMessages],
              env: context.cloudflare?.env,
              apiKeys,
              providerSettings,
              promptId,
              contextOptimization,
              onFinish(resp) {
                if (resp.usage) {
                  logger.debug('createSummary token usage', JSON.stringify(resp.usage));
                  cumulativeUsage.completionTokens += resp.usage.completionTokens || 0;
                  cumulativeUsage.promptTokens += resp.usage.promptTokens || 0;
                  cumulativeUsage.totalTokens += resp.usage.totalTokens || 0;
                }
              },
            });
            dataStream.writeData({
              type: 'progress',
              label: `summary-${progressCounter}`,
              status: 'complete',
              order: progressCounter++,
              message: 'Conversation summary ready',
            } satisfies ProgressAnnotation);

            dataStream.writeMessageAnnotation({
              type: 'chatSummary',
              summary,
              chatId: processedMessages.slice(-1)?.[0]?.id,
            } as ContextAnnotation);
          } catch (summaryError: any) {
            logger.warn(`createSummary failed, continuing without it: ${summaryError?.message || summaryError}`);
            dataStream.writeData({
              type: 'progress',
              label: `summary-${progressCounter}`,
              status: 'failed',
              order: progressCounter++,
              message: 'Summary skipped — using the live workspace files instead',
            } satisfies ProgressAnnotation);
            summary = undefined;
          }

          streamRecovery.updateActivity();

          logger.debug('Updating Context Buffer');
          dataStream.writeData({
            type: 'progress',
            label: `context-${progressCounter}`,
            status: 'in-progress',
            order: progressCounter++,
            message: `Selecting files to read from ${filePaths.length} paths`,
          } satisfies ProgressAnnotation);

          try {
            filteredFiles = await selectContext({
              messages: [...processedMessages],
              env: context.cloudflare?.env,
              apiKeys,
              files,
              providerSettings,
              promptId,
              contextOptimization,
              summary: summary || '',
              onFinish(resp) {
                if (resp.usage) {
                  logger.debug('selectContext token usage', JSON.stringify(resp.usage));
                  cumulativeUsage.completionTokens += resp.usage.completionTokens || 0;
                  cumulativeUsage.promptTokens += resp.usage.promptTokens || 0;
                  cumulativeUsage.totalTokens += resp.usage.totalTokens || 0;
                }
              },
            });
          } catch (contextError: any) {
            logger.warn(`selectContext failed, sending path list only: ${contextError?.message || contextError}`);
            filteredFiles = undefined;
            dataStream.writeData({
              type: 'progress',
              label: `context-${progressCounter}`,
              status: 'failed',
              order: progressCounter++,
              message: 'File picker skipped — the model still has the workspace map',
            } satisfies ProgressAnnotation);
          }

          if (filteredFiles) {
            const selected = Object.keys(filteredFiles);
            logger.debug(`files in context : ${JSON.stringify(selected)}`);
            dataStream.writeMessageAnnotation({
              type: 'codeContext',
              files: selected.map((key) => {
                let path = key;

                if (path.startsWith(WORK_DIR)) {
                  path = path.replace(WORK_DIR, '');
                }

                return path;
              }),
            } as ContextAnnotation);

            dataStream.writeData({
              type: 'progress',
              label: `context-${progressCounter}`,
              status: 'complete',
              order: progressCounter++,
              message: `Loaded ${selected.length} files into context: ${selected
                .slice(0, 8)
                .map((key) => key.replace(WORK_DIR, ''))
                .join(', ')}${selected.length > 8 ? '…' : ''}`,
            } satisfies ProgressAnnotation);
          }

          streamRecovery.updateActivity();
        }

        const chatModeForFinish = chatMode === 'discuss' ? 'discuss' : 'build';

        let assembled = '';
        let buildSegments = 0;
        let unstartedPasses = 0;

        const settleResponse = (message: string) => {
          dataStream.writeMessageAnnotation({
            type: 'usage',
            value: {
              completionTokens: cumulativeUsage.completionTokens,
              promptTokens: cumulativeUsage.promptTokens,
              totalTokens: cumulativeUsage.totalTokens,
            },
          });
          dataStream.writeData({
            type: 'progress',
            label: 'response',
            status: 'complete',
            order: progressCounter++,
            message,
          } satisfies ProgressAnnotation);
        };

        const options: StreamingOptions = {
          supabaseConnection: supabase,
          toolChoice: 'auto',
          tools: mcpService.toolsWithoutExecute,
          maxSteps: maxLLMSteps,
          onStepFinish: ({ toolCalls }) => {
            // add tool call annotations for frontend processing
            toolCalls.forEach((toolCall) => {
              mcpService.processToolCall(toolCall, dataStream);
            });
          },
          onFinish: async ({ text: content, finishReason, usage }) => {
            logger.debug('usage', JSON.stringify(usage));

            if (usage) {
              cumulativeUsage.completionTokens += usage.completionTokens || 0;
              cumulativeUsage.promptTokens += usage.promptTokens || 0;
              cumulativeUsage.totalTokens += usage.totalTokens || 0;
            }

            assembled += content || '';

            const gap = responseNeedsContinue(assembled, chatModeForFinish, { siteAlreadyLive });

            const hasCompleteNewSite =
              assembled.includes('<boltArtifact') && /<boltAction\b[^>]*\btype=["']start["']/.test(assembled);

            /*
             * A live preview is done unless this pass was cut off mid-file
             * (unclosed) or mid-reply (finishReason length). Do not keep
             * asking for a second start action.
             */
            const siteDone = gap === null && (hasCompleteNewSite || (siteAlreadyLive && finishReason !== 'length'));

            const proseCutOff = finishReason === 'length' && !siteDone && gap === null;
            const shouldContinue = gap !== null || proseCutOff;

            if (!shouldContinue) {
              settleResponse('Response Generated');
              await new Promise((resolve) => setTimeout(resolve, 0));

              return;
            }

            /*
             * A plan with no artifact gets two more passes. An open site keeps
             * the same model for up to MAX_BUILD_SEGMENTS passes. The global
             * segment constant stays at 2 for its own test and is not this cap.
             */
            if (gap === 'not-started') {
              unstartedPasses += 1;

              if (unstartedPasses > MAX_UNSTARTED_PASSES) {
                settleResponse('Response Generated');
                await new Promise((resolve) => setTimeout(resolve, 0));

                return;
              }
            }

            buildSegments += 1;

            if (buildSegments > MAX_BUILD_SEGMENTS) {
              logger.warn(`Site still open after ${MAX_BUILD_SEGMENTS} passes`);
              settleResponse(`Stopped after ${MAX_BUILD_SEGMENTS} passes. The site is still open.`);
              await new Promise((resolve) => setTimeout(resolve, 0));

              return;
            }

            const lastUserMessage = processedMessages.filter((x) => x.role == 'user').slice(-1)[0];
            const { model, provider } = extractPropertiesFromMessage(lastUserMessage);

            logger.info(`Continuing ${model} on ${provider} (${gap ?? 'length'}, pass ${buildSegments})`);

            dataStream.writeData({
              type: 'progress',
              label: `continue-${buildSegments}`,
              status: 'in-progress',
              order: progressCounter++,
              message: `Pass ${buildSegments}/${MAX_BUILD_SEGMENTS} · ${gap ?? 'length'} · ${model} on ${provider}`,
            } satisfies ProgressAnnotation);

            processedMessages.push({ id: generateId(), role: 'assistant', content: content || '' });
            processedMessages.push({
              id: generateId(),
              role: 'user',
              content: `[Model: ${model}]\n\n[Provider: ${provider}]\n\n${
                siteAlreadyLive ? CONTINUE_FOLLOWUP_PROMPT : CONTINUE_PROMPT
              }`,
            });

            const result = await streamText({
              messages: [...processedMessages],
              env: context.cloudflare?.env,
              options,
              apiKeys,
              files,
              providerSettings,
              promptId,
              contextOptimization,
              contextFiles: filteredFiles,
              chatMode,
              designScheme,
              studioSettings: resolvedStudioSettings,
              summary,
              messageSliceId,
            });

            result.mergeIntoDataStream(dataStream);

            (async () => {
              for await (const part of result.fullStream) {
                streamRecovery.updateActivity();

                if (part.type === 'error') {
                  const error: any = part.error;
                  logger.error(`${error}`);

                  return;
                }
              }
            })();

            return;
          },
        };

        dataStream.writeData({
          type: 'progress',
          label: `response-${progressCounter}`,
          status: 'in-progress',
          order: progressCounter++,
          message: siteAlreadyLive ? 'Applying the follow-up to the live site' : 'Generating the first site artifact',
        } satisfies ProgressAnnotation);

        const result = await streamText({
          messages: [...processedMessages],
          env: context.cloudflare?.env,
          options,
          apiKeys,
          files,
          providerSettings,
          promptId,
          contextOptimization,
          contextFiles: filteredFiles,
          chatMode,
          designScheme,
          studioSettings: resolvedStudioSettings,
          summary,
          messageSliceId,
        });

        (async () => {
          for await (const part of result.fullStream) {
            streamRecovery.updateActivity();

            if (part.type === 'error') {
              const error: any = part.error;
              logger.error('Streaming error:', error);
              streamRecovery.stop();

              if (error.message?.includes('Invalid JSON response')) {
                logger.error('Invalid JSON response detected - likely malformed API response');
              } else if (error.message?.includes('token')) {
                logger.error('Token-related error detected - possible token limit exceeded');
              }

              dataStream.writeData({
                type: 'progress',
                label: 'response',
                status: 'failed',
                order: progressCounter++,
                message: `AI Stream Error: ${error.message || 'Stream interrupted'}`,
              } satisfies ProgressAnnotation);

              return;
            }
          }
          streamRecovery.stop();
        })();
        result.mergeIntoDataStream(dataStream);
      },
      onError: (error: any) => {
        // Provide more specific error messages for common issues
        const errorMessage = error.message || 'Unknown error';

        if (errorMessage.includes('model') && errorMessage.includes('not found')) {
          return 'Custom error: Invalid model selected. Please check that the model name is correct and available.';
        }

        if (errorMessage.includes('Invalid JSON response')) {
          return 'Custom error: The AI service returned an invalid response. This may be due to an invalid model name, API rate limiting, or server issues. Try selecting a different model or check your API key.';
        }

        if (
          errorMessage.includes('API key') ||
          errorMessage.includes('unauthorized') ||
          errorMessage.includes('authentication')
        ) {
          return 'Custom error: Invalid or missing API key. Please check your API key configuration.';
        }

        if (errorMessage.includes('token') && errorMessage.includes('limit')) {
          return 'Custom error: Token limit exceeded. The conversation is too long for the selected model. Try using a model with larger context window or start a new conversation.';
        }

        if (errorMessage.includes('rate limit') || errorMessage.includes('429')) {
          return 'Custom error: API rate limit exceeded. Please wait a moment before trying again.';
        }

        if (errorMessage.includes('network') || errorMessage.includes('timeout')) {
          return 'Custom error: Network error. Please check your internet connection and try again.';
        }

        return `Custom error: ${errorMessage}`;
      },
    }).pipeThrough(createReasoningRewriteTransform());

    return new Response(dataStream, {
      status: 200,
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        Connection: 'keep-alive',
        'Cache-Control': 'no-cache',
        'Text-Encoding': 'chunked',
      },
    });
  } catch (error: any) {
    logger.error(error);

    const classified = classifyLLMError(error, error?.provider);

    const errorResponse = {
      error: true,
      message: classified.message,
      hint: classified.hint,
      kind: classified.kind,
      statusCode: classified.statusCode,
      isRetryable: classified.isRetryable,
      provider: error?.provider || 'unknown',
    };

    return new Response(JSON.stringify(errorResponse), {
      status: errorResponse.statusCode,
      headers: { 'Content-Type': 'application/json' },
      statusText: classified.kind === 'auth' ? 'Unauthorized' : 'Error',
    });
  }
}
