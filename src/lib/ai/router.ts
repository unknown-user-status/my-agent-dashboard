"use server";

import { prisma } from "@/lib/prisma";
import { decryptSecret } from "@/lib/encryption-service";
import { resolveAdapter } from "./provider-adapter";
import {
  UnifiedRequest,
  UnifiedResponse,
} from "./types";

interface SendOptions {
  userId: string;
  agentTemplateId?: string;
  request: UnifiedRequest;
}

interface SendResult {
  response: UnifiedResponse;
  usedFallback: boolean;
}

/**
 * Send a chat completion request through a provider.
 *
 * This function:
 * 1. Looks up the provider and an active API key
 * 2. Decrypts the API key server-side (never exposed)
 * 3. Selects the correct adapter by authType
 * 4. Sends the request
 * 5. Logs usage to the UsageLog table
 * 6. Falls back to a secondary provider if configured and the primary fails
 */
export async function sendChat(options: SendOptions): Promise<SendResult> {
  const { userId, agentTemplateId, request } = options;

  let agentTemplate: {
    fallbackProviderId: string | null;
    fallbackModelId: string | null;
    name: string;
  } | null = null;

  if (agentTemplateId) {
    agentTemplate = await prisma.agentTemplate.findFirst({
      where: { id: agentTemplateId, userId },
      select: {
        fallbackProviderId: true,
        fallbackModelId: true,
        name: true,
      },
    });
  }

  // Try primary provider first
  try {
    const response = await executeRequest({
      userId,
      providerId: request.providerId,
      modelId: request.modelId,
      request,
    });
    return { response, usedFallback: false };
  } catch (primaryError) {
    // Attempt fallback if configured
    if (
      agentTemplate?.fallbackProviderId &&
      agentTemplate?.fallbackModelId
    ) {
      const fallbackResponse = await executeRequest({
        userId,
        providerId: agentTemplate.fallbackProviderId,
        modelId: agentTemplate.fallbackModelId,
        request: {
          ...request,
          providerId: agentTemplate.fallbackProviderId,
          modelId: agentTemplate.fallbackModelId,
        },
        isFallback: true,
      });
      return { response: fallbackResponse, usedFallback: true };
    }
    throw primaryError;
  }
}

interface ExecuteRequestOptions {
  userId: string;
  providerId: string;
  modelId: string;
  request: UnifiedRequest;
  isFallback?: boolean;
}

async function executeRequest(
  options: ExecuteRequestOptions
): Promise<UnifiedResponse> {
  const { userId, providerId, modelId, request, isFallback } =
    options;

  // 1. Load provider and model
  const provider = await prisma.provider.findFirst({
    where: { id: providerId, userId },
  });

  if (!provider) {
    throw new Error(`Provider ${providerId} not found.`);
  }

  const model = await prisma.model.findFirst({
    where: { id: modelId, providerId },
  });

  if (!model) {
    throw new Error(`Model ${modelId} not found for provider ${provider.name}.`);
  }

  // 2. Find an active API key
  const apiKey = await prisma.apiKey.findFirst({
    where: { providerId, userId, isActive: true },
  });

  if (!apiKey) {
    throw new Error(
      `No active API key found for provider ${provider.name}.`
    );
  }

  // 3. Decrypt the key (server-side only)
  let decryptedKey: string;
  try {
    decryptedKey = decryptSecret(
      apiKey.encryptedKey,
      apiKey.nonce,
      apiKey.authTag
    );
  } catch {
    throw new Error("Failed to decrypt API key. Check ENCRYPTION_KEY configuration.");
  }

  // 4. Select adapter and send
  const adapter = resolveAdapter(provider.authType);
  const response = await adapter.send(
    {
      baseUrl: provider.baseUrl || "",
      apiKey: decryptedKey,
      authHeaderName: apiKey.authHeaderName,
      authType: provider.authType,
    },
    {
      ...request,
      modelId: model.modelId,
    }
  );

  // 5. Log usage
  const cost = estimateCost(
    model.inputPricePerMillion ?? null,
    model.outputPricePerMillion ?? null,
    response.promptTokens ?? null,
    response.completionTokens ?? null
  );

  await prisma.usageLog.create({
    data: {
      userId,
      providerId,
      providerName: provider.name ?? null,
      modelId,
      modelName: model.displayName ?? model.modelId ?? null,
      promptTokens: response.promptTokens ?? null,
      completionTokens: response.completionTokens ?? null,
      totalTokens: response.totalTokens ?? null,
      estimatedCost: cost !== null ? cost : null,
      latencyMs: response.latencyMs,
      status: isFallback ? "fallback_success" : "success",
    },
  });

  return response;
}

function estimateCost(
  inputPrice: number | null,
  outputPrice: number | null,
  promptTokens: number | null,
  completionTokens: number | null
): number | null {
  if (
    inputPrice === null ||
    outputPrice === null ||
    promptTokens === null ||
    completionTokens === null
  ) {
    return null;
  }
  const inputCost = (promptTokens / 1_000_000) * inputPrice;
  const outputCost = (completionTokens / 1_000_000) * outputPrice;
  return parseFloat((inputCost + outputCost).toFixed(6));
}

/**
 * Log a failed request so the usage dashboard can show errors.
 */
export async function logError(
  options: Omit<ExecuteRequestOptions, "request"> & {
    errorMessage: string;
  }
): Promise<void> {
  const { userId, providerId, modelId, errorMessage } = options;

  await prisma.usageLog.create({
    data: {
      userId,
      providerId,
      modelId,
      providerName: null,
      modelName: null,
      status: "error",
      errorMessage,
    },
  });
}
