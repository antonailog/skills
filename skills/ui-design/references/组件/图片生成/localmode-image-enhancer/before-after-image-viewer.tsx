import * as React from "react";
import { cn } from "@/lib/utils";

const CHECKERBOARD_STYLE: React.CSSProperties = {
  backgroundImage:
    "linear-gradient(45deg, hsl(0 0% 80% / 0.6) 25%, transparent 25%), linear-gradient(-45deg, hsl(0 0% 80% / 0.6) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, hsl(0 0% 80% / 0.6) 75%), linear-gradient(-45deg, transparent 75%, hsl(0 0% 80% / 0.6) 75%)",
  backgroundSize: "16px 16px",
  backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0",
};

export interface BeforeAfterImageViewerProps {
  originalSrc: string;
  processedSrc?: string;
  mode?: "grid" | "toggle";
  originalLabel?: string;
  processedLabel?: string;
  checkerboard?: boolean;
  alt?: string;
  originalAlt?: string;
  resultAlt?: string;
  className?: string;
}

function Panel({
  src,
  label,
  active,
  checkerboard,
  alt,
}: {
  src: string;
  label: string;
  active: boolean;
  checkerboard: boolean;
  alt: string;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg border border-border bg-card transition-shadow",
        active && "ring-1 ring-primary",
      )}
    >
      <div
        className="flex items-center justify-center"
        style={checkerboard ? CHECKERBOARD_STYLE : undefined}
      >
        <img src={src} alt={alt} className="max-h-80 w-full object-contain" />
      </div>
      <span className="absolute left-2 top-2 rounded-full bg-background/80 px-2 py-0.5 text-xs font-medium text-foreground backdrop-blur-sm">
        {label}
      </span>
    </div>
  );
}

export function BeforeAfterImageViewer({
  originalSrc,
  processedSrc,
  mode = "grid",
  originalLabel = "Original",
  processedLabel = "Enhanced",
  checkerboard = true,
  alt = "",
  originalAlt,
  resultAlt,
  className,
}: BeforeAfterImageViewerProps) {
  const [showProcessed, setShowProcessed] = React.useState(true);
  const hasProcessed = Boolean(processedSrc);
  const panelId = React.useId();

  const resolvedOriginalAlt =
    originalAlt ?? (alt ? `${originalLabel}: ${alt}` : alt);
  const resolvedResultAlt =
    resultAlt ?? (alt ? `${processedLabel}: ${alt}` : alt);

  if (mode === "toggle") {
    const showingResult = hasProcessed && showProcessed;
    const activeSrc = showingResult ? processedSrc! : originalSrc;

    const tabProps = (selected: boolean, onSelect: () => void) => ({
      type: "button" as const,
      role: "tab",
      "aria-selected": selected,
      "aria-controls": panelId,
      tabIndex: selected ? 0 : -1,
      onClick: onSelect,
      onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        setShowProcessed((current) => !current);
      },
      className: cn(
        "cursor-pointer rounded-md px-3 py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        selected
          ? "bg-background text-foreground shadow-sm"
          : "text-muted-foreground hover:text-foreground",
      ),
    });

    return (
      <div className={cn("space-y-3", className)}>
        <div
          id={panelId}
          role={hasProcessed ? "tabpanel" : undefined}
          aria-label={
            hasProcessed
              ? showingResult
                ? processedLabel
                : originalLabel
              : undefined
          }
          className="relative flex items-center justify-center overflow-hidden rounded-lg border border-border bg-card"
          style={showingResult && checkerboard ? CHECKERBOARD_STYLE : undefined}
        >
          <img
            src={activeSrc}
            alt={showingResult ? resolvedResultAlt : resolvedOriginalAlt}
            className="max-h-96 w-full object-contain"
          />
        </div>

        {hasProcessed && (
          <div
            role="tablist"
            aria-label="Compare original and result"
            className="inline-flex rounded-lg border border-border bg-muted p-1"
          >
            <button
              {...tabProps(!showProcessed, () => setShowProcessed(false))}
            >
              {originalLabel}
            </button>
            <button {...tabProps(showProcessed, () => setShowProcessed(true))}>
              {processedLabel}
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={cn("@container", className)}>
      <div className="grid gap-4 @md:grid-cols-2">
        <Panel
          src={originalSrc}
          label={originalLabel}
          active={false}
          checkerboard={false}
          alt={resolvedOriginalAlt}
        />
        {hasProcessed && (
          <Panel
            src={processedSrc!}
            label={processedLabel}
            active
            checkerboard={checkerboard}
            alt={resolvedResultAlt}
          />
        )}
      </div>
    </div>
  );
}

export default BeforeAfterImageViewer;
