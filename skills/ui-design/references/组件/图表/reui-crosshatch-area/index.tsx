// 来源: https://reui.io/r/styles/base-nova/c-chart-18.json (MIT)
// 移植说明: 用 lucide-react 的 TrendingUp 替换站内 IconPlaceholder，用 @/ui/badge 加 success-light 配色还原 ReUI 徽章，内置 card.tsx/chart.tsx 与局部 --chart-1..5，并用 useId 隔离 SVG pattern ID
"use client"

import { type CSSProperties, useId } from "react"
import { TrendingUp } from "lucide-react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"

import { Badge } from "@/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "./chart"
import "./styles.css"

const chartData = [
  { month: "January", api: 1820, webhook: 1640 },
  { month: "February", api: 2340, webhook: 2160 },
  { month: "March", api: 1960, webhook: 1880 },
  { month: "April", api: 2780, webhook: 2540 },
  { month: "May", api: 2100, webhook: 1920 },
  { month: "June", api: 3120, webhook: 2880 },
  { month: "July", api: 2540, webhook: 2320 },
  { month: "August", api: 3480, webhook: 3160 },
  { month: "September", api: 2860, webhook: 2580 },
  { month: "October", api: 2420, webhook: 2140 },
  { month: "November", api: 3240, webhook: 2960 },
  { month: "December", api: 2680, webhook: 2440 },
]

const chartConfig = {
  api: {
    label: "API Calls",
    color: "var(--chart-1)",
  },
  webhook: {
    label: "Webhooks",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig

function CrosshatchPattern({
  config,
  prefix,
}: {
  config: ChartConfig
  prefix: string
}) {
  const entries = Object.entries(config).filter(([, v]) => v.color)
  return (
    <>
      {entries.map(([key, { color }]) => (
        <pattern
          key={key}
          id={`${prefix}-crosshatch-${key}`}
          x="0"
          y="0"
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0,8 L8,0" stroke={color} strokeWidth="0.8" opacity="0.4" />
          <path d="M0,0 L8,8" stroke={color} strokeWidth="0.8" opacity="0.2" />
        </pattern>
      ))}
    </>
  )
}

export function Pattern() {
  const uid = useId().replace(/:/g, "")
  const prefix = `chart18-${uid}`

  return (
    <div className="reui-crosshatch-area-scope mx-auto w-full max-w-md">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>
            Request Volume
            <Badge
              variant="secondary"
              className="ml-2 border-transparent bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400"
            >
              <TrendingUp className="size-3" aria-hidden="true" />
              +12.8%
            </Badge>
          </CardTitle>
          <CardDescription>
            API and webhook traffic over 12 months
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig}>
            <AreaChart
              accessibilityLayer
              data={chartData}
              margin={{ top: 20, right: 0, bottom: 0, left: 0 }}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tickFormatter={(value) => value.slice(0, 3)}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    indicator="dot"
                    className="min-w-40 gap-2.5"
                    labelFormatter={(value) => (
                      <div className="mb-0.5 border-b border-border/50 pb-2">
                        <span className="text-xs font-medium">
                          {value} 2024
                        </span>
                      </div>
                    )}
                    formatter={(value, name) => (
                      <div className="flex w-full items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <div
                            className="h-2.5 w-2.5 shrink-0 rounded-xs bg-(--color-bg)"
                            style={
                              {
                                "--color-bg": `var(--color-${name})`,
                              } as CSSProperties
                            }
                          />
                          <span className="text-muted-foreground">
                            {chartConfig[name as keyof typeof chartConfig]
                              ?.label || name}
                          </span>
                        </div>
                        <span className="font-semibold text-foreground tabular-nums">
                          {Number(value).toLocaleString()}
                        </span>
                      </div>
                    )}
                  />
                }
              />
              <defs>
                <CrosshatchPattern config={chartConfig} prefix={prefix} />
              </defs>
              <Area
                dataKey="webhook"
                type="natural"
                fill={`url(#${prefix}-crosshatch-webhook)`}
                fillOpacity={0.5}
                stroke="var(--color-webhook)"
                stackId="a"
                strokeWidth={1}
              />
              <Area
                dataKey="api"
                type="natural"
                fill={`url(#${prefix}-crosshatch-api)`}
                fillOpacity={0.5}
                stroke="var(--color-api)"
                stackId="a"
                strokeWidth={1}
              />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}

export default function Demo() {
  return <Pattern />
}
