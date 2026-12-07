// 来源: https://design.helpmarq.com/components/rating-stamp | 许可证: MIT (nikolas-sapa/ns-ui, Copyright (c) 2026 Nikolas Sapalidis)
// 移植说明: 保留 ChopPress 完整无依赖物理落印、扩散印痕环、右向左 30ms 错峰退墨与 ARIA radiogroup 逻辑；将内联 <style> 拆为带 nsui-rating-stamp- 前缀的 rating-stamp.css，并按 registry cssVars 定义 --nsui-rating-stamp-muted / --nsui-rating-stamp-accent

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ChopPress } from "./rating-stamp";

const VARIANTS = [
  { key: "interactive", label: "印章打分" },
  { key: "sizes", label: "尺寸与档位" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

const PRIORITY_NAMES = ["Low", "Moderate", "Standard", "High", "Critical"];

export default function NsuiRatingStampDemo() {
  const [variant, setVariant] = useState<VariantKey>("interactive");
  const [priority, setPriority] = useState(3);
  const [smallVal, setSmallVal] = useState(2);
  const [largeVal, setLargeVal] = useState(4);
  const [wideVal, setWideVal] = useState(5);

  return (
    <div className="nsui-rating-stamp-scope flex w-full max-w-md flex-col items-center gap-5">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "interactive" ? (
        <div className="flex w-full flex-col items-center gap-5 rounded-xl border border-border bg-card px-6 py-6 shadow-xs">
          <div className="flex w-full items-center justify-between text-xs">
            <span className="font-medium tracking-wide text-muted-foreground uppercase">
              Priority
            </span>
            <span className="font-mono text-foreground tabular-nums">
              {priority > 0 ? `${priority} / 5 · ${PRIORITY_NAMES[priority - 1]}` : "Unstamped"}
            </span>
          </div>

          <ChopPress
            label="Priority"
            value={priority}
            onValueChange={setPriority}
            levelNames={PRIORITY_NAMES}
            size="lg"
          />

          <div className="flex w-full items-center justify-between border-t border-border pt-3.5 text-xs text-muted-foreground">
            <span>悬停虚线预告 · 降分右向左退墨</span>
            <button
              type="button"
              onClick={() => setPriority(0)}
              className="cursor-pointer rounded-md border border-border px-2 py-1 text-foreground transition-colors hover:bg-accent"
            >
              清空印记
            </button>
          </div>
        </div>
      ) : (
        <div className="flex w-full flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs text-muted-foreground">Small (26px)</span>
            <ChopPress
              label="Small stamp rating"
              value={smallVal}
              onValueChange={setSmallVal}
              size="sm"
            />
          </div>
          <div className="h-px bg-border" />
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs text-muted-foreground">Large (42px)</span>
            <ChopPress
              label="Large stamp rating"
              value={largeVal}
              onValueChange={setLargeVal}
              size="lg"
            />
          </div>
          <div className="h-px bg-border" />
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>7 档量程 (max=7)</span>
              <span className="font-mono text-foreground tabular-nums">{wideVal} / 7</span>
            </div>
            <ChopPress
              label="Seven level stamp rating"
              max={7}
              value={wideVal}
              onValueChange={setWideVal}
              size="md"
            />
          </div>
        </div>
      )}
    </div>
  );
}
