"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Pencil,
  Trash2,
  KeyRound,
  Activity,
} from "lucide-react";

interface ApiKey {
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

interface ProviderCardProps {
  id: string;
  name: string;
  slug: string;
  baseUrl: string | null;
  authType: string;
  isActive: boolean;
  apiKeys: ApiKey[];
  onToggle: (id: string, active: boolean) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onAddKey: (id: string) => void;
  onDeleteKey: (keyId: string) => void;
  onToggleKey: (keyId: string, active: boolean) => void;
  onTestConnection: (keyId: string) => void;
  onEditKey: (keyId: string) => void;
}

export function ProviderCard({
  id,
  name,
  slug,
  baseUrl,
  authType,
  isActive,
  apiKeys,
  onToggle,
  onEdit,
  onDelete,
  onAddKey,
  onDeleteKey,
  onToggleKey,
  onTestConnection,
  onEditKey,
}: ProviderCardProps) {
  return (
    <Card className={isActive ? "" : "opacity-70"}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CardTitle className="text-lg">{name}</CardTitle>
              <Badge variant={isActive ? "default" : "secondary"}>
                {isActive ? "Active" : "Inactive"}
              </Badge>
            </div>
            <CardDescription className="flex items-center gap-2 text-xs">
              <code className="rounded bg-muted px-1 py-0.5 font-mono">
                {slug}
              </code>
              <span className="text-muted-foreground">{authType}</span>
              {baseUrl && (
                <span className="truncate max-w-[200px] text-muted-foreground">
                  {baseUrl}
                </span>
              )}
            </CardDescription>
          </div>
          <div className="flex items-center gap-1">
            <Switch
              checked={isActive}
              onCheckedChange={(checked) => onToggle(id, checked)}
            />
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => onEdit(id)}
            >
              <Pencil className="h-4 w-4" />
              <span className="sr-only">Edit</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive hover:text-destructive"
              onClick={() => onDelete(id)}
            >
              <Trash2 className="h-4 w-4" />
              <span className="sr-only">Delete</span>
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 pt-0">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-1"
            onClick={() => onAddKey(id)}
          >
            <KeyRound className="h-3.5 w-3.5" />
            Add Key
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1"
            onClick={() => onTestConnection(id)}
          >
            <Activity className="h-3.5 w-3.5" />
            Test
          </Button>
        </div>

        {apiKeys.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">API Keys</p>
            <div className="space-y-2">
              {apiKeys.map((key) => (
                <div
                  key={key.id}
                  className="flex items-center justify-between rounded-md border p-3"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium">{key.label}</p>
                      <Badge
                        variant={
                          key.testStatus === "success"
                            ? "default"
                            : key.testStatus === "failed"
                            ? "destructive"
                            : key.testStatus === "disabled"
                            ? "secondary"
                            : "outline"
                        }
                        className="text-xs"
                      >
                        {key.testStatus === "not_tested"
                          ? "Not tested"
                          : key.testStatus}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {key.authHeaderName} · {key.keyPreview}
                      {key.lastTestedAt && (
                        <span className="ml-2">
                          Last tested: {new Date(key.lastTestedAt).toLocaleString()}
                        </span>
                      )}
                    </p>
                    {key.testErrorMessage && (
                      <p className="text-xs text-destructive mt-1">
                        {key.testErrorMessage}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={key.isActive}
                      onCheckedChange={() => onToggleKey(key.id, !key.isActive)}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onTestConnection(key.id)}
                    >
                      Test
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onEditKey(key.id)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => onDeleteKey(key.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
