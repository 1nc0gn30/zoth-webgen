import { createOpenAI } from '@ai-sdk/openai';
import type { LanguageModelV1 } from 'ai';
import { BaseProvider } from '~/lib/modules/llm/base-provider';
import type { ModelInfo } from '~/lib/modules/llm/types';
import type { IProviderSetting } from '~/types/model';

/**
 * Antigravity Gateway — the local OpenAI-compatible proxy (agy-hermes-proxy)
 * that fronts the Antigravity cloud engines: Gemini, Claude and gpt-oss.
 *
 * It lives on 127.0.0.1:18000 and needs no key from the browser: the proxy
 * holds the upstream credentials itself. Models are discovered live from
 * /v1/models so new engines appear without a rebuild.
 */
const GATEWAY_DEFAULT_BASE_URL = 'http://127.0.0.1:18000/v1';

/*
 * Context windows verified against the live gateway catalog; anything new
 * discovered dynamically gets conservative defaults until confirmed.
 */
const KNOWN_LIMITS: Record<string, { maxTokenAllowed: number; maxCompletionTokens: number }> = {
  'gemini-3.8-flash-high': { maxTokenAllowed: 1048576, maxCompletionTokens: 65536 },
  'gemini-3.8-flash-medium': { maxTokenAllowed: 1048576, maxCompletionTokens: 65536 },
  'gemini-4-argon-medium': { maxTokenAllowed: 1048576, maxCompletionTokens: 65536 },
  'claude-sonnet-5-5-high': { maxTokenAllowed: 200000, maxCompletionTokens: 64000 },
  'claude-opus-5-5-high': { maxTokenAllowed: 200000, maxCompletionTokens: 64000 },
  'gpt-oss-120b-medium': { maxTokenAllowed: 131072, maxCompletionTokens: 32768 },
};

function labelFor(id: string, ownedBy?: string): string {
  const owner = (ownedBy || '').toLowerCase();

  const family = owner.includes('anthropic')
    ? 'Claude'
    : owner.includes('google')
      ? 'Gemini'
      : id.startsWith('gpt')
        ? 'GPT-OSS'
        : 'AGY';

  return `☁️ ${family} · ${id} (Antigravity Gateway)`;
}

export default class AntigravityGatewayProvider extends BaseProvider {
  name = 'AntigravityGateway';
  getApiKeyLink = 'http://127.0.0.1:18000/v1/models';
  labelForGetApiKey = 'Local Antigravity Gateway (No API Key Required)';
  icon = 'i-ph:cloud-lightning-duotone';

  config = {
    baseUrlKey: 'ANTIGRAVITY_GATEWAY_BASE_URL',
    baseUrl: GATEWAY_DEFAULT_BASE_URL,
  };

  staticModels: ModelInfo[] = Object.entries(KNOWN_LIMITS).map(([id, limits]) => ({
    name: id,
    label: labelFor(id),
    provider: 'AntigravityGateway',
    ...limits,
  }));

  private _resolveBaseUrl(options: {
    apiKeys?: Record<string, string>;
    settings?: IProviderSetting;
    serverEnv?: Record<string, string>;
  }): string {
    const { baseUrl } = this.getProviderBaseUrlAndKey({
      apiKeys: options.apiKeys,
      providerSettings: options.settings,
      serverEnv: options.serverEnv as any,
      defaultBaseUrlKey: 'ANTIGRAVITY_GATEWAY_BASE_URL',
      defaultApiTokenKey: '',
    });

    return baseUrl || GATEWAY_DEFAULT_BASE_URL;
  }

  async getDynamicModels(
    apiKeys?: Record<string, string>,
    settings?: IProviderSetting,
    serverEnv?: Record<string, string>,
  ): Promise<ModelInfo[]> {
    const baseUrl = this._resolveBaseUrl({ apiKeys, settings, serverEnv });

    try {
      const response = await fetch(`${baseUrl}/models`, {
        signal: this.createTimeoutSignal(4000),
      });

      if (!response.ok) {
        return this.staticModels;
      }

      const data = (await response.json()) as { data?: { id: string; owned_by?: string }[] };

      if (!Array.isArray(data.data) || data.data.length === 0) {
        return this.staticModels;
      }

      return data.data.map((entry) => {
        const limits = KNOWN_LIMITS[entry.id] ?? { maxTokenAllowed: 128000, maxCompletionTokens: 16384 };

        return {
          name: entry.id,
          label: labelFor(entry.id, entry.owned_by),
          provider: 'AntigravityGateway',
          ...limits,
        };
      });
    } catch {
      // Gateway offline — the static catalog still renders in the picker.
      return this.staticModels;
    }
  }

  getModelInstance(options: {
    model: string;
    serverEnv?: Env;
    apiKeys?: Record<string, string>;
    providerSettings?: Record<string, IProviderSetting>;
  }): LanguageModelV1 {
    const { model, serverEnv, apiKeys, providerSettings } = options;

    const baseURL = this._resolveBaseUrl({
      apiKeys,
      settings: providerSettings?.[this.name],
      serverEnv: serverEnv as any,
    });

    /*
     * The proxy authenticates upstream itself; a placeholder key satisfies
     * the OpenAI client without putting any secret in the browser bundle.
     */
    const openai = createOpenAI({
      baseURL,
      apiKey: apiKeys?.[this.name] || 'zoth-local-gateway',
    });

    return openai(model);
  }
}
