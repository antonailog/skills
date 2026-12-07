import { useId, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import NumberFlow, { type Format } from "@number-flow/react";
import { AnimatePresence, motion } from "motion/react";
import { Maximize2, Minimize2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type MetricPolarity = "higherIsBetter" | "lowerIsBetter" | "neutral";
export type MetricFrame = "default" | "bezel";

export interface MetricPoint {
  label: string;
  value: number;
}

export interface MetricDetail {
  previousLabel: string;
  previousValue: number;
  previousDisplay: string;
  currentDisplay: string;
  formula: string;
  source: string;
  axisStart?: string;
  axisEnd?: string;
  historyHeading?: string;
}

export interface MetricCardProps {
  label: string;
  value?: number;
  valueFormat?: Format;
  valuePrefix?: string;
  valueSuffix?: string;
  /** 涨跌幅（正数为上升，负数为下降），单位由 deltaUnit 决定，默认 "%" */
  delta?: number;
  deltaPrecision?: number;
  deltaUnit?: string;
  /** 业务极性：决定绿/红配色；▲/▼ 永远忠实于数学方向 */
  polarity?: MetricPolarity;
  comparison?: string;
  previousInline?: string;
  footnote?: string;
  series?: MetricPoint[];
  formatPointValue?: (v: number) => string;
  /** 数据未采集态（斜纹条 + Not measured） */
  notMeasured?: boolean;
  notMeasuredLabel?: string;
  /** 加载骨架态（标题立显，其余占位保高度不抖动） */
  loading?: boolean;
  /** 展开后的下钻详情 */
  detail?: MetricDetail;
  /** 布局模式：wide 为宽幅左文右图；compact 为紧凑纵向卡 */
  layout?: "wide" | "compact";
  frame?: MetricFrame;
  className?: string;
}

type Tone = "positive" | "negative" | "neutral";

function resolveTone(delta: number | undefined, polarity: MetricPolarity): Tone {
  if (delta === undefined || delta === 0 || polarity === "neutral") return "neutral";
  if (polarity === "higherIsBetter") return delta > 0 ? "positive" : "negative";
  return delta < 0 ? "positive" : "negative";
}

function formatDeltaText(delta: number, precision: number, unit: string): string {
  const sign = delta > 0 ? "+" : delta < 0 ? "−" : "";
  const abs = Math.abs(delta);
  const formatted = precision > 0 ? abs.toFixed(precision) : String(Math.round(abs));
  return `${sign}${formatted}${unit}`;
}

/** 平滑三次贝塞尔曲线路径（Catmull-Rom 转 Cubic Bezier） */
function buildSmoothPath(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const tension = 0.22;
    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = p1.y + (p2.y - p0.y) * tension;
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = p2.y - (p3.y - p1.y) * tension;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

function DeltaPill({
  delta,
  precision = 1,
  unit = "%",
  tone,
}: {
  delta: number;
  precision?: number;
  unit?: string;
  tone: Tone;
}) {
  const isUp = delta >= 0;
  const colorVar =
    tone === "positive"
      ? "var(--beamline-metric-card-pos)"
      : tone === "negative"
        ? "var(--beamline-metric-card-neg)"
        : "var(--beamline-metric-card-neutral)";
  const bgVar =
    tone === "positive"
      ? "var(--beamline-metric-card-pos-bg)"
      : tone === "negative"
        ? "var(--beamline-metric-card-neg-bg)"
        : "var(--beamline-metric-card-neutral-bg)";

  return (
    <span
      className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[12px] leading-[18px] font-medium tabular-nums"
      style={{ color: colorVar, backgroundColor: bgVar }}
    >
      <svg
        width="8"
        height="7"
        viewBox="0 0 8 7"
        fill="currentColor"
        aria-hidden="true"
        className={cn("shrink-0", !isUp && "rotate-180")}
      >
        <path d="M4 0.5L7.6 6.5H0.4L4 0.5Z" />
      </svg>
      <span>{formatDeltaText(delta, precision, unit)}</span>
    </span>
  );
}

interface SparklineProps {
  series: MetricPoint[];
  tone: Tone;
  height: number;
  formatValue?: (v: number) => string;
  showStartDot?: boolean;
  axisStart?: string;
  axisEnd?: string;
  interactive?: boolean;
}

function MetricSparkline({
  series,
  tone,
  height,
  formatValue,
  showStartDot = false,
  axisStart,
  axisEnd,
  interactive = true,
}: SparklineProps) {
  const gradId = useId();
  const boxRef = useRef<HTMLDivElement>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const vw = 280;
  const vh = height;
  const padX = 5;
  const padTop = 6;
  const padBottom = 6;

  const { coords, linePath, areaPath } = useMemo(() => {
    if (series.length === 0) {
      return { coords: [], linePath: "", areaPath: "" };
    }
    const vals = series.map((p) => p.value);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const span = max - min || 1;
    const usableW = vw - padX * 2;
    const usableH = vh - padTop - padBottom;

    const pts = series.map((p, i) => {
      const ratioX = series.length === 1 ? 1 : i / (series.length - 1);
      const ratioY = (p.value - min) / span;
      return {
        x: padX + ratioX * usableW,
        y: padTop + (1 - ratioY) * usableH,
      };
    });

    const line = buildSmoothPath(pts);
    const last = pts[pts.length - 1];
    const first = pts[0];
    const area = `${line} L ${last.x.toFixed(2)} ${vh} L ${first.x.toFixed(2)} ${vh} Z`;
    return { coords: pts, linePath: line, areaPath: area };
  }, [series, vh]);

  const strokeColor =
    tone === "positive"
      ? "var(--beamline-metric-card-pos-line)"
      : tone === "negative"
        ? "var(--beamline-metric-card-neg-line)"
        : "var(--beamline-metric-card-neutral)";

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!interactive || coords.length === 0 || !boxRef.current) return;
    const rect = boxRef.current.getBoundingClientRect();
    const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const idx = Math.round(relX * (coords.length - 1));
    setHoverIdx(idx);
  };

  const activePoint = hoverIdx !== null ? coords[hoverIdx] : null;
  const activeData = hoverIdx !== null ? series[hoverIdx] : null;
  const lastPoint = coords[coords.length - 1];
  const firstPoint = coords[0];
  const tooltipLeftPct = activePoint ? Math.max(16, Math.min(84, (activePoint.x / vw) * 100)) : 50;

  return (
    <div className="w-full select-none">
      {(axisStart || axisEnd) && (
        <div
          className="mb-1.5 flex items-center justify-between text-[11px]"
          style={{ color: "var(--beamline-metric-card-subtle)" }}
        >
          <span>{axisStart}</span>
          <span>{axisEnd}</span>
        </div>
      )}
      <div
        ref={boxRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setHoverIdx(null)}
        className={cn("relative w-full", interactive && "cursor-crosshair")}
        style={{ height }}
      >
        {/* 悬停浮层提示：日期 + 数值 */}
        {activeData && activePoint && (
          <div
            className="pointer-events-none absolute -top-7 z-10 -translate-x-1/2 whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-medium tabular-nums shadow-md"
            style={{
              left: `${tooltipLeftPct}%`,
              backgroundColor: "var(--beamline-metric-card-tooltip-bg)",
              color: "var(--beamline-metric-card-tooltip-fg)",
            }}
          >
            <span className="mr-1.5" style={{ color: "var(--beamline-metric-card-tooltip-muted)" }}>
              {activeData.label}
            </span>
            <span>{formatValue ? formatValue(activeData.value) : activeData.value.toLocaleString("en-US")}</span>
          </div>
        )}

        <svg
          viewBox={`0 0 ${vw} ${vh}`}
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.26" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
            </linearGradient>
          </defs>

          {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          )}

          {/* 悬停垂线 */}
          {activePoint && (
            <line
              x1={activePoint.x}
              y1={0}
              x2={activePoint.x}
              y2={vh}
              stroke="var(--beamline-metric-card-subtle)"
              strokeOpacity="0.45"
              strokeWidth="1"
              strokeDasharray="2.5 3"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>

        {/* 用 HTML 圆点避免非等比缩放把圆压扁 */}
        {showStartDot && firstPoint && hoverIdx === null && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              left: `${(firstPoint.x / vw) * 100}%`,
              top: `${(firstPoint.y / vh) * 100}%`,
              backgroundColor: strokeColor,
            }}
          />
        )}

        {activePoint ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2"
            style={{
              left: `${(activePoint.x / vw) * 100}%`,
              top: `${(activePoint.y / vh) * 100}%`,
              backgroundColor: strokeColor,
              boxShadow: `0 0 0 2px var(--beamline-metric-card-bg)`,
            }}
          />
        ) : (
          lastPoint && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                left: `${(lastPoint.x / vw) * 100}%`,
                top: `${(lastPoint.y / vh) * 100}%`,
                backgroundColor: strokeColor,
                boxShadow: `0 0 0 2px var(--beamline-metric-card-bg)`,
              }}
            />
          )
        )}
      </div>
    </div>
  );
}

function ExpandedPanel({
  detail,
  currentValue,
  series,
  tone,
  formatPointValue,
}: {
  detail: MetricDetail;
  currentValue: number;
  series?: MetricPoint[];
  tone: Tone;
  formatPointValue?: (v: number) => string;
}) {
  const maxVal = Math.max(currentValue, detail.previousValue, 1);
  const currentPct = Math.max(8, Math.min(100, (currentValue / maxVal) * 100));
  const prevPct = Math.max(8, Math.min(100, (detail.previousValue / maxVal) * 100));
  const nowColor =
    tone === "positive"
      ? "var(--beamline-metric-card-pos-line)"
      : tone === "negative"
        ? "var(--beamline-metric-card-neg-line)"
        : "var(--beamline-metric-card-neutral)";

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden"
    >
      <div
        className="mt-4 space-y-4 border-t pt-4"
        style={{ borderColor: "var(--beamline-metric-card-divider)" }}
      >
        {series && series.length > 1 && (
          <div>
            {detail.historyHeading && (
              <div
                className="mb-1.5 text-[11px] font-medium"
                style={{ color: "var(--beamline-metric-card-subtle)" }}
              >
                {detail.historyHeading}
              </div>
            )}
            <MetricSparkline
              series={series}
              tone={tone}
              height={80}
              formatValue={formatPointValue}
              showStartDot
              axisStart={detail.axisStart}
              axisEnd={detail.axisEnd}
            />
          </div>
        )}

        {/* Now vs Baseline 横向对比条 */}
        <div className="space-y-2.5 text-[12px]">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span style={{ color: "var(--beamline-metric-card-muted)" }}>Now</span>
              <span className="font-medium tabular-nums" style={{ color: "var(--beamline-metric-card-fg)" }}>
                {detail.currentDisplay}
              </span>
            </div>
            <div
              className="h-1.5 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: "var(--beamline-metric-card-bar-track)" }}
            >
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${currentPct}%` }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full"
                style={{ backgroundColor: nowColor }}
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span style={{ color: "var(--beamline-metric-card-muted)" }}>{detail.previousLabel}</span>
              <span className="tabular-nums" style={{ color: "var(--beamline-metric-card-muted)" }}>
                {detail.previousDisplay}
              </span>
            </div>
            <div
              className="h-1.5 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: "var(--beamline-metric-card-bar-track)" }}
            >
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${prevPct}%` }}
                transition={{ duration: 0.35, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full"
                style={{ backgroundColor: "var(--beamline-metric-card-bar-prev)" }}
              />
            </div>
          </div>
        </div>

        {/* 指标口径 SQL / 公式块 */}
        <pre
          className="overflow-x-auto rounded-lg px-3 py-2.5 font-mono text-[10.5px] leading-[1.55] whitespace-pre"
          style={{
            backgroundColor: "var(--beamline-metric-card-code-bg)",
            color: "var(--beamline-metric-card-code-fg)",
          }}
        >
          {detail.formula}
        </pre>

        {/* 数据来源与更新时间 */}
        <p className="text-[11px] leading-4" style={{ color: "var(--beamline-metric-card-subtle)" }}>
          {detail.source}
        </p>
      </div>
    </motion.div>
  );
}

export function MetricCard({
  label,
  value,
  valueFormat,
  valuePrefix,
  valueSuffix,
  delta,
  deltaPrecision = 1,
  deltaUnit = "%",
  polarity = "higherIsBetter",
  comparison,
  previousInline,
  footnote,
  series,
  formatPointValue,
  notMeasured = false,
  notMeasuredLabel = "Not measured",
  loading = false,
  detail,
  layout = "compact",
  frame = "default",
  className,
}: MetricCardProps) {
  const [expanded, setExpanded] = useState(false);
  const tileRef = useRef<HTMLDivElement>(null);
  const tone = resolveTone(delta, polarity);
  const canExpand = !!detail && !loading && !notMeasured;

  const handleTilePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = tileRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--beamline-metric-card-px", `${e.clientX - rect.left}px`);
    el.style.setProperty("--beamline-metric-card-py", `${e.clientY - rect.top}px`);
  };

  /* frame="bezel"：内凹面板放数字/趋势/对比，外壳底栏放标签与涨跌胶囊 */
  if (frame === "bezel") {
    return (
      <div
        ref={tileRef}
        onPointerMove={handleTilePointerMove}
        className={cn(
          "beamline-metric-card-tile beamline-metric-card-bezel flex flex-col p-1.5",
          className,
        )}
      >
        <div className="beamline-metric-card-bezel-inset flex flex-1 flex-col justify-between p-4">
          {notMeasured ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="beamline-metric-card-hatched h-8 w-20 shrink-0 rounded-md"
                />
                <span className="text-[13px]" style={{ color: "var(--beamline-metric-card-muted)" }}>
                  {notMeasuredLabel}
                </span>
              </div>
              {footnote && (
                <p className="text-[12px]" style={{ color: "var(--beamline-metric-card-subtle)" }}>
                  {footnote}
                </p>
              )}
            </div>
          ) : (
            <>
              <div className="text-[28px] leading-[1.15] font-semibold tracking-[-0.025em] tabular-nums">
                {value !== undefined && (
                  <NumberFlow
                    value={value}
                    locales="en-US"
                    format={valueFormat}
                    prefix={valuePrefix}
                    suffix={valueSuffix}
                  />
                )}
              </div>

              {series && series.length > 1 && !expanded && (
                <div className="mt-4">
                  <MetricSparkline
                    series={series}
                    tone={tone}
                    height={38}
                    formatValue={formatPointValue}
                  />
                </div>
              )}

              {comparison && (
                <p className="mt-3 text-[12px]" style={{ color: "var(--beamline-metric-card-subtle)" }}>
                  {comparison}
                </p>
              )}

              <AnimatePresence initial={false}>
                {expanded && detail && value !== undefined && (
                  <ExpandedPanel
                    detail={detail}
                    currentValue={value}
                    series={series}
                    tone={tone}
                    formatPointValue={formatPointValue}
                  />
                )}
              </AnimatePresence>
            </>
          )}
        </div>

        {/* 外壳底栏 */}
        <div className="flex items-center justify-between gap-2 px-2.5 pt-2.5 pb-1.5">
          <div className="flex min-w-0 items-center gap-2">
            <h3
              className="truncate text-[13px] font-medium"
              style={{ color: "var(--beamline-metric-card-muted)" }}
            >
              {label}
            </h3>
            {delta !== undefined && !notMeasured && (
              <DeltaPill delta={delta} precision={deltaPrecision} unit={deltaUnit} tone={tone} />
            )}
          </div>
          {canExpand && (
            <button
              type="button"
              aria-expanded={expanded}
              aria-label={`How ${label} is counted`}
              onClick={() => setExpanded((v) => !v)}
              className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              style={{ color: "var(--beamline-metric-card-muted)" }}
            >
              {expanded ? <Minimize2 className="size-3.5" /> : <Maximize2 className="size-3.5" />}
            </button>
          )}
        </div>
      </div>
    );
  }

  /* 默认卡片外观（wide 宽幅左文右图 / compact 紧凑网格卡） */
  const isWide = layout === "wide";

  return (
    <div
      ref={tileRef}
      onPointerMove={handleTilePointerMove}
      className={cn(
        "beamline-metric-card-tile flex flex-col justify-between",
        isWide ? "px-5 py-4.5 sm:px-6 sm:py-5" : "p-4.5",
        className,
      )}
    >
      {/* 顶栏：指标名 + 可选展开入口 */}
      <div className="flex items-start justify-between gap-2">
        <h3
          className="text-[13.5px] leading-5 font-medium"
          style={{ color: "var(--beamline-metric-card-muted)" }}
        >
          {label}
        </h3>
        {canExpand && (
          <button
            type="button"
            aria-expanded={expanded}
            aria-label={`How ${label} is counted`}
            onClick={() => setExpanded((v) => !v)}
            className="-mt-0.5 -mr-1 inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-black/5 dark:hover:bg-white/10"
            style={{ color: "var(--beamline-metric-card-subtle)" }}
            title={expanded ? "收起指标口径" : "展开历史与口径"}
          >
            {expanded ? <Minimize2 className="size-3.5" /> : <Maximize2 className="size-3.5" />}
          </button>
        )}
      </div>

      {/* 主体：加载态 / 未采集态 / 正常指标态 */}
      {loading ? (
        <div className="mt-2 flex flex-1 flex-col justify-between">
          <div>
            <div className="flex h-[34px] items-center">
              <div className="beamline-metric-card-skeleton h-7 w-28 rounded-md" />
            </div>
            <div className="mt-2 flex min-h-[22px] items-center gap-2">
              <div className="beamline-metric-card-skeleton h-[22px] w-16 rounded-full" />
              <div className="beamline-metric-card-skeleton h-3.5 w-20 rounded" />
            </div>
          </div>
          <div className="beamline-metric-card-skeleton mt-4 h-[36px] w-full rounded-md" />
        </div>
      ) : notMeasured ? (
        <div className="mt-2.5 flex flex-1 flex-col justify-between gap-5">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="beamline-metric-card-hatched h-8 w-20 shrink-0 rounded-md"
            />
            <span className="text-[13px]" style={{ color: "var(--beamline-metric-card-muted)" }}>
              {notMeasuredLabel}
            </span>
          </div>
          {footnote && (
            <p className="text-[12.5px] leading-4" style={{ color: "var(--beamline-metric-card-subtle)" }}>
              {footnote}
            </p>
          )}
        </div>
      ) : isWide ? (
        <div className="beamline-metric-card-wide-grid mt-2">
          <div className="min-w-0">
            <div className="text-[36px] leading-[1.1] font-semibold tracking-[-0.03em] tabular-nums sm:text-[40px]">
              {value !== undefined && (
                <NumberFlow
                  value={value}
                  locales="en-US"
                  format={valueFormat}
                  prefix={valuePrefix}
                  suffix={valueSuffix}
                />
              )}
            </div>

            {(delta !== undefined || comparison) && (
              <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                {delta !== undefined && (
                  <DeltaPill delta={delta} precision={deltaPrecision} unit={deltaUnit} tone={tone} />
                )}
                {comparison && (
                  <span className="text-[13px]" style={{ color: "var(--beamline-metric-card-subtle)" }}>
                    {comparison}
                    {previousInline && (
                      <>
                        {" · "}
                        <span style={{ color: "var(--beamline-metric-card-muted)" }}>{previousInline}</span>
                      </>
                    )}
                  </span>
                )}
              </div>
            )}

            {footnote && (
              <p className="mt-4 text-[12.5px] leading-4" style={{ color: "var(--beamline-metric-card-subtle)" }}>
                {footnote}
              </p>
            )}
          </div>

          {series && series.length > 1 && (
            <div className="pb-1 pt-2">
              <MetricSparkline
                series={series}
                tone={tone}
                height={70}
                formatValue={formatPointValue}
              />
            </div>
          )}
        </div>
      ) : (
        <div className="mt-2 flex flex-1 flex-col justify-between">
          <div>
            <div className="flex h-[34px] items-center text-[28px] leading-[1.15] font-semibold tracking-[-0.025em] tabular-nums">
              {value !== undefined && (
                <NumberFlow
                  value={value}
                  locales="en-US"
                  format={valueFormat}
                  prefix={valuePrefix}
                  suffix={valueSuffix}
                />
              )}
            </div>

            {(delta !== undefined || comparison) && (
              <div className="mt-2 flex min-h-[22px] flex-wrap items-center gap-x-2 gap-y-1">
                {delta !== undefined && (
                  <DeltaPill delta={delta} precision={deltaPrecision} unit={deltaUnit} tone={tone} />
                )}
                {comparison && (
                  <span className="text-[12.5px]" style={{ color: "var(--beamline-metric-card-subtle)" }}>
                    {comparison}
                  </span>
                )}
              </div>
            )}
          </div>

          {series && series.length > 1 && !expanded && (
            <div className="mt-4">
              <MetricSparkline
                series={series}
                tone={tone}
                height={36}
                formatValue={formatPointValue}
              />
            </div>
          )}

          <AnimatePresence initial={false}>
            {expanded && detail && value !== undefined && (
              <ExpandedPanel
                detail={detail}
                currentValue={value}
                series={series}
                tone={tone}
                formatPointValue={formatPointValue}
              />
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
