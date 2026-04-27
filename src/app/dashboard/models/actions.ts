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

const createModelSchema = z.object({
  providerId: z.string().cuid(),
  modelId: z.string().min(1).max(100),
  displayName: z.string().min(1).max(100),
  contextWindow: z.coerce.number().int().positive().optional(),
  inputPricePerMillion: z.coerce.number().nonnegative().optional(),
  outputPricePerMillion: z.coerce.number().nonnegative().optional(),
  supportsVision: z.boolean().default(false),
  supportsTools: z.boolean().default(false),
  supportsJson: z.boolean().default(false),
  supportsStreaming: z.boolean().default(false),
});

const updateModelSchema = z.object({
  id: z.string().cuid(),
  displayName: z.string().min(1).max(100).optional(),
  contextWindow: z.coerce.number().int().positive().optional(),
  inputPricePerMillion: z.coerce.number().nonnegative().optional(),
  outputPricePerMillion: z.coerce.number().nonnegative().optional(),
  supportsVision: z.boolean().optional(),
  supportsTools: z.boolean().optional(),
  supportsJson: z.boolean().optional(),
  supportsStreaming: z.boolean().optional(),
});

// ── Actions ─────────────────────────────────────────────────────

export async function getProviders() {
  const userId = await getUserId();

  return prisma.provider.findMany({
    where: { userId },
    select: { id: true, name: true, slug: true },
    orderBy: { name: "asc" },
  });
}

export async function getModels() {
  const userId = await getUserId();

  return prisma.model.findMany({
    where: {
      provider: { userId },
    },
    include: {
      provider: { select: { id: true, name: true, slug: true } },
    },
    orderBy: { displayName: "asc" },
  });
}

export async function createModel(
  input: z.infer<typeof createModelSchema>
) {
  const userId = await getUserId();
  const data = createModelSchema.parse(input);

  // Verify provider belongs to user
  const provider = await prisma.provider.findFirst({
    where: { id: data.providerId, userId },
  });

  if (!provider) {
    throw new Error("Provider not found.");
  }

  const model = await prisma.model.create({
    data: {
      providerId: data.providerId,
      modelId: data.modelId,
      displayName: data.displayName,
      contextWindow: data.contextWindow ?? null,
      inputPricePerMillion: data.inputPricePerMillion ?? null,
      outputPricePerMillion: data.outputPricePerMillion ?? null,
      supportsVision: data.supportsVision,
      supportsTools: data.supportsTools,
      supportsJson: data.supportsJson,
      supportsStreaming: data.supportsStreaming,
    },
    include: {
      provider: { select: { id: true, name: true, slug: true } },
    },
  });

  revalidatePath("/dashboard/models");
  return model;
}

export async function updateModel(
  input: z.infer<typeof updateModelSchema>
) {
  const userId = await getUserId();
  const { id, ...data } = updateModelSchema.parse(input);

  const existing = await prisma.model.findFirst({
    where: { id, provider: { userId } },
  });

  if (!existing) {
    throw new Error("Model not found.");
  }

  const model = await prisma.model.update({
    where: { id },
    data: {
      ...(data.displayName !== undefined && {
        displayName: data.displayName,
      }),
      ...(data.contextWindow !== undefined && {
        contextWindow: data.contextWindow ?? null,
      }),
      ...(data.inputPricePerMillion !== undefined && {
        inputPricePerMillion: data.inputPricePerMillion ?? null,
      }),
      ...(data.outputPricePerMillion !== undefined && {
        outputPricePerMillion: data.outputPricePerMillion ?? null,
      }),
      ...(data.supportsVision !== undefined && {
        supportsVision: data.supportsVision,
      }),
      ...(data.supportsTools !== undefined && {
        supportsTools: data.supportsTools,
      }),
      ...(data.supportsJson !== undefined && {
        supportsJson: data.supportsJson,
      }),
      ...(data.supportsStreaming !== undefined && {
        supportsStreaming: data.supportsStreaming,
      }),
    },
    include: {
      provider: { select: { id: true, name: true, slug: true } },
    },
  });

  revalidatePath("/dashboard/models");
  return model;
}

export async function toggleModel(id: string, isEnabled: boolean) {
  const userId = await getUserId();

  const existing = await prisma.model.findFirst({
    where: { id, provider: { userId } },
  });

  if (!existing) {
    throw new Error("Model not found.");
  }

  await prisma.model.update({
    where: { id },
    data: { isEnabled },
  });

  revalidatePath("/dashboard/models");
}

export async function deleteModel(id: string) {
  const userId = await getUserId();

  const existing = await prisma.model.findFirst({
    where: { id, provider: { userId } },
  });

  if (!existing) {
    throw new Error("Model not found.");
  }

  await prisma.model.delete({ where: { id } });

  revalidatePath("/dashboard/models");
}
