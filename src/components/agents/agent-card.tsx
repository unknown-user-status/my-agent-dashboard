"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Pencil, Trash2, Bot, Sparkles } from "lucide-react";

interface AgentCardProps {
  id: string;
  name: string;
  description: string | null;
  providerName: string;
  modelDisplayName: string;
  systemPrompt: string;
  temperature: number | null;
  maxTokens: number | null;
  fallbackProviderName: string | null;
  fallbackModelDisplayName: string | null;
  isActive: boolean;
  onToggle: (id: string, active: boolean) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export function AgentCard({
  id,
  name,
  description,
  providerName,
  modelDisplayName,
  systemPrompt,
  temperature,
  maxTokens,
  fallbackProviderName,
  fallbackModelDisplayName,
  isActive,
  onToggle,
  onEdit,
  onDelete,
}: AgentCardProps) {
  return (
    <Card className={isActive ? "" : "opacity-70"}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">{name}</CardTitle>
              <Badge variant={isActive ? "default" : "secondary"}>
                {isActive ? "Active" : "Inactive"}
              </Badge>
            </div>
            {description && (
              <CardDescription>{description}</CardDescription>
            )}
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
      <CardContent className="space-y-3 pt-0">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Badge variant="outline">{providerName}</Badge>
          <Badge variant="outline">{modelDisplayName}</Badge>
          {temperature !== null && (
            <Badge variant="outline">Temp {temperature}</Badge>
          )}
          {maxTokens !== null && (
            <Badge variant="outline">Max {maxTokens}</Badge>
          )}
          {fallbackProviderName && fallbackModelDisplayName && (
            <Badge variant="secondary" className="gap-1">
              <Sparkles className="h-3 w-3" />
              Fallback: {fallbackProviderName} / {fallbackModelDisplayName}
            </Badge>
          )}
        </div>
        <div className="rounded-md bg-muted p-3">
          <p className="text-xs font-medium text-muted-foreground mb-1">
            System Prompt
          </p>
          <p className="text-sm text-muted-foreground line-clamp-3 whitespace-pre-wrap">
            {systemPrompt || "No system prompt set."}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
