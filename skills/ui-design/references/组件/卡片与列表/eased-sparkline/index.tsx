// 来源：https://eased.dev/components/sparkline （easedui/ui） · 许可证：MIT
// 移植：完整保留 Sparkline 原语（左向右描边入场、切换周期时的 monotone 路径平滑变形、末端圆环点、可擦洗准星与自动钳位读数气泡）及官方 Product Health 产品健康统计卡（主曲线 + 4 行极性着色指标）；Eased 内部未随包抓取的 chart-core / DemoFrame / Segmented / NumberRoll（复用已装 @number-flow/react）均就地等价实现，CSS tokens 统一加 --es- 前缀收窄在 .eased-sparkline-root。
"use client";

import NumberFlow from "@number-flow/react";
import { RotateCcw } from "lucide-react";
import { motion } from "motion/react";
import { useId, useMemo, useState, type ReactNode } from "react";
import { chartColor, snappy, useSafeReducedMotion } from "./chart-core";
import { Sparkline } from "./sparkline";
import "./eased-sparkline.css";

type Range = "7d" | "30d" | "90d";
const DAYS: Record<Range, number> = { "7d": 7, "30d": 30, "90d": 90 };
const RANGES = [
  { value: "7d", label: "7D" },
  { value: "30d", label: "30D" },
  { value: "90d", label: "90D" },
] as const;

function walk(seed: number, count: number, start: number, drift: number, noise: number) {
  let s = seed;
  const rand = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const out: number[] = [];
  let v = start;
  for (let i = 0; i < 90; i++) {
    v = Math.max(start * 0.3, v * (1 + drift + (rand() - 0.5) * noise));
    out.push(v);
  }
  return out.slice(90 - count);
}

const METRICS = [
  { name: "Signups", seed: 7, start: 410, drift: 0.006, noise: 0.16, fmt: { maximumFractionDigits: 0 } },
  { name: "Activation", seed: 21, start: 38, drift: 0.001, noise: 0.05, fmt: { maximumFractionDigits: 1 }, unit: "%" },
  { name: "Churned", seed: 5, start: 31, drift: -0.003, noise: 0.22, fmt: { maximumFractionDigits: 0 } },
  { name: "p95 latency", seed: 13, start: 182, drift: 0.002, noise: 0.08, fmt: { maximumFractionDigits: 0 }, unit: " ms" },
] as const;

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const TODAY = new Date(2026, 9, 17);
const dateOf = (i: number, n: number) => day.format(new Date(TODAY.getTime() - (n - 1 - i) * 86_400_000));

function Segmented<T extends string>({
  options,
  value,
  onValueChange,
  "aria-label": ariaLabel,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onValueChange: (value: T) => void;
  "aria-label": string;
}) {
  const id = useId();
  const reduced = useSafeReducedMotion();

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className="inline-flex items-center rounded-[8px] bg-(--es-surface-sunken) p-0.5 shadow-[inset_0_0_0_1px_var(--es-line-subtle)]"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onValueChange(opt.value)}
            className={`eased-sparkline-focus-ring relative h-6 cursor-pointer rounded-[6px] px-2 text-xs font-medium transition-colors ${
              active
                ? "text-(--es-text)"
                : "text-(--es-text-muted) hover:text-(--es-text-secondary)"
            }`}
          >
            {active && (
              <motion.span
                layoutId={id}
                transition={reduced ? { duration: 0 } : snappy}
                className="absolute inset-0 rounded-[6px] bg-(--es-surface) shadow-(--es-shadow-resting)"
              />
            )}
            <span className="relative z-10">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function DemoFrame({
  title,
  actions,
  children,
}: {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex w-full max-w-md flex-col overflow-hidden rounded-[16px] bg-(--es-surface) text-(--es-text) shadow-(--es-shadow-resting)">
      <header className="flex items-center justify-between gap-3 border-b border-(--es-line-subtle) px-4 py-3">
        <h3 className="text-[13px] font-medium tracking-[-0.003em] text-(--es-text)">{title}</h3>
        {actions}
      </header>
      {children}
    </div>
  );
}

export default function EasedSparklineDemo() {
  const [range, setRange] = useState<Range>("30d");
  const [replayKey, setReplayKey] = useState(0);
  const [scrubIndex, setScrubIndex] = useState<number | null>(null);

  const n = DAYS[range];
  const visitors = useMemo(() => walk(3, n, 2_400, 0.004, 0.12), [n]);
  const rows = useMemo(
    () => METRICS.map((m) => ({ ...m, values: walk(m.seed, n, m.start, m.drift, m.noise) })),
    [n],
  );
  const int = useMemo(() => new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }), []);

  const displayVisitor =
    scrubIndex !== null && visitors[scrubIndex] !== undefined
      ? visitors[scrubIndex]
      : visitors[visitors.length - 1];

  return (
    <div className="eased-sparkline-root mx-auto flex w-full max-w-md flex-col items-center gap-3">
      <div className="flex w-full items-center justify-between px-1 text-xs text-muted-foreground">
        <span>划过主曲线擦洗读数 · 切换周期触发路径变形</span>
        <button
          type="button"
          onClick={() => setReplayKey((k) => k + 1)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3" />
          重放描边
        </button>
      </div>

      <DemoFrame
        title="Product health"
        actions={
          <Segmented
            aria-label="Range"
            options={RANGES}
            value={range}
            onValueChange={(next) => {
              setScrubIndex(null);
              setRange(next);
            }}
          />
        }
      >
        <div key={replayKey} className="flex min-h-0 flex-1 flex-col p-4">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex flex-col gap-0.5">
              <p className="text-[13px] text-(--es-text-muted)">
                {scrubIndex !== null ? `Daily active users · ${dateOf(scrubIndex, n)}` : "Daily active users"}
              </p>
              <p className="text-xl font-medium tracking-[-0.015em] text-(--es-text) tabular-nums">
                <NumberFlow value={Math.round(displayVisitor)} locales="en-US" />
              </p>
            </div>
            <span className="text-xs text-(--es-text-muted) tabular-nums">Last {n} days</span>
          </div>

          <Sparkline
            className="mt-8 mb-5"
            values={visitors}
            label={`Daily active users, last ${n} days`}
            height={56}
            area
            interactive
            format={(v) => int.format(v)}
            formatIndex={(i) => dateOf(i, n)}
            onActiveChange={setScrubIndex}
          />

          <ul className="mt-auto grid grid-cols-[minmax(0,1fr)_minmax(0,6rem)_5rem] items-center gap-x-4 border-t border-(--es-line-subtle) pt-1">
            {rows.map((m) => {
              const last = m.values[m.values.length - 1];
              const first = m.values[0];
              const lowerIsBetter = m.name === "Churned" || m.name === "p95 latency";
              const healthy = lowerIsBetter ? last <= first : last >= first;
              return (
                <li key={m.name} className="col-span-3 grid h-9 grid-cols-subgrid items-center">
                  <span className="truncate text-[13px] text-(--es-text-secondary)">{m.name}</span>
                  <Sparkline
                    values={m.values}
                    label={`${m.name}, last ${n} days`}
                    height={20}
                    color={healthy ? chartColor(1) : "var(--es-warning)"}
                  />
                  <span className="text-right text-[13px] font-medium text-(--es-text) tabular-nums">
                    <NumberFlow value={last} locales="en-US" format={m.fmt} />
                    {"unit" in m ? m.unit : ""}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </DemoFrame>
    </div>
  );
}
