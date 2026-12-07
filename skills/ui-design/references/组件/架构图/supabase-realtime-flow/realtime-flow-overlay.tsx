import { AlertTriangle, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/ui/button";

export function RealtimeFlowOverlay({
  status,
  message,
  onRetry,
}: {
  status: "syncing" | "error";
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/80 backdrop-blur-[2px]">
      {status === "syncing" ? (
        <div className="flex items-center gap-2.5 rounded-lg border bg-card px-4 py-2.5 text-xs font-medium shadow-sm">
          <Loader2 className="size-4 animate-spin text-emerald-500" />
          <span>Joining Yjs Realtime channel...</span>
        </div>
      ) : (
        <div className="flex max-w-xs flex-col items-center gap-2.5 rounded-lg border border-destructive/40 bg-card p-4 text-center shadow-sm">
          <AlertTriangle className="size-5 text-destructive" />
          <div className="text-xs font-semibold">Realtime Sync Failed</div>
          <p className="text-[11px] text-muted-foreground">
            {message || "Could not connect to realtime channel."}
          </p>
          {onRetry && (
            <Button size="sm" variant="outline" className="h-7 gap-1 text-xs" onClick={onRetry}>
              <RefreshCw className="size-3" />
              Reconnect
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
