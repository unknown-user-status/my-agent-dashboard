export interface SafeApiKey {
  id: string;
  label: string;
  keyPreview: string;
  providerName: string;
  authHeaderName: string;
  isActive: boolean;
  lastTestedAt: string | null;
  createdAt: string;
}

export interface ProviderConfig {
  id: string;
  userId: string;
  name: string;
  slug: string;
  baseUrl: string;
  authType: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ModelConfig {
  id: string;
  providerId: string;
  providerName: string;
  modelId: string;
  displayName: string;
  contextWindow: number | null;
  inputPricePerMillion: number | null;
  outputPricePerMillion: number | null;
  supportsVision: boolean;
  supportsTools: boolean;
  supportsJson: boolean;
  supportsStreaming: boolean;
  isEnabled: boolean;
}

export interface AgentConfig {
  id: string;
  name: string;
  description: string | null;
  providerId: string;
  modelId: string;
  systemPrompt: string;
  temperature: number | null;
  maxTokens: number | null;
  fallbackProviderId: string | null;
  fallbackModelId: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface UsageEntry {
  id: string;
  providerName: string | null;
  modelName: string | null;
  agentTemplateName: string | null;
  promptTokens: number | null;
  completionTokens: number | null;
  totalTokens: number | null;
  estimatedCost: number | null;
  latencyMs: number | null;
  status: string;
  errorMessage: string | null;
  createdAt: string;
}
