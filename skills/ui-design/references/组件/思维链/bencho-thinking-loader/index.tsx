// 自建仿制：参考 https://bencho.dev/blocks/thinking-loader，不是原作代码
// 根据参考截图与原站文档说明自行实现：8 射线旋转光芒、步骤标签向上滚动替换、扫光开关、可调单步时长、完成打勾与点击展开步骤列表。

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  ThinkingLoader,
  type LoaderStatus,
  type LoaderStep,
} from "./thinking-loader";
import "./bencho-thinking-loader.css";

const VARIANTS = [
  { key: "running", label: "进行中" },
  { key: "idle", label: "静止态" },
  { key: "done", label: "已完成" },
] as const;

const STEP_DURATIONS = [1000, 2000, 3000] as const;

const STEPS: LoaderStep[] = [
  {
    id: "understand",
    label: "Understanding your team size",
    detail: "Scoping CRM picks for teams under 20 seats",
  },
  {
    id: "search",
    label: "Searching CRM benchmarks",
    detail: "Querying 2026 reviews across G2 and Capterra",
  },
  {
    id: "reading",
    label: "Reading 12 sources",
    detail: "Comparing Attio, HubSpot, Pipedrive, and Folk",
  },
  {
    id: "pricing",
    label: "Comparing pricing tiers",
    detail: "Checking per-seat costs and automation limits",
  },
  {
    id: "draft",
    label: "Drafting recommendation",
    detail: "Ranking top options by onboarding speed",
  },
];

export default function Demo() {
  const [mode, setMode] = useState<LoaderStatus>("running");
  const [shine, setShine] = useState(true);
  const [stepMs, setStepMs] = useState<number>(2000);
  const [replayKey, setReplayKey] = useState(0);

  return (
    <div className="flex w-full flex-col gap-3">
      {/* 顶部控制条：状态切换 + 原站同款 Shine / Step 参数 + 重放 */}
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={mode}
          onChange={(next) => {
            setMode(next);
            setReplayKey((k) => k + 1);
          }}
        />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            role="switch"
            aria-checked={shine}
            onClick={() => setShine((v) => !v)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition-colors",
              shine
                ? "border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900"
                : "border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            Shine {shine ? "开" : "关"}
          </button>

          <div
            role="group"
            aria-label="单步时长"
            className="inline-flex items-center rounded-md border border-border bg-background p-0.5 text-xs"
          >
            {STEP_DURATIONS.map((ms) => (
              <button
                key={ms}
                type="button"
                onClick={() => {
                  setStepMs(ms);
                  if (mode === "running") setReplayKey((k) => k + 1);
                }}
                className={cn(
                  "cursor-pointer rounded px-2 py-0.5 tabular-nums transition-colors",
                  stepMs === ms
                    ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {ms / 1000}s
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setMode("running");
              setReplayKey((k) => k + 1);
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <RotateCcw className="size-3.5" />
            重放
          </button>
        </div>
      </div>

      {/* 演示舞台：复刻原站浅灰简洁聊天气泡 + 状态胶囊 */}
      <div className="flex min-h-[300px] w-full items-start justify-center rounded-xl border border-border bg-[#f4f4f5] px-6 py-10 dark:bg-neutral-950">
        <div className="flex w-full max-w-[360px] flex-col gap-5">
          {/* 用户提问气泡（右对齐） */}
          <div className="flex justify-end">
            <div className="rounded-full bg-[#e4e4e7] px-4 py-2 text-[14px] leading-snug text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100">
              Best CRM for a small team?
            </div>
          </div>

          {/* 思考状态胶囊（左对齐，可点开步骤） */}
          <ThinkingLoader
            steps={STEPS}
            stepDuration={stepMs}
            shine={shine}
            initialStatus={mode}
            replayKey={replayKey}
          />
        </div>
      </div>
    </div>
  );
}
