"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { sendMessage } from "./actions";
import { Slider } from "@/components/ui/slider";

interface ProviderOption {
  id: string;
  name: string;
  models: { id: string; modelId: string; displayName: string }[];
}

interface AgentOption {
  id: string;
  name: string;
  providerId: string;
  modelId: string;
  systemPrompt: string;
  temperature: number | null;
  maxTokens: number | null;
}

interface PlaygroundClientProps {
  providers: ProviderOption[];
  agents: AgentOption[];
}

export function PlaygroundClient({ providers, agents }: PlaygroundClientProps) {
  const [providerId, setProviderId] = React.useState("");
  const [modelId, setModelId] = React.useState("");
  const [agentId, setAgentId] = React.useState("");
  const [systemPrompt, setSystemPrompt] = React.useState("");
  const [temperature, setTemperature] = React.useState(0.7);
  const [maxTokens, setMaxTokens] = React.useState<number | undefined>(2048);
  const [userMessage, setUserMessage] = React.useState("");
  const [response, setResponse] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [metrics, setMetrics] = React.useState<{
    latencyMs: number;
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
    usedFallback: boolean;
  } | null>(null);

  const selectedProvider = providers.find((p) => p.id === providerId);

  const handleAgentChange = (id: string) => {
    setAgentId(id);
    const agent = agents.find((a) => a.id === id);
    if (agent) {
      setProviderId(agent.providerId);
      setModelId(agent.modelId);
      setSystemPrompt(agent.systemPrompt);
      if (agent.temperature !== null) {
        setTemperature(agent.temperature);
      }
      if (agent.maxTokens !== null) {
        setMaxTokens(agent.maxTokens);
      }
    } else {
      setProviderId("");
      setModelId("");
      setSystemPrompt("");
      setTemperature(0.7);
      setMaxTokens(2048);
    }
  };

  const handleProviderChange = (id: string) => {
    setProviderId(id);
    setModelId("");
  };

  const handleSend = async () => {
    if (!providerId || !modelId || !userMessage.trim()) return;

    setLoading(true);
    setError(null);
    setResponse(null);
    setMetrics(null);

    const messages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [];
    if (systemPrompt.trim()) {
      messages.push({ role: "system", content: systemPrompt.trim() });
    }
    messages.push({ role: "user", content: userMessage.trim() });

    try {
      const result = await sendMessage({
        providerId,
        modelId,
        agentTemplateId: agentId || undefined,
        messages,
        temperature,
        maxTokens: maxTokens || undefined,
      });
      setResponse(result.content);
      setMetrics({
        latencyMs: result.latencyMs,
        promptTokens: result.promptTokens ?? undefined,
        completionTokens: result.completionTokens ?? undefined,
        totalTokens: result.totalTokens ?? undefined,
        usedFallback: result.usedFallback,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Playground</h2>
        <p className="text-muted-foreground">
          Send messages to AI models and test your configurations.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        {/* Configuration panel */}
        <div className="space-y-4 rounded-lg border bg-card p-4">
          <div className="space-y-2">
            <Label htmlFor="agent">Agent Template (optional)</Label>
            <Select value={agentId} onValueChange={handleAgentChange}>
              <SelectTrigger id="agent">
                <SelectValue placeholder="Select agent" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">None</SelectItem>
                {agents.map((agent) => (
                  <SelectItem key={agent.id} value={agent.id}>
                    {agent.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="provider">Provider</Label>
            <Select value={providerId} onValueChange={handleProviderChange}>
              <SelectTrigger id="provider">
                <SelectValue placeholder="Select provider" />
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

          <div className="space-y-2">
            <Label htmlFor="model">Model</Label>
            <Select value={modelId} onValueChange={setModelId} disabled={!selectedProvider}>
              <SelectTrigger id="model">
                <SelectValue placeholder="Select model" />
              </SelectTrigger>
              <SelectContent>
                {selectedProvider?.models.map((model) => (
                  <SelectItem key={model.id} value={model.id}>
                    {model.displayName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="systemPrompt">System Prompt</Label>
            <Textarea
              id="systemPrompt"
              rows={4}
              placeholder="You are a helpful assistant..."
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="temperature">Temperature</Label>
              <span className="text-sm text-muted-foreground">{temperature}</span>
            </div>
            <Slider
              id="temperature"
              min={0}
              max={2}
              step={0.1}
              value={[temperature]}
              onValueChange={(v: number[]) => setTemperature(v[0])}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="maxTokens">Max Tokens</Label>
            <Input
              id="maxTokens"
              type="number"
              min={1}
              value={maxTokens ?? ""}
              onChange={(e) =>
                setMaxTokens(e.target.value ? parseInt(e.target.value, 10) : undefined)
              }
            />
          </div>
        </div>

        {/* Chat panel */}
        <div className="flex flex-col gap-4 rounded-lg border bg-card p-4">
          <div className="flex-1 space-y-4">
            <Textarea
              placeholder="Type your message here..."
              rows={6}
              value={userMessage}
              onChange={(e) => setUserMessage(e.target.value)}
            />

            <Button
              onClick={handleSend}
              disabled={loading || !providerId || !modelId || !userMessage.trim()}
              className="w-full"
            >
              {loading ? "Sending..." : "Send"}
            </Button>

            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            {response && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">Response</Badge>
                  {metrics?.usedFallback && (
                    <Badge variant="secondary">Fallback used</Badge>
                  )}
                </div>
                <div className="rounded-md bg-muted p-3 whitespace-pre-wrap text-sm">
                  {response}
                </div>
              </div>
            )}

            {metrics && (
              <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                <Badge variant="outline">Latency: {metrics.latencyMs}ms</Badge>
                {metrics.promptTokens !== undefined && (
                  <Badge variant="outline">
                    Prompt: {metrics.promptTokens} tokens
                  </Badge>
                )}
                {metrics.completionTokens !== undefined && (
                  <Badge variant="outline">
                    Completion: {metrics.completionTokens} tokens
                  </Badge>
                )}
                {metrics.totalTokens !== undefined && (
                  <Badge variant="outline">
                    Total: {metrics.totalTokens} tokens
                  </Badge>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
