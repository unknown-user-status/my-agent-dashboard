export const dynamic = "force-dynamic";

import { getModels, getProviders } from "./actions";
import { ModelsClient } from "./models-client";

export default async function ModelsPage() {
  const [models, providers] = await Promise.all([
    getModels(),
    getProviders(),
  ]);

  const safeModels = models.map((model) => ({
    id: model.id,
    providerId: model.providerId,
    providerName: model.provider?.name ?? "Unknown",
    modelId: model.modelId,
    displayName: model.displayName,
    contextWindow: model.contextWindow,
    inputPricePerMillion: model.inputPricePerMillion,
    outputPricePerMillion: model.outputPricePerMillion,
    supportsVision: model.supportsVision,
    supportsTools: model.supportsTools,
    supportsJson: model.supportsJson,
    supportsStreaming: model.supportsStreaming,
    isEnabled: model.isEnabled,
  }));

  return (
    <ModelsClient
      models={safeModels}
      providers={providers.map((p) => ({ id: p.id, name: p.name, slug: p.slug }))}
    />
  );
}
