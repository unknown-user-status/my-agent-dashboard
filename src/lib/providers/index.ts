// Provider adapter architecture
// All external AI provider calls must go through these adapters.
// This ensures API keys are only decrypted server-side at the point of use.
// See AGENTS.md for security rules.

export interface ProviderAdapter {
  name: string;
  slug: string;
  chat(params: ChatParams): Promise<ChatResponse>;
  listModels(): Promise<ModelInfo[]>;
}

export interface ChatParams {
  apiKey: string;
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  topP?: number;
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  latencyMs: number;
}

export interface ModelInfo {
  id: string;
  name: string;
  contextWindow: number;
  maxTokens: number;
}

// TODO: Implement concrete provider adapters (OpenAI, Anthropic, Google, etc.)
// Each adapter lives in its own file and implements the ProviderAdapter interface.
