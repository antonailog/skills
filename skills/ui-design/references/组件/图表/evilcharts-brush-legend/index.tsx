// 来源: https://evilcharts.com/r/ex-brush-area-chart.json | License: MIT
// 移植说明: 原样移植 EvilCharts 的 EvilAreaChart / EvilBrush / ChartLegend / ChartTooltip 套件，补充轻量 recharts-dot.tsx；将 LoadingIndicator 移至 ResponsiveContainer 外层 overlay 插槽以避免多子节点报错，顶部提供交互态与 Loading 骨架态切换

"use client"

import * as React from "react"
import { VariantTabs } from "@/lib/variant-tabs"
import { EvilAreaChart } from "./recharts-area-chart"
import type { ChartConfig } from "./recharts-chart"
import type { EvilBrushRange } from "./recharts-brush"

type DemoMode = "interactive" | "frosted" | "loading"

const MODES = [
  { key: "interactive", label: "交互模式（Brush + 可点图例）" },
  { key: "frosted", label: "毛玻璃提示 + 圆形图例" },
  { key: "loading", label: "加载骨架态" },
] as const

const data = [
  { date: "June 1", desktop: 412, mobile: 268 },
  { date: "June 2", desktop: 468, mobile: 301 },
  { date: "June 3", desktop: 501, mobile: 334 },
  { date: "June 4", desktop: 486, mobile: 312 },
  { date: "June 5", desktop: 523, mobile: 349 },
  { date: "June 6", desktop: 297, mobile: 198 },
  { date: "June 7", desktop: 264, mobile: 173 },
  { date: "June 8", desktop: 534, mobile: 356 },
  { date: "June 9", desktop: 578, mobile: 384 },
  { date: "June 10", desktop: 612, mobile: 402 },
  { date: "June 11", desktop: 596, mobile: 391 },
  { date: "June 12", desktop: 641, mobile: 428 },
  { date: "June 13", desktop: 351, mobile: 236 },
  { date: "June 14", desktop: 318, mobile: 211 },
  { date: "June 15", desktop: 663, mobile: 441 },
  { date: "June 16", desktop: 702, mobile: 467 },
  { date: "June 17", desktop: 688, mobile: 452 },
  { date: "June 18", desktop: 731, mobile: 489 },
  { date: "June 19", desktop: 754, mobile: 503 },
  { date: "June 20", desktop: 402, mobile: 271 },
  { date: "June 21", desktop: 376, mobile: 249 },
  { date: "June 22", desktop: 769, mobile: 512 },
  { date: "June 23", desktop: 812, mobile: 538 },
  { date: "June 24", desktop: 798, mobile: 524 },
  { date: "June 25", desktop: 843, mobile: 561 },
  { date: "June 26", desktop: 867, mobile: 579 },
  { date: "June 27", desktop: 451, mobile: 302 },
  { date: "June 28", desktop: 428, mobile: 287 },
  { date: "June 29", desktop: 881, mobile: 594 },
  { date: "June 30", desktop: 926, mobile: 618 },
]

const chartConfig = {
  desktop: {
    label: "Desktop",
    colors: {
      light: ["#047857"],
      dark: ["#10b981"],
    },
  },
  mobile: {
    label: "Mobile",
    colors: {
      light: ["#be123c"],
      dark: ["#f43f5e"],
    },
  },
} satisfies ChartConfig

export function EvilExampleBrushAreaChart() {
  const [mode, setMode] = React.useState<DemoMode>("interactive")
  const [range, setRange] = React.useState<EvilBrushRange>({
    startIndex: 0,
    endIndex: data.length - 1,
  })
  const [selectedSeries, setSelectedSeries] = React.useState<string | null>(
    null
  )

  const startDate = data[range.startIndex]?.date ?? data[0].date
  const endDate = data[range.endIndex]?.date ?? data[data.length - 1].date
  const spanDays = range.endIndex - range.startIndex + 1

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={MODES} value={mode} onChange={setMode} />

      <div className="w-full rounded-xl border bg-card text-card-foreground shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-4 py-3">
          <div>
            <p className="text-sm font-semibold">Daily Visitors</p>
            <p className="text-xs text-muted-foreground">
              Drag brush handles or window to zoom · click legend or area to
              isolate series
            </p>
          </div>
          <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
            <span className="rounded-md bg-muted px-2 py-0.5 tabular-nums">
              {startDate} – {endDate} ({spanDays}d)
            </span>
            {selectedSeries && (
              <span className="rounded-md bg-primary/10 px-2 py-0.5 font-medium text-foreground">
                Focus: {selectedSeries}
              </span>
            )}
          </div>
        </div>

        <div className="h-[340px] w-full">
          <EvilAreaChart
            data={data}
            config={chartConfig}
            className="h-full w-full p-4"
            curveType="monotone"
            xDataKey="date"
            isLoading={mode === "loading"}
            onSelectionChange={setSelectedSeries}
          >
            <EvilAreaChart.Grid />
            <EvilAreaChart.XAxis
              dataKey="date"
              tickFormatter={(value) => String(value).split(" ")[1] ?? ""}
            />
            <EvilAreaChart.Brush
              height={56}
              formatLabel={(value) => String(value)}
              onChange={setRange}
            />
            <EvilAreaChart.Legend
              isClickable
              variant={mode === "frosted" ? "circle" : "rounded-square"}
            />
            <EvilAreaChart.Tooltip
              variant={mode === "frosted" ? "frosted-glass" : "default"}
              roundness={mode === "frosted" ? "xl" : "lg"}
            />
            <EvilAreaChart.Area
              dataKey="desktop"
              variant="gradient"
              isClickable
            />
            <EvilAreaChart.Area
              dataKey="mobile"
              variant="gradient"
              isClickable
            />
          </EvilAreaChart>
        </div>
      </div>
    </div>
  )
}

export default function Demo() {
  return <EvilExampleBrushAreaChart />
}
