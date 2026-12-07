// 来源: https://www.prompt-kit.com/c/text-shimmer.json | 许可证: MIT (https://github.com/ibelick/prompt-kit)
// 移植说明: 还原 prompt-kit AI 思考态扫光演示，补充周期(duration)与光带宽度(spread)调节及多状态流转。

import { useEffect, useState } from "react";
import { RotateCw, Sparkles } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { TextShimmer } from "./text-shimmer";

type Variant = "basic" | "tuning" | "flow";

const VARIANTS: readonly { key: Variant; label: string }[] = [
  { key: "basic", label: "基础扫光" },
  { key: "tuning", label: "周期与光带" },
  { key: "flow", label: "AI 思考流程" },
];

const DURATIONS = [1.8, 3, 4, 6] as const;
const SPREADS = [10, 20, 35] as const;

const AI_STEPS = [
  "Thinking...",
  "Reading repository context...",
  "Analyzing edge cases...",
  "Generating code...",
];

export default function PromptkitTextShimmerDemo() {
  const [variant, setVariant] = useState<Variant>("basic");
  const [duration, setDuration] = useState<number>(4);
  const [spread, setSpread] = useState<number>(20);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (variant !== "flow") return;
    const id = window.setInterval(() => {
      setStepIndex((i) => (i + 1) % AI_STEPS.length);
    }, 2200);
    return () => window.clearInterval(id);
  }, [variant]);

  return (
    <div className="flex w-full flex-col items-center gap-6 py-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "basic" && (
        <div className="flex min-h-32 w-full flex-col items-center justify-center gap-3 rounded-xl border border-neutral-200/80 bg-white/80 px-6 py-8 dark:border-neutral-800 dark:bg-neutral-950/60">
          <TextShimmer className="text-base">Generating code...</TextShimmer>
          <TextShimmer as="p" className="text-sm" duration={3.2}>
            正在分析上下文并起草回复...
          </TextShimmer>
        </div>
      )}

      {variant === "tuning" && (
        <div className="flex w-full flex-col items-center gap-5">
          <div className="flex min-h-32 w-full items-center justify-center rounded-xl border border-neutral-200/80 bg-white/80 px-6 py-8 dark:border-neutral-800 dark:bg-neutral-950/60">
            <TextShimmer
              className="text-lg"
              duration={duration}
              spread={spread}
            >
              Synthesizing response with live tools...
            </TextShimmer>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-neutral-500 dark:text-neutral-400">
            <div className="flex items-center gap-1.5">
              <span>duration</span>
              {DURATIONS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDuration(d)}
                  className={
                    duration === d
                      ? "cursor-pointer rounded-md bg-neutral-900 px-2 py-1 font-mono text-xs text-white dark:bg-white dark:text-neutral-900"
                      : "cursor-pointer rounded-md border border-neutral-300 bg-white px-2 py-1 font-mono text-xs text-neutral-600 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800"
                  }
                >
                  {d}s
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <span>spread</span>
              {SPREADS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpread(s)}
                  className={
                    spread === s
                      ? "cursor-pointer rounded-md bg-neutral-900 px-2 py-1 font-mono text-xs text-white dark:bg-white dark:text-neutral-900"
                      : "cursor-pointer rounded-md border border-neutral-300 bg-white px-2 py-1 font-mono text-xs text-neutral-600 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800"
                  }
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {variant === "flow" && (
        <div className="flex w-full flex-col items-center gap-4">
          <div className="flex min-h-32 w-full flex-col items-start justify-center gap-3 rounded-xl border border-neutral-200/80 bg-white/80 px-6 py-6 dark:border-neutral-800 dark:bg-neutral-950/60">
            <div className="inline-flex items-center gap-2">
              <Sparkles className="size-4 text-neutral-400" />
              <TextShimmer className="text-sm" duration={2.6} spread={22}>
                {AI_STEPS[stepIndex]}
              </TextShimmer>
            </div>
            <div className="flex w-full gap-1.5">
              {AI_STEPS.map((label, i) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setStepIndex(i)}
                  className={
                    i === stepIndex
                      ? "h-1.5 flex-1 cursor-pointer rounded-full bg-neutral-900 transition-colors dark:bg-neutral-100"
                      : "h-1.5 flex-1 cursor-pointer rounded-full bg-neutral-200 transition-colors hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700"
                  }
                  aria-label={label}
                />
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setStepIndex((i) => (i + 1) % AI_STEPS.length)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            <RotateCw className="size-3" />
            下一阶段 ({stepIndex + 1}/{AI_STEPS.length})
          </button>
        </div>
      )}
    </div>
  );
}
