import { Badge } from "@/components/ui/badge";

interface CapabilityBadgesProps {
  supportsVision?: boolean;
  supportsTools?: boolean;
  supportsJson?: boolean;
  supportsStreaming?: boolean;
}

export function CapabilityBadges({
  supportsVision,
  supportsTools,
  supportsJson,
  supportsStreaming,
}: CapabilityBadgesProps) {
  return (
    <div className="flex flex-wrap gap-1">
      {supportsVision && (
        <Badge variant="secondary" className="text-xs">
          Vision
        </Badge>
      )}
      {supportsTools && (
        <Badge variant="secondary" className="text-xs">
          Tools
        </Badge>
      )}
      {supportsJson && (
        <Badge variant="secondary" className="text-xs">
          JSON
        </Badge>
      )}
      {supportsStreaming && (
        <Badge variant="secondary" className="text-xs">
          Streaming
        </Badge>
      )}
    </div>
  );
}
