"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { ProviderCard } from "@/components/providers/provider-card";
import { ProviderForm } from "@/components/providers/provider-form";
import { ApiKeyForm } from "@/components/providers/api-key-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  createProvider,
  updateProvider,
  toggleProvider,
  deleteProvider,
  addApiKey,
  deleteApiKey,
  toggleApiKey,
  testProviderConnection,
} from "./actions";

interface ApiKeyRow {
  id: string;
  label: string;
  keyPreview: string;
  authHeaderName: string;
  isActive: boolean;
  testStatus: string;
  testErrorMessage: string | null;
  lastTestedAt: string | null;
  createdAt: string;
}

interface ProviderRow {
  id: string;
  name: string;
  slug: string;
  baseUrl: string | null;
  authType: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  apiKeys: ApiKeyRow[];
}

interface ProvidersClientProps {
  providers: ProviderRow[];
}

export function ProvidersClient({ providers }: ProvidersClientProps) {
  const [addOpen, setAddOpen] = React.useState(false);
  const [editingProvider, setEditingProvider] = React.useState<ProviderRow | null>(null);
  const [addingKeyProviderId, setAddingKeyProviderId] = React.useState<string | null>(null);
  const [deletingProviderId, setDeletingProviderId] = React.useState<string | null>(null);
  const [deletingKeyId, setDeletingKeyId] = React.useState<string | null>(null);

  const handleToggle = async (id: string, isActive: boolean) => {
    await toggleProvider(id, isActive);
  };

  const handleDelete = async () => {
    if (!deletingProviderId) return;
    await deleteProvider(deletingProviderId);
    setDeletingProviderId(null);
  };

  const handleDeleteKey = async () => {
    if (!deletingKeyId) return;
    await deleteApiKey(deletingKeyId);
    setDeletingKeyId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Providers</h2>
          <p className="text-muted-foreground">
            Manage AI providers and API keys.
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Provider
        </Button>
      </div>

      <div className="grid gap-4">
        {providers.map((provider) => (
          <ProviderCard
            key={provider.id}
            id={provider.id}
            name={provider.name}
            slug={provider.slug}
            baseUrl={provider.baseUrl}
            authType={provider.authType}
            isActive={provider.isActive}
            apiKeys={provider.apiKeys}
            onToggle={handleToggle}
            onEdit={(id) =>
              setEditingProvider(providers.find((p) => p.id === id) ?? null)
            }
            onDelete={(id) => setDeletingProviderId(id)}
            onAddKey={(id) => setAddingKeyProviderId(id)}
            onDeleteKey={(keyId) => setDeletingKeyId(keyId)}
            onToggleKey={async (keyId, active) => {
              await toggleApiKey(keyId, active);
            }}
            onTestConnection={async (id) => {
              const result = await testProviderConnection(id);
              alert(result.message);
            }}
          />
        ))}
      </div>

      {providers.length === 0 && (
        <div className="rounded-md border py-12 text-center text-muted-foreground">
          No providers yet. Add your first provider to get started.
        </div>
      )}

      {/* Add Provider */}
      <ProviderForm
        key="new-provider"
        open={addOpen}
        onOpenChange={setAddOpen}
        title="Add Provider"
        description="Configure a new AI provider."
        onSubmit={async (data) => {
          await createProvider({
            name: data.name,
            slug: data.slug,
            baseUrl: data.baseUrl,
            authType: data.authType,
          });
        }}
      />

      {/* Edit Provider */}
      {editingProvider && (
        <ProviderForm
          key={editingProvider.id}
          open={!!editingProvider}
          onOpenChange={(open) => {
            if (!open) setEditingProvider(null);
          }}
          title="Edit Provider"
          description="Update provider configuration."
          initialData={{
            name: editingProvider.name,
            slug: editingProvider.slug,
            baseUrl: editingProvider.baseUrl ?? "",
            authType: editingProvider.authType as
              | "bearer"
              | "api_key"
              | "custom_header",
          }}
          onSubmit={async (data) => {
            await updateProvider({
              id: editingProvider.id,
              name: data.name,
              baseUrl: data.baseUrl,
              authType: data.authType,
            });
            setEditingProvider(null);
          }}
        />
      )}

      {/* Add API Key */}
      {addingKeyProviderId && (
        <ApiKeyForm
          key={addingKeyProviderId}
          open={!!addingKeyProviderId}
          onOpenChange={(open) => {
            if (!open) setAddingKeyProviderId(null);
          }}
          providerName={
            providers.find((p) => p.id === addingKeyProviderId)?.name ?? ""
          }
          onSubmit={async (data) => {
            await addApiKey({
              providerId: addingKeyProviderId,
              label: data.label,
              keyValue: data.keyValue,
              authHeaderName: data.authHeaderName,
            });
            setAddingKeyProviderId(null);
          }}
        />
      )}

      {/* Delete Provider Confirmation */}
      <Dialog
        open={!!deletingProviderId}
        onOpenChange={(open) => {
          if (!open) setDeletingProviderId(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Provider</DialogTitle>
            <DialogDescription>
              Are you sure? This will permanently remove the provider and all
              associated API keys.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeletingProviderId(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete API Key Confirmation */}
      <Dialog
        open={!!deletingKeyId}
        onOpenChange={(open) => {
          if (!open) setDeletingKeyId(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete API Key</DialogTitle>
            <DialogDescription>
              Are you sure? This key will be permanently removed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeletingKeyId(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteKey}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
