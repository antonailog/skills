import * as React from "react"
import { cn } from "@/lib/utils"
import {
  OVERVIEWS,
  dateKey,
  eachDayOfInterval,
  formatCurrency,
  formatDayMonth,
  formatPercentage,
  formatUnit,
  getPeriodRange,
  type DateRange,
  type OverviewMetricKey,
  type PeriodValue,
} from "./data"

export function TremorBadge({
  variant = "neutral",
  children,
}: {
  variant?: "success" | "error" | "warning" | "neutral"
  children: React.ReactNode
}) {
  const cls =
    variant === "success"
      ? "bg-emerald-50 text-emerald-800 ring-emerald-600/20 dark:bg-emerald-400/10 dark:text-emerald-400 dark:ring-emerald-400/20"
      : variant === "error"
        ? "bg-red-50 text-red-800 ring-red-600/20 dark:bg-red-400/10 dark:text-red-400 dark:ring-red-400/20"
        : variant === "warning"
          ? "bg-amber-50 text-amber-800 ring-amber-600/20 dark:bg-amber-400/10 dark:text-amber-400 dark:ring-amber-400/20"
          : "bg-gray-50 text-gray-800 ring-gray-500/20 dark:bg-gray-400/10 dark:text-gray-300 dark:ring-gray-400/20"

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-1.5 py-0.5 text-xs font-medium ring-1 ring-inset tabular-nums",
        cls,
      )}
    >
      {children}
    </span>
  )
}

export function getBadgeVariant(value: number): "success" | "error" | "warning" | "neutral" {
  if (value > 0) return "success"
  if (value < 0) return value < -0.5 ? "warning" : "error"
  return "neutral"
}

const OVERVIEW_MAP = new Map(OVERVIEWS.map((row) => [row.date.slice(0, 10), row]))

interface PointDatum {
  formattedDate: string
  previousFormattedDate: string | null
  value: number | null
  previousValue: number | null
}

function DualLineSvg({
  data,
  showComparison,
  formatter,
  interactive = true,
  height = 128,
}: {
  data: PointDatum[]
  showComparison: boolean
  formatter: (v: number) => string
  interactive?: boolean
  height?: number
}) {
  const boxRef = React.useRef<HTMLDivElement>(null)
  const [hoverIdx, setHoverIdx] = React.useState<number | null>(null)
  const [width, setWidth] = React.useState(320)

  React.useLayoutEffect(() => {
    const el = boxRef.current
    if (!el) return
    const update = () => setWidth(el.clientWidth || 320)
    update()
    if (typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const n = data.length
  const vals: number[] = []
  for (const d of data) {
    if (d.value != null) vals.push(d.value)
    if (showComparison && d.previousValue != null) vals.push(d.previousValue)
  }
  const minVal = vals.length ? Math.min(...vals) : 0
  const maxVal = vals.length ? Math.max(...vals) : 100
  const span = Math.max(1e-6, maxVal - minVal)
  const padTop = 10
  const padBottom = 22
  const padSide = 4
  const plotH = height - padTop - padBottom
  const plotW = Math.max(1, width - padSide * 2)

  const xOf = (i: number) => padSide + (n > 1 ? (i / (n - 1)) * plotW : plotW / 2)
  const yOf = (v: number) => padTop + (1 - (v - minVal) / span) * plotH

  const buildPath = (key: "value" | "previousValue") => {
    let d = ""
    let started = false
    for (let i = 0; i < n; i++) {
      const v = data[i][key]
      if (v == null) {
        started = false
        continue
      }
      d += `${started ? "L" : "M"}${xOf(i).toFixed(1)} ${yOf(v).toFixed(1)} `
      started = true
    }
    return d
  }

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || n === 0) return
    const rect = e.currentTarget.getBoundingClientRect()
    const rx = e.clientX - rect.left
    const idx = Math.max(0, Math.min(n - 1, Math.round(((rx - padSide) / plotW) * (n - 1))))
    setHoverIdx(idx)
  }

  const hovered = hoverIdx != null ? data[hoverIdx] : null
  const firstLabel = data[0]?.formattedDate ?? ""
  const lastLabel = data[n - 1]?.formattedDate ?? ""
  const tooltipLeft =
    hoverIdx != null ? Math.min(Math.max(8, xOf(hoverIdx) - 82), Math.max(8, width - 172)) : 0

  return (
    <div
      ref={boxRef}
      className="relative mt-5 select-none"
      style={{ height }}
      onPointerMove={onMove}
      onPointerLeave={() => setHoverIdx(null)}
    >
      <svg viewBox={`0 0 ${width} ${height}`} className="block h-full w-full overflow-visible">
        {[0, 0.5, 1].map((r) => {
          const y = padTop + r * plotH
          return (
            <line
              key={r}
              x1={padSide}
              x2={width - padSide}
              y1={y}
              y2={y}
              className="stroke-gray-200 dark:stroke-gray-800"
              strokeWidth={1}
            />
          )
        })}

        {showComparison && (
          <path
            d={buildPath("previousValue")}
            fill="none"
            className="stroke-gray-300 dark:stroke-gray-600"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        <path
          d={buildPath("value")}
          fill="none"
          className="stroke-indigo-600 dark:stroke-indigo-500"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {hoverIdx != null && hovered && (
          <g pointerEvents="none">
            <line
              x1={xOf(hoverIdx)}
              x2={xOf(hoverIdx)}
              y1={padTop}
              y2={height - padBottom}
              className="stroke-gray-300 dark:stroke-gray-700"
              strokeDasharray="3 3"
              strokeWidth={1}
            />
            {showComparison && hovered.previousValue != null && (
              <circle
                cx={xOf(hoverIdx)}
                cy={yOf(hovered.previousValue)}
                r={3.5}
                className="fill-gray-400 stroke-white dark:fill-gray-500 dark:stroke-gray-950"
                strokeWidth={1.5}
              />
            )}
            {hovered.value != null && (
              <circle
                cx={xOf(hoverIdx)}
                cy={yOf(hovered.value)}
                r={4}
                className="fill-indigo-600 stroke-white dark:fill-indigo-400 dark:stroke-gray-950"
                strokeWidth={1.5}
              />
            )}
          </g>
        )}

        <text x={padSide} y={height - 4} className="fill-gray-500 text-[10px] tabular-nums">
          {firstLabel}
        </text>
        <text
          x={width - padSide}
          y={height - 4}
          textAnchor="end"
          className="fill-gray-500 text-[10px] tabular-nums"
        >
          {lastLabel}
        </text>
      </svg>

      {interactive && hovered && (
        <div
          className="pointer-events-none absolute top-0 z-20 w-[166px] rounded-md border border-gray-200 bg-white/95 p-2 text-[11px] shadow-md backdrop-blur-xs dark:border-gray-800 dark:bg-gray-950/95"
          style={{ left: tooltipLeft }}
        >
          <div className="flex items-center justify-between gap-2 text-gray-900 dark:text-gray-50">
            <span className="flex items-center gap-1.5 text-gray-500">
              <span className="h-2 w-1 rounded-full bg-indigo-600 dark:bg-indigo-400" />
              {hovered.formattedDate}
            </span>
            <span className="font-semibold tabular-nums">
              {hovered.value != null ? formatter(hovered.value) : "—"}
            </span>
          </div>
          {showComparison && hovered.previousValue != null && (
            <div className="mt-1 flex items-center justify-between gap-2 text-gray-600 dark:text-gray-400">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-1 rounded-full bg-gray-400 dark:bg-gray-600" />
                {hovered.previousFormattedDate}
              </span>
              <span className="font-medium tabular-nums">{formatter(hovered.previousValue)}</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export function ChartCard({
  title,
  type,
  selectedDates,
  selectedPeriod,
  isThumbnail = false,
}: {
  title: OverviewMetricKey
  type: "currency" | "unit"
  selectedDates: DateRange
  selectedPeriod: PeriodValue
  isThumbnail?: boolean
}) {
  const formatter = type === "currency" ? formatCurrency : formatUnit
  const prevRange = getPeriodRange(selectedDates, selectedPeriod)

  const currentDays = eachDayOfInterval(selectedDates.from, selectedDates.to)
  const prevDays = prevRange ? eachDayOfInterval(prevRange.from, prevRange.to) : []

  const chartData: PointDatum[] = currentDays.map((date, idx) => {
    const curRow = OVERVIEW_MAP.get(dateKey(date))
    const prevDate = prevDays[idx]
    const prevRow = prevDate ? OVERVIEW_MAP.get(dateKey(prevDate)) : undefined
    return {
      formattedDate: formatDayMonth(date),
      previousFormattedDate: prevDate ? formatDayMonth(prevDate) : null,
      value: curRow ? curRow[title] : null,
      previousValue: selectedPeriod !== "no-comparison" && prevRow ? prevRow[title] : null,
    }
  })

  const totalValue = chartData.reduce((acc, p) => acc + (p.value ?? 0), 0)
  const totalPrev = chartData.reduce((acc, p) => acc + (p.previousValue ?? 0), 0)
  const evolution =
    selectedPeriod !== "no-comparison" && totalPrev > 0 ? (totalValue - totalPrev) / totalPrev : 0

  return (
    <div className="transition">
      <div className={cn("flex items-center justify-between gap-x-2", isThumbnail && "pr-6")}>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <dt className="font-bold text-gray-900 sm:text-sm dark:text-gray-50">{title}</dt>
          {selectedPeriod !== "no-comparison" && (
            <TremorBadge variant={getBadgeVariant(evolution)}>
              {formatPercentage(evolution)}
            </TremorBadge>
          )}
        </div>
      </div>
      <div className="mt-1.5 flex items-baseline justify-between gap-2">
        <dd className="text-xl font-semibold tracking-tight text-gray-900 tabular-nums dark:text-gray-50">
          {formatter(totalValue)}
        </dd>
        {selectedPeriod !== "no-comparison" && (
          <dd className="text-xs text-gray-500 tabular-nums">from {formatter(totalPrev)}</dd>
        )}
      </div>
      <DualLineSvg
        data={chartData}
        showComparison={selectedPeriod !== "no-comparison"}
        formatter={formatter}
        interactive={!isThumbnail}
        height={isThumbnail ? 86 : 124}
      />
    </div>
  )
}
