// Source: https://ui.ssych.com/library/heat-calendar | License: MIT (savvasicevs/ssych-ui)
// Ported into 560px mini-app frame; recreated missing registryDependency SegmentedControl locally with Motion pill indicator; added VariantTabs for default Operating Account, Emerald Hue, and 16-week Count Grid plus entrance replay.

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { HeatCalendar } from "./heat-calendar";

type HeatVariant = "default" | "emerald" | "counts";

const VARIANTS = [
  { key: "default", label: "Operating Account" },
  { key: "emerald", label: "Emerald Hue" },
  { key: "counts", label: "Counts (16W)" },
] as const;

function buildActivityValues(weeks: number): number[][] {
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const n = w * 7 + d + 11;
      const v = Math.abs(Math.sin(n * 1.37) * Math.cos(n * 0.41));
      return d >= 5 ? v * 0.35 : Math.min(1, v * 1.15);
    }),
  );
}

export default function Demo() {
  const [variant, setVariant] = useState<HeatVariant>("default");
  const [replayKey, setReplayKey] = useState(0);
  const [lastSelected, setLastSelected] = useState<string | null>(null);

  const countValues = useMemo(() => buildActivityValues(16), []);

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      {/* Top control bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-6 py-3.5">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={(v) => {
            setVariant(v);
            setLastSelected(null);
          }}
          ariaLabel="Heat Calendar variants"
        />
        <Button
          variant="outline"
          size="sm"
          className="h-7 gap-1.5 text-xs"
          onClick={() => setReplayKey((k) => k + 1)}
        >
          <RotateCcw className="size-3.5" />
          Replay entrance
        </Button>
      </div>

      {/* Main showcase stage */}
      <div className="flex flex-1 flex-col items-center justify-center p-6">
        <div className="bg-card rounded-xl border p-6 shadow-xs sm:p-7">
          {variant === "default" && (
            <HeatCalendar
              key={`default-${replayKey}`}
              onSelectDay={(d) =>
                setLastSelected(
                  `${d.date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} · ${d.count} txns · $${(d.amount ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
                )
              }
            />
          )}

          {variant === "emerald" && (
            <HeatCalendar
              key={`emerald-${replayKey}`}
              color="#1a9e6a"
              account="Treasury reserve"
              accountNumber="••9014"
              defaultRange="6M"
              onSelectDay={(d) =>
                setLastSelected(
                  `${d.date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} · ${d.count} txns · $${(d.amount ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
                )
              }
            />
          )}

          {variant === "counts" && (
            <HeatCalendar
              key={`counts-${replayKey}`}
              weeks={16}
              values={countValues}
              maxCount={28}
              unit="deployments"
              account="Production pipeline"
              accountNumber="us-east-1"
              onSelectDay={(d) =>
                setLastSelected(
                  `${d.date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} · ${d.count} deployments`,
                )
              }
            />
          )}
        </div>

        <p className="text-muted-foreground mt-4 text-xs">
          {lastSelected
            ? `Pinned day: ${lastSelected}`
            : "Hover cells to preview · Click to select · Switch 3M / 6M / 1Y · Arrow keys walk days"}
        </p>
      </div>
    </div>
  );
}
