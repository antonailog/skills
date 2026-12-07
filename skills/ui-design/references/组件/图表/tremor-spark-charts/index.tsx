// 来源: https://raw.githubusercontent.com/tremorlabs/tremor/main/src/components/SparkChart/SparkChart.tsx | License: Apache-2.0
// 移植说明: 原样移植 Tremor SparkAreaChart / SparkLineChart / SparkBarChart 与 chartColors/getYAxisDomain 工具；由于原作仅提供原语，按 Tremor 文档风格拼装三合一卡片与可切换 fill / type / autoMinValue 的交互演示

"use client"

import * as React from "react"
import { VariantTabs } from "@/lib/variant-tabs"
import { Switch } from "@/ui/switch"
import { cn } from "@/lib/utils"
import {
  SparkAreaChart,
  SparkBarChart,
  SparkLineChart,
} from "./SparkChart"
import type { AvailableChartColorsKeys } from "./chartColors"

type ViewMode = "all" | "area" | "line" | "bar"
type FillMode = "gradient" | "solid" | "none"
type StackMode = "default" | "stacked" | "percent"

const VIEW_TABS = [
  { key: "all", label: "三合一总览" },
  { key: "area", label: "SparkAreaChart" },
  { key: "line", label: "SparkLineChart" },
  { key: "bar", label: "SparkBarChart" },
] as const

const chartdata = [
  { month: "Jan 24", Performance: 4000, Benchmark: 3000, Volume: 2100 },
  { month: "Feb 24", Performance: 3800, Benchmark: 3200, Volume: 1950 },
  { month: "Mar 24", Performance: 4250, Benchmark: 3100, Volume: 2400 },
  { month: "Apr 24", Performance: 4120, Benchmark: 3350, Volume: 2280 },
  { month: "May 24", Performance: 4580, Benchmark: 3480, Volume: 2650 },
  { month: "Jun 24", Performance: 4390, Benchmark: 3620, Volume: 2510 },
  { month: "Jul 24", Performance: 4820, Benchmark: 3710, Volume: 2920 },
  { month: "Aug 24", Performance: 4710, Benchmark: 3890, Volume: 2760 },
  { month: "Sep 24", Performance: 5120, Benchmark: 3940, Volume: 3150 },
  { month: "Oct 24", Performance: 5040, Benchmark: 4110, Volume: 3020 },
  { month: "Nov 24", Performance: 5390, Benchmark: 4280, Volume: 3410 },
  { month: "Dec 24", Performance: 5680, Benchmark: 4420, Volume: 3680 },
]

const tickerRows: {
  ticker: string
  company: string
  price: string
  delta: string
  positive: boolean
  color: AvailableChartColorsKeys
  data: { d: string; v: number }[]
}[] = [
  {
    ticker: "AAPL",
    company: "Apple Inc.",
    price: "$179.26",
    delta: "+1.72%",
    positive: true,
    color: "emerald",
    data: [
      { d: "1", v: 171 },
      { d: "2", v: 173 },
      { d: "3", v: 172 },
      { d: "4", v: 175 },
      { d: "5", v: 174 },
      { d: "6", v: 177 },
      { d: "7", v: 176 },
      { d: "8", v: 179 },
    ],
  },
  {
    ticker: "MSFT",
    company: "Microsoft Corp.",
    price: "$421.90",
    delta: "+0.84%",
    positive: true,
    color: "blue",
    data: [
      { d: "1", v: 410 },
      { d: "2", v: 414 },
      { d: "3", v: 412 },
      { d: "4", v: 416 },
      { d: "5", v: 418 },
      { d: "6", v: 415 },
      { d: "7", v: 420 },
      { d: "8", v: 422 },
    ],
  },
  {
    ticker: "NVDA",
    company: "NVIDIA Corp.",
    price: "$128.45",
    delta: "-0.63%",
    positive: false,
    color: "pink",
    data: [
      { d: "1", v: 134 },
      { d: "2", v: 133 },
      { d: "3", v: 135 },
      { d: "4", v: 131 },
      { d: "5", v: 132 },
      { d: "6", v: 129 },
      { d: "7", v: 130 },
      { d: "8", v: 128 },
    ],
  },
]

function OptionPills<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly T[]
  value: T
  onChange: (next: T) => void
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="inline-flex rounded-md border border-border bg-muted/50 p-0.5">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={cn(
              "cursor-pointer rounded px-2 py-0.5 text-xs font-medium transition-colors",
              value === opt
                ? "bg-background text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function Demo() {
  const [view, setView] = React.useState<ViewMode>("all")
  const [fill, setFill] = React.useState<FillMode>("gradient")
  const [stackType, setStackType] = React.useState<StackMode>("default")
  const [autoMinValue, setAutoMinValue] = React.useState(true)
  const autoId = React.useId()

  const showArea = view === "all" || view === "area"
  const showLine = view === "all" || view === "line"
  const showBar = view === "all" || view === "bar"

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VIEW_TABS} value={view} onChange={setView} />
      </div>

      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border pb-3">
          {showArea && (
            <OptionPills
              label="fill"
              options={["gradient", "solid", "none"] as const}
              value={fill}
              onChange={setFill}
            />
          )}
          {(showArea || showBar) && (
            <OptionPills
              label="type"
              options={["default", "stacked", "percent"] as const}
              value={stackType}
              onChange={setStackType}
            />
          )}
          <div className="flex items-center gap-2">
            <Switch
              id={autoId}
              size="sm"
              checked={autoMinValue}
              onCheckedChange={setAutoMinValue}
            />
            <label
              htmlFor={autoId}
              className="cursor-pointer text-xs font-medium text-muted-foreground select-none"
            >
              autoMinValue
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {showArea && (
            <div className="flex items-center justify-between gap-4 rounded-lg border border-border/80 bg-background px-4 py-3.5">
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">
                  SparkAreaChart
                </p>
                <p className="mt-0.5 text-sm font-semibold">
                  Performance vs Benchmark
                </p>
                <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <span className="size-2 rounded-full bg-emerald-500" />
                    Performance
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="size-2 rounded-full bg-blue-500" />
                    Benchmark
                  </span>
                </div>
              </div>
              <SparkAreaChart
                data={chartdata}
                index="month"
                categories={["Performance", "Benchmark"]}
                colors={["emerald", "blue"]}
                fill={fill}
                type={stackType}
                autoMinValue={autoMinValue}
                className={cn(
                  "shrink-0",
                  view === "area" ? "h-24 w-64" : "h-12 w-36"
                )}
              />
              <div className="flex shrink-0 flex-col items-end">
                <span className="text-sm font-semibold tabular-nums">
                  5,680
                </span>
                <span className="mt-0.5 rounded bg-emerald-500 px-1.5 py-0.5 text-xs font-medium text-white tabular-nums">
                  +42.0%
                </span>
              </div>
            </div>
          )}

          {showLine && (
            <div className="flex items-center justify-between gap-4 rounded-lg border border-border/80 bg-background px-4 py-3.5">
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">
                  SparkLineChart
                </p>
                <p className="mt-0.5 text-sm font-semibold">
                  Multi-series Trend
                </p>
                <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <span className="size-2 rounded-full bg-violet-500" />
                    Performance
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="size-2 rounded-full bg-amber-500" />
                    Volume
                  </span>
                </div>
              </div>
              <SparkLineChart
                data={chartdata}
                index="month"
                categories={["Performance", "Volume"]}
                colors={["violet", "amber"]}
                autoMinValue={autoMinValue}
                className={cn(
                  "shrink-0",
                  view === "line" ? "h-24 w-64" : "h-12 w-36"
                )}
              />
              <div className="flex shrink-0 flex-col items-end">
                <span className="text-sm font-semibold tabular-nums">
                  3,680
                </span>
                <span className="mt-0.5 rounded bg-violet-500/15 px-1.5 py-0.5 text-xs font-medium text-violet-600 tabular-nums dark:text-violet-400">
                  12 mos
                </span>
              </div>
            </div>
          )}

          {showBar && (
            <div className="flex items-center justify-between gap-4 rounded-lg border border-border/80 bg-background px-4 py-3.5">
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">
                  SparkBarChart
                </p>
                <p className="mt-0.5 text-sm font-semibold">
                  Monthly Allocation
                </p>
                <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <span className="size-2 rounded-full bg-cyan-500" />
                    Benchmark
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="size-2 rounded-full bg-blue-500" />
                    Volume
                  </span>
                </div>
              </div>
              <SparkBarChart
                data={chartdata}
                index="month"
                categories={["Benchmark", "Volume"]}
                colors={["cyan", "blue"]}
                type={stackType}
                autoMinValue={autoMinValue}
                className={cn(
                  "shrink-0",
                  view === "bar" ? "h-24 w-64" : "h-12 w-36"
                )}
              />
              <div className="flex shrink-0 flex-col items-end">
                <span className="text-sm font-semibold tabular-nums">
                  8,100
                </span>
                <span className="mt-0.5 rounded bg-blue-500/15 px-1.5 py-0.5 text-xs font-medium text-blue-600 tabular-nums dark:text-blue-400">
                  {stackType}
                </span>
              </div>
            </div>
          )}
        </div>

        {view === "all" && (
          <div className="rounded-lg border border-border/80 bg-background">
            <div className="border-b border-border/60 px-4 py-2 text-xs font-medium text-muted-foreground">
              Inline Table Sparklines (autoMinValue = {String(autoMinValue)})
            </div>
            <div className="divide-y divide-border/60">
              {tickerRows.map((row) => (
                <div
                  key={row.ticker}
                  className="flex items-center justify-between gap-3 px-4 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{row.ticker}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {row.company}
                    </p>
                  </div>
                  <SparkAreaChart
                    data={row.data}
                    index="d"
                    categories={["v"]}
                    colors={[row.color]}
                    fill={fill}
                    autoMinValue={autoMinValue}
                    className="h-8 w-24 shrink-0"
                  />
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium tabular-nums">
                      {row.price}
                    </span>
                    <span
                      className={cn(
                        "min-w-14 rounded px-1.5 py-0.5 text-right text-xs font-medium text-white tabular-nums",
                        row.positive ? "bg-emerald-500" : "bg-pink-500"
                      )}
                    >
                      {row.delta}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
