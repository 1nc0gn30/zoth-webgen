import type { LanguageModelV1 } from 'ai';
import { BaseProvider } from '~/lib/modules/llm/base-provider';
import {
  createCliLanguageModel,
  createLineFilteringHandler,
  filterTextLines,
  resolveHomeDir,
  writePromptFile,
} from '~/lib/modules/llm/providers/zoth-local';
import type { ModelInfo } from '~/lib/modules/llm/types';
import type { IProviderSetting } from '~/types/model';

/**
 * Muse — Meta's terminal coding agent, driven headlessly via
 * `muse exec --model <id> --prompt-file <file>`.
 *
 * The prompt travels by file so argv never exceeds the OS limit (spawn
 * E2BIG), and the model catalog mirrors `muse exec --list-models` so the
 * picker shows exactly what the CLI offers.
 */
const MUSE_MODEL_LIMITS: Record<string, { maxTokenAllowed: number; maxCompletionTokens: number }> = {
  'muse-spark-1.3': { maxTokenAllowed: 200000, maxCompletionTokens: 32000 },
  'muse-spark-1.2': { maxTokenAllowed: 200000, maxCompletionTokens: 32000 },
  'muse-ember-1.1': { maxTokenAllowed: 200000, maxCompletionTokens: 32000 },
  'muse-ember-1.0': { maxTokenAllowed: 200000, maxCompletionTokens: 32000 },
  'muse-wonder-1.0': { maxTokenAllowed: 128000, maxCompletionTokens: 16384 },
};

/*
 * Conservative until Meta confirms; these only feed the picker display,
 * same as the other local providers.
 */
const FALLBACK_LIMITS = { maxTokenAllowed: 128000, maxCompletionTokens: 16384 };

function labelFor(id: string): string {
  return `✨ Muse · ${id}`;
}

/** Drop `muse: ...` status lines; the answer body is plain text. */
function keepMuseAnswerLine(rawLine: string): boolean {
  return !rawLine.trimStart().startsWith('muse: ');
}

export default class MuseProvider extends BaseProvider {
  name = 'MuseCode';
  labelForGetApiKey = 'Local Muse CLI (No API Key Required)';
  icon = 'i-ph:sparkle-duotone';

  config = {
    baseUrlKey: 'MUSE_CODE_API_BASE_URL',
  };

  staticModels: ModelInfo[] = Object.entries(MUSE_MODEL_LIMITS).map(([id, limits]) => ({
    name: id,
    label: labelFor(id),
    provider: 'MuseCode',
    ...limits,
  }));

  async getDynamicModels(): Promise<ModelInfo[]> {
    if (typeof window !== 'undefined') {
      return this.staticModels;
    }

    try {
      const { spawn } = (await import(/* @vite-ignore */ 'node:child_process')) as any;
      const homeDir = resolveHomeDir();
      const bin = `${homeDir}/.local/bin/muse`;

      const output: string = await new Promise((resolve, reject) => {
        let stdout = '';
        let stderr = '';

        const child = spawn(bin, ['exec', '--list-models'], {
          cwd: homeDir,
          env: {
            ...process.env,
            HOME: homeDir,
            PATH: `${homeDir}/.local/bin:/usr/local/bin:${process.env.PATH || '/usr/local/bin:/usr/bin:/bin'}`,
            NO_COLOR: '1',
            TERM: 'dumb',
          },
        });

        const timer = setTimeout(() => {
          child.kill('SIGTERM');
          reject(new Error('muse exec --list-models timed out'));
        }, 15000);

        child.stdout?.on('data', (d: Buffer) => {
          stdout += d.toString();
        });
        child.stderr?.on('data', (d: Buffer) => {
          stderr += d.toString();
        });
        child.on('error', (err: Error) => {
          clearTimeout(timer);
          reject(err);
        });
        child.on('close', (code: number) => {
          clearTimeout(timer);

          if (code !== 0) {
            reject(new Error(`muse exec --list-models exited with code ${code}: ${stderr.slice(0, 200)}`));
            return;
          }

          resolve(stdout);
        });
      });

      const ids = output
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0 && !line.startsWith('muse: '));

      if (ids.length === 0) {
        return this.staticModels;
      }

      return ids.map((id) => ({
        name: id,
        label: labelFor(id),
        provider: 'MuseCode',
        ...(MUSE_MODEL_LIMITS[id] ?? FALLBACK_LIMITS),
      }));
    } catch {
      // CLI missing or unreachable — the static catalog still renders.
      return this.staticModels;
    }
  }

  getModelInstance(options: {
    model: string;
    serverEnv?: Env;
    apiKeys?: Record<string, string>;
    providerSettings?: Record<string, IProviderSetting>;
  }): LanguageModelV1 {
    const { model } = options;

    return createCliLanguageModel(
      model,
      'muse',
      (promptText) => {
        const file = writePromptFile(promptText);

        return [
          'exec',
          '--model',
          model,
          '--prompt-file',
          file,
          '--disable-approval',
          '--disable-shell',
          '--disable-write',
          '--no-session-log',
        ];
      },
      createLineFilteringHandler(keepMuseAnswerLine),
      {
        cwd: resolveHomeDir(),
        timeoutMs: 300000,
        finalTextFilter: (text) => filterTextLines(text, keepMuseAnswerLine),
      },
    );
  }
}
