// 来源：https://uipkge.dev/r/react/analytics-overview.json（依赖 raw-chart.json，演示页 https://uipkge.dev/blocks/analytics-overview），许可证 MIT
// 移植：保留原版双面板图-图联动（Cross-filtering）架构：上区为 10 条路由的 5 伙伴堆叠柱图 + 右 Y 轴 Avg metric 散点叠加（支持 Performance Metric 切换与图例筛选），点击任意柱子立即驱动下区月度/季度趋势折线图下钻，并支持 ← Back to Overview 返回空态。
// 适配：包裹在 560px 迷你应用框内并压缩双图高度（上 210px / 下 175px）以便同屏直观观察联动效果；因未安装 echarts / echarts-for-react，双图改用原生响应式 SVG 还原，保留双 Y 轴、堆叠柱+散点、平滑曲线与稀疏点处理。
import * as React from "react"

import { cn } from "@/lib/utils"

const PARTNERS = ["ALPHA", "BETA", "GAMMA", "DELTA", "EPSILON"] as const
type Partner = (typeof PARTNERS)[number]

// Exact palette from uipkge useChartTheme.ts CHART_FALLBACK
const PALETTE = ["#f59e0b", "#14b8a6", "#3b82f6", "#f97316", "#eab308"]

interface RouteItem {
  id: string
  label: string
  shortTop: string
  shortBot: string
  volumes: Record<Partner, number>
  overlay: number
}

const ROUTES: RouteItem[] = [
  {
    id: "r1",
    label: "NODE A → NODE B",
    shortTop: "NODE A",
    shortBot: "NODE B",
    volumes: { ALPHA: 90, BETA: 25, GAMMA: 18, DELTA: 12, EPSILON: 8 },
    overlay: 12,
  },
  {
    id: "r2",
    label: "NODE C → NODE D",
    shortTop: "NODE C",
    shortBot: "NODE D",
    volumes: { ALPHA: 4, BETA: 100, GAMMA: 14, DELTA: 12, EPSILON: 24 },
    overlay: 14.7,
  },
  {
    id: "r3",
    label: "NODE E → NODE F",
    shortTop: "NODE E",
    shortBot: "NODE F",
    volumes: { ALPHA: 14, BETA: 38, GAMMA: 18, DELTA: 32, EPSILON: 28 },
    overlay: 8,
  },
  {
    id: "r4",
    label: "NODE G → NODE H",
    shortTop: "NODE G",
    shortBot: "NODE H",
    volumes: { ALPHA: 130, BETA: 0, GAMMA: 0, DELTA: 0, EPSILON: 0 },
    overlay: 6,
  },
  {
    id: "r5",
    label: "NODE I → NODE J",
    shortTop: "NODE I",
    shortBot: "NODE J",
    volumes: { ALPHA: 0, BETA: 0, GAMMA: 60, DELTA: 0, EPSILON: 70 },
    overlay: 17,
  },
  {
    id: "r6",
    label: "NODE K → NODE L",
    shortTop: "NODE K",
    shortBot: "NODE L",
    volumes: { ALPHA: 60, BETA: 50, GAMMA: 16, DELTA: 0, EPSILON: 0 },
    overlay: 8,
  },
  {
    id: "r7",
    label: "NODE M → NODE N",
    shortTop: "NODE M",
    shortBot: "NODE N",
    volumes: { ALPHA: 70, BETA: 0, GAMMA: 0, DELTA: 0, EPSILON: 0 },
    overlay: 22,
  },
  {
    id: "r8",
    label: "NODE O → NODE P",
    shortTop: "NODE O",
    shortBot: "NODE P",
    volumes: { ALPHA: 0, BETA: 0, GAMMA: 0, DELTA: 0, EPSILON: 110 },
    overlay: 29,
  },
  {
    id: "r9",
    label: "NODE Q → NODE R",
    shortTop: "NODE Q",
    shortBot: "NODE R",
    volumes: { ALPHA: 40, BETA: 0, GAMMA: 60, DELTA: 0, EPSILON: 0 },
    overlay: 19,
  },
  {
    id: "r10",
    label: "NODE S → NODE T",
    shortTop: "NODE S",
    shortBot: "NODE T",
    volumes: { ALPHA: 60, BETA: 30, GAMMA: 0, DELTA: 0, EPSILON: 0 },
    overlay: 23,
  },
]

const DRILL_MONTHS = ["Mar 2026", "Apr 2026", "May 2026"]
const DRILL_QUARTERS = ["Q1 2026", "Q2 2026", "Q3 2026"]

function getDrillData(routeId: string, view: "Month" | "Quarter") {
  const idx = Math.max(
    0,
    ROUTES.findIndex((r) => r.id === routeId)
  )
  const route = ROUTES[idx]
  const shift = ((idx % 4) - 1.5) * 2.2
  const qBoost = view === "Quarter" ? 3 : 0
  const base = Math.round(route.overlay)
  return {
    labels: view === "Month" ? DRILL_MONTHS : DRILL_QUARTERS,
    series: [
      {
        name: "ALPHA",
        color: PALETTE[0],
        values: [
          Math.max(4, Math.round(22 + shift + qBoost)),
          Math.max(5, Math.round(25 + shift * 0.6 + qBoost)),
          Math.max(4, Math.round(20 + shift * 0.9 + qBoost)),
        ],
      },
      {
        name: "GAMMA",
        color: PALETTE[1],
        values: [
          Math.max(4, Math.round(19 - shift * 0.5 + qBoost * 0.6)),
          Math.max(4, Math.round(17 + shift * 0.4 + qBoost * 0.6)),
          Math.max(4, Math.round(18 - shift * 0.3 + qBoost * 0.6)),
        ],
      },
      {
        name: "EPSILON",
        color: PALETTE[2],
        // Sparse mid-point matching original [-1, 29, -1]
        values: [null, Math.max(8, Math.min(34, base + 12 + qBoost)), null] as (
          | number
          | null
        )[],
      },
    ],
  }
}

function catmullRomPath(pts: { x: number; y: number }[]) {
  if (pts.length === 0) return ""
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`
  }
  return d
}

export default function Demo() {
  const [overviewMetric, setOverviewMetric] = React.useState<
    "overlay" | "volume"
  >("overlay")
  const [activeRoute, setActiveRoute] = React.useState<string | null>("r1")
  const [drillView, setDrillView] = React.useState<"Month" | "Quarter">("Month")
  const [hiddenPartners, setHiddenPartners] = React.useState<Set<string>>(
    () => new Set()
  )
  const [hoveredRoute, setHoveredRoute] = React.useState<number | null>(null)
  const [hoveredDrillIdx, setHoveredDrillIdx] = React.useState<number | null>(
    null
  )

  const togglePartner = (name: string) => {
    setHiddenPartners((prev) => {
      const next = new Set(prev)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
  }

  const activeRouteObj = ROUTES.find((r) => r.id === activeRoute) ?? null

  // Top chart dimensions
  const topW = 920
  const topH = 192
  const padL = 46
  const padR = 46
  const padT = 24
  const padB = 34
  const plotW = topW - padL - padR
  const plotH = topH - padT - padB
  const maxVol = 160
  const maxOverlay = 32
  const slotW = plotW / ROUTES.length
  const barW = Math.min(34, slotW * 0.46)

  const yVol = (v: number) => padT + plotH - (v / maxVol) * plotH
  const yOv = (v: number) => padT + plotH - (v / maxOverlay) * plotH

  // Bottom drill-down chart data & geometry
  const drill = activeRoute ? getDrillData(activeRoute, drillView) : null
  const botW = 920
  const botH = 148
  const bPadL = 44
  const bPadR = 24
  const bPadT = 10
  const bPadB = 24
  const bPlotW = botW - bPadL - bPadR
  const bPlotH = botH - bPadT - bPadB
  const bMax = 40
  const bxOf = (i: number, len: number) =>
    bPadL + (i / Math.max(1, len - 1)) * bPlotW
  const byOf = (v: number) => bPadT + bPlotH - (v / bMax) * bPlotH

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background text-foreground">
      <div className="h-full space-y-3 overflow-y-auto p-4">
        {/* Top Overview Pane */}
        <section className="rounded-lg border border-border bg-card p-4">
          <div className="mb-2 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-blue-600 dark:text-blue-400">
                Overview
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">Metric</span>{" "}
                measures the avg performance signal aggregated per route.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Performance Metric:</span>
              <select
                aria-label="Performance Metric"
                value={overviewMetric}
                onChange={(e) =>
                  setOverviewMetric(e.target.value as "overlay" | "volume")
                }
                className="rounded-md border border-border bg-background px-2 py-1 font-medium text-foreground outline-none focus:border-ring"
              >
                <option value="overlay">Avg metric</option>
                <option value="volume">Total volume</option>
              </select>
            </div>
          </div>

          {/* Interactive Legend */}
          <div className="mb-1.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px]">
            {PARTNERS.map((p, i) => {
              const hidden = hiddenPartners.has(p)
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => togglePartner(p)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 transition-opacity",
                    hidden && "opacity-35 line-through"
                  )}
                >
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: PALETTE[i] }}
                  />
                  <span className="text-muted-foreground">{p}</span>
                </button>
              )
            })}
            <span
              className={cn(
                "inline-flex items-center gap-1.5",
                overviewMetric === "volume" && "opacity-35"
              )}
            >
              <span
                className="size-2.5 rounded-full border-2 border-card"
                style={{ backgroundColor: PALETTE[2] }}
              />
              <span className="text-muted-foreground">Avg metric</span>
            </span>
          </div>

          {/* Dual Y-Axis Stacked Bar + Scatter Overlay SVG */}
          <div className="relative h-[182px] w-full select-none">
            <svg
              viewBox={`0 0 ${topW} ${topH}`}
              className="h-full w-full overflow-visible"
              role="img"
              aria-label="Route volume stacked bars with average metric scatter overlay"
            >
              {/* Left Y-Axis label & gridlines */}
              <text
                x={padL - 8}
                y={10}
                textAnchor="end"
                className="fill-muted-foreground text-[10px]"
              >
                Volume
              </text>
              {[0, 40, 80, 120, 160].map((v) => {
                const y = yVol(v)
                return (
                  <g key={v}>
                    <line
                      x1={padL}
                      x2={topW - padR}
                      y1={y}
                      y2={y}
                      stroke="var(--border)"
                      strokeWidth={1}
                    />
                    <text
                      x={padL - 8}
                      y={y + 3}
                      textAnchor="end"
                      className="fill-muted-foreground text-[10px] tabular-nums"
                    >
                      {v}
                    </text>
                  </g>
                )
              })}

              {/* Right Y-Axis label & ticks */}
              <text
                x={topW - padR + 8}
                y={10}
                textAnchor="start"
                className="fill-muted-foreground text-[10px]"
              >
                Metric
              </text>
              {[0, 8, 16, 24, 32].map((v) => {
                const y = yOv(v)
                return (
                  <text
                    key={v}
                    x={topW - padR + 8}
                    y={y + 3}
                    textAnchor="start"
                    className="fill-muted-foreground text-[10px] tabular-nums"
                  >
                    {v}
                  </text>
                )
              })}

              {/* Bars & Scatter points */}
              {ROUTES.map((route, rIdx) => {
                const cx = padL + rIdx * slotW + slotW / 2
                const isSelected = activeRoute === route.id
                const isHovered = hoveredRoute === rIdx
                const dimmed = activeRoute !== null && !isSelected

                let cumulative = 0
                const segments = PARTNERS.map((p, pIdx) => {
                  const val = hiddenPartners.has(p) ? 0 : route.volumes[p]
                  const yBottom = yVol(cumulative)
                  cumulative += val
                  const yTop = yVol(cumulative)
                  return {
                    partner: p,
                    val,
                    y: yTop,
                    h: Math.max(0, yBottom - yTop),
                    color: PALETTE[pIdx],
                  }
                })

                return (
                  <g
                    key={route.id}
                    onMouseEnter={() => setHoveredRoute(rIdx)}
                    onMouseLeave={() => setHoveredRoute(null)}
                    onClick={() =>
                      setActiveRoute((cur) =>
                        cur === route.id ? null : route.id
                      )
                    }
                    className="cursor-pointer"
                  >
                    {/* Hover/Selection column band */}
                    <rect
                      x={padL + rIdx * slotW + 4}
                      y={padT}
                      width={slotW - 8}
                      height={plotH}
                      rx={4}
                      className={cn(
                        "transition-colors",
                        isSelected
                          ? "fill-primary/10 stroke-primary/30"
                          : isHovered
                            ? "fill-muted/70"
                            : "fill-transparent"
                      )}
                    />

                    {/* Stacked segments */}
                    {segments.map((seg) =>
                      seg.h > 0 ? (
                        <rect
                          key={seg.partner}
                          x={cx - barW / 2}
                          y={seg.y}
                          width={barW}
                          height={seg.h}
                          fill={seg.color}
                          fillOpacity={dimmed && !isHovered ? 0.4 : 1}
                          className="transition-[fill-opacity] duration-150"
                        />
                      ) : null
                    )}

                    {/* Volume label when overviewMetric === 'volume' */}
                    {overviewMetric === "volume" && cumulative > 0 && (
                      <text
                        x={cx}
                        y={yVol(cumulative) - 5}
                        textAnchor="middle"
                        className="fill-foreground text-[10px] font-medium tabular-nums"
                      >
                        {cumulative}
                      </text>
                    )}

                    {/* Scatter overlay dot on right Y-axis */}
                    {overviewMetric === "overlay" && (
                      <circle
                        cx={cx}
                        cy={yOv(route.overlay)}
                        r={isSelected || isHovered ? 7 : 5.5}
                        fill={PALETTE[2]}
                        stroke="var(--card)"
                        strokeWidth={2}
                        className="transition-all duration-150"
                      />
                    )}

                    {/* Two-line X axis label */}
                    <text
                      x={cx}
                      y={topH - 22}
                      textAnchor="middle"
                      className={cn(
                        "text-[9.5px] transition-colors",
                        isSelected
                          ? "fill-foreground font-semibold"
                          : "fill-muted-foreground"
                      )}
                    >
                      <tspan x={cx} dy="0">
                        {route.shortTop}
                      </tspan>
                      <tspan x={cx} dy="11">
                        {route.shortBot}
                      </tspan>
                    </text>
                  </g>
                )
              })}
            </svg>

            {/* Axis Tooltip */}
            {hoveredRoute !== null && (
              <div
                className="pointer-events-none absolute top-2 z-20 min-w-[168px] rounded-md border border-border bg-popover px-2.5 py-2 text-xs text-popover-foreground shadow-md"
                style={{
                  left: `${Math.min(80, Math.max(18, ((hoveredRoute + 0.5) / ROUTES.length) * 100))}%`,
                  transform: "translateX(-50%)",
                }}
              >
                <div className="mb-1 font-semibold">
                  {ROUTES[hoveredRoute].label}
                </div>
                {PARTNERS.map((p, i) => {
                  const v = ROUTES[hoveredRoute].volumes[p]
                  if (!v || hiddenPartners.has(p)) return null
                  return (
                    <div
                      key={p}
                      className="flex items-center justify-between gap-3 text-[11px]"
                    >
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <span
                          className="size-2 rounded-full"
                          style={{ backgroundColor: PALETTE[i] }}
                        />
                        {p}
                      </span>
                      <span className="font-mono tabular-nums">{v}</span>
                    </div>
                  )
                })}
                <div className="mt-1 flex items-center justify-between border-t border-border pt-1 text-[11px]">
                  <span className="text-muted-foreground">Avg metric</span>
                  <span className="font-mono font-semibold text-blue-500 tabular-nums">
                    {ROUTES[hoveredRoute].overlay}
                  </span>
                </div>
              </div>
            )}
          </div>

          <p className="mt-1 text-xs text-muted-foreground">
            Click a bar to drill into that route&apos;s monthly trend.
          </p>
        </section>

        {/* Bottom Drill-Down Pane */}
        <section className="rounded-lg border border-border bg-card p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="text-sm font-semibold tracking-tight">
                {activeRouteObj ? (
                  <>
                    <span className="font-normal text-muted-foreground">
                      Drill-down:
                    </span>
                    <span className="ml-1 text-foreground">
                      {activeRouteObj.label}
                    </span>
                  </>
                ) : (
                  <span className="font-normal text-muted-foreground">
                    Select a route above to drill in
                  </span>
                )}
              </h3>
              {activeRoute && (
                <button
                  type="button"
                  onClick={() => setActiveRoute(null)}
                  className="cursor-pointer rounded-md border border-border px-2 py-0.5 font-mono text-xs text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
                >
                  ← Back to Overview
                </button>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>View By:</span>
              <select
                aria-label="View By"
                value={drillView}
                onChange={(e) =>
                  setDrillView(e.target.value as "Month" | "Quarter")
                }
                className="rounded-md border border-border bg-background px-2 py-1 font-medium text-foreground outline-none focus:border-ring"
              >
                <option value="Month">Month</option>
                <option value="Quarter">Quarter</option>
              </select>
            </div>
          </div>

          {drill ? (
            <>
              <div className="mb-1 flex items-center justify-center gap-4 text-[11px] text-muted-foreground">
                {drill.series.map((s) => (
                  <span key={s.name} className="inline-flex items-center gap-1.5">
                    <span
                      className="size-2 rounded-full"
                      style={{ backgroundColor: s.color }}
                    />
                    {s.name}
                  </span>
                ))}
              </div>
              <div className="relative h-[138px] w-full select-none">
                <svg
                  viewBox={`0 0 ${botW} ${botH}`}
                  className="h-full w-full overflow-visible"
                  role="img"
                  aria-label="Route drill-down trend chart"
                >
                  {[0, 10, 20, 30, 40].map((v) => {
                    const y = byOf(v)
                    return (
                      <g key={v}>
                        <line
                          x1={bPadL}
                          x2={botW - bPadR}
                          y1={y}
                          y2={y}
                          stroke="var(--border)"
                        />
                        <text
                          x={bPadL - 8}
                          y={y + 3}
                          textAnchor="end"
                          className="fill-muted-foreground text-[10px] tabular-nums"
                        >
                          {v}d
                        </text>
                      </g>
                    )
                  })}

                  {/* Hover guide */}
                  {hoveredDrillIdx !== null && (
                    <line
                      x1={bxOf(hoveredDrillIdx, drill.labels.length)}
                      x2={bxOf(hoveredDrillIdx, drill.labels.length)}
                      y1={bPadT}
                      y2={bPadT + bPlotH}
                      stroke="var(--border)"
                      strokeDasharray="3 3"
                    />
                  )}

                  {/* Lines + points */}
                  {drill.series.map((s) => {
                    const validPts = s.values
                      .map((v, i) =>
                        v === null
                          ? null
                          : { x: bxOf(i, drill.labels.length), y: byOf(v), v }
                      )
                      .filter(Boolean) as { x: number; y: number; v: number }[]
                    const path =
                      validPts.length > 1 ? catmullRomPath(validPts) : ""
                    return (
                      <g key={s.name}>
                        {path && (
                          <path
                            d={path}
                            fill="none"
                            stroke={s.color}
                            strokeWidth={2}
                          />
                        )}
                        {validPts.map((pt, idx) => (
                          <circle
                            key={idx}
                            cx={pt.x}
                            cy={pt.y}
                            r={4}
                            fill={s.color}
                            stroke="var(--card)"
                            strokeWidth={1.5}
                          />
                        ))}
                      </g>
                    )
                  })}

                  {/* X labels + hit zones */}
                  {drill.labels.map((lbl, i) => {
                    const x = bxOf(i, drill.labels.length)
                    return (
                      <g
                        key={lbl}
                        onMouseEnter={() => setHoveredDrillIdx(i)}
                        onMouseLeave={() => setHoveredDrillIdx(null)}
                        className="cursor-pointer"
                      >
                        <rect
                          x={x - bPlotW / 6}
                          y={bPadT}
                          width={bPlotW / 3}
                          height={bPlotH + bPadB}
                          fill="transparent"
                        />
                        <text
                          x={x}
                          y={botH - 6}
                          textAnchor="middle"
                          className="fill-muted-foreground text-[11px]"
                        >
                          {lbl}
                        </text>
                      </g>
                    )
                  })}
                </svg>

                {hoveredDrillIdx !== null && (
                  <div
                    className="pointer-events-none absolute top-2 z-20 min-w-[140px] rounded-md border border-border bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-md"
                    style={{
                      left: `${hoveredDrillIdx === 0 ? 18 : hoveredDrillIdx === 2 ? 82 : 50}%`,
                      transform: "translateX(-50%)",
                    }}
                  >
                    <div className="mb-1 font-medium">
                      {drill.labels[hoveredDrillIdx]}
                    </div>
                    {drill.series.map((s) => {
                      const val = s.values[hoveredDrillIdx]
                      if (val === null) return null
                      return (
                        <div
                          key={s.name}
                          className="flex items-center justify-between gap-3 text-[11px]"
                        >
                          <span className="flex items-center gap-1.5 text-muted-foreground">
                            <span
                              className="size-2 rounded-full"
                              style={{ backgroundColor: s.color }}
                            />
                            {s.name}
                          </span>
                          <span className="font-mono tabular-nums">{val}d</span>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="grid h-[160px] place-items-center rounded-md border border-dashed border-border text-xs text-muted-foreground">
              No route selected. Click a bar above.
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
