// 自建仿制：参考 https://www.boardui.com/components/radar-chart-card，不是原作代码
// 还原特性：基于 Recharts 的四形态雷达图卡（filled+6格明细 / dots / lines 双系列 / score 中心评分与低分标红）、悬停任意轴或底部明细卡双向联动顶部大数字与脉冲激活点、右上角周期下拉切换重绘动画
import * as React from "react";
import NumberFlow from "@number-flow/react";
import { Calendar, Check, ChevronDown } from "lucide-react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import "./styles.css";

type RadarVariant = "filled" | "dots" | "lines" | "score";

const VARIANTS: { key: RadarVariant; label: string }[] = [
  { key: "filled", label: "填充 + 明细卡" },
  { key: "dots", label: "顶点圆点 (dots)" },
  { key: "lines", label: "双系列轮廓 (lines)" },
  { key: "score", label: "中心评分 (score)" },
];

interface VisitorsRow {
  label: string;
  desktop: number;
  mobile: number;
}

interface VisitorsRange {
  key: string;
  label: string;
  delta: string;
  positive: boolean;
  data: VisitorsRow[];
}

const VISITORS_RANGES: VisitorsRange[] = [
  {
    key: "h1-2024",
    label: "H1 2024",
    delta: "+5.2%",
    positive: true,
    data: [
      { label: "January", desktop: 186, mobile: 80 },
      { label: "February", desktop: 305, mobile: 200 },
      { label: "March", desktop: 237, mobile: 120 },
      { label: "April", desktop: 273, mobile: 190 },
      { label: "May", desktop: 209, mobile: 130 },
      { label: "June", desktop: 214, mobile: 140 },
    ],
  },
  {
    key: "h2-2024",
    label: "H2 2024",
    delta: "+11.8%",
    positive: true,
    data: [
      { label: "July", desktop: 245, mobile: 150 },
      { label: "August", desktop: 288, mobile: 195 },
      { label: "September", desktop: 312, mobile: 210 },
      { label: "October", desktop: 264, mobile: 175 },
      { label: "November", desktop: 295, mobile: 205 },
      { label: "December", desktop: 326, mobile: 230 },
    ],
  },
  {
    key: "2024",
    label: "2024",
    delta: "+8.4%",
    positive: true,
    data: [
      { label: "Jan–Feb", desktop: 491, mobile: 280 },
      { label: "Mar–Apr", desktop: 510, mobile: 310 },
      { label: "May–Jun", desktop: 423, mobile: 270 },
      { label: "Jul–Aug", desktop: 533, mobile: 345 },
      { label: "Sep–Oct", desktop: 576, mobile: 385 },
      { label: "Nov–Dec", desktop: 621, mobile: 435 },
    ],
  },
];

interface ScoreRow {
  label: string;
  score: number;
}

interface ScoreRange {
  key: string;
  label: string;
  data: ScoreRow[];
}

const SCORE_RANGES: ScoreRange[] = [
  {
    key: "this-week",
    label: "This week",
    data: [
      { label: "Focus", score: 100 },
      { label: "Consistency", score: 9 },
      { label: "Target", score: 100 },
      { label: "Balance", score: 100 },
      { label: "Deep work", score: 97 },
    ],
  },
  {
    key: "last-week",
    label: "Last week",
    data: [
      { label: "Focus", score: 88 },
      { label: "Consistency", score: 74 },
      { label: "Target", score: 92 },
      { label: "Balance", score: 66 },
      { label: "Deep work", score: 85 },
    ],
  },
  {
    key: "this-month",
    label: "This month",
    data: [
      { label: "Focus", score: 94 },
      { label: "Consistency", score: 52 },
      { label: "Target", score: 96 },
      { label: "Balance", score: 82 },
      { label: "Deep work", score: 91 },
    ],
  },
];

const LIME_STROKE = "#7AD300";
const LIME_FILL = "#A3E635";
const BLUE_STROKE = "#2563EB";
const ALERT_BELOW = 30;

function scoreGrade(val: number): string {
  if (val >= 80) return "Strong";
  if (val >= 60) return "Steady";
  if (val >= 30) return "Fair";
  return "Low";
}

interface CustomDotProps {
  cx?: number;
  cy?: number;
  index?: number;
  activeIndex: number | null;
  color: string;
  alwaysShowDot: boolean;
}

function PulsingRadarDot({
  cx,
  cy,
  index,
  activeIndex,
  color,
  alwaysShowDot,
}: CustomDotProps) {
  if (typeof cx !== "number" || typeof cy !== "number" || typeof index !== "number") {
    return null;
  }
  const isActive = activeIndex === index;
  if (!isActive && !alwaysShowDot) return null;

  return (
    <g>
      {isActive && (
        <>
          <circle
            cx={cx}
            cy={cy}
            r={9}
            fill={color}
            className="boardui-radar-chart-pulse-ring"
          />
          <circle
            cx={cx}
            cy={cy}
            r={7}
            fill={color}
            fillOpacity={0.22}
          />
        </>
      )}
      <circle
        cx={cx}
        cy={cy}
        r={isActive ? 4.5 : 3.4}
        fill={color}
        className="stroke-white dark:stroke-neutral-900"
        strokeWidth={isActive ? 2 : 1.5}
      />
    </g>
  );
}

interface AngleTickProps {
  x?: number | string;
  y?: number | string;
  cx?: number | string;
  cy?: number | string;
  payload?: { value?: string | number; index?: number };
  activeIndex: number | null;
  scoreValues?: number[];
  onHover: (idx: number | null) => void;
}

function CustomAngleTick({
  x = 0,
  y = 0,
  cx = 0,
  cy = 0,
  payload,
  activeIndex,
  scoreValues,
  onHover,
}: AngleTickProps) {
  if (!payload || typeof payload.index !== "number") return null;
  const idx = payload.index;
  const nx = Number(x);
  const ny = Number(y);
  const ncx = Number(cx);
  const ncy = Number(cy);
  const isActive = activeIndex === idx;
  const dx = nx - ncx;
  const dy = ny - ncy;

  let textAnchor: "start" | "middle" | "end" = "middle";
  if (dx > 12) textAnchor = "start";
  else if (dx < -12) textAnchor = "end";

  // Push tick slightly outward for clean breathing room
  const dist = Math.hypot(dx, dy) || 1;
  const push = scoreValues ? 12 : 8;
  const tx = nx + (dx / dist) * push;
  const ty = ny + (dy / dist) * push;

  const scoreVal = scoreValues?.[idx];
  const isAlert = typeof scoreVal === "number" && scoreVal < ALERT_BELOW;

  return (
    <g
      transform={`translate(${tx}, ${ty})`}
      className="cursor-pointer select-none"
      onMouseEnter={() => onHover(idx)}
      onMouseLeave={() => onHover(null)}
    >
      <text
        x={0}
        y={scoreVal !== undefined ? (dy < -20 ? -8 : 0) : 4}
        textAnchor={textAnchor}
        className={cn(
          "text-[12px] transition-colors duration-150",
          isActive
            ? "fill-neutral-900 font-semibold dark:fill-neutral-50"
            : "fill-neutral-400 font-normal dark:fill-neutral-500",
        )}
      >
        {String(payload.value ?? "")}
      </text>
      {scoreVal !== undefined && (
        <text
          x={0}
          y={dy < -20 ? 9 : 17}
          textAnchor={textAnchor}
          className={cn(
            "text-[14px] font-semibold tabular-nums",
            isAlert
              ? "fill-rose-700 dark:fill-rose-400"
              : "fill-neutral-900 dark:fill-neutral-100",
          )}
        >
          {scoreVal}
        </text>
      )}
    </g>
  );
}

export function BoardUiRadarCard({ variant }: { variant: RadarVariant }) {
  const isScore = variant === "score";

  const [visitorsRangeKey, setVisitorsRangeKey] = React.useState(VISITORS_RANGES[0].key);
  const [scoreRangeKey, setScoreRangeKey] = React.useState(SCORE_RANGES[0].key);
  const [dropdownOpen, setDropdownOpen] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  const dropdownRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    setActiveIndex(null);
    setDropdownOpen(false);
  }, [variant]);

  // Close inline dropdown on outside click
  React.useEffect(() => {
    if (!dropdownOpen) return;
    const onDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [dropdownOpen]);

  const visitorsRange =
    VISITORS_RANGES.find((r) => r.key === visitorsRangeKey) ?? VISITORS_RANGES[0];
  const scoreRange =
    SCORE_RANGES.find((r) => r.key === scoreRangeKey) ?? SCORE_RANGES[0];

  const desktopTotal = React.useMemo(
    () => visitorsRange.data.reduce((sum, r) => sum + r.desktop, 0),
    [visitorsRange],
  );
  const mobileTotal = React.useMemo(
    () => visitorsRange.data.reduce((sum, r) => sum + r.mobile, 0),
    [visitorsRange],
  );
  const avgScore = React.useMemo(() => {
    const sum = scoreRange.data.reduce((s, r) => s + r.score, 0);
    return Math.round(sum / scoreRange.data.length);
  }, [scoreRange]);

  const visitorsMax = React.useMemo(() => {
    const raw = Math.max(
      ...visitorsRange.data.map((d) => Math.max(d.desktop, d.mobile)),
    );
    return Math.ceil(raw / 50) * 50;
  }, [visitorsRange]);

  const hoveredVisitorsRow =
    !isScore && activeIndex !== null ? visitorsRange.data[activeIndex] : null;
  const hoveredScoreRow =
    isScore && activeIndex !== null ? scoreRange.data[activeIndex] : null;

  const displayedTitle = isScore
    ? hoveredScoreRow
      ? hoveredScoreRow.label
      : "Weekly score"
    : hoveredVisitorsRow
      ? hoveredVisitorsRow.label
      : "Visitors";

  const displayedHeadlineValue = hoveredVisitorsRow
    ? hoveredVisitorsRow.desktop
    : desktopTotal;

  const displayedDesktopLegend = hoveredVisitorsRow
    ? hoveredVisitorsRow.desktop
    : desktopTotal;
  const displayedMobileLegend = hoveredVisitorsRow
    ? hoveredVisitorsRow.mobile
    : mobileTotal;

  const displayedCenterScore = hoveredScoreRow ? hoveredScoreRow.score : avgScore;

  const activeRangeOptions = isScore ? SCORE_RANGES : VISITORS_RANGES;
  const activeRangeKey = isScore ? scoreRangeKey : visitorsRangeKey;
  const activeRangeLabel = isScore ? scoreRange.label : visitorsRange.label;

  return (
    <div className="mx-auto w-full max-w-[420px] rounded-[24px] bg-[#F7F7F7] p-5 text-neutral-900 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:bg-neutral-900 dark:text-neutral-100">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13.5px] font-medium text-neutral-500 dark:text-neutral-400">
            {displayedTitle}
          </p>
          {!isScore && (
            <div className="mt-1 flex items-center gap-2.5">
              <span className="text-[28px] leading-none font-semibold tracking-[-0.025em] text-neutral-900 tabular-nums dark:text-neutral-50">
                <NumberFlow
                  value={displayedHeadlineValue}
                  transformTiming={{ duration: 240, easing: "ease-out" }}
                  spinTiming={{ duration: 240, easing: "ease-out" }}
                />
              </span>
              {!hoveredVisitorsRow && (
                <span className="inline-flex items-center rounded-[7px] bg-[#C5F373] px-2 py-0.5 text-[12px] font-semibold text-[#2B590B] tabular-nums dark:bg-lime-500/20 dark:text-lime-300">
                  {visitorsRange.delta}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Inline Period Dropdown (scoped inside card, no portal conflict) */}
        <div ref={dropdownRef} className="relative">
          <button
            type="button"
            aria-expanded={dropdownOpen}
            aria-haspopup="listbox"
            onClick={() => setDropdownOpen((o) => !o)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[12px] border border-neutral-200/90 bg-white px-3 py-1.5 text-[13px] font-medium text-neutral-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700/80"
          >
            <Calendar className="size-3.5 text-neutral-500 dark:text-neutral-400" />
            <span>{activeRangeLabel}</span>
            <ChevronDown
              className={cn(
                "size-3.5 text-neutral-400 transition-transform duration-150",
                dropdownOpen && "rotate-180",
              )}
            />
          </button>

          {dropdownOpen && (
            <div
              role="listbox"
              className="absolute top-[calc(100%+6px)] right-0 z-30 min-w-[152px] rounded-[16px] border border-neutral-200/90 bg-white p-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.1)] dark:border-neutral-700 dark:bg-neutral-800"
            >
              {activeRangeOptions.map((opt) => {
                const selected = opt.key === activeRangeKey;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      if (isScore) setScoreRangeKey(opt.key);
                      else setVisitorsRangeKey(opt.key);
                      setActiveIndex(null);
                      setDropdownOpen(false);
                    }}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between rounded-[10px] px-3 py-2 text-left text-[13px] font-medium transition-colors",
                      selected
                        ? "bg-neutral-100 text-neutral-900 dark:bg-neutral-700/80 dark:text-neutral-50"
                        : "text-neutral-700 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-700/40",
                    )}
                  >
                    <span>{opt.label}</span>
                    {selected && (
                      <Check className="size-3.5 text-neutral-500 dark:text-neutral-300" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Radar Chart Body */}
      <div className="relative mt-2 h-[256px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart
            data={
              (isScore
                ? scoreRange.data
                : visitorsRange.data) as unknown as Record<string, string | number>[]
            }
            cx="50%"
            cy={isScore ? "53%" : "50%"}
            outerRadius={isScore ? "64%" : "68%"}
            onMouseMove={(state) => {
              const idx =
                typeof state?.activeTooltipIndex === "number"
                  ? state.activeTooltipIndex
                  : null;
              if (idx !== null && idx >= 0) {
                setActiveIndex(idx);
              }
            }}
            onMouseLeave={() => setActiveIndex(null)}
          >
            <PolarGrid
              gridType="polygon"
              stroke="currentColor"
              className="text-neutral-300/90 dark:text-neutral-700"
            />
            <PolarRadiusAxis
              domain={isScore ? [0, 100] : [0, visitorsMax]}
              tick={false}
              axisLine={false}
            />
            <PolarAngleAxis
              dataKey="label"
              tick={(tickProps) => (
                <CustomAngleTick
                  {...tickProps}
                  activeIndex={activeIndex}
                  scoreValues={isScore ? scoreRange.data.map((d) => d.score) : undefined}
                  onHover={setActiveIndex}
                />
              )}
            />

            {isScore ? (
              <Radar
                name="Score"
                dataKey="score"
                stroke={LIME_STROKE}
                strokeWidth={2}
                fill={LIME_FILL}
                fillOpacity={0.34}
                isAnimationActive
                animationDuration={500}
                dot={(dotProps) => (
                  <PulsingRadarDot
                    key={`score-${dotProps.index}`}
                    cx={dotProps.cx}
                    cy={dotProps.cy}
                    index={dotProps.index}
                    activeIndex={activeIndex}
                    color={LIME_STROKE}
                    alwaysShowDot
                  />
                )}
                activeDot={false}
              />
            ) : (
              <>
                <Radar
                  name="Desktop"
                  dataKey="desktop"
                  stroke={LIME_STROKE}
                  strokeWidth={2}
                  fill={LIME_FILL}
                  fillOpacity={variant === "lines" ? 0 : 0.36}
                  isAnimationActive
                  animationDuration={500}
                  dot={(dotProps) => (
                    <PulsingRadarDot
                      key={`desk-${dotProps.index}`}
                      cx={dotProps.cx}
                      cy={dotProps.cy}
                      index={dotProps.index}
                      activeIndex={activeIndex}
                      color={LIME_STROKE}
                      alwaysShowDot={variant === "dots"}
                    />
                  )}
                  activeDot={false}
                />
                {variant === "lines" && (
                  <Radar
                    name="Mobile"
                    dataKey="mobile"
                    stroke={BLUE_STROKE}
                    strokeWidth={2}
                    fill={BLUE_STROKE}
                    fillOpacity={0}
                    isAnimationActive
                    animationDuration={500}
                    dot={(dotProps) => (
                      <PulsingRadarDot
                        key={`mob-${dotProps.index}`}
                        cx={dotProps.cx}
                        cy={dotProps.cy}
                        index={dotProps.index}
                        activeIndex={activeIndex}
                        color={BLUE_STROKE}
                        alwaysShowDot={false}
                      />
                    )}
                    activeDot={false}
                  />
                )}
              </>
            )}
          </RadarChart>
        </ResponsiveContainer>

        {/* Raised Centre Score Disc (score variant only) */}
        {isScore && (
          <div className="pointer-events-none absolute top-[53%] left-1/2 flex size-[76px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full bg-white shadow-[0_6px_20px_rgba(0,0,0,0.08)] dark:bg-neutral-800 dark:shadow-[0_6px_22px_rgba(0,0,0,0.45)]">
            <span
              className={cn(
                "text-[24px] leading-none font-semibold tracking-[-0.02em] tabular-nums",
                displayedCenterScore < ALERT_BELOW
                  ? "text-rose-700 dark:text-rose-400"
                  : "text-neutral-900 dark:text-neutral-50",
              )}
            >
              <NumberFlow
                value={displayedCenterScore}
                transformTiming={{ duration: 240, easing: "ease-out" }}
                spinTiming={{ duration: 240, easing: "ease-out" }}
              />
            </span>
            <span className="mt-0.5 text-[11px] font-medium text-neutral-400 dark:text-neutral-400">
              {scoreGrade(displayedCenterScore)}
            </span>
          </div>
        )}
      </div>

      {/* Variant Footer: 6 Stat Tiles (filled) OR Dual-Series Legend (lines) */}
      {variant === "filled" && (
        <div className="mt-2 grid grid-cols-3 gap-2">
          {visitorsRange.data.map((row, idx) => {
            const isActive = activeIndex === idx;
            const isDimmed = activeIndex !== null && !isActive;
            return (
              <div
                key={row.label}
                onMouseEnter={() => setActiveIndex(idx)}
                onMouseLeave={() => setActiveIndex(null)}
                className={cn(
                  "cursor-pointer rounded-[14px] bg-white px-3.5 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-150 dark:bg-neutral-800/90",
                  isActive &&
                    "ring-1 ring-neutral-900/10 shadow-[0_3px_10px_rgba(0,0,0,0.06)] dark:ring-white/15",
                  isDimmed && "opacity-45",
                )}
              >
                <div className="truncate text-[12px] text-neutral-500 dark:text-neutral-400">
                  {row.label}
                </div>
                <div className="mt-0.5 text-[15px] font-semibold text-neutral-900 tabular-nums dark:text-neutral-100">
                  {row.desktop}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {variant === "lines" && (
        <div className="mt-1 flex items-center justify-center gap-6 text-[13px]">
          <div className="inline-flex items-center gap-2">
            <span
              className="size-2.5 rounded-[3px]"
              style={{ backgroundColor: LIME_STROKE }}
            />
            <span className="text-neutral-500 dark:text-neutral-400">Desktop</span>
            <span className="font-semibold text-neutral-900 tabular-nums dark:text-neutral-100">
              <NumberFlow
                value={displayedDesktopLegend}
                transformTiming={{ duration: 220, easing: "ease-out" }}
              />
            </span>
          </div>
          <div className="inline-flex items-center gap-2">
            <span
              className="size-2.5 rounded-[3px]"
              style={{ backgroundColor: BLUE_STROKE }}
            />
            <span className="text-neutral-500 dark:text-neutral-400">Mobile</span>
            <span className="font-semibold text-neutral-900 tabular-nums dark:text-neutral-100">
              <NumberFlow
                value={displayedMobileLegend}
                transformTiming={{ duration: 220, easing: "ease-out" }}
              />
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Demo() {
  const [variant, setVariant] = React.useState<RadarVariant>("filled");

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <BoardUiRadarCard variant={variant} />
    </div>
  );
}
