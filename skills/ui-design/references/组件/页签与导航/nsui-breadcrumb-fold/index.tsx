// Source: https://design.helpmarq.com/components/breadcrumb-fold | License: MIT (nikolas-sapa/ns-ui)
// Ported: scoped --nsui-bf-muted / --nsui-bf-accent CSS vars in nsui-breadcrumb-fold.css, added inset-x-0 on fold-line wrapper so the 3 vertical pleats space at 25%/50%/75%, added interactive depth navigation & width variants.
"use client";

import { useState } from "react";
import { RotateCcwIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { BellowsCrumb, type BellowsCrumbItem } from "./breadcrumb-fold";
import "./nsui-breadcrumb-fold.css";

const FULL_TRAIL: BellowsCrumbItem[] = [
  { id: "workspace", label: "Workspace" },
  { id: "engineering", label: "Engineering" },
  { id: "design-system", label: "Design System" },
  { id: "navigation", label: "Navigation" },
  { id: "breadcrumbs", label: "Breadcrumbs" },
  { id: "bellows", label: "BellowsCrumb.tsx" },
];

const VARIANTS = [
  { key: "standard", label: "标准宽度 (6 级)" },
  { key: "compact", label: "紧凑宽度 (360px)" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function NsuiBreadcrumbFoldDemo() {
  const [variant, setVariant] = useState<Variant>("standard");
  const [depth, setDepth] = useState(FULL_TRAIL.length);

  const items = FULL_TRAIL.slice(0, depth);
  const current = items[items.length - 1];
  const nextItem = FULL_TRAIL[depth];

  return (
    <div className="nsui-bf-scope mx-auto flex w-full max-w-[540px] flex-col items-center gap-5">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div
        className={`w-full rounded-xl border bg-background p-4 shadow-xs transition-[max-width] duration-300 ${
          variant === "compact" ? "max-w-[360px]" : "max-w-[540px]"
        }`}
      >
        <BellowsCrumb
          items={items}
          onNavigate={(_, index) => setDepth(index + 1)}
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
          <span>
            悬停或 Tab 聚焦任意折叠窄片可平滑展开 · 当前：
            <strong className="font-medium text-foreground">{current.label}</strong>
          </span>
          <div className="flex items-center gap-2">
            {nextItem && (
              <button
                type="button"
                onClick={() => setDepth((d) => Math.min(FULL_TRAIL.length, d + 1))}
                className="cursor-pointer rounded-md border bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground transition-colors hover:bg-accent"
              >
                进入 {nextItem.label} →
              </button>
            )}
            {depth < FULL_TRAIL.length && (
              <button
                type="button"
                onClick={() => setDepth(FULL_TRAIL.length)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <RotateCcwIcon className="size-3.5" />
                重置 6 级
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
