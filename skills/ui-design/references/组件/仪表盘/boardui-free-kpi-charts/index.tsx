// 来源：https://www.boardui.com/r/stat-cards.json、revenue-chart-card.json、orders-chart-card.json（演示页 https://www.boardui.com/zh-hans/components/stat-cards），许可证 MIT
// 移植：完整组合 BoardUI 免费开源三件套——4 列 StatCards（支持 footer 渐变图标+信息提示+白色底条 与 plain 紧凑两种变体）、Recharts RevenueChartCard（ComposedChart 渐变面积+本年实线 vs 去年虚线 + ActiveDot 同心光晕）与 Recharts OrdersChartCard（BarChart 双列圆角柱图），两张图表均支持 Weekly/Monthly/Yearly 周期切换及悬停回显单月大数字与涨跌胶囊。
// 适配：包裹在 560px 迷你应用框内；图表直接使用原版 recharts（ComposedChart/Area/Line 与 BarChart/Bar），Tooltip 与 BoardUI 浅色表面/状态色 token 在组件内局部实现。
import * as React from "react"
import {
  RiArrowDownCircleFill,
  RiArrowUpCircleFill,
  RiBox3Line,
  RiChatSmile2Line,
  RiCoinsFill,
  RiGroupFill,
  RiGroupLine,
  RiIndeterminateCircleFill,
  RiInformationFill,
  RiRefund2Fill,
  RiShoppingBasket2Fill,
  RiShoppingBasketLine,
  type RemixiconComponentType,
} from "@remixicon/react"
import {
  Area,
  Bar,
  BarChart,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { cn } from "@/lib/utils"
import { VariantTabs } from "@/lib/variant-tabs"

import "./styles.css"

type IconComponent = RemixiconComponentType

type StatTone = "blue" | "orange" | "purple" | "pink"
type DeltaColor = "lime" | "rose" | "neutral"
type PeriodKey = "Weekly" | "Monthly" | "Yearly"

interface Stat {
  icon: IconComponent
  label: string
  value: string
  delta: string
  deltaColor: DeltaColor
  tone?: StatTone
  caption?: string
  hint?: string
}

const DEFAULT_PLAIN_STATS: Stat[] = [
  {
    icon: RiGroupLine,
    label: "Customers",
    value: "14,592",
    delta: "+5.3%",
    deltaColor: "lime",
  },
  {
    icon: RiBox3Line,
    label: "Unit sold",
    value: "385",
    delta: "-2.1%",
    deltaColor: "rose",
  },
  {
    icon: RiShoppingBasketLine,
    label: "Orders",
    value: "1,394",
    delta: "0.00%",
    deltaColor: "neutral",
  },
  {
    icon: RiChatSmile2Line,
    label: "Support tickets",
    value: "708",
    delta: "+12.8%",
    deltaColor: "lime",
  },
]

const DEFAULT_FOOTER_STATS: Stat[] = [
  {
    icon: RiCoinsFill,
    label: "Total revenue",
    value: "$152,313.92",
    delta: "16%",
    deltaColor: "lime",
    tone: "blue",
    hint: "Gross revenue across every channel this month, before refunds. The change is against the same days last month.",
  },
  {
    icon: RiShoppingBasket2Fill,
    label: "Total orders",
    value: "25,162",
    delta: "20%",
    deltaColor: "lime",
    tone: "orange",
    hint: "Checkouts completed this month, repeat purchases included. The change is against the same days last month.",
  },
  {
    icon: RiGroupFill,
    label: "New customers",
    value: "3,847",
    delta: "8.1%",
    deltaColor: "lime",
    tone: "purple",
    hint: "People who bought for the first time this month. The change is against the same days last month.",
  },
  {
    icon: RiRefund2Fill,
    label: "Refunds",
    value: "$4,209.44",
    delta: "2.4%",
    deltaColor: "rose",
    tone: "pink",
    hint: "Value of orders refunded this month. Down is good here, so the change reads in red when refunds rise.",
  },
]

const TILE_TONES: Record<StatTone, string> = {
  blue: "from-blue-500 to-blue-600",
  orange: "from-orange-400 to-orange-500",
  purple: "from-purple-500 to-purple-600",
  pink: "from-pink-500 to-pink-600",
}

const STAT_VARIANTS = [
  { key: "footer", label: "Footer 卡片" },
  { key: "plain", label: "Plain 紧凑" },
] as const

const PERIODS: PeriodKey[] = ["Weekly", "Monthly", "Yearly"]

const MONTHS_FULL: Record<string, string> = {
  Jan: "January",
  Feb: "February",
  Mar: "March",
  Apr: "April",
  May: "May",
  Jun: "June",
  Jul: "July",
  Aug: "August",
  Sep: "September",
  Oct: "October",
  Nov: "November",
  Dec: "December",
}

type SeriesPoint = { label: string; current: number; previous: number }

const REVENUE_BY_PERIOD: Record<PeriodKey, SeriesPoint[]> = {
  Weekly: [
    { label: "Mon", current: 1840, previous: 1520 },
    { label: "Tue", current: 2120, previous: 1790 },
    { label: "Wed", current: 1960, previous: 1880 },
    { label: "Thu", current: 2490, previous: 2040 },
    { label: "Fri", current: 2860, previous: 2310 },
    { label: "Sat", current: 3120, previous: 2650 },
    { label: "Sun", current: 2740, previous: 2410 },
  ],
  Monthly: [
    { label: "Jan", current: 9840, previous: 8210 },
    { label: "Feb", current: 10120, previous: 8460 },
    { label: "Mar", current: 11380, previous: 9950 },
    { label: "Apr", current: 10960, previous: 10240 },
    { label: "May", current: 12210, previous: 10880 },
    { label: "Jun", current: 12740, previous: 11020 },
    { label: "Jul", current: 13980, previous: 11760 },
    { label: "Aug", current: 13120, previous: 12030 },
    { label: "Sep", current: 14210, previous: 12190 },
    { label: "Oct", current: 14690, previous: 12480 },
    { label: "Nov", current: 14360, previous: 12160 },
    { label: "Dec", current: 14704, previous: 11924 },
  ],
  Yearly: [
    { label: "2021", current: 64200, previous: 51800 },
    { label: "2022", current: 86400, previous: 64200 },
    { label: "2023", current: 108900, previous: 86400 },
    { label: "2024", current: 127300, previous: 108900 },
    { label: "2025", current: 152314, previous: 127300 },
  ],
}

const ORDERS_BY_PERIOD: Record<PeriodKey, SeriesPoint[]> = {
  Weekly: [
    { label: "Mon", current: 310, previous: 275 },
    { label: "Tue", current: 365, previous: 312 },
    { label: "Wed", current: 342, previous: 330 },
    { label: "Thu", current: 418, previous: 356 },
    { label: "Fri", current: 486, previous: 402 },
    { label: "Sat", current: 524, previous: 448 },
    { label: "Sun", current: 448, previous: 390 },
  ],
  Monthly: [
    { label: "Jan", current: 1680, previous: 1510 },
    { label: "Feb", current: 1740, previous: 1480 },
    { label: "Mar", current: 1920, previous: 1650 },
    { label: "Apr", current: 1850, previous: 1620 },
    { label: "May", current: 2040, previous: 1710 },
    { label: "Jun", current: 2110, previous: 1760 },
    { label: "Jul", current: 2290, previous: 1840 },
    { label: "Aug", current: 2180, previous: 1890 },
    { label: "Sep", current: 2320, previous: 1930 },
    { label: "Oct", current: 2410, previous: 1970 },
    { label: "Nov", current: 2280, previous: 1810 },
    { label: "Dec", current: 2342, previous: 1798 },
  ],
  Yearly: [
    { label: "2021", current: 11240, previous: 9400 },
    { label: "2022", current: 14860, previous: 11240 },
    { label: "2023", current: 18120, previous: 14860 },
    { label: "2024", current: 21168, previous: 18120 },
    { label: "2025", current: 25162, previous: 21168 },
  ],
}

function describeDelta(current: number, previous: number) {
  if (previous === 0) return { label: "New", color: "neutral" as DeltaColor }
  const change = ((current - previous) / previous) * 100
  const rounded = Math.round(change * 10) / 10
  if (rounded === 0) return { label: "0%", color: "neutral" as DeltaColor }
  return {
    label: `${rounded > 0 ? "+" : ""}${rounded}%`,
    color: (rounded > 0 ? "lime" : "rose") as DeltaColor,
  }
}

function useSmoothNumber(target: number, duration = 260) {
  const [val, setVal] = React.useState(target)
  const prevRef = React.useRef(target)
  React.useEffect(() => {
    const from = prevRef.current
    if (from === target) return
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      const next = Math.round(from + (target - from) * eased)
      setVal(next)
      if (p < 1) raf = requestAnimationFrame(tick)
      else prevRef.current = target
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, duration])
  return val
}

function Chip({
  color,
  children,
}: {
  color: DeltaColor
  children: React.ReactNode
}) {
  const style: React.CSSProperties =
    color === "lime"
      ? {
          backgroundColor: "var(--bfkc-lime-bg)",
          color: "var(--bfkc-lime-text)",
        }
      : color === "rose"
        ? {
            backgroundColor: "var(--bfkc-rose-bg)",
            color: "var(--bfkc-rose-text)",
          }
        : {
            backgroundColor: "var(--bfkc-neutral-bg)",
            color: "var(--muted-foreground)",
          }
  return (
    <span
      style={style}
      className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap tabular-nums"
    >
      {children}
    </span>
  )
}

function DeltaPill({
  delta,
  deltaColor,
}: {
  delta: string
  deltaColor: DeltaColor
}) {
  const Icon =
    deltaColor === "lime"
      ? RiArrowUpCircleFill
      : deltaColor === "rose"
        ? RiArrowDownCircleFill
        : RiIndeterminateCircleFill
  const bgVar =
    deltaColor === "lime"
      ? "var(--bfkc-lime-bg)"
      : deltaColor === "rose"
        ? "var(--bfkc-rose-bg)"
        : "var(--bfkc-neutral-bg)"
  const textVar =
    deltaColor === "lime"
      ? "var(--bfkc-lime-text)"
      : deltaColor === "rose"
        ? "var(--bfkc-rose-text)"
        : "var(--muted-foreground)"

  return (
    <span
      style={{ backgroundColor: bgVar, color: textVar }}
      className="inline-flex shrink-0 items-center gap-1 rounded-full py-0.5 pe-2 ps-1 text-xs font-medium tabular-nums"
    >
      <Icon className="size-4 shrink-0" aria-hidden />
      <span>{delta}</span>
    </span>
  )
}

function StatHint({ label, hint }: { label: string; hint: string }) {
  const [open, setOpen] = React.useState(false)
  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label={`About ${label}`}
        onClick={() => setOpen((v) => !v)}
        className="flex cursor-pointer items-center justify-center rounded-full text-muted-foreground/70 transition-colors hover:text-foreground"
      >
        <RiInformationFill className="size-5" aria-hidden />
      </button>
      {open && (
        <div
          role="tooltip"
          className="absolute top-6 right-0 z-30 w-56 rounded-xl border bg-popover p-2.5 text-xs leading-relaxed text-popover-foreground shadow-lg"
        >
          {hint}
        </div>
      )}
    </div>
  )
}

function PeriodSegmented({
  value,
  onChange,
}: {
  value: PeriodKey
  onChange: (p: PeriodKey) => void
}) {
  return (
    <div
      className="inline-flex items-center rounded-lg p-0.5 text-[11px]"
      style={{ backgroundColor: "var(--bfkc-icon-bg)" }}
    >
      {PERIODS.map((p) => {
        const active = p === value
        return (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            style={
              active ? { backgroundColor: "var(--bfkc-inner)" } : undefined
            }
            className={cn(
              "cursor-pointer rounded-md px-2 py-0.5 font-medium transition-all",
              active
                ? "text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {p}
          </button>
        )
      })}
    </div>
  )
}

const formatRevenueK = (value: number) =>
  value >= 1000 ? `$${Math.round(value / 1000)}k` : `$${value}`

const formatOrdersK = (value: number) =>
  value >= 1000
    ? `${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k`
    : `${value}`

function RevenueActiveDot({ cx: x, cy: y }: { cx?: number; cy?: number }) {
  if (x === undefined || y === undefined) return null
  return (
    <g>
      <circle cx={x} cy={y} r={7} fill="var(--bfkc-chart-rev)" opacity={0.25} />
      <circle
        cx={x}
        cy={y}
        r={4}
        fill="var(--bfkc-chart-rev)"
        stroke="var(--bfkc-surface)"
        strokeWidth={2}
      />
    </g>
  )
}

function RevenueChartCard() {
  const [period, setPeriod] = React.useState<PeriodKey>("Monthly")
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null)
  const gradId = React.useId()

  const data = REVENUE_BY_PERIOD[period]
  const totalCurrent = data.reduce((s, d) => s + d.current, 0)
  const totalPrevious = data.reduce((s, d) => s + d.previous, 0)
  const point =
    activeIndex !== null && activeIndex < data.length
      ? data[activeIndex]
      : null

  const headline = point ? point.current : totalCurrent
  const comparison = point ? point.previous : totalPrevious
  const delta = describeDelta(headline, comparison)
  const label = point ? (MONTHS_FULL[point.label] ?? point.label) : "Revenue"
  const display = useSmoothNumber(Math.round(headline))

  const yMax = Math.max(...data.map((d) => Math.max(d.current, d.previous)))

  return (
    <section
      style={{ backgroundColor: "var(--bfkc-surface)" }}
      className="flex h-[324px] min-w-0 flex-1 flex-col gap-4 rounded-2xl px-4 pt-4 pb-3"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <div className="flex items-center gap-2">
            <p className="text-2xl font-semibold tracking-tight whitespace-nowrap tabular-nums">
              ${display.toLocaleString("en-US")}
            </p>
            <Chip color={delta.color}>{delta.label}</Chip>
          </div>
          <p className="text-xs text-muted-foreground tabular-nums">
            ${Math.round(comparison).toLocaleString("en-US")}{" "}
            {point ? "a year earlier" : "last year"}
          </p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <PeriodSegmented
            value={period}
            onChange={(p) => {
              setPeriod(p)
              setActiveIndex(null)
            }}
          />
          <dl className="flex items-center gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: "var(--bfkc-chart-rev)" }}
              />
              <dt>This year</dt>
            </div>
            <div className="flex items-center gap-1.5">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: "var(--bfkc-chart-neutral)" }}
              />
              <dt>Last year</dt>
            </div>
          </dl>
        </div>
      </div>

      <div className="min-h-0 w-full flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 4, right: 6, bottom: 0, left: 0 }}
            onMouseMove={(state) => {
              const index = Number(state?.activeTooltipIndex)
              if (state?.isTooltipActive && Number.isFinite(index)) {
                setActiveIndex(index)
              }
            }}
            onMouseLeave={() => setActiveIndex(null)}
          >
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor="var(--bfkc-chart-rev-fill)"
                  stopOpacity={0.35}
                />
                <stop
                  offset="100%"
                  stopColor="var(--bfkc-chart-rev-fill)"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <YAxis
              width={44}
              domain={[0, yMax * 1.1]}
              tickCount={4}
              tickFormatter={formatRevenueK}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
            />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={12}
              interval="preserveStartEnd"
              tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
            />
            <Tooltip
              content={() => null}
              cursor={{
                stroke: "var(--border)",
                strokeWidth: 1,
                strokeDasharray: "4 4",
              }}
            />
            <Line
              type="monotone"
              dataKey="previous"
              stroke="var(--bfkc-chart-neutral)"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
              activeDot={false}
              isAnimationActive
              animationDuration={450}
            />
            <Area
              type="monotone"
              dataKey="current"
              stroke="none"
              fill={`url(#${gradId})`}
              isAnimationActive
              animationDuration={450}
            />
            <Line
              type="monotone"
              dataKey="current"
              stroke="var(--bfkc-chart-rev)"
              strokeWidth={2.5}
              dot={false}
              activeDot={<RevenueActiveDot />}
              isAnimationActive
              animationDuration={450}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

function OrdersChartCard() {
  const [period, setPeriod] = React.useState<PeriodKey>("Monthly")
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null)

  const data = ORDERS_BY_PERIOD[period]
  const totalCurrent = data.reduce((s, d) => s + d.current, 0)
  const totalPrevious = data.reduce((s, d) => s + d.previous, 0)
  const point =
    activeIndex !== null && activeIndex < data.length
      ? data[activeIndex]
      : null

  const headline = point ? point.current : totalCurrent
  const comparison = point ? point.previous : totalPrevious
  const delta = describeDelta(headline, comparison)
  const label = point ? (MONTHS_FULL[point.label] ?? point.label) : "Orders"
  const display = useSmoothNumber(headline)

  const yMax = Math.max(...data.map((d) => Math.max(d.current, d.previous)))

  return (
    <section
      style={{ backgroundColor: "var(--bfkc-surface)" }}
      className="flex h-[324px] min-w-0 flex-1 flex-col gap-4 rounded-2xl px-4 pt-4 pb-3"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <div className="flex items-center gap-2">
            <p className="text-2xl font-semibold tracking-tight whitespace-nowrap tabular-nums">
              {display.toLocaleString("en-US")}
            </p>
            <Chip color={delta.color}>{delta.label}</Chip>
          </div>
          <p className="text-xs text-muted-foreground tabular-nums">
            {comparison.toLocaleString("en-US")}{" "}
            {point ? "a year earlier" : "last year"}
          </p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <PeriodSegmented
            value={period}
            onChange={(p) => {
              setPeriod(p)
              setActiveIndex(null)
            }}
          />
          <dl className="flex items-center gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: "var(--bfkc-chart-ord)" }}
              />
              <dt>This year</dt>
            </div>
            <div className="flex items-center gap-1.5">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: "var(--bfkc-chart-neutral)" }}
              />
              <dt>Last year</dt>
            </div>
          </dl>
        </div>
      </div>

      <div className="min-h-0 w-full flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 4, right: 6, bottom: 0, left: 0 }}
            barCategoryGap="28%"
            barGap={3}
            onMouseMove={(state) => {
              const index = Number(state?.activeTooltipIndex)
              if (state?.isTooltipActive && Number.isFinite(index)) {
                setActiveIndex(index)
              }
            }}
            onMouseLeave={() => setActiveIndex(null)}
          >
            <YAxis
              width={40}
              domain={[0, yMax * 1.1]}
              tickCount={4}
              tickFormatter={formatOrdersK}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
            />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={12}
              interval="preserveStartEnd"
              tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
            />
            <Tooltip
              content={() => null}
              cursor={{ fill: "var(--bfkc-chart-track)", opacity: 0.5 }}
            />
            <Bar
              dataKey="previous"
              fill="var(--bfkc-chart-neutral)"
              radius={[4, 4, 0, 0]}
              isAnimationActive
              animationDuration={450}
            />
            <Bar
              dataKey="current"
              fill="var(--bfkc-chart-ord)"
              radius={[4, 4, 0, 0]}
              isAnimationActive
              animationDuration={450}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

export default function Demo() {
  const [statVariant, setStatVariant] = React.useState<string>("footer")
  const stats =
    statVariant === "footer" ? DEFAULT_FOOTER_STATS : DEFAULT_PLAIN_STATS

  return (
    <div className="boardui-free-kpi-charts-root flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <VariantTabs
          items={STAT_VARIANTS}
          value={statVariant}
          onChange={setStatVariant}
        />
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background text-foreground">
        <div className="flex h-full flex-col gap-4 overflow-y-auto p-5">
          {/* 4-column StatCards */}
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) =>
              statVariant === "footer" ? (
                <section
                  key={stat.label}
                  style={{ backgroundColor: "var(--bfkc-surface)" }}
                  className="flex min-w-0 flex-col rounded-2xl p-2"
                >
                  <div className="flex w-full items-start justify-between gap-2.5 p-2">
                    <span
                      className={cn(
                        "flex size-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-b shadow-xs",
                        TILE_TONES[stat.tone ?? "blue"]
                      )}
                    >
                      <stat.icon
                        className="size-5 shrink-0 text-white"
                        aria-hidden
                      />
                    </span>
                    {stat.hint && (
                      <StatHint label={stat.label} hint={stat.hint} />
                    )}
                  </div>

                  <div className="flex flex-col gap-0.5 px-2 pt-1.5 pb-3">
                    <p className="truncate text-xs font-medium text-muted-foreground">
                      {stat.label}
                    </p>
                    <p className="text-2xl font-semibold tracking-tight whitespace-nowrap tabular-nums">
                      {stat.value}
                    </p>
                  </div>

                  <div
                    style={{ backgroundColor: "var(--bfkc-inner)" }}
                    className="mt-auto flex w-full items-center justify-between gap-2 rounded-xl py-1.5 pe-1.5 ps-2.5 shadow-xs"
                  >
                    <p className="truncate text-xs text-muted-foreground">
                      {stat.caption ?? "From last month"}
                    </p>
                    <DeltaPill
                      delta={stat.delta}
                      deltaColor={stat.deltaColor}
                    />
                  </div>
                </section>
              ) : (
                <section
                  key={stat.label}
                  style={{ backgroundColor: "var(--bfkc-surface)" }}
                  className="flex h-[132px] min-w-0 flex-col items-start justify-between rounded-2xl p-4"
                >
                  <span
                    style={{ backgroundColor: "var(--bfkc-icon-bg)" }}
                    className="flex items-center rounded-lg p-1.5"
                  >
                    <stat.icon
                      className="size-5 shrink-0 text-foreground"
                      aria-hidden
                    />
                  </span>
                  <div className="flex w-full flex-col gap-0.5">
                    <p className="text-xs font-medium text-muted-foreground">
                      {stat.label}
                    </p>
                    <div className="flex w-full flex-wrap items-center gap-2">
                      <p className="text-xl font-semibold tracking-tight whitespace-nowrap tabular-nums">
                        {stat.value}
                      </p>
                      <Chip color={stat.deltaColor}>{stat.delta}</Chip>
                    </div>
                  </div>
                </section>
              )
            )}
          </div>

          {/* 2-column Revenue + Orders Chart Cards */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <RevenueChartCard />
            <OrdersChartCard />
          </div>
        </div>
      </div>
    </div>
  )
}
