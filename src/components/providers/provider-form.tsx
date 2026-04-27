"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ProviderFormData {
  name: string;
  slug: string;
  baseUrl: string;
  authType: "bearer" | "api_key" | "custom_header";
}

interface ProviderFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  initialData?: Partial<ProviderFormData>;
  onSubmit: (data: ProviderFormData) => Promise<void>;
}

const defaultFormData: ProviderFormData = {
  name: "",
  slug: "",
  baseUrl: "",
  authType: "bearer",
};

export function ProviderForm({
  open,
  onOpenChange,
  title,
  description,
  initialData,
  onSubmit,
}: ProviderFormProps) {
  const [formData, setFormData] = React.useState<ProviderFormData>(() => ({
    ...defaultFormData,
    ...initialData,
  }));
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      setFormData({ ...defaultFormData, ...initialData });
      setError(null);
    }
  }, [open, initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await onSubmit(formData);
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const updateField = <K extends keyof ProviderFormData>(
    key: K,
    value: ProviderFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && (
            <DialogDescription>{description}</DialogDescription>
          )}
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              placeholder="e.g. OpenAI"
              value={formData.name}
              onChange={(e) => updateField("name", e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="slug">Slug</Label>
            <Input
              id="slug"
              placeholder="e.g. openai"
              value={formData.slug}
              onChange={(e) =>
                updateField("slug", e.target.value.toLowerCase())
              }
              required
              pattern="^[a-z0-9-]+$"
              title="Lowercase letters, numbers, and hyphens only"
              disabled={!!initialData?.slug}
            />
            <p className="text-xs text-muted-foreground">
              Used internally as an identifier. Lowercase letters, numbers, and
              hyphens only.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="baseUrl">Base URL</Label>
            <Input
              id="baseUrl"
              type="url"
              placeholder="https://api.openai.com/v1"
              value={formData.baseUrl}
              onChange={(e) => updateField("baseUrl", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="authType">Authentication Type</Label>
            <select
              id="authType"
              value={formData.authType}
              onChange={(e) =>
                updateField(
                  "authType",
                  e.target.value as ProviderFormData["authType"]
                )
              }
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            >
              <option value="bearer">Bearer Token</option>
              <option value="api_key">API Key (Query/Header)</option>
              <option value="custom_header">Custom Header</option>
            </select>
          </div>
          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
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
