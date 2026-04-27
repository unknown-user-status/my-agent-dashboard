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

interface ApiKeyFormData {
  label: string;
  keyValue: string;
  authHeaderName: string;
}

interface ApiKeyFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  providerName: string;
  defaultAuthHeaderName?: string;
  onSubmit: (data: ApiKeyFormData) => Promise<void>;
}

export function ApiKeyForm({
  open,
  onOpenChange,
  providerName,
  defaultAuthHeaderName = "Authorization",
  onSubmit,
}: ApiKeyFormProps) {
  const [formData, setFormData] = React.useState<ApiKeyFormData>(() => ({
    label: "",
    keyValue: "",
    authHeaderName: defaultAuthHeaderName,
  }));
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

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

  const updateField = <K extends keyof ApiKeyFormData>(
    key: K,
    value: ApiKeyFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Add API Key</DialogTitle>
          <DialogDescription>
            Add an API key for {providerName}. The key will be encrypted
            server-side before storage.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="label">Label</Label>
            <Input
              id="label"
              placeholder="e.g. Production Key"
              value={formData.label}
              onChange={(e) => updateField("label", e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="keyValue">API Key</Label>
            <Input
              id="keyValue"
              type="password"
              placeholder="sk-..."
              value={formData.keyValue}
              onChange={(e) => updateField("keyValue", e.target.value)}
              required
              autoComplete="off"
            />
            <p className="text-xs text-muted-foreground">
              The key is encrypted with AES-256-GCM before storage. It is never
              sent back to the frontend.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="authHeaderName">Auth Header Name</Label>
            <Input
              id="authHeaderName"
              placeholder="Authorization"
              value={formData.authHeaderName}
              onChange={(e) =>
                updateField("authHeaderName", e.target.value)
              }
              required
            />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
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
              {loading ? "Saving..." : "Add Key"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
