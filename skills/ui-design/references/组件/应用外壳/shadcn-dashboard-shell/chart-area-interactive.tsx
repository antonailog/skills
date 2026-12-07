import * as React from "react"

import { cn } from "@/lib/utils"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select"

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./card"

const chartData = [
  { date: "2024-04-01", desktop: 222, mobile: 150 },
  { date: "2024-04-04", desktop: 242, mobile: 260 },
  { date: "2024-04-07", desktop: 245, mobile: 180 },
  { date: "2024-04-10", desktop: 261, mobile: 190 },
  { date: "2024-04-13", desktop: 342, mobile: 380 },
  { date: "2024-04-16", desktop: 138, mobile: 190 },
  { date: "2024-04-19", desktop: 243, mobile: 180 },
  { date: "2024-04-22", desktop: 224, mobile: 170 },
  { date: "2024-04-25", desktop: 215, mobile: 250 },
  { date: "2024-04-28", desktop: 122, mobile: 180 },
  { date: "2024-05-01", desktop: 165, mobile: 220 },
  { date: "2024-05-04", desktop: 385, mobile: 420 },
  { date: "2024-05-07", desktop: 388, mobile: 300 },
  { date: "2024-05-10", desktop: 293, mobile: 330 },
  { date: "2024-05-13", desktop: 197, mobile: 160 },
  { date: "2024-05-16", desktop: 338, mobile: 400 },
  { date: "2024-05-19", desktop: 235, mobile: 180 },
  { date: "2024-05-22", desktop: 81, mobile: 120 },
  { date: "2024-05-25", desktop: 201, mobile: 250 },
  { date: "2024-05-28", desktop: 233, mobile: 190 },
  { date: "2024-06-01", desktop: 178, mobile: 200 },
  { date: "2024-06-04", desktop: 439, mobile: 380 },
  { date: "2024-06-07", desktop: 323, mobile: 370 },
  { date: "2024-06-10", desktop: 155, mobile: 200 },
  { date: "2024-06-13", desktop: 81, mobile: 130 },
  { date: "2024-06-16", desktop: 371, mobile: 310 },
  { date: "2024-06-19", desktop: 341, mobile: 290 },
  { date: "2024-06-22", desktop: 317, mobile: 270 },
  { date: "2024-06-24", desktop: 132, mobile: 180 },
  { date: "2024-06-25", desktop: 141, mobile: 190 },
  { date: "2024-06-26", desktop: 434, mobile: 380 },
  { date: "2024-06-27", desktop: 448, mobile: 490 },
  { date: "2024-06-28", desktop: 149, mobile: 200 },
  { date: "2024-06-29", desktop: 103, mobile: 160 },
  { date: "2024-06-30", desktop: 446, mobile: 400 },
]

function buildSmoothPath(points: { x: number; y: number }[]) {
  if (points.length === 0) return ""
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[Math.min(points.length - 1, i + 2)]
    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`
  }
  return d
}

function formatShortDate(iso: string) {
  const date = new Date(iso + "T00:00:00")
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

const RANGES = [
  { value: "90d", label: "Last 3 months" },
  { value: "30d", label: "Last 30 days" },
  { value: "7d", label: "Last 7 days" },
] as const

export function ChartAreaInteractive({ mobile }: { mobile?: boolean }) {
  const [timeRange, setTimeRange] = React.useState(mobile ? "7d" : "90d")
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null)
  const gradId = React.useId()

  React.useEffect(() => {
    if (mobile) setTimeRange("7d")
  }, [mobile])

  const filteredData = React.useMemo(() => {
    const refDate = new Date("2024-06-30T00:00:00")
    const days = timeRange === "7d" ? 7 : timeRange === "30d" ? 30 : 90
    const start = new Date(refDate)
    start.setDate(start.getDate() - days)
    return chartData.filter((d) => new Date(d.date + "T00:00:00") >= start)
  }, [timeRange])

  const W = 960
  const H = 220
  const padTop = 12
  const padBottom = 28
  const padX = 12
  const chartH = H - padTop - padBottom
  const maxVal = Math.max(
    ...filteredData.map((d) => d.desktop + d.mobile),
    600
  )

  const totalPoints = filteredData.map((d, i) => {
    const x =
      padX +
      (filteredData.length > 1
        ? (i / (filteredData.length - 1)) * (W - padX * 2)
        : 0)
    const y = padTop + chartH * (1 - (d.desktop + d.mobile) / (maxVal * 1.08))
    return { x, y }
  })

  const mobilePoints = filteredData.map((d, i) => {
    const x =
      padX +
      (filteredData.length > 1
        ? (i / (filteredData.length - 1)) * (W - padX * 2)
        : 0)
    const y = padTop + chartH * (1 - d.mobile / (maxVal * 1.08))
    return { x, y }
  })

  const baselineY = padTop + chartH
  const totalLine = buildSmoothPath(totalPoints)
  const mobileLine = buildSmoothPath(mobilePoints)
  const totalArea =
    totalPoints.length > 1
      ? `${totalLine} L ${totalPoints[totalPoints.length - 1].x.toFixed(1)} ${baselineY} L ${totalPoints[0].x.toFixed(1)} ${baselineY} Z`
      : ""
  const mobileArea =
    mobilePoints.length > 1
      ? `${mobileLine} L ${mobilePoints[mobilePoints.length - 1].x.toFixed(1)} ${baselineY} L ${mobilePoints[0].x.toFixed(1)} ${baselineY} Z`
      : ""

  const tickStep = Math.max(1, Math.floor(filteredData.length / 7))
  const hovered = hoveredIdx !== null ? filteredData[hoveredIdx] : null
  const hoveredPt = hoveredIdx !== null ? totalPoints[hoveredIdx] : null

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle>Total Visitors</CardTitle>
        <CardDescription>
          <span className="hidden @[540px]/card:block">
            Total for the last 3 months
          </span>
          <span className="@[540px]/card:hidden">Last 3 months</span>
        </CardDescription>
        <CardAction>
          <div
            role="group"
            aria-label="Time range"
            className="hidden items-center rounded-md border bg-background p-0.5 @[680px]/card:inline-flex"
          >
            {RANGES.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setTimeRange(r.value)}
                className={cn(
                  "cursor-pointer rounded-sm px-3 py-1 text-xs font-medium transition-colors",
                  timeRange === r.value
                    ? "bg-muted text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {r.label}
              </button>
            ))}
          </div>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger
              className="flex w-36 @[680px]/card:hidden"
              size="sm"
              aria-label="Select time range"
            >
              <SelectValue placeholder="Last 3 months" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              {RANGES.map((r) => (
                <SelectItem key={r.value} value={r.value} className="rounded-lg">
                  {r.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <div
          className="relative h-[220px] w-full select-none"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <svg
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            className="h-full w-full overflow-visible"
          >
            <defs>
              <linearGradient
                id={`${gradId}-desktop`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="5%" stopColor="var(--primary)" stopOpacity="0.45" />
                <stop offset="95%" stopColor="var(--primary)" stopOpacity="0.03" />
              </linearGradient>
              <linearGradient
                id={`${gradId}-mobile`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="5%" stopColor="var(--primary)" stopOpacity="0.72" />
                <stop offset="95%" stopColor="var(--primary)" stopOpacity="0.08" />
              </linearGradient>
            </defs>

            {[0.25, 0.5, 0.75, 1].map((ratio) => {
              const y = padTop + chartH * ratio
              return (
                <line
                  key={ratio}
                  x1={padX}
                  x2={W - padX}
                  y1={y}
                  y2={y}
                  stroke="var(--border)"
                  strokeWidth="1"
                />
              )
            })}

            {totalArea && (
              <path d={totalArea} fill={`url(#${gradId}-desktop)`} />
            )}
            {totalLine && (
              <path
                d={totalLine}
                fill="none"
                stroke="var(--primary)"
                strokeOpacity="0.65"
                strokeWidth="1.75"
              />
            )}
            {mobileArea && (
              <path d={mobileArea} fill={`url(#${gradId}-mobile)`} />
            )}
            {mobileLine && (
              <path
                d={mobileLine}
                fill="none"
                stroke="var(--primary)"
                strokeWidth="1.75"
              />
            )}

            {hoveredPt && (
              <>
                <line
                  x1={hoveredPt.x}
                  x2={hoveredPt.x}
                  y1={padTop}
                  y2={baselineY}
                  stroke="var(--muted-foreground)"
                  strokeOpacity="0.35"
                  strokeDasharray="3 3"
                />
                <circle
                  cx={hoveredPt.x}
                  cy={hoveredPt.y}
                  r="4"
                  fill="var(--primary)"
                  stroke="var(--background)"
                  strokeWidth="2"
                />
              </>
            )}

            {filteredData.map((d, i) => {
              const pt = totalPoints[i]
              const segW =
                filteredData.length > 1
                  ? (W - padX * 2) / (filteredData.length - 1)
                  : W
              return (
                <rect
                  key={d.date}
                  x={Math.max(0, pt.x - segW / 2)}
                  y={padTop}
                  width={segW}
                  height={chartH}
                  fill="transparent"
                  onMouseEnter={() => setHoveredIdx(i)}
                />
              )
            })}
          </svg>

          <div className="pointer-events-none absolute inset-x-3 bottom-0 flex justify-between text-[11px] text-muted-foreground">
            {filteredData
              .filter((_, i) => i % tickStep === 0 || i === filteredData.length - 1)
              .map((d) => (
                <span key={d.date}>{formatShortDate(d.date)}</span>
              ))}
          </div>

          {hovered && hoveredPt && (
            <div
              className="pointer-events-none absolute top-2 z-10 min-w-36 rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md"
              style={{
                left: `${Math.min(Math.max((hoveredPt.x / W) * 100, 12), 78)}%`,
                transform: "translateX(-50%)",
              }}
            >
              <div className="mb-1 font-medium">
                {formatShortDate(hovered.date)}
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <span className="size-2 rounded-full bg-primary/65" />
                  Desktop
                </span>
                <span className="font-mono font-medium tabular-nums">
                  {hovered.desktop}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <span className="size-2 rounded-full bg-primary" />
                  Mobile
                </span>
                <span className="font-mono font-medium tabular-nums">
                  {hovered.mobile}
                </span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
