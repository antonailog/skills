// 来源：https://shadcndashboard.dev/r/dashboard-shell-01.json（演示页 https://shadcndashboard.dev/ui-blocks/dashboard-shell），许可证 MIT
// 移植：保留原版 OverviewTab 问候栏、UpdateBanner 脉冲公告条、TotalSales Recharts 双线趋势图（含周期切换、ReferenceLine 与动画 Tooltip）、TotalAssets 2×2 网格、Weekly sales / New users / Purchase Orders 三列指标卡，以及 Projects & Orders 与 Top Selling Products 表格。
// 适配：包裹在 560px 迷你应用框内滚动；图表直接使用原版 recharts（LineChart + CartesianGrid + ReferenceLine + shadcn ChartContainer/ChartTooltip）并保留原版 AnimatedTooltipContent；未装 simplebar-react 改用原生 overflow；公告条支持关闭与刷新恢复，表格补齐列排序、搜索与行菜单，头像改用本地缩写避免外链失效。
import * as React from "react"
import {
  ArrowDownUp,
  ArrowRight,
  Bookmark,
  Box,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  Download,
  Ellipsis,
  File,
  Moon,
  RefreshCcw,
  Search,
  ShoppingBag,
  Sun,
  TrendingUp,
  Users,
  X,
} from "lucide-react"
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/ui/avatar"
import { Badge } from "@/ui/badge"
import { Button } from "@/ui/button"
import { Input } from "@/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select"

import { type ChartConfig, ChartContainer, ChartTooltip } from "./chart"
import "./styles.css"

// --- Local Card primitives ---
function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6 rounded-xl border bg-card py-6 text-card-foreground shadow-xs",
        className
      )}
      {...props}
    />
  )
}
function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex items-center justify-between px-6 pb-4", className)}
      {...props}
    />
  )
}
function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div className={cn("leading-none font-semibold", className)} {...props} />
  )
}
function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("px-6", className)} {...props} />
}

// --- Count-up hook from use-shell-animations.tsx ---
function useCountUp(target: number, duration = 900, replayKey = 0) {
  const [value, setValue] = React.useState(target)
  const rafRef = React.useRef(0)

  React.useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (prefersReduced) {
      setValue(target)
      return
    }
    let start = 0
    const tick = (now: number) => {
      if (!start) start = now
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(target * eased)
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        setValue(target)
      }
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [target, duration, replayKey])

  return value
}

function AnimatedNumber({
  value,
  replayKey = 0,
}: {
  value: string
  replayKey?: number
}) {
  const match = value.match(/^([^\d]*)([\d,]*\.?\d+)(.*)$/)
  const target = match ? parseFloat(match[2].replace(/,/g, "")) : 0
  const current = useCountUp(target, 900, replayKey)

  if (!match) return <>{value}</>
  const [, prefix, number, suffix] = match
  const decimals = number.includes(".") ? number.split(".")[1].length : 0
  const grouped = number.includes(",")

  return (
    <>
      {prefix}
      {current.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
        useGrouping: grouped,
      })}
      {suffix}
    </>
  )
}

// --- Sales Data ---
type SalesPoint = { date: string; newUser: number; existingUser: number }

const ALL_CHART_DATA: Record<string, SalesPoint[]> = {
  "Last 30 Days": [
    { date: "Mar 30", newUser: 12, existingUser: 20 },
    { date: "Apr 1", newUser: 18, existingUser: 25 },
    { date: "Apr 2", newUser: 14, existingUser: 22 },
    { date: "Apr 4", newUser: 22, existingUser: 30 },
    { date: "Apr 5", newUser: 16, existingUser: 18 },
    { date: "Apr 7", newUser: 20, existingUser: 24 },
    { date: "Apr 9", newUser: 18, existingUser: 32 },
    { date: "Apr 11", newUser: 26, existingUser: 22 },
    { date: "Apr 12", newUser: 20, existingUser: 26 },
    { date: "Apr 14", newUser: 30, existingUser: 20 },
    { date: "Apr 15", newUser: 22, existingUser: 28 },
    { date: "Apr 17", newUser: 26, existingUser: 22 },
    { date: "Apr 19", newUser: 28, existingUser: 18 },
    { date: "Apr 20", newUser: 24, existingUser: 24 },
    { date: "Apr 22", newUser: 38, existingUser: 18 },
    { date: "Apr 23", newUser: 22, existingUser: 26 },
    { date: "Apr 24", newUser: 20, existingUser: 22 },
    { date: "Apr 26", newUser: 24, existingUser: 20 },
    { date: "Apr 27", newUser: 18, existingUser: 24 },
    { date: "Apr 29", newUser: 22, existingUser: 20 },
    { date: "May 1", newUser: 20, existingUser: 18 },
    { date: "May 4", newUser: 24, existingUser: 22 },
  ],
  "Last 7 Days": [
    { date: "Apr 28", newUser: 18, existingUser: 22 },
    { date: "Apr 29", newUser: 22, existingUser: 20 },
    { date: "Apr 30", newUser: 20, existingUser: 28 },
    { date: "May 1", newUser: 30, existingUser: 18 },
    { date: "May 2", newUser: 24, existingUser: 26 },
    { date: "May 3", newUser: 32, existingUser: 20 },
    { date: "May 4", newUser: 22, existingUser: 28 },
  ],
  "Last 90 Days": [
    { date: "Feb 1", newUser: 14, existingUser: 22 },
    { date: "Feb 15", newUser: 20, existingUser: 28 },
    { date: "Mar 1", newUser: 18, existingUser: 24 },
    { date: "Mar 15", newUser: 26, existingUser: 20 },
    { date: "Mar 30", newUser: 22, existingUser: 30 },
    { date: "Apr 14", newUser: 32, existingUser: 22 },
    { date: "Apr 22", newUser: 38, existingUser: 18 },
    { date: "Apr 29", newUser: 24, existingUser: 26 },
    { date: "May 4", newUser: 28, existingUser: 20 },
  ],
}

const X_AXIS_LABELS: Record<string, Set<string>> = {
  "Last 30 Days": new Set([
    "Mar 30",
    "Apr 4",
    "Apr 9",
    "Apr 14",
    "Apr 19",
    "Apr 24",
    "Apr 29",
    "May 4",
  ]),
  "Last 7 Days": new Set([
    "Apr 28",
    "Apr 29",
    "Apr 30",
    "May 1",
    "May 2",
    "May 3",
    "May 4",
  ]),
  "Last 90 Days": new Set([
    "Feb 1",
    "Feb 15",
    "Mar 1",
    "Mar 15",
    "Mar 30",
    "Apr 14",
    "Apr 29",
    "May 4",
  ]),
}

const PERIOD_TOTALS: Record<string, { value: string; delta: string }> = {
  "Last 30 Days": { value: "$12,450.00", delta: "+22%" },
  "Last 7 Days": { value: "$3,840.00", delta: "+14%" },
  "Last 90 Days": { value: "$36,920.00", delta: "+31%" },
}

const ASSETS_DATA = [
  { id: "Employees", title: "Employees", value: "96", icon: Users },
  { id: "Projects", title: "Projects", value: "356", icon: File },
  { id: "Clients", title: "Clients", value: "3,650", icon: BriefcaseBusiness },
  { id: "Events", title: "Events", value: "86", icon: Bookmark },
]

type StatusKey = "Processing" | "Delayed" | "Delivered" | "Cancelled"

const STATUS_STYLE: Record<StatusKey, string> = {
  Processing:
    "bg-[color-mix(in_oklab,var(--sdes-chart-2)_14%,transparent)] text-[var(--sdes-chart-2)] border-transparent",
  Delayed: "bg-orange-500/10 text-orange-500 border-transparent",
  Delivered: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-transparent",
  Cancelled: "bg-destructive/10 text-destructive border-transparent",
}

type OrderRow = {
  id: string
  project: string
  initials: string
  avatarBg: string
  name: string
  role: string
  status: StatusKey
  priceNum: number
  price: string
  deadline: string
  timeline: string
}

const INITIAL_ORDERS: OrderRow[] = [
  {
    id: "SD-2026-001",
    project: "Modernize",
    initials: "EC",
    avatarBg: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
    name: "Emily Carter",
    role: "Project Manager",
    status: "Processing",
    priceNum: 2499,
    price: "$2,499.00",
    deadline: "Jun 14, 2026",
    timeline: "4–6 weeks",
  },
  {
    id: "SD-2026-002",
    project: "Spike Admin",
    initials: "JM",
    avatarBg: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    name: "Jason Miller",
    role: "Web Developer",
    status: "Delayed",
    priceNum: 1348,
    price: "$1,348.00",
    deadline: "May 10, 2026",
    timeline: "6–8 weeks",
  },
  {
    id: "SD-2026-003",
    project: "Material Pro",
    initials: "RS",
    avatarBg: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    name: "Ryan Scott",
    role: "UI/UX Designer",
    status: "Delivered",
    priceNum: 1198,
    price: "$1,198.00",
    deadline: "Jul 2, 2026",
    timeline: "3–5 weeks",
  },
  {
    id: "SD-2026-004",
    project: "Xtreme Admin",
    initials: "OW",
    avatarBg: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
    name: "Olivia Williams",
    role: "Frontend Developer",
    status: "Delivered",
    priceNum: 799,
    price: "$799.00",
    deadline: "May 30, 2026",
    timeline: "2–4 weeks",
  },
  {
    id: "SD-2026-005",
    project: "Nova Suite",
    initials: "LP",
    avatarBg: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
    name: "Lisa Park",
    role: "Frontend Developer",
    status: "Cancelled",
    priceNum: 599,
    price: "$599.00",
    deadline: "Jul 15, 2026",
    timeline: "3–4 weeks",
  },
  {
    id: "SD-2026-006",
    project: "Pulse CRM",
    initials: "DK",
    avatarBg: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300",
    name: "David Kim",
    role: "Backend Developer",
    status: "Processing",
    priceNum: 5498,
    price: "$5,498.00",
    deadline: "Jun 5, 2026",
    timeline: "6–9 weeks",
  },
  {
    id: "SD-2026-007",
    project: "Vertex UI",
    initials: "AM",
    avatarBg: "bg-teal-500/15 text-teal-700 dark:text-teal-300",
    name: "Anna Martinez",
    role: "UI/UX Designer",
    status: "Delivered",
    priceNum: 1199,
    price: "$1,199.00",
    deadline: "Jun 18, 2026",
    timeline: "2–3 weeks",
  },
]

const SALES_CHART_CONFIG = {
  newUser: { label: "New User", color: "var(--color-primary)" },
  existingUser: { label: "Existing User", color: "var(--muted-foreground)" },
} satisfies ChartConfig

function useTooltipAnimatedNumber(target: number, duration = 450) {
  const [display, setDisplay] = React.useState(0)
  const currentRef = React.useRef(0)
  const rafRef = React.useRef<number>(0)
  React.useEffect(() => {
    cancelAnimationFrame(rafRef.current)
    const from = currentRef.current
    const diff = target - from
    if (diff === 0) return
    const startTime = performance.now()
    const tick = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      const next = Math.round(from + diff * eased)
      currentRef.current = next
      setDisplay(next)
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        currentRef.current = target
        setDisplay(target)
      }
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [target, duration])
  return display
}

function AnimatedTooltipValue({ value }: { value: number }) {
  const animated = useTooltipAnimatedNumber(value)
  return <>{animated.toLocaleString()}</>
}

type SalesTooltipItem = {
  name?: string | number
  value?: number | string
  color?: string
  dataKey?: string | number
  type?: string
}

function AnimatedTooltipContent({
  active,
  payload,
  label,
  hideLabel = false,
  config,
}: {
  active?: boolean
  payload?: readonly SalesTooltipItem[]
  label?: string | number
  hideLabel?: boolean
  config?: ChartConfig
}) {
  if (!active || !payload?.length) return null
  const items = payload.filter(
    (item) => item.type !== "none" && item.value !== undefined
  )
  if (!items.length) return null
  return (
    <div className="grid min-w-32 items-start gap-1.5 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl">
      {!hideLabel && label && <div className="font-medium">{label}</div>}
      <div className="grid gap-1.5">
        {items.map((item, index) => (
          <div key={index} className="flex w-full items-center gap-2">
            <div
              className="size-2.5 shrink-0 rounded-[2px]"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-muted-foreground">
              {config?.[String(item.dataKey ?? "")]?.label ?? item.name}
            </span>
            <span className="ml-auto font-mono font-medium tabular-nums text-foreground">
              <AnimatedTooltipValue value={Number(item.value ?? 0)} />
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function DualLineSalesChart({
  data,
  visibleLabels,
}: {
  data: SalesPoint[]
  visibleLabels: Set<string>
}) {
  return (
    <ChartContainer config={SALES_CHART_CONFIG} className="h-[215px]! w-full">
      <LineChart
        data={data}
        margin={{ top: 8, right: 20, bottom: 0, left: -20 }}
      >
        <CartesianGrid
          vertical={false}
          stroke="var(--border)"
          strokeDasharray="4 4"
        />
        <XAxis
          dataKey="date"
          tickLine={false}
          axisLine={false}
          tickMargin={10}
          interval={0}
          tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
          tickFormatter={(v) => (visibleLabels.has(String(v)) ? String(v) : "")}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={4}
          tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
          ticks={[0, 10, 20, 30, 40]}
          domain={[0, 40]}
          tickFormatter={(v) => (v === 0 ? "0" : `${v}k`)}
        />
        <ChartTooltip
          cursor={{
            stroke: "var(--border)",
            strokeWidth: 1,
            strokeDasharray: "4 4",
          }}
          content={(props) => (
            <AnimatedTooltipContent
              active={props.active}
              payload={props.payload as readonly SalesTooltipItem[] | undefined}
              label={props.label}
              config={SALES_CHART_CONFIG}
            />
          )}
        />
        <ReferenceLine
          x="Apr 22"
          stroke="var(--border)"
          strokeWidth={1}
          strokeDasharray="4 4"
        />
        <Line
          dataKey="newUser"
          type="linear"
          stroke="var(--color-primary)"
          strokeWidth={1.5}
          dot={false}
          activeDot={{ r: 4, fill: "var(--color-primary)", strokeWidth: 0 }}
          isAnimationActive
          animationBegin={0}
          animationDuration={700}
          animationEasing="ease-out"
        />
        <Line
          dataKey="existingUser"
          type="linear"
          stroke="var(--muted-foreground)"
          strokeWidth={1.5}
          strokeDasharray="4 4"
          dot={false}
          activeDot={{ r: 4, fill: "var(--muted-foreground)", strokeWidth: 0 }}
          isAnimationActive
          animationBegin={120}
          animationDuration={700}
          animationEasing="ease-out"
        />
      </LineChart>
    </ChartContainer>
  )
}

export default function Demo() {
  const [selectedCadence, setSelectedCadence] = React.useState("Monthly")
  const [period, setPeriod] = React.useState("Last 30 Days")
  const [showBanner, setShowBanner] = React.useState(true)
  const [replayKey, setReplayKey] = React.useState(0)
  const [exported, setExported] = React.useState(false)
  const [tableTab, setTableTab] = React.useState<"orders" | "products">("orders")
  const [searchQuery, setSearchQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState<"All" | StatusKey>("All")
  const [sortBy, setSortBy] = React.useState<"project" | "priceNum" | "status">("project")
  const [sortAsc, setSortAsc] = React.useState(true)
  const [openMenuId, setOpenMenuId] = React.useState<string | null>(null)
  const [highlightStat, setHighlightStat] = React.useState<string | null>(null)

  const hour = new Date().getHours()
  const greeting =
    hour >= 5 && hour < 12
      ? "Good Morning"
      : hour >= 12 && hour < 17
        ? "Good Afternoon"
        : hour >= 17 && hour < 21
          ? "Good Evening"
          : "Good Night"
  const isDay = greeting === "Good Morning" || greeting === "Good Afternoon"

  const periodSummary = PERIOD_TOTALS[period] ?? PERIOD_TOTALS["Last 30 Days"]
  const cadenceMultiplier = selectedCadence === "Yearly" ? 12 : 1

  const filteredOrders = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = INITIAL_ORDERS.filter((o) => {
      const matchStatus = statusFilter === "All" || o.status === statusFilter
      const matchQuery =
        !q ||
        o.project.toLowerCase().includes(q) ||
        o.name.toLowerCase().includes(q) ||
        o.role.toLowerCase().includes(q) ||
        o.id.toLowerCase().includes(q)
      return matchStatus && matchQuery
    })
    return [...list].sort((a, b) => {
      const av = a[sortBy]
      const bv = b[sortBy]
      if (typeof av === "number" && typeof bv === "number") {
        return sortAsc ? av - bv : bv - av
      }
      return sortAsc
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av))
    })
  }, [searchQuery, statusFilter, sortBy, sortAsc])

  const toggleSort = (col: "project" | "priceNum" | "status") => {
    if (sortBy === col) setSortAsc((v) => !v)
    else {
      setSortBy(col)
      setSortAsc(true)
    }
  }

  return (
    <div className="shadcndashboard-ecommerce-shell-root relative h-[560px] w-full overflow-hidden rounded-xl border bg-background text-foreground">
      <div className="h-full overflow-y-auto p-4 md:p-5">
        <div className="mx-auto grid max-w-7xl grid-cols-12 gap-4">
          {/* OverviewTab */}
          <div className="col-span-12">
            <Card className="gap-0 py-3">
              <CardContent className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-col items-start">
                  <h2 className="flex items-center gap-2 text-xl font-medium">
                    {greeting}, Cameron
                    <span className="flex items-center">
                      {isDay ? (
                        <Sun className="size-5 text-amber-500" />
                      ) : (
                        <Moon className="size-5 text-muted-foreground" />
                      )}
                    </span>
                  </h2>
                  <p className="text-sm font-normal text-muted-foreground">
                    Stay informed with today&apos;s analytics
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-9 cursor-pointer"
                    aria-label="Refresh analytics"
                    onClick={() => {
                      setReplayKey((k) => k + 1)
                      setShowBanner(true)
                    }}
                  >
                    <RefreshCcw className="size-4" />
                  </Button>
                  <Select
                    value={selectedCadence}
                    onValueChange={(v) => v && setSelectedCadence(v)}
                  >
                    <SelectTrigger className="w-fit cursor-pointer text-foreground">
                      <div className="flex items-center gap-2">
                        <CalendarDays className="size-4" />
                        <SelectValue />
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Monthly">Monthly</SelectItem>
                      <SelectItem value="Yearly">Yearly</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    className="flex cursor-pointer items-center gap-1.5 px-4 py-2"
                    onClick={() => {
                      setExported(true)
                      window.setTimeout(() => setExported(false), 1500)
                    }}
                  >
                    {exported ? (
                      <>
                        <Check className="size-4" />
                        <span className="text-sm font-medium">Exported</span>
                      </>
                    ) : (
                      <>
                        <Download className="size-4" />
                        <span className="text-sm font-medium">Export</span>
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* UpdateBanner */}
          {showBanner && (
            <div className="col-span-12">
              <Card className="gap-0 py-3">
                <CardContent className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <div className="relative flex items-center gap-2">
                      <span
                        className="absolute inline-flex size-2 animate-ping rounded-full opacity-75"
                        style={{ backgroundColor: "var(--sdes-chart-1)" }}
                      />
                      <span
                        className="relative inline-flex size-2 rounded-full"
                        style={{ backgroundColor: "var(--sdes-chart-1)" }}
                      />
                      <p className="text-sm font-medium">Update</p>
                      <span className="size-1 rounded-full bg-border" />
                      <p className="text-sm font-normal text-muted-foreground">
                        Nov 25th, 2024
                      </p>
                    </div>
                    <p className="text-sm font-normal">
                      Sales revenue increased{" "}
                      <span className="font-medium text-emerald-600 dark:text-emerald-400">
                        40%
                      </span>{" "}
                      in 1 week
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      className="flex h-auto cursor-pointer gap-1.5 px-4 py-2"
                      onClick={() => setHighlightStat("sales")}
                    >
                      See Statistics
                      <ArrowRight className="size-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 cursor-pointer text-muted-foreground"
                      aria-label="Dismiss update banner"
                      onClick={() => setShowBanner(false)}
                    >
                      <X className="size-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* TotalSales (7 cols) */}
          <div className="col-span-12 lg:col-span-7">
            <Card
              className={cn(
                "flex h-full flex-col gap-4 py-5 transition-shadow",
                highlightStat === "sales" && "ring-2 ring-primary/30"
              )}
            >
              <CardHeader className="border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="size-4 text-muted-foreground" />
                  <CardTitle className="text-sm font-medium text-foreground">
                    Sales Overview
                  </CardTitle>
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <span className="h-0.5 w-3 bg-primary" />
                    New User
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-0.5 w-3 border-t border-dashed border-muted-foreground" />
                    Existing
                  </span>
                </div>
              </CardHeader>

              <CardContent className="flex flex-col gap-3">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-normal text-muted-foreground">
                      Total Sales ({selectedCadence})
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-2xl font-semibold tracking-tight tabular-nums">
                        <AnimatedNumber
                          value={
                            cadenceMultiplier === 12
                              ? "$149,400.00"
                              : periodSummary.value
                          }
                          replayKey={replayKey}
                        />
                      </span>
                      <span
                        className="text-sm font-medium"
                        style={{ color: "var(--sdes-chart-2)" }}
                      >
                        {periodSummary.delta}
                      </span>
                      <span className="text-sm font-normal text-muted-foreground">
                        vs last {selectedCadence === "Yearly" ? "year" : "month"}
                      </span>
                    </div>
                  </div>

                  <Select value={period} onValueChange={(v) => v && setPeriod(v)}>
                    <SelectTrigger className="h-8 w-fit cursor-pointer gap-1.5 px-3 text-xs font-medium">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.keys(ALL_CHART_DATA).map((opt) => (
                        <SelectItem key={opt} value={opt}>
                          {opt}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <DualLineSalesChart
                  data={ALL_CHART_DATA[period]}
                  visibleLabels={X_AXIS_LABELS[period]}
                />
              </CardContent>
            </Card>
          </div>

          {/* TotalAssets (5 cols) */}
          <div className="col-span-12 lg:col-span-5">
            <Card className="flex h-full flex-col gap-0 overflow-hidden py-5 pb-0">
              <CardHeader className="border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <Box className="size-4 text-muted-foreground" />
                  <CardTitle className="text-sm font-medium text-foreground">
                    Total Assets
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="flex-1 px-0">
                <div className="grid h-full grid-cols-2 gap-px bg-border">
                  {ASSETS_DATA.map((item) => {
                    const Icon = item.icon
                    return (
                      <div
                        key={item.id}
                        className="flex min-h-[144px] flex-col justify-between bg-card p-5"
                      >
                        <div className="flex size-8 items-center justify-center rounded-md border bg-background">
                          <Icon className="size-4 text-foreground" />
                        </div>
                        <div>
                          <h6 className="text-2xl font-semibold tabular-nums">
                            <AnimatedNumber
                              value={item.value}
                              replayKey={replayKey}
                            />
                          </h6>
                          <p className="text-sm font-normal text-muted-foreground">
                            {item.title}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 3 Stat Cards */}
          {[
            {
              key: "weekly",
              label: "Weekly sales",
              value: cadenceMultiplier === 12 ? "8.56m" : "714k",
              delta: "40%",
              positive: true,
              icon: ShoppingBag,
            },
            {
              key: "users",
              label: "New users",
              value: cadenceMultiplier === 12 ? "16.2m" : "1.35m",
              delta: "20%",
              positive: false,
              icon: Users,
            },
            {
              key: "po",
              label: "Purchase Orders",
              value: cadenceMultiplier === 12 ? "20.6m" : "1.72m",
              delta: "40%",
              positive: true,
              icon: Box,
            },
          ].map((stat) => {
            const Icon = stat.icon
            return (
              <div key={stat.key} className="col-span-12 lg:col-span-4">
                <Card
                  className={cn(
                    "h-full gap-0 py-5 transition-shadow",
                    highlightStat === stat.key && "ring-2 ring-primary/30"
                  )}
                >
                  <CardContent className="flex flex-col items-start gap-4">
                    <div className="flex w-full items-center justify-between">
                      <div className="flex flex-col gap-1">
                        <p className="text-sm font-normal text-foreground">
                          {stat.label}
                        </p>
                        <div className="flex items-center gap-2">
                          <h3 className="text-2xl font-semibold tabular-nums">
                            <AnimatedNumber
                              value={stat.value}
                              replayKey={replayKey}
                            />
                          </h3>
                          <Badge
                            className={cn(
                              "border-transparent",
                              stat.positive
                                ? "bg-[color-mix(in_oklab,var(--sdes-chart-2)_14%,transparent)] text-[var(--sdes-chart-2)]"
                                : "bg-destructive/10 text-destructive"
                            )}
                          >
                            {stat.delta}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex size-9 items-center justify-center rounded-md border bg-background">
                        <Icon className="size-4" />
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      className="flex h-auto cursor-pointer gap-1.5 px-4 py-2 text-xs"
                      onClick={() =>
                        setHighlightStat((cur) =>
                          cur === stat.key ? null : stat.key
                        )
                      }
                    >
                      See Statistics
                      <ArrowRight className="size-4" />
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )
          })}

          {/* Projects & Orders + Top Selling Products */}
          <div className="col-span-12">
            <Card className="flex h-full flex-col gap-0 py-5 pb-2">
              <CardHeader className="flex-wrap gap-3 border-b border-border pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <BriefcaseBusiness className="size-4 text-foreground" />
                    <CardTitle className="text-sm font-medium text-foreground">
                      {tableTab === "orders"
                        ? "Projects & Orders"
                        : "Top Selling Products"}
                    </CardTitle>
                  </div>
                  <div className="flex rounded-md border p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setTableTab("orders")}
                      className={cn(
                        "cursor-pointer rounded-xs px-2 py-0.5 transition-colors",
                        tableTab === "orders"
                          ? "bg-muted font-medium text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      Orders ({INITIAL_ORDERS.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setTableTab("products")}
                      className={cn(
                        "cursor-pointer rounded-xs px-2 py-0.5 transition-colors",
                        tableTab === "products"
                          ? "bg-muted font-medium text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      Top Products
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {tableTab === "orders" && (
                    <div className="flex items-center gap-1">
                      {(
                        [
                          "All",
                          "Processing",
                          "Delayed",
                          "Delivered",
                          "Cancelled",
                        ] as const
                      ).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setStatusFilter(st)}
                          className={cn(
                            "cursor-pointer rounded-md px-2 py-1 text-xs transition-colors",
                            statusFilter === st
                              ? "bg-primary text-primary-foreground"
                              : "text-muted-foreground hover:bg-muted"
                          )}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="h-8 w-[170px] pl-8 text-xs"
                    />
                  </div>
                </div>
              </CardHeader>

              <CardContent className="px-0">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] caption-bottom text-sm">
                    <thead>
                      <tr className="border-b border-border text-left text-muted-foreground">
                        <th className="w-[165px] px-4 py-3 font-normal">
                          <button
                            type="button"
                            onClick={() => toggleSort("project")}
                            className="inline-flex cursor-pointer items-center gap-1.5 hover:text-foreground"
                          >
                            Project
                            <ArrowDownUp className="size-3.5" />
                          </button>
                        </th>
                        <th className="px-4 py-3 font-normal">
                          {tableTab === "orders" ? "Item" : "Assigned"}
                        </th>
                        <th className="w-[130px] px-4 py-3 font-normal">
                          <button
                            type="button"
                            onClick={() => toggleSort("status")}
                            className="inline-flex cursor-pointer items-center gap-1.5 hover:text-foreground"
                          >
                            Status
                            <ArrowDownUp className="size-3.5" />
                          </button>
                        </th>
                        <th className="w-[120px] px-4 py-3 font-normal">
                          <button
                            type="button"
                            onClick={() => toggleSort("priceNum")}
                            className="inline-flex cursor-pointer items-center gap-1.5 hover:text-foreground"
                          >
                            {tableTab === "orders" ? "Price" : "Budget"}
                            <ArrowDownUp className="size-3.5" />
                          </button>
                        </th>
                        <th className="w-[130px] px-4 py-3 font-normal">
                          {tableTab === "orders" ? "Deadline" : "Timeline"}
                        </th>
                        <th className="w-[48px] px-2 py-3" />
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="py-8 text-center text-sm text-muted-foreground"
                          >
                            No matching orders found.
                          </td>
                        </tr>
                      ) : (
                        filteredOrders.map((order) => (
                          <tr
                            key={order.id}
                            className="border-b border-border last:border-0 hover:bg-muted/30"
                          >
                            <td className="px-4 py-3">
                              <div className="flex flex-col leading-5">
                                <span className="font-medium text-foreground">
                                  {order.id}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {order.project}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <Avatar className="size-8">
                                  <AvatarFallback
                                    className={cn(
                                      "text-xs font-medium",
                                      order.avatarBg
                                    )}
                                  >
                                    {order.initials}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="flex flex-col leading-5">
                                  <span className="font-medium text-foreground">
                                    {order.name}
                                  </span>
                                  <span className="text-xs text-muted-foreground">
                                    {order.role}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <Badge
                                className={cn(
                                  "px-2 py-0.5 text-xs font-normal",
                                  STATUS_STYLE[order.status]
                                )}
                              >
                                {order.status}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 tabular-nums text-muted-foreground">
                              {order.price}
                            </td>
                            <td className="px-4 py-3 text-muted-foreground">
                              {tableTab === "orders"
                                ? order.deadline
                                : order.timeline}
                            </td>
                            <td className="relative px-2 py-3">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-8 cursor-pointer"
                                aria-label={`Actions for ${order.id}`}
                                onClick={() =>
                                  setOpenMenuId((cur) =>
                                    cur === order.id ? null : order.id
                                  )
                                }
                              >
                                <Ellipsis className="size-4" />
                              </Button>
                              {openMenuId === order.id && (
                                <div className="absolute right-4 bottom-10 z-20 w-36 rounded-md border bg-popover p-1 text-xs text-popover-foreground shadow-md">
                                  <button
                                    type="button"
                                    onClick={() => setOpenMenuId(null)}
                                    className="flex w-full cursor-pointer rounded-xs px-2 py-1.5 text-left hover:bg-accent"
                                  >
                                    View invoice
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setOpenMenuId(null)}
                                    className="flex w-full cursor-pointer rounded-xs px-2 py-1.5 text-left hover:bg-accent"
                                  >
                                    Duplicate order
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
