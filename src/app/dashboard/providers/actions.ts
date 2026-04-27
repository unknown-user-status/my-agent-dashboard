"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  encryptSecret,
  createKeyPreview,
} from "@/lib/encryption-service";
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

const createProviderSchema = z.object({
  name: z.string().min(1).max(100),
  slug: z
    .string()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens"),
  baseUrl: z.string().url().optional().or(z.literal("")),
  authType: z.enum(["bearer", "api_key", "custom_header"]),
});

const updateProviderSchema = z.object({
  id: z.string().cuid(),
  name: z.string().min(1).max(100).optional(),
  baseUrl: z.string().url().optional().or(z.literal("")),
  authType: z.enum(["bearer", "api_key", "custom_header"]).optional(),
});

const addApiKeySchema = z.object({
  providerId: z.string().cuid(),
  label: z.string().min(1).max(100),
  keyValue: z.string().min(1),
  authHeaderName: z.string().min(1).max(100).default("Authorization"),
});

// ── Safe DTO helpers ──────────────────────────────────────────────

function toSafeProvider(provider: {
  id: string;
  name: string;
  slug: string;
  baseUrl: string | null;
  authType: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  apiKeys: {
    id: string;
    label: string;
    keyPreview: string;
    authHeaderName: string;
    isActive: boolean;
    testStatus: string;
    testErrorMessage: string | null;
    lastTestedAt: Date | null;
    createdAt: Date;
  }[];
}) {
  return {
    id: provider.id,
    name: provider.name,
    slug: provider.slug,
    baseUrl: provider.baseUrl,
    authType: provider.authType,
    isActive: provider.isActive,
    createdAt: provider.createdAt.toISOString(),
    updatedAt: provider.updatedAt.toISOString(),
    apiKeys: provider.apiKeys.map((key) => ({
      id: key.id,
      label: key.label,
      keyPreview: key.keyPreview,
      authHeaderName: key.authHeaderName,
      isActive: key.isActive,
      testStatus: key.testStatus,
      testErrorMessage: key.testErrorMessage,
      lastTestedAt: key.lastTestedAt?.toISOString() ?? null,
      createdAt: key.createdAt.toISOString(),
    })),
  };
}

// ── Actions ───────────────────────────────────────────────────────

export async function getProviders() {
  const userId = await getUserId();

  const providers = await prisma.provider.findMany({
    where: { userId },
    include: {
      apiKeys: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          label: true,
          keyPreview: true,
          authHeaderName: true,
          isActive: true,
          testStatus: true,
          testErrorMessage: true,
          lastTestedAt: true,
          createdAt: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return providers.map(toSafeProvider);
}

export async function createProvider(
  input: z.infer<typeof createProviderSchema>
) {
  const userId = await getUserId();
  const data = createProviderSchema.parse(input);

  const existing = await prisma.provider.findFirst({
    where: { userId, slug: data.slug },
  });

  if (existing) {
    throw new Error("Provider with this slug already exists.");
  }

  const provider = await prisma.provider.create({
    data: {
      name: data.name,
      slug: data.slug,
      baseUrl: data.baseUrl || null,
      authType: data.authType,
      userId,
    },
    include: { apiKeys: true },
  });

  revalidatePath("/dashboard/providers");
  return toSafeProvider(provider);
}

export async function updateProvider(
  id: string,
  input: z.infer<typeof updateProviderSchema>
) {
  const userId = await getUserId();
  const data = updateProviderSchema.parse(input);

  const existing = await prisma.provider.findFirst({
    where: { id, userId },
    include: { apiKeys: true },
  });

  if (!existing) {
    throw new Error("Provider not found or access denied");
  }

  const updated = await prisma.provider.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.baseUrl !== undefined && { baseUrl: data.baseUrl || null }),
      ...(data.authType !== undefined && { authType: data.authType }),
    },
    include: { apiKeys: true },
  });

  revalidatePath("/dashboard/providers");
  return toSafeProvider(updated);
}

export async function toggleProvider(id: string, isActive: boolean) {
  const userId = await getUserId();

  const result = await prisma.provider.updateMany({
    where: { id, userId },
    data: { isActive },
  });

  if (result.count === 0) {
    throw new Error("Provider not found.");
  }

  revalidatePath("/dashboard/providers");
}

export async function deleteProvider(id: string) {
  const userId = await getUserId();

  // Cascading delete will remove apiKeys automatically
  const result = await prisma.provider.deleteMany({
    where: { id, userId },
  });

  if (result.count === 0) {
    throw new Error("Provider not found.");
  }

  revalidatePath("/dashboard/providers");
}

export async function addApiKey(input: z.infer<typeof addApiKeySchema>) {
  const userId = await getUserId();
  const data = addApiKeySchema.parse(input);

  // Verify provider belongs to user
  const provider = await prisma.provider.findFirst({
    where: { id: data.providerId, userId },
  });

  if (!provider) {
    throw new Error("Provider not found.");
  }

  // Encrypt the key server-side before storing
  const encrypted = encryptSecret(data.keyValue);
  const preview = createKeyPreview(data.keyValue);

  await prisma.apiKey.create({
    data: {
      userId,
      providerId: data.providerId,
      label: data.label,
      encryptedKey: encrypted.encryptedValue,
      keyPreview: preview,
      nonce: encrypted.nonce,
      authTag: encrypted.authTag,
      authHeaderName: data.authHeaderName,
    },
  });

  revalidatePath("/dashboard/providers");
}

export async function deleteApiKey(id: string) {
  const userId = await getUserId();

  const result = await prisma.apiKey.deleteMany({
    where: { id, userId },
  });

  if (result.count === 0) {
    throw new Error("API key not found.");
  }

  revalidatePath("/dashboard/providers");
}

export async function toggleApiKey(id: string, isActive: boolean) {
  const userId = await getUserId();

  const result = await prisma.apiKey.updateMany({
    where: { id, userId },
    data: { isActive },
  });

  if (result.count === 0) {
    throw new Error("API key not found.");
  }

  revalidatePath("/dashboard/providers");
}

export async function testProviderConnection(id: string) {
  const userId = await getUserId();

  const provider = await prisma.provider.findFirst({
    where: { id, userId },
    include: { apiKeys: true },
  });

  if (!provider) {
    throw new Error("Provider not found.");
  }

  // TODO: Implement actual provider adapter connection test
  // For now, return a placeholder result
  return {
    success: false,
    message: "Connection test not yet implemented for this provider.",
  };
}
