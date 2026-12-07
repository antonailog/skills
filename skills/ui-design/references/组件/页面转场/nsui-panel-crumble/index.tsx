// 来源：https://design.helpmarq.com/components/transition-panel-crumble （registry transition-panel-crumble.json），许可证 MIT（nikolas-sapa/ns-ui）
// 移植：原样保留 ScreePour 的 Verlet 物理沙漏粒子坍塌重组转场（匹配区域弹簧漏斗汇流 + 离场区域重力散落 + 边缘柔化 + 即时可访问 DOM 切换）；
// 适配 Tailwind v4 oklch() 变量解析与局部 --nsui-panel-crumble-* 语义色，放入 1500x560 迷你仪表盘应用框并支持颗粒预算切换。

import { useCallback, useRef, useState } from "react";
import { Activity, BarChart3, Layers, RotateCcw, Users } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { ScreePour } from "./transition-panel-crumble";
import "./crumble.css";

type BudgetKey = "2400" | "3800" | "1000";

const BUDGET_PRESETS: readonly { key: BudgetKey; label: string }[] = [
  { key: "2400", label: "2,400 Grains (Default)" },
  { key: "3800", label: "3,800 Grains (Dense)" },
  { key: "1000", label: "1,000 Grains (Light)" },
];

export default function NsuiPanelCrumbleDemo() {
  const [budget, setBudget] = useState<BudgetKey>("2400");
  const [view, setView] = useState<"overview" | "detail">("overview");
  const [phase, setPhase] = useState<"idle" | "pouring">("idle");
  const toggleRef = useRef<(() => void) | null>(null);

  const handleViewChange = useCallback(
    (nextView: "overview" | "detail", nextPhase: "idle" | "pouring") => {
      setView(nextView);
      setPhase(nextPhase);
    },
    [],
  );

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={BUDGET_PRESETS}
          value={budget}
          onChange={setBudget}
        />
        <button
          type="button"
          onClick={() => toggleRef.current?.()}
          disabled={phase === "pouring"}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-xs font-medium text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RotateCcw className="size-3.5" />
          {view === "overview" ? "Crumble to Detail" : "Crumble to Overview"}
        </button>
      </div>

      {/* 1500x560 Mini-App Frame */}
      <div className="relative flex h-[560px] w-full overflow-hidden rounded-xl border bg-background text-foreground shadow-sm">
        {/* Dashboard left sidebar */}
        <aside className="hidden w-56 shrink-0 flex-col justify-between border-r bg-muted/20 p-4 md:flex">
          <div>
            <div className="mb-5 flex items-center gap-2 px-2">
              <div className="flex size-7 items-center justify-center rounded-md bg-foreground text-xs font-semibold text-background">
                NS
              </div>
              <div>
                <div className="text-xs font-semibold leading-none">
                  Telemetry
                </div>
                <div className="mt-1 font-mono text-[10px] text-muted-foreground">
                  ScreePour · Verlet
                </div>
              </div>
            </div>
            <div className="space-y-1 text-xs">
              <button
                type="button"
                onClick={() => {
                  if (view !== "overview") toggleRef.current?.();
                }}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-left font-medium transition-colors",
                  view === "overview"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <BarChart3 className="size-3.5" />
                Overview
              </button>
              <button
                type="button"
                onClick={() => {
                  if (view !== "detail") toggleRef.current?.();
                }}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-left font-medium transition-colors",
                  view === "detail"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Activity className="size-3.5" />
                Sessions detail
              </button>
              <div className="flex items-center gap-2 rounded-md px-2.5 py-2 text-muted-foreground/60">
                <Users className="size-3.5" />
                Cohorts
              </div>
              <div className="flex items-center gap-2 rounded-md px-2.5 py-2 text-muted-foreground/60">
                <Layers className="size-3.5" />
                Funnels
              </div>
            </div>
          </div>

          <div className="rounded-lg border bg-card p-3 font-mono text-[11px] text-muted-foreground">
            <div>duration: 900ms</div>
            <div>budget: {budget} px</div>
            <div>
              phase:{" "}
              <span className="text-foreground">
                {phase === "pouring" ? "pouring" : "idle"}
              </span>
            </div>
          </div>
        </aside>

        {/* Main workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex shrink-0 items-center justify-between border-b px-6 py-3">
            <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
              <span>Dashboard</span>
              <span>/</span>
              <span className="font-medium text-foreground">
                {view === "overview" ? "Overview" : "Sessions detail"}
              </span>
            </div>
            <span className="font-mono text-[11px] text-muted-foreground">
              Click &ldquo;View details&rdquo; or &ldquo;Back to overview&rdquo;
              inside panel
            </span>
          </header>

          <div className="flex flex-1 items-center justify-center bg-muted/15 p-6 sm:p-10">
            <ScreePour
              className="h-[390px] w-full max-w-3xl shadow-xs"
              grainBudget={Number(budget)}
              toggleRef={toggleRef}
              onViewChange={handleViewChange}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
