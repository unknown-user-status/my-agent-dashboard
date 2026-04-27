"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ProviderOption {
  id: string;
  name: string;
  slug: string;
}

interface ModelFormData {
  providerId: string;
  modelId: string;
  displayName: string;
  contextWindow: string;
  inputPricePerMillion: string;
  outputPricePerMillion: string;
  supportsVision: boolean;
  supportsTools: boolean;
  supportsJson: boolean;
  supportsStreaming: boolean;
}

interface ModelFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  providers: ProviderOption[];
  initialData?: Partial<ModelFormData>;
  onSubmit: (data: ModelFormData) => Promise<void>;
}

const defaultFormData: ModelFormData = {
  providerId: "",
  modelId: "",
  displayName: "",
  contextWindow: "",
  inputPricePerMillion: "",
  outputPricePerMillion: "",
  supportsVision: false,
  supportsTools: false,
  supportsJson: false,
  supportsStreaming: false,
};

export function ModelForm({
  open,
  onOpenChange,
  title,
  description,
  providers,
  initialData,
  onSubmit,
}: ModelFormProps) {
  const [formData, setFormData] = React.useState<ModelFormData>(() => ({
    ...defaultFormData,
    ...initialData,
  }));
  const [loading, setLoading] = React.useState(false);

  // NOTE: Parent should pass a changing `key` prop to this component
  // when opening the dialog so React remounts it and state resets.

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(formData);
      onOpenChange(false);
    } catch {
      // Error handling can be added here
    } finally {
      setLoading(false);
    }
  };

  const updateField = <K extends keyof ModelFormData>(
    key: K,
    value: ModelFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const isEdit = !!initialData?.modelId;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && (
            <DialogDescription>{description}</DialogDescription>
          )}
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isEdit && (
            <div className="space-y-2">
              <Label htmlFor="providerId">Provider</Label>
              <Select
                value={formData.providerId}
                onValueChange={(value) => updateField("providerId", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a provider" />
                </SelectTrigger>
                <SelectContent>
                  {providers.map((provider) => (
                    <SelectItem key={provider.id} value={provider.id}>
                      {provider.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {!isEdit && (
            <div className="space-y-2">
              <Label htmlFor="modelId">Model ID</Label>
              <Input
                id="modelId"
                placeholder="e.g. gpt-4, claude-3-opus-20240229"
                value={formData.modelId}
                onChange={(e) => updateField("modelId", e.target.value)}
                required
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="displayName">Display Name</Label>
            <Input
              id="displayName"
              placeholder="e.g. GPT-4"
              value={formData.displayName}
              onChange={(e) => updateField("displayName", e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="contextWindow">Context Window</Label>
              <Input
                id="contextWindow"
                type="number"
                placeholder="e.g. 8192"
                value={formData.contextWindow}
                onChange={(e) => updateField("contextWindow", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="inputPricePerMillion">Input $/1M</Label>
              <Input
                id="inputPricePerMillion"
                type="number"
                step="0.01"
                placeholder="e.g. 5.00"
                value={formData.inputPricePerMillion}
                onChange={(e) =>
                  updateField("inputPricePerMillion", e.target.value)
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="outputPricePerMillion">Output $/1M</Label>
              <Input
                id="outputPricePerMillion"
                type="number"
                step="0.01"
                placeholder="e.g. 15.00"
                value={formData.outputPricePerMillion}
                onChange={(e) =>
                  updateField("outputPricePerMillion", e.target.value)
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="space-y-0.5">
                <Label className="text-sm">Vision</Label>
                <p className="text-xs text-muted-foreground">
                  Image input support
                </p>
              </div>
              <Switch
                checked={formData.supportsVision}
                onCheckedChange={(checked) =>
                  updateField("supportsVision", checked)
                }
              />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="space-y-0.5">
                <Label className="text-sm">Tools</Label>
                <p className="text-xs text-muted-foreground">
                  Function calling support
                </p>
              </div>
              <Switch
                checked={formData.supportsTools}
                onCheckedChange={(checked) =>
                  updateField("supportsTools", checked)
                }
              />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="space-y-0.5">
                <Label className="text-sm">JSON</Label>
                <p className="text-xs text-muted-foreground">
                  Structured output support
                </p>
              </div>
              <Switch
                checked={formData.supportsJson}
                onCheckedChange={(checked) =>
                  updateField("supportsJson", checked)
                }
              />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="space-y-0.5">
                <Label className="text-sm">Streaming</Label>
                <p className="text-xs text-muted-foreground">
                  Streaming response support
                </p>
              </div>
              <Switch
                checked={formData.supportsStreaming}
                onCheckedChange={(checked) =>
                  updateField("supportsStreaming", checked)
                }
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
