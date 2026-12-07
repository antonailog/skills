// 来源：https://ui.elevenlabs.io/docs/components/bar-visualizer （MIT，elevenlabs/ui）
// 移植说明：原样保留 BarVisualizer、useBarAnimator、useMultibandVolume 与 demo 模拟模式，仅补充 barCount 切换时的数组长度变化检测；
// 演示区支持五种 Agent 状态切换、底部/居中对齐切换与柱数调节。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { BarVisualizer, type AgentState } from "./bar-visualizer";

const STATE_TABS: readonly { key: AgentState; label: string }[] = [
  { key: "connecting", label: "连接中" },
  { key: "initializing", label: "初始化" },
  { key: "listening", label: "聆听" },
  { key: "speaking", label: "说话" },
  { key: "thinking", label: "思考" },
];

const BAR_COUNTS = [9, 15, 24] as const;

export default function ElevenLabsBarVisualizerDemo() {
  const [state, setState] = useState<AgentState>("speaking");
  const [centerAlign, setCenterAlign] = useState(false);
  const [barCount, setBarCount] = useState<number>(15);

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-4">
      <VariantTabs
        ariaLabel="Agent 状态"
        items={STATE_TABS}
        value={state}
        onChange={setState}
      />

      <div className="w-full rounded-xl border border-border bg-card p-4 shadow-xs">
        <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "size-2 rounded-full",
                state === "speaking"
                  ? "bg-emerald-500"
                  : state === "listening"
                    ? "bg-sky-500"
                    : state === "thinking"
                      ? "bg-amber-500"
                      : "bg-neutral-400",
              )}
            />
            <span className="font-medium text-foreground">
              {STATE_TABS.find((t) => t.key === state)?.label}
            </span>
            <span className="font-mono text-[11px] opacity-75">({state})</span>
          </div>
          <span className="font-mono text-[11px] tabular-nums">
            {barCount} bars · demo
          </span>
        </div>

        <BarVisualizer
          state={state}
          barCount={barCount}
          demo
          centerAlign={centerAlign}
          minHeight={18}
          maxHeight={92}
          className="h-40 w-full"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
          <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted/50 p-0.5">
            <button
              type="button"
              onClick={() => setCenterAlign(false)}
              className={cn(
                "cursor-pointer rounded-md px-2.5 py-1 font-medium transition-colors",
                !centerAlign
                  ? "bg-background text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              底部对齐
            </button>
            <button
              type="button"
              onClick={() => setCenterAlign(true)}
              className={cn(
                "cursor-pointer rounded-md px-2.5 py-1 font-medium transition-colors",
                centerAlign
                  ? "bg-background text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              居中对称
            </button>
          </div>

          <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted/50 p-0.5">
            {BAR_COUNTS.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setBarCount(n)}
                className={cn(
                  "cursor-pointer rounded-md px-2 py-1 font-mono tabular-nums transition-colors",
                  barCount === n
                    ? "bg-background font-semibold text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
