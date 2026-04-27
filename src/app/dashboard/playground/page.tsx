export const dynamic = "force-dynamic";

import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PlaygroundClient } from "./playground-client";

export default async function PlaygroundPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect("/api/auth/signin");
  }
  const userId = session.user.id;

  const [providers, agents] = await Promise.all([
    prisma.provider.findMany({
      where: { userId },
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
    }),
    prisma.agentTemplate.findMany({
      where: { userId, isActive: true },
      select: {
        id: true,
        name: true,
        providerId: true,
        modelId: true,
        systemPrompt: true,
        temperature: true,
        maxTokens: true,
      },
    }),
  ]);

  return (
    <PlaygroundClient
      providers={providers.map((p) => ({
        id: p.id,
        name: p.name,
        models: p.models,
      }))}
      agents={agents.map((a) => ({
        id: a.id,
        name: a.name,
        providerId: a.providerId,
        modelId: a.modelId,
        systemPrompt: a.systemPrompt ?? "",
        temperature: a.temperature,
        maxTokens: a.maxTokens,
      }))}
    />
  );
}
