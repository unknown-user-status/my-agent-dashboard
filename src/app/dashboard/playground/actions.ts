"use server";

import { z } from "zod";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { sendChat } from "@/lib/ai/router";
import { prisma } from "@/lib/prisma";

const sendMessageSchema = z.object({
  providerId: z.string().cuid(),
  modelId: z.string().cuid(),
  agentTemplateId: z.string().cuid().optional(),
  messages: z.array(
    z.object({
      role: z.enum(["system", "user", "assistant"]),
      content: z.string().min(1),
    })
  ),
  temperature: z.coerce.number().min(0).max(2).optional(),
  maxTokens: z.coerce.number().int().positive().optional(),
});

export async function sendMessage(
  input: z.infer<typeof sendMessageSchema>
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect("/api/auth/signin");
  }
  const userId = session.user.id;

  const data = sendMessageSchema.parse(input);

  // If agent template selected, verify ownership
  if (data.agentTemplateId) {
    const agent = await prisma.agentTemplate.findFirst({
      where: { id: data.agentTemplateId, userId },
    });
    if (!agent) {
      throw new Error("Agent template not found.");
    }
  }

  const result = await sendChat({
    userId,
    agentTemplateId: data.agentTemplateId,
    request: {
      providerId: data.providerId,
      modelId: data.modelId,
      messages: data.messages,
      temperature: data.temperature,
      maxTokens: data.maxTokens,
      stream: false,
    },
  });

  return {
    content: result.response.content,
    provider: result.response.provider,
    model: result.response.model,
    promptTokens: result.response.promptTokens,
    completionTokens: result.response.completionTokens,
    totalTokens: result.response.totalTokens,
    latencyMs: result.response.latencyMs,
    usedFallback: result.usedFallback,
  };
}
