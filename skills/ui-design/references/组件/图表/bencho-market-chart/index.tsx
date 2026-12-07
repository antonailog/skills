// 自建仿制：参考 https://bencho.dev/blocks/market-chart，不是原作代码
// 还原特性：双/三选项预测市场互补折线、悬停吸附竖向 Hairline + 右侧 88% 淡出（SVG clipPath）、顶部与底部实时概率跳动、1D/1W/1M/All 周期切换、点击 Yes/No 下注实时推动曲线与成交量
import * as React from "react";
import { motion } from "motion/react";
import NumberFlow from "@number-flow/react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  DATASETS_2,
  DATASETS_3,
  OUTCOMES_2,
  OUTCOMES_3,
  type MarketDataset,
  type Timeframe,
} from "./data";

type ModeVariant = "two" | "three" | "stroke";

const VARIANTS: { key: ModeVariant; label: string }[] = [
  { key: "two", label: "2 选项（默认）" },
  { key: "three", label: "3 选项" },
  { key: "stroke", label: "带描边边框" },
];

const TIMEFRAMES: Timeframe[] = ["1D", "1W", "1M", "All"];
const Y_TICKS = [100, 75, 50, 25, 0];

// SVG virtual coordinate space
const VB_W = 360;
const VB_H = 186;
const PAD_L = 4;
const PAD_R = 40;
const PAD_T = 14;
const PAD_B = 14;
const PLOT_W = VB_W - PAD_L - PAD_R;
const PLOT_H = VB_H - PAD_T - PAD_B;

function BrandMark() {
  return (
    <div
      aria-hidden="true"
      className="flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-[#F0EEE9] text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100"
    >
      <svg width="24" height="18" viewBox="0 0 28 20" fill="none">
        <path
          d="M10.1 2H6.7L0.8 18H4.1L5.3 14.5H11.4L12.6 18H16L10.1 2ZM6.3 11.7L8.35 5.8L10.4 11.7H6.3Z"
          fill="currentColor"
        />
        <path d="M16.4 2H19.8L25.7 18H22.3L16.4 2Z" fill="currentColor" />
      </svg>
    </div>
  );
}

function toX(index: number, total: number): number {
  if (total <= 1) return PAD_L;
  return PAD_L + (index / (total - 1)) * PLOT_W;
}

function toY(value: number): number {
  const clamped = Math.max(0, Math.min(100, value));
  return PAD_T + ((100 - clamped) / 100) * PLOT_H;
}

function buildPolylinePath(points: { values: number[] }[], seriesIdx: number): string {
  return points
    .map((pt, i) => {
      const x = toX(i, points.length).toFixed(2);
      const y = toY(pt.values[seriesIdx] ?? 0).toFixed(2);
      return `${i === 0 ? "M" : "L"}${x},${y}`;
    })
    .join(" ");
}

function shiftProbabilities(current: number[], targetIndex: number, delta: number): number[] {
  const n = current.length;
  const next = [...current];
  const minVal = 4;
  const maxVal = 100 - minVal * (n - 1);
  const clamped = Math.max(minVal, Math.min(maxVal, next[targetIndex] + delta));
  const actualDelta = clamped - next[targetIndex];
  if (actualDelta === 0) return current;
  next[targetIndex] = clamped;

  const others = next.map((v, i) => (i === targetIndex ? 0 : v));
  const otherSum = others.reduce((a, b) => a + b, 0);
  let remaining = 100 - clamped;

  for (let i = 0; i < n; i++) {
    if (i === targetIndex) continue;
    const isLastOther = i === n - 1 || (targetIndex === n - 1 && i === n - 2);
    if (isLastOther) {
      next[i] = Math.max(minVal, remaining);
    } else {
      const share = otherSum > 0 ? Math.round((others[i] / otherSum) * (100 - clamped)) : Math.floor((100 - clamped) / (n - 1));
      const bounded = Math.max(minVal, Math.min(remaining - minVal, share));
      next[i] = bounded;
      remaining -= bounded;
    }
  }

  // Exact normalization to 100
  const sum = next.reduce((a, b) => a + b, 0);
  if (sum !== 100) {
    const adjustIdx = targetIndex === 0 ? 1 : 0;
    next[adjustIdx] += 100 - sum;
  }
  return next;
}

export function BenchoMarketChart({
  outcomesCount = 2,
  withStroke = false,
}: {
  outcomesCount?: 2 | 3;
  withStroke?: boolean;
}) {
  const outcomes = outcomesCount === 3 ? OUTCOMES_3 : OUTCOMES_2;
  const baseDatasets: Record<Timeframe, MarketDataset> = outcomesCount === 3 ? DATASETS_3 : DATASETS_2;

  const [timeframe, setTimeframe] = React.useState<Timeframe>("1M");
  const [hoverIdx, setHoverIdx] = React.useState<number | null>(null);
  const [betOverrides, setBetOverrides] = React.useState<number[] | null>(null);
  const [extraVolumeM, setExtraVolumeM] = React.useState(0);
  const [pulseKey, setPulseKey] = React.useState(0);

  const clipId = React.useId().replace(/:/g, "");
  const svgRef = React.useRef<SVGSVGElement | null>(null);

  // Reset overrides when switching outcome count
  React.useEffect(() => {
    setBetOverrides(null);
    setExtraVolumeM(0);
    setHoverIdx(null);
  }, [outcomesCount]);

  const dataset = baseDatasets[timeframe];

  // Apply any live bet shift smoothly onto the tail of the curve
  const points = React.useMemo(() => {
    if (!betOverrides) return dataset.points;
    const baseTail = dataset.points[dataset.points.length - 1].values;
    const diffs = betOverrides.map((v, i) => v - baseTail[i]);
    const n = dataset.points.length;
    return dataset.points.map((pt, idx) => {
      // Blend shift smoothly across the last 5 points so the move feels organic
      const distFromEnd = n - 1 - idx;
      if (distFromEnd > 4) return pt;
      const weight = distFromEnd === 0 ? 1 : Math.pow(1 - distFromEnd / 5, 1.8);
      const shifted = pt.values.map((v, s) => Math.max(2, Math.min(98, Math.round(v + diffs[s] * weight))));
      const sum = shifted.reduce((a, b) => a + b, 0);
      if (sum !== 100) shifted[shifted.length - 1] += 100 - sum;
      return { ...pt, values: shifted };
    });
  }, [dataset.points, betOverrides]);

  const latestValues = points[points.length - 1].values;
  const activeValues = hoverIdx !== null ? points[hoverIdx].values : latestValues;
  const activeTimeLabel = hoverIdx !== null ? points[hoverIdx].label : null;
  const hoverX = hoverIdx !== null ? toX(hoverIdx, points.length) : null;
  const totalVol = (dataset.volumeM + extraVolumeM).toFixed(1);

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * VB_W;
    const t = Math.max(0, Math.min(1, (relX - PAD_L) / PLOT_W));
    const idx = Math.round(t * (points.length - 1));
    setHoverIdx(idx);
  };

  const handleBet = (outcomeIdx: number, side: "yes" | "no") => {
    const current = betOverrides ?? dataset.points[dataset.points.length - 1].values;
    const next = shiftProbabilities(current, outcomeIdx, side === "yes" ? 3 : -3);
    setBetOverrides(next);
    setExtraVolumeM((v) => +(v + 0.1).toFixed(1));
    setPulseKey((k) => k + 1);
  };

  const paths = React.useMemo(
    () => outcomes.map((_, idx) => buildPolylinePath(points, idx)),
    [outcomes, points],
  );

  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[408px] rounded-[28px] bg-white p-6 text-neutral-900 shadow-[0_2px_18px_rgba(0,0,0,0.045)] transition-[border-color,box-shadow] dark:bg-neutral-900 dark:text-neutral-100 dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)]",
        withStroke
          ? "border-[1.5px] border-neutral-200 dark:border-neutral-700"
          : "border border-black/[0.04] dark:border-white/[0.06]",
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-3.5">
        <BrandMark />
        <h3 className="text-[17px] leading-snug font-semibold tracking-[-0.015em] text-neutral-900 dark:text-neutral-100">
          When will Claude 6 be released?
        </h3>
      </div>

      {/* Live Probability Legend */}
      <div className="mt-4 flex min-h-[22px] flex-wrap items-center gap-x-4 gap-y-1 text-[13px]">
        {outcomes.map((outcome, idx) => (
          <div key={outcome.id} className="inline-flex items-center gap-1.5">
            <span
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: outcome.color }}
            />
            <span className="text-neutral-500 dark:text-neutral-400">
              {outcome.label}
            </span>
            <span className="font-semibold text-neutral-900 tabular-nums dark:text-neutral-100">
              <NumberFlow
                value={activeValues[idx]}
                suffix="%"
                transformTiming={{ duration: 220, easing: "ease-out" }}
                spinTiming={{ duration: 220, easing: "ease-out" }}
              />
            </span>
          </div>
        ))}
        {activeTimeLabel && (
          <span className="ml-auto rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-500 tabular-nums dark:bg-neutral-800 dark:text-neutral-400">
            {activeTimeLabel}
          </span>
        )}
      </div>

      {/* SVG Interactive Chart */}
      <div className="relative mt-4 select-none">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className="h-auto w-full touch-none overflow-visible"
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerMove}
          onPointerLeave={() => setHoverIdx(null)}
          role="img"
          aria-label="Prediction market probability chart"
        >
          <defs>
            {hoverX !== null && (
              <>
                <clipPath id={`${clipId}-left`}>
                  <rect x={0} y={0} width={hoverX} height={VB_H} />
                </clipPath>
                <clipPath id={`${clipId}-right`}>
                  <rect x={hoverX} y={0} width={VB_W - hoverX} height={VB_H} />
                </clipPath>
              </>
            )}
          </defs>

          {/* Horizontal dotted gridlines + right Y-axis labels */}
          {Y_TICKS.map((tick) => {
            const y = toY(tick);
            return (
              <g key={tick}>
                <line
                  x1={PAD_L}
                  x2={PAD_L + PLOT_W}
                  y1={y}
                  y2={y}
                  className="stroke-neutral-200/90 dark:stroke-neutral-800"
                  strokeWidth={1}
                  strokeDasharray="1.5 3.5"
                />
                <text
                  x={VB_W - 2}
                  y={y + 3.5}
                  textAnchor="end"
                  className="fill-neutral-400 text-[10.5px] tabular-nums dark:fill-neutral-500"
                >
                  {tick}%
                </text>
              </g>
            );
          })}

          {/* Lines: when hovered, left side stays crisp (100%) and right side fades back (12% opacity = 88% fade) */}
          {hoverX !== null ? (
            <>
              <g clipPath={`url(#${clipId}-right)`} opacity={0.14}>
                {outcomes.map((outcome, idx) => (
                  <path
                    key={`${outcome.id}-r`}
                    d={paths[idx]}
                    fill="none"
                    stroke={outcome.color}
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ))}
              </g>
              <g clipPath={`url(#${clipId}-left)`}>
                {outcomes.map((outcome, idx) => (
                  <path
                    key={`${outcome.id}-l`}
                    d={paths[idx]}
                    fill="none"
                    stroke={outcome.color}
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ))}
              </g>
            </>
          ) : (
            outcomes.map((outcome, idx) => (
              <path
                key={outcome.id}
                d={paths[idx]}
                fill="none"
                stroke={outcome.color}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))
          )}

          {/* Hover vertical hairline & snapped dots */}
          {hoverX !== null && hoverIdx !== null && (
            <g className="pointer-events-none">
              <line
                x1={hoverX}
                x2={hoverX}
                y1={PAD_T - 4}
                y2={PAD_T + PLOT_H + 4}
                className="stroke-neutral-300 dark:stroke-neutral-600"
                strokeWidth={1}
              />
              {outcomes.map((outcome, idx) => {
                const cy = toY(points[hoverIdx].values[idx]);
                return (
                  <g key={`${outcome.id}-hover-dot`}>
                    <circle
                      cx={hoverX}
                      cy={cy}
                      r={6.5}
                      fill={outcome.color}
                      opacity={0.18}
                    />
                    <circle
                      cx={hoverX}
                      cy={cy}
                      r={4}
                      fill={outcome.color}
                      className="stroke-white dark:stroke-neutral-900"
                      strokeWidth={1.75}
                    />
                  </g>
                );
              })}
            </g>
          )}

          {/* Endpoint dots (faded when hovering earlier timestamp) */}
          {outcomes.map((outcome, idx) => {
            const cx = toX(points.length - 1, points.length);
            const cy = toY(latestValues[idx]);
            return (
              <g
                key={`${outcome.id}-end`}
                opacity={hoverX !== null ? 0.18 : 1}
                className="transition-opacity duration-150"
              >
                {pulseKey > 0 && hoverX === null && (
                  <motion.circle
                    key={`${pulseKey}-${outcome.id}`}
                    cx={cx}
                    cy={cy}
                    r={4}
                    fill={outcome.color}
                    initial={{ r: 4, opacity: 0.45 }}
                    animate={{ r: 12, opacity: 0 }}
                    transition={{ duration: 0.55, ease: "easeOut" }}
                  />
                )}
                <circle cx={cx} cy={cy} r={3.6} fill={outcome.color} />
              </g>
            );
          })}
        </svg>

        {/* Bottom X-axis labels */}
        <div className="mt-1 flex items-center justify-between pr-9 text-[11.5px] text-neutral-400 dark:text-neutral-500">
          <span>{dataset.startLabel}</span>
          <span>{dataset.endLabel}</span>
        </div>
      </div>

      {/* Timeframe selector + Volume */}
      <div className="mt-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1" role="tablist" aria-label="Timeframe">
          {TIMEFRAMES.map((tf) => {
            const active = tf === timeframe;
            return (
              <button
                key={tf}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setTimeframe(tf);
                  setHoverIdx(null);
                }}
                className={cn(
                  "relative cursor-pointer rounded-full px-2.5 py-1 text-[12px] font-medium transition-colors",
                  active
                    ? "text-neutral-900 dark:text-neutral-100"
                    : "text-neutral-400 hover:text-neutral-700 dark:text-neutral-500 dark:hover:text-neutral-300",
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`bencho-market-tf-${clipId}`}
                    className="absolute inset-0 rounded-full bg-neutral-100 dark:bg-neutral-800"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{tf}</span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2 text-[12px] text-neutral-400 tabular-nums dark:text-neutral-500">
          <span>${totalVol}M Vol.</span>
          {betOverrides && (
            <button
              type="button"
              onClick={() => {
                setBetOverrides(null);
                setExtraVolumeM(0);
              }}
              title="重置模拟下注"
              className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
            >
              <RotateCcw className="size-3" />
            </button>
          )}
        </div>
      </div>

      {/* Divider */}
      <div className="my-4 h-px w-full bg-neutral-100 dark:bg-neutral-800" />

      {/* Outcome Rows with Yes / No buttons */}
      <div className="flex flex-col gap-3">
        {outcomes.map((outcome, idx) => (
          <div
            key={outcome.id}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: outcome.color }}
              />
              <span className="truncate text-[14px] font-medium text-neutral-900 dark:text-neutral-100">
                {outcome.label}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span className="w-10 text-right text-[14px] font-semibold text-neutral-900 tabular-nums dark:text-neutral-100">
                <NumberFlow
                  value={activeValues[idx]}
                  suffix="%"
                  transformTiming={{ duration: 220, easing: "ease-out" }}
                  spinTiming={{ duration: 220, easing: "ease-out" }}
                />
              </span>
              <button
                type="button"
                onClick={() => handleBet(idx, "yes")}
                className="cursor-pointer rounded-[10px] bg-[#E3F5EB] px-3.5 py-1.5 text-[13px] font-medium text-[#15803D] transition-all hover:bg-[#D1F0DF] active:scale-[0.96] dark:bg-emerald-950/60 dark:text-emerald-400 dark:hover:bg-emerald-900/60"
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => handleBet(idx, "no")}
                className="cursor-pointer rounded-[10px] bg-[#FDE8E8] px-3.5 py-1.5 text-[13px] font-medium text-[#DC2626] transition-all hover:bg-[#FAD6D6] active:scale-[0.96] dark:bg-rose-950/60 dark:text-rose-400 dark:hover:bg-rose-900/60"
              >
                No
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Demo() {
  const [variant, setVariant] = React.useState<ModeVariant>("two");

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <BenchoMarketChart
        outcomesCount={variant === "three" ? 3 : 2}
        withStroke={variant === "stroke"}
      />
    </div>
  );
}
