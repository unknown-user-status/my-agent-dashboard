"use server";

import { z } from "zod";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { decryptSecret } from "@/lib/encryption-service";
import { OpenAICompatibleAdapter } from "@/lib/ai/adapters/openai-compatible";

const testConnectionSchema = z.object({
  apiKeyId: z.string().cuid(),
});

export async function testConnection(input: z.infer<typeof testConnectionSchema>) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return { success: false, error: "Not authenticated" };
  }

  const userId = session.user.id;
  const data = testConnectionSchema.parse(input);

  // 1. Load the API key with provider
  const apiKey = await prisma.apiKey.findFirst({
    where: { id: data.apiKeyId, userId },
    include: { provider: true },
  });

  if (!apiKey) {
    return { success: false, error: "API key not found" };
  }

  if (!apiKey.isActive) {
    await prisma.apiKey.update({
      where: { id: data.apiKeyId },
      data: {
        testStatus: "disabled",
        testErrorMessage: null,
        lastTestedAt: new Date(),
      },
    });
    return { success: false, error: "Key is disabled" };
  }

  // 2. Find a test model (first enabled model for this provider)
  const model = await prisma.model.findFirst({
    where: { providerId: apiKey.providerId, isEnabled: true },
  });

  if (!model) {
    await prisma.apiKey.update({
      where: { id: data.apiKeyId },
      data: {
        testStatus: "failed",
        testErrorMessage: "No enabled model found for this provider.",
        lastTestedAt: new Date(),
      },
    });
    return { success: false, error: "No enabled model found for this provider." };
  }

  // 3. Decrypt key (server-side only)
  let decryptedKey: string;
  try {
    decryptedKey = decryptSecret(apiKey.encryptedKey, apiKey.nonce, apiKey.authTag);
  } catch {
    await prisma.apiKey.update({
      where: { id: data.apiKeyId },
      data: {
        testStatus: "failed",
        testErrorMessage: "Failed to decrypt API key. Check ENCRYPTION_KEY.",
        lastTestedAt: new Date(),
      },
    });
    return { success: false, error: "Failed to decrypt API key." };
  }

  // 4. Build adapter config and send a minimal request
  const adapter = new OpenAICompatibleAdapter();
  const config = {
    baseUrl: apiKey.provider.baseUrl || "",
    apiKey: decryptedKey,
    authHeaderName: apiKey.authHeaderName,
    authType: apiKey.provider.authType,
  };

  try {
    await adapter.send(config, {
      providerId: apiKey.providerId,
      modelId: model.modelId,
      messages: [{ role: "user", content: "Hello" }],
      maxTokens: 5,
      stream: false,
    });

    await prisma.apiKey.update({
      where: { id: data.apiKeyId },
      data: {
        testStatus: "success",
        testErrorMessage: null,
        lastTestedAt: new Date(),
      },
    });

    return { success: true, error: null };
  } catch (err) {
    const safeError = err instanceof Error ? err.message : "Connection test failed";
    // Avoid storing full response bodies that might contain keys
    const sanitized = safeError.length > 200 ? safeError.slice(0, 200) + "..." : safeError;

    await prisma.apiKey.update({
      where: { id: data.apiKeyId },
      data: {
        testStatus: "failed",
        testErrorMessage: sanitized,
        lastTestedAt: new Date(),
      },
    });

    return { success: false, error: sanitized };
  }
}
