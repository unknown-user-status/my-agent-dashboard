"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { AgentCard } from "@/components/agents/agent-card";
import { AgentForm } from "@/components/agents/agent-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  createAgent,
  updateAgent,
  toggleAgent,
  deleteAgent,
} from "./actions";

interface ProviderOption {
  id: string;
  name: string;
  models: { id: string; modelId: string; displayName: string }[];
}

interface AgentRow {
  id: string;
  name: string;
  description: string | null;
  providerId: string;
  providerName: string;
  modelId: string;
  modelDisplayName: string;
  systemPrompt: string;
  temperature: number | null;
  maxTokens: number | null;
  fallbackProviderId: string | null;
  fallbackProviderName: string | null;
  fallbackModelId: string | null;
  fallbackModelDisplayName: string | null;
  isActive: boolean;
}

interface AgentsClientProps {
  agents: AgentRow[];
  providers: ProviderOption[];
}

export function AgentsClient({ agents, providers }: AgentsClientProps) {
  const [addOpen, setAddOpen] = React.useState(false);
  const [editingAgent, setEditingAgent] = React.useState<AgentRow | null>(null);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  const handleToggle = async (id: string, isActive: boolean) => {
    await toggleAgent(id, isActive);
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    await deleteAgent(deletingId);
    setDeletingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Agents</h2>
          <p className="text-muted-foreground">
            Create and manage reusable AI agent templates.
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Agent
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {agents.map((agent) => (
          <AgentCard
            key={agent.id}
            id={agent.id}
            name={agent.name}
            description={agent.description}
            providerName={agent.providerName}
            modelDisplayName={agent.modelDisplayName}
            systemPrompt={agent.systemPrompt}
            temperature={agent.temperature}
            maxTokens={agent.maxTokens}
            fallbackProviderName={agent.fallbackProviderName}
            fallbackModelDisplayName={agent.fallbackModelDisplayName}
            isActive={agent.isActive}
            onToggle={handleToggle}
            onEdit={(id) =>
              setEditingAgent(agents.find((a) => a.id === id) ?? null)
            }
            onDelete={(id) => setDeletingId(id)}
          />
        ))}
      </div>

      {agents.length === 0 && (
        <div className="rounded-md border py-12 text-center text-muted-foreground">
          No agents yet. Create your first agent template to get started.
        </div>
      )}

      {/* Create Agent */}
      <AgentForm
        key="new-agent"
        open={addOpen}
        onOpenChange={setAddOpen}
        title="New Agent"
        description="Create a reusable agent template with a system prompt, provider, and model."
        providers={providers}
        onSubmit={async (data) => {
          await createAgent({
            name: data.name,
            description: data.description,
            providerId: data.providerId,
            modelId: data.modelId,
            systemPrompt: data.systemPrompt,
            temperature: data.temperature
              ? parseFloat(data.temperature)
              : undefined,
            maxTokens: data.maxTokens
              ? parseInt(data.maxTokens, 10)
              : undefined,
            fallbackProviderId: data.fallbackProviderId || undefined,
            fallbackModelId: data.fallbackModelId || undefined,
          });
        }}
      />

      {/* Edit Agent */}
      {editingAgent && (
        <AgentForm
          key={editingAgent.id}
          open={!!editingAgent}
          onOpenChange={(open) => {
            if (!open) setEditingAgent(null);
          }}
          title="Edit Agent"
          description="Update this agent template."
          providers={providers}
          initialData={{
            name: editingAgent.name,
            description: editingAgent.description ?? "",
            providerId: editingAgent.providerId,
            modelId: editingAgent.modelId,
            systemPrompt: editingAgent.systemPrompt,
            temperature: editingAgent.temperature?.toString() ?? "",
            maxTokens: editingAgent.maxTokens?.toString() ?? "",
            fallbackProviderId: editingAgent.fallbackProviderId ?? "",
            fallbackModelId: editingAgent.fallbackModelId ?? "",
          }}
          onSubmit={async (data) => {
            await updateAgent({
              id: editingAgent.id,
              name: data.name,
              description: data.description,
              providerId: data.providerId,
              modelId: data.modelId,
              systemPrompt: data.systemPrompt,
              temperature: data.temperature
                ? parseFloat(data.temperature)
                : undefined,
              maxTokens: data.maxTokens
                ? parseInt(data.maxTokens, 10)
                : undefined,
              fallbackProviderId: data.fallbackProviderId || undefined,
              fallbackModelId: data.fallbackModelId || undefined,
            });
            setEditingAgent(null);
          }}
        />
      )}

      {/* Delete Confirmation */}
      <Dialog
        open={!!deletingId}
        onOpenChange={(open) => {
          if (!open) setDeletingId(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Agent</DialogTitle>
            <DialogDescription>
              Are you sure? This will permanently remove the agent template.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeletingId(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
