"use client";

import * as React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Pencil, Trash2 } from "lucide-react";
import { CapabilityBadges } from "./capability-badges";

interface ProviderOption {
  id: string;
  name: string;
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

interface ModelTableProps {
  models: ModelRow[];
  providers: ProviderOption[];
  onToggle: (id: string, enabled: boolean) => void;
  onEdit: (model: ModelRow) => void;
  onDelete: (id: string) => void;
}

function formatPrice(price: number | null): string {
  if (price === null || price === undefined) return "—";
  return `$${price.toFixed(2)}`;
}

export function ModelTable({
  models,
  onToggle,
  onEdit,
  onDelete,
}: ModelTableProps) {
  if (models.length === 0) {
    return (
      <div className="rounded-md border py-12 text-center text-muted-foreground">
        No models found. Add a model to get started.
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Model</TableHead>
            <TableHead>Provider</TableHead>
            <TableHead>ID</TableHead>
            <TableHead>Context</TableHead>
            <TableHead>Input $/1M</TableHead>
            <TableHead>Output $/1M</TableHead>
            <TableHead>Capabilities</TableHead>
            <TableHead>Enabled</TableHead>
            <TableHead className="w-[100px]">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {models.map((model) => (
            <TableRow key={model.id}>
              <TableCell className="font-medium">
                {model.displayName}
              </TableCell>
              <TableCell>
                <Badge variant="outline">{model.providerName}</Badge>
              </TableCell>
              <TableCell className="font-mono text-xs text-muted-foreground">
                {model.modelId}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {model.contextWindow?.toLocaleString() ?? "—"}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatPrice(model.inputPricePerMillion)}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatPrice(model.outputPricePerMillion)}
              </TableCell>
              <TableCell>
                <CapabilityBadges
                  supportsVision={model.supportsVision}
                  supportsTools={model.supportsTools}
                  supportsJson={model.supportsJson}
                  supportsStreaming={model.supportsStreaming}
                />
              </TableCell>
              <TableCell>
                <Switch
                  checked={model.isEnabled}
                  onCheckedChange={(checked) => onToggle(model.id, checked)}
                />
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onEdit(model)}
                  >
                    <Pencil className="h-4 w-4" />
                    <span className="sr-only">Edit</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive"
                    onClick={() => onDelete(model.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Delete</span>
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
