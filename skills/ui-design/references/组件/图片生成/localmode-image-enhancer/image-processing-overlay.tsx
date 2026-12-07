import * as React from "react";
import { Loader2, ScanLine, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ImageProcessingOverlayProps {
  processing: boolean;
  status?: string;
  detail?: string;
  variant?: "spinner" | "scan";
  icon?: React.ReactNode;
  onCancel?: () => void;
  cancelLabel?: string;
  className?: string;
}

export function ImageProcessingOverlay({
  processing,
  status = "Processing image…",
  detail,
  variant = "spinner",
  icon,
  onCancel,
  cancelLabel = "Cancel",
  className,
}: ImageProcessingOverlayProps) {
  if (!processing) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-[inherit] bg-background/70 px-4 backdrop-blur-sm",
        className,
      )}
    >
      {variant === "scan" && (
        <>
          <div
            className="localmode-image-enhancer-scan-grid pointer-events-none absolute inset-0 opacity-20 motion-reduce:hidden"
            style={{
              backgroundImage:
                "linear-gradient(to right, var(--primary, currentColor) 1px, transparent 1px), linear-gradient(to bottom, var(--primary, currentColor) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
              color: "var(--primary)",
            }}
            aria-hidden="true"
          />
          <div
            className="localmode-image-enhancer-scan-sweep pointer-events-none absolute inset-x-0 top-0 h-px bg-primary shadow-[0_0_12px_2px_var(--primary)] motion-reduce:hidden"
            aria-hidden="true"
          />
        </>
      )}

      <div className="relative flex size-12 items-center justify-center">
        <Loader2
          className="absolute size-12 animate-spin text-primary/60 motion-reduce:animate-none"
          aria-hidden="true"
        />
        <span className="text-primary" aria-hidden="true">
          {icon ?? <ScanLine className="size-5" />}
        </span>
      </div>

      <div className="max-w-sm space-y-0.5 text-center">
        <p className="text-sm font-medium text-foreground">{status}</p>
        {detail && <p className="text-xs text-muted-foreground">{detail}</p>}
      </div>

      {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <X className="size-3" aria-hidden="true" />
          {cancelLabel}
        </button>
      )}
    </div>
  );
}

export default ImageProcessingOverlay;
