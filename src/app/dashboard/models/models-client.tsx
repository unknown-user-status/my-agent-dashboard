"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Search } from "lucide-react";
import { ModelTable } from "@/components/models/model-table";
import { ModelForm } from "@/components/models/model-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  createModel,
  updateModel,
  toggleModel,
  deleteModel,
} from "./actions";

interface ProviderOption {
  id: string;
  name: string;
  slug: string;
}

interface ModelRow {
  id: string;
  providerId: string;
  providerName: string;
  modelId: string;
  displayName: string;
  contextWindow: number | null;
  inputPricePerMillion: number | null;
  outputPricePerMillion: number | null;
  supportsVision: boolean;
  supportsTools: boolean;
  supportsJson: boolean;
  supportsStreaming: boolean;
  isEnabled: boolean;
}

interface ModelsClientProps {
  models: ModelRow[];
  providers: ProviderOption[];
}

export function ModelsClient({ models, providers }: ModelsClientProps) {
  const [search, setSearch] = React.useState("");
  const [providerFilter, setProviderFilter] = React.useState<string>("all");
  const [capabilityFilters, setCapabilityFilters] = React.useState<
    Record<string, boolean>
  >({
    vision: false,
    tools: false,
    json: false,
    streaming: false,
  });

  const [addOpen, setAddOpen] = React.useState(false);
  const [editingModel, setEditingModel] = React.useState<ModelRow | null>(null);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  const toggleCapability = (key: string) => {
    setCapabilityFilters((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const filteredModels = React.useMemo(() => {
    return models.filter((model) => {
      if (
        search &&
        !(
          model.displayName.toLowerCase().includes(search.toLowerCase()) ||
          model.modelId.toLowerCase().includes(search.toLowerCase()) ||
          model.providerName.toLowerCase().includes(search.toLowerCase())
        )
      ) {
        return false;
      }
      if (providerFilter !== "all" && model.providerId !== providerFilter) {
        return false;
      }
      if (capabilityFilters.vision && !model.supportsVision) return false;
      if (capabilityFilters.tools && !model.supportsTools) return false;
      if (capabilityFilters.json && !model.supportsJson) return false;
      if (capabilityFilters.streaming && !model.supportsStreaming)
        return false;
      return true;
    });
  }, [models, search, providerFilter, capabilityFilters]);

  const handleToggle = async (id: string, enabled: boolean) => {
    await toggleModel(id, enabled);
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    await deleteModel(deletingId);
    setDeletingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Models</h2>
          <p className="text-muted-foreground">
            Browse and manage available AI models from your configured
            providers.
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Model
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search models..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Select
          value={providerFilter}
          onValueChange={setProviderFilter}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All providers" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All providers</SelectItem>
            {providers.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { key: "vision", label: "Vision" },
          { key: "tools", label: "Tools" },
          { key: "json", label: "JSON" },
          { key: "streaming", label: "Streaming" },
        ].map((cap) => (
          <Badge
            key={cap.key}
            variant={capabilityFilters[cap.key] ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => toggleCapability(cap.key)}
          >
            {cap.label}
          </Badge>
        ))}
      </div>

      <ModelTable
        models={filteredModels}
        providers={providers}
        onToggle={handleToggle}
        onEdit={(model) => setEditingModel(model)}
        onDelete={(id) => setDeletingId(id)}
      />

      {/* Add Model */}
      <ModelForm
        key="new-model"
        open={addOpen}
        onOpenChange={setAddOpen}
        title="Add Model"
        description="Manually add a model from a provider."
        providers={providers}
        onSubmit={async (data) => {
          try {
            await createModel({
              providerId: data.providerId,
              modelId: data.modelId,
              displayName: data.displayName,
              contextWindow: data.contextWindow
                ? parseInt(data.contextWindow, 10)
                : undefined,
              inputPricePerMillion: data.inputPricePerMillion
                ? parseFloat(data.inputPricePerMillion)
                : undefined,
              outputPricePerMillion: data.outputPricePerMillion
                ? parseFloat(data.outputPricePerMillion)
                : undefined,
              supportsVision: data.supportsVision,
              supportsTools: data.supportsTools,
              supportsJson: data.supportsJson,
              supportsStreaming: data.supportsStreaming,
            });
          } catch {
            throw new Error("Failed to create model");
          }
        }}
      />

      {/* Edit Model */}
      {editingModel && (
        <ModelForm
          key={editingModel.id}
          open={!!editingModel}
          onOpenChange={(open) => {
            if (!open) setEditingModel(null);
          }}
          title="Edit Model"
          description="Update model details."
          providers={providers}
          initialData={{
            providerId: editingModel.providerId,
            modelId: editingModel.modelId,
            displayName: editingModel.displayName,
            contextWindow: editingModel.contextWindow?.toString() ?? "",
            inputPricePerMillion:
              editingModel.inputPricePerMillion?.toString() ?? "",
            outputPricePerMillion:
              editingModel.outputPricePerMillion?.toString() ?? "",
            supportsVision: editingModel.supportsVision,
            supportsTools: editingModel.supportsTools,
            supportsJson: editingModel.supportsJson,
            supportsStreaming: editingModel.supportsStreaming,
          }}
          onSubmit={async (data) => {
            await updateModel({
              id: editingModel.id,
              displayName: data.displayName,
              contextWindow: data.contextWindow
                ? parseInt(data.contextWindow, 10)
                : undefined,
              inputPricePerMillion: data.inputPricePerMillion
                ? parseFloat(data.inputPricePerMillion)
                : undefined,
              outputPricePerMillion: data.outputPricePerMillion
                ? parseFloat(data.outputPricePerMillion)
                : undefined,
              supportsVision: data.supportsVision,
              supportsTools: data.supportsTools,
              supportsJson: data.supportsJson,
              supportsStreaming: data.supportsStreaming,
            });
            setEditingModel(null);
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
            <DialogTitle>Delete Model</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this model? This action cannot be
              undone.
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
