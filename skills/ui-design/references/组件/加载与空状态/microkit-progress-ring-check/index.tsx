// 来源：https://microkit.co/components/progress-ring-check | 许可证：MIT（henriquegpb/microkit 仓库 LICENSE）
// 移植说明：完整保留 ProgressRingCheck 单体与 ProgressRingCheckList 列表容器；将内联 keyframes 抽离为 mprc-breathe 放进独立 CSS，并将 light-dark() 改为适配页面 html.dark 的 Tailwind 深浅色类。

import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import {
  ProgressRingCheck,
  ProgressRingCheckList,
  type ProgressRingCheckStatus,
} from "./progress-ring-check";

const VARIANTS = [
  { key: "list", label: "任务列表（官方演示）" },
  { key: "lifecycle", label: "全状态与进度闭环" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

const STATUS_OPTIONS: { key: ProgressRingCheckStatus; label: string }[] = [
  { key: "pending", label: "Pending" },
  { key: "running", label: "Running" },
  { key: "done", label: "Done" },
  { key: "failed", label: "Failed" },
  { key: "cancelled", label: "Cancelled" },
];

export default function MicrokitProgressRingCheckDemo() {
  const [variant, setVariant] = useState<VariantKey>("list");
  const [runKey, setRunKey] = useState(0);

  // Lifecycle playground state
  const [status, setStatus] = useState<ProgressRingCheckStatus>("running");
  const [useDeterminate, setUseDeterminate] = useState(false);
  const [progress, setProgress] = useState(0.62);
  const [autoRunning, setAutoRunning] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearAuto = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setAutoRunning(false);
  };

  useEffect(() => clearAuto, []);

  const runFullLifecycle = () => {
    clearAuto();
    setAutoRunning(true);
    setStatus("pending");
    setUseDeterminate(false);
    setProgress(0);

    const schedule = (fn: () => void, ms: number) => {
      timersRef.current.push(window.setTimeout(fn, ms));
    };

    schedule(() => {
      setStatus("running");
      setUseDeterminate(false);
    }, 550);

    schedule(() => {
      setUseDeterminate(true);
      setProgress(0.25);
    }, 1500);

    schedule(() => setProgress(0.58), 2050);
    schedule(() => setProgress(0.86), 2550);
    schedule(() => setProgress(1), 3050);

    schedule(() => {
      setStatus("done");
      setAutoRunning(false);
    }, 3450);
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="w-full max-w-[460px] rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-xs">
        {variant === "list" ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <p className="text-sm font-medium text-foreground">Tasks</p>
                <p className="text-xs text-muted-foreground">
                  点击任意任务推进状态：pending → running → done → failed → cancelled
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="h-7 shrink-0 gap-1 px-2.5 text-xs"
                onClick={() => setRunKey((k) => k + 1)}
              >
                <RotateCcw className="size-3.5" />
                重放
              </Button>
            </div>
            <ProgressRingCheckList runKey={runKey} />
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {/* Large preview stage */}
            <div className="flex min-h-[112px] flex-col items-center justify-center gap-3 rounded-xl border border-border bg-muted/25 p-5">
              <ProgressRingCheck
                status={status}
                progress={status === "running" && useDeterminate ? progress : undefined}
                label={
                  status === "pending"
                    ? "Waiting to start"
                    : status === "running"
                      ? useDeterminate
                        ? `Uploading assets (${Math.round(progress * 100)}%)`
                        : "Connecting to worker…"
                      : status === "done"
                        ? "Deployment complete"
                        : status === "failed"
                          ? "Build check failed"
                          : "Task cancelled"
                }
                size={32}
                strokeWidth={2}
                fontSize={16}
              />
            </div>

            {/* Status switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {STATUS_OPTIONS.map((opt) => (
                  <Button
                    key={opt.key}
                    size="sm"
                    variant={status === opt.key ? "default" : "outline"}
                    className="h-7 px-2.5 text-xs"
                    onClick={() => {
                      clearAuto();
                      setStatus(opt.key);
                    }}
                  >
                    {opt.label}
                  </Button>
                ))}
              </div>
              <Button
                size="sm"
                variant="secondary"
                className="h-7 gap-1 px-2.5 text-xs"
                disabled={autoRunning}
                onClick={runFullLifecycle}
              >
                <Play className="size-3" />
                {autoRunning ? "演示中…" : "播完整闭环"}
              </Button>
            </div>

            {/* Determinate mode controls */}
            <div className="flex flex-col gap-2.5 border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Running 模式</span>
                <div className="flex items-center gap-1">
                  <Button
                    size="sm"
                    variant={!useDeterminate ? "default" : "ghost"}
                    className="h-6 px-2 text-[11px]"
                    onClick={() => {
                      clearAuto();
                      setStatus("running");
                      setUseDeterminate(false);
                    }}
                  >
                    旋转弧（indeterminate）
                  </Button>
                  <Button
                    size="sm"
                    variant={useDeterminate ? "default" : "ghost"}
                    className="h-6 px-2 text-[11px]"
                    onClick={() => {
                      clearAuto();
                      setStatus("running");
                      setUseDeterminate(true);
                    }}
                  >
                    百分比填充
                  </Button>
                </div>
              </div>
              <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                <span className="flex justify-between">
                  <span>真实进度 progress</span>
                  <span className="font-mono text-foreground tabular-nums">
                    {Math.round(progress * 100)}%
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(progress * 100)}
                  onChange={(e) => {
                    clearAuto();
                    setStatus("running");
                    setUseDeterminate(true);
                    setProgress(Number(e.target.value) / 100);
                  }}
                  className="w-full accent-neutral-900 dark:accent-neutral-100"
                />
              </label>
            </div>

            {/* All 5 states side-by-side */}
            <div className="flex flex-wrap items-center justify-around gap-3 border-t border-border pt-4">
              {STATUS_OPTIONS.map((opt) => (
                <div key={opt.key} className="flex flex-col items-center gap-1.5">
                  <ProgressRingCheck status={opt.key} size={24} />
                  <span className="text-[10px] text-muted-foreground">{opt.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
