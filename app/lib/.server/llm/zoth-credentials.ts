/**
 * Zoth OS credential bridge — server-side environment credential resolution.
 *
 * Keys live in the server environment only (e.g. .env.local, loaded at dev-server
 * start). Nothing here reads agent credential stores or touches the browser bundle;
 * routes ask only whether a provider's env key exists, never for its value.
 */

type EnvLike = Record<string, string | undefined>;

/** Server-side env keys per provider (names only), used by the check-env-key route. */
export const PROVIDER_ENV_KEYS: Record<string, string[]> = {
  Google: ['GOOGLE_GENERATIVE_AI_API_KEY', 'GOOGLE_API_KEY'],
  Anthropic: ['ANTHROPIC_API_KEY'],
  OpenAI: ['OPENAI_API_KEY'],
  Groq: ['GROQ_API_KEY'],
  Deepseek: ['DEEPSEEK_API_KEY'],
  OpenRouter: ['OPEN_ROUTER_API_KEY'],
  Github: ['GITHUB_TOKEN'],
  Mistral: ['MISTRAL_API_KEY'],
  Together: ['TOGETHER_API_KEY'],
  Fireworks: ['FIREWORKS_API_KEY'],
  Cerebras: ['CEREBRAS_API_KEY'],
  xAI: ['XAI_API_KEY'],
  Perplexity: ['PERPLEXITY_API_KEY'],
  Hyperbolic: ['HYPERBOLIC_API_KEY'],
  'Z.ai': ['ZAI_API_KEY'],
};

/** True when at least one env key for the provider is set. Server-side only. */
export function hasServerEnvKey(provider: string, env: EnvLike): boolean {
  const keys = PROVIDER_ENV_KEYS[provider];

  if (!keys) {
    return false;
  }

  return keys.some((key) => Boolean(env[key]));
}
