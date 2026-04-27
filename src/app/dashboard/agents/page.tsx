export const dynamic = "force-dynamic";

import { getAgents, getProvidersWithModels } from "./actions";
import { AgentsClient } from "./agents-client";

export default async function AgentsPage() {
  const [agents, providers] = await Promise.all([
    getAgents(),
    getProvidersWithModels(),
  ]);

  const safeAgents = agents.map((agent) => ({
    id: agent.id,
    name: agent.name,
    description: agent.description,
    providerId: agent.providerId,
    providerName: agent.provider?.name ?? "Unknown",
    modelId: agent.modelId,
    modelDisplayName: agent.model?.displayName ?? agent.model?.modelId ?? "Unknown",
    systemPrompt: agent.systemPrompt,
    temperature: agent.temperature,
    maxTokens: agent.maxTokens,
    fallbackProviderId: agent.fallbackProviderId,
    fallbackProviderName: agent.fallbackProvider?.name ?? null,
    fallbackModelId: agent.fallbackModelId,
    fallbackModelDisplayName: agent.fallbackModel?.displayName ?? null,
    isActive: agent.isActive,
  }));

  return (
    <AgentsClient
      agents={safeAgents}
      providers={providers.map((p) => ({
        id: p.id,
        name: p.name,
        models: p.models.map((m) => ({
          id: m.id,
          modelId: m.modelId,
          displayName: m.displayName,
        })),
      }))}
    />
  );
}
