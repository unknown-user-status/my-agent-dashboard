import {
  UnifiedRequest,
  UnifiedResponse,
  AdapterConfig,
  ProviderAdapter,
} from "../types";

/**
 * OpenAI-compatible adapter.
 * Works with OpenAI, Groq, Azure OpenAI, and any provider that exposes
 * a `/chat/completions` endpoint accepting the standard OpenAI payload.
 *
 * Security: the adapter receives an already-decrypted API key from the router.
 * It never logs the key or persists it.
 */
export class OpenAICompatibleAdapter implements ProviderAdapter {
  async send(
    config: AdapterConfig,
    request: UnifiedRequest
  ): Promise<UnifiedResponse> {
    const startTime = Date.now();

    const url = `${config.baseUrl.replace(/\/$/, "")}/chat/completions`;

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json",
    };

    if (config.authType === "bearer") {
      headers[config.authHeaderName || "Authorization"] =
        `Bearer ${config.apiKey}`;
    } else if (config.authType === "custom_header") {
      headers[config.authHeaderName || "Authorization"] = config.apiKey;
    } else {
      // api_key in query/header as raw value
      headers[config.authHeaderName || "Authorization"] = config.apiKey;
    }

    const body = JSON.stringify({
      model: request.modelId,
      messages: request.messages,
      temperature: request.temperature,
      max_tokens: request.maxTokens,
      stream: request.stream ?? false,
    });

    const response = await fetch(url, {
      method: "POST",
      headers,
      body,
    });

    const latencyMs = Date.now() - startTime;

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Provider error ${response.status}: ${errorText || response.statusText}`
      );
    }

    const raw = (await response.json()) as {
      choices?: Array<{
        message?: { content?: string };
        delta?: { content?: string };
      }>;
      usage?: {
        prompt_tokens?: number;
        completion_tokens?: number;
        total_tokens?: number;
      };
      model?: string;
    };

    const content =
      raw.choices?.[0]?.message?.content ??
      raw.choices?.[0]?.delta?.content ??
      "";

    return {
      content,
      provider: config.baseUrl,
      model: raw.model || request.modelId,
      promptTokens: raw.usage?.prompt_tokens,
      completionTokens: raw.usage?.completion_tokens,
      totalTokens: raw.usage?.total_tokens,
      latencyMs,
      raw,
    };
  }
}
