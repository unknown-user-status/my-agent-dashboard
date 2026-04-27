export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface UnifiedRequest {
  providerId: string;
  modelId: string;
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
}

export interface UnifiedResponse {
  content: string;
  provider: string;
  model: string;
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
  latencyMs: number;
  raw?: unknown;
}

export interface AdapterConfig {
  baseUrl: string;
  apiKey: string;
  authHeaderName: string;
  authType: string;
}

export interface ProviderAdapter {
  send(
    config: AdapterConfig,
    request: UnifiedRequest
  ): Promise<UnifiedResponse>;
}
