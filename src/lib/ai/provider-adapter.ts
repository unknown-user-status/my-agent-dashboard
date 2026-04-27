import {
  UnifiedRequest,
  UnifiedResponse,
  AdapterConfig,
} from "./types";

/**
 * Abstract interface that every provider adapter must implement.
 * Adapters receive a decrypted API key and provider-specific config,
 * then translate the UnifiedRequest into the provider's native format
 * and return a UnifiedResponse.
 */
export interface ProviderAdapter {
  /**
   * Send a chat completion request through the provider.
   *
   * @param config - Decrypted adapter config (baseUrl, apiKey, authHeaderName, authType)
   * @param request - Normalized request in UnifiedRequest format
   * @returns Promise<UnifiedResponse> - Normalized response
   */
  send(config: AdapterConfig, request: UnifiedRequest): Promise<UnifiedResponse>;
}

/**
 * Factory mapping provider authType to the correct adapter instance.
 * Extend this map when adding new provider formats.
 */
import { OpenAICompatibleAdapter } from "./adapters/openai-compatible";

const adapterRegistry: Record<string, ProviderAdapter> = {
  bearer: new OpenAICompatibleAdapter(),
  api_key: new OpenAICompatibleAdapter(),
  custom_header: new OpenAICompatibleAdapter(),
};

/**
 * Resolve a provider adapter by its authentication type.
 * Falls back to OpenAI-compatible format for unknown types.
 */
export function resolveAdapter(authType: string): ProviderAdapter {
  const adapter = adapterRegistry[authType];
  if (!adapter) {
    console.warn(`Unknown authType "${authType}" — falling back to OpenAI-compatible adapter.`);
    return new OpenAICompatibleAdapter();
  }
  return adapter;
}
