"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";

async function getUserId(): Promise<string> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect("/api/auth/signin");
  }
  return session.user.id;
}

// ── Zod schemas ───────────────────────────────────────────────────

const createAgentSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  providerId: z.string().cuid(),
  modelId: z.string().cuid(),
  systemPrompt: z.string().max(10000),
  temperature: z.coerce.number().min(0).max(2).optional(),
  maxTokens: z.coerce.number().int().positive().optional(),
  fallbackProviderId: z.string().cuid().optional(),
  fallbackModelId: z.string().cuid().optional(),
});

const updateAgentSchema = z.object({
  id: z.string().cuid(),
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional().or(z.literal("")),
  providerId: z.string().cuid().optional(),
  modelId: z.string().cuid().optional(),
  systemPrompt: z.string().max(10000).optional(),
  temperature: z.coerce.number().min(0).max(2).optional(),
  maxTokens: z.coerce.number().int().positive().optional(),
  fallbackProviderId: z.string().cuid().optional().or(z.literal("")),
  fallbackModelId: z.string().cuid().optional().or(z.literal("")),
});

// ── Actions ─────────────────────────────────────────────────────

export async function getAgents() {
  const userId = await getUserId();

  return prisma.agentTemplate.findMany({
    where: { userId, isActive: true },
    include: {
      provider: { select: { id: true, name: true } },
      model: { select: { id: true, displayName: true, modelId: true } },
      fallbackProvider: { select: { id: true, name: true } },
      fallbackModel: { select: { id: true, displayName: true, modelId: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getProvidersWithModels() {
  const userId = await getUserId();

  return prisma.provider.findMany({
    where: { userId, isActive: true },
    include: {
      models: {
        where: { isEnabled: true },
        select: {
          id: true,
          modelId: true,
          displayName: true,
        },
      },
    },
    orderBy: { name: "asc" },
  });
}

export async function createAgent(
  input: z.infer<typeof createAgentSchema>
) {
  const userId = await getUserId();
  const data = createAgentSchema.parse(input);

  // Verify ownership
  const provider = await prisma.provider.findFirst({
    where: { id: data.providerId, userId },
  });
  if (!provider) throw new Error("Provider not found.");

  const model = await prisma.model.findFirst({
    where: { id: data.modelId, providerId: data.providerId },
  });
  if (!model) throw new Error("Model not found for this provider.");

  if (data.fallbackProviderId && data.fallbackModelId) {
    const fbProvider = await prisma.provider.findFirst({
      where: { id: data.fallbackProviderId, userId },
    });
    if (!fbProvider) throw new Error("Fallback provider not found.");

    const fbModel = await prisma.model.findFirst({
      where: { id: data.fallbackModelId, providerId: data.fallbackProviderId },
    });
    if (!fbModel) throw new Error("Fallback model not found.");
  }

  const agent = await prisma.agentTemplate.create({
    data: {
      userId,
      name: data.name,
      description: data.description || null,
      providerId: data.providerId,
      modelId: data.modelId,
      systemPrompt: data.systemPrompt,
      temperature: data.temperature ?? null,
      maxTokens: data.maxTokens ?? null,
      fallbackProviderId: data.fallbackProviderId || null,
      fallbackModelId: data.fallbackModelId || null,
    },
    include: {
      provider: { select: { id: true, name: true } },
      model: { select: { id: true, displayName: true, modelId: true } },
      fallbackProvider: { select: { id: true, name: true } },
      fallbackModel: { select: { id: true, displayName: true, modelId: true } },
    },
  });

  revalidatePath("/dashboard/agents");
  return agent;
}

export async function updateAgent(
  input: z.infer<typeof updateAgentSchema>
) {
  const userId = await getUserId();
  const { id, ...data } = updateAgentSchema.parse(input);

  const existing = await prisma.agentTemplate.findFirst({
    where: { id, userId },
  });
  if (!existing) throw new Error("Agent not found.");

  const updateData: Record<string, unknown> = {};

  if (data.name !== undefined) updateData.name = data.name;
  if (data.description !== undefined)
    updateData.description = data.description || null;
  if (data.providerId !== undefined) {
    const provider = await prisma.provider.findFirst({
      where: { id: data.providerId, userId },
    });
    if (!provider) throw new Error("Provider not found.");
    updateData.providerId = data.providerId;
  }
  if (data.modelId !== undefined) {
    const providerId = data.providerId || existing.providerId;
    const model = await prisma.model.findFirst({
      where: { id: data.modelId, providerId },
    });
    if (!model) throw new Error("Model not found for this provider.");
    updateData.modelId = data.modelId;
  }
  if (data.systemPrompt !== undefined)
    updateData.systemPrompt = data.systemPrompt;
  if (data.temperature !== undefined)
    updateData.temperature = data.temperature ?? null;
  if (data.maxTokens !== undefined)
    updateData.maxTokens = data.maxTokens ?? null;
  if (data.fallbackProviderId !== undefined) {
    if (data.fallbackProviderId) {
      const fb = await prisma.provider.findFirst({
        where: { id: data.fallbackProviderId, userId },
      });
      if (!fb) throw new Error("Fallback provider not found.");
    }
    updateData.fallbackProviderId = data.fallbackProviderId || null;
  }
  if (data.fallbackModelId !== undefined) {
    if (data.fallbackModelId && updateData.fallbackProviderId) {
      const fbModel = await prisma.model.findFirst({
        where: {
          id: data.fallbackModelId,
          providerId: updateData.fallbackProviderId as string,
        },
      });
      if (!fbModel) throw new Error("Fallback model not found.");
    }
    updateData.fallbackModelId = data.fallbackModelId || null;
  }

  const agent = await prisma.agentTemplate.update({
    where: { id },
    data: updateData,
    include: {
      provider: { select: { id: true, name: true } },
      model: { select: { id: true, displayName: true, modelId: true } },
      fallbackProvider: { select: { id: true, name: true } },
      fallbackModel: { select: { id: true, displayName: true, modelId: true } },
    },
  });

  revalidatePath("/dashboard/agents");
  return agent;
}

export async function toggleAgent(id: string, isActive: boolean) {
  const userId = await getUserId();

  const existing = await prisma.agentTemplate.findFirst({
    where: { id, userId },
  });
  if (!existing) throw new Error("Agent not found.");

  await prisma.agentTemplate.update({
    where: { id },
    data: { isActive },
  });

  revalidatePath("/dashboard/agents");
}

export async function deleteAgent(id: string) {
  const userId = await getUserId();

  const existing = await prisma.agentTemplate.findFirst({
    where: { id, userId },
  });
  if (!existing) throw new Error("Agent not found.");

  await prisma.agentTemplate.delete({ where: { id } });

  revalidatePath("/dashboard/agents");
}
