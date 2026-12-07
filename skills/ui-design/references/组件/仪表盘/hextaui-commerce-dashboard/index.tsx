// 自建仿制：参考 https://hextaui.com/blocks/commerce-dashboard，不是原作代码
// 还原 Shopify 风格商店控制台：顶部 Demo 边界态切换（正常/空店/当日进行中/报表异常）、可折叠与窄屏抽屉左侧栏、双周期对比筛选条、3 列带同期虚线微缩折线 KPI 卡、支持 Sales/Orders/AOV 切图与 View as table 互切的主图、Live view 实时访客与订单流、底部渠道/商品/设备拆解卡。
import * as React from "react"
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BarChart3,
  Bell,
  Box,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  FileText,
  Globe,
  HelpCircle,
  Home,
  Info,
  Megaphone,
  Menu,
  Package,
  PanelLeft,
  Percent,
  Plus,
  RefreshCw,
  Search,
  Settings,
  SlidersHorizontal,
  Smartphone,
  Star,
  Store,
  Table2,
  Users,
  Warehouse,
  X,
  ClipboardList,
  Repeat,
} from "lucide-react"

import { cn } from "@/lib/utils"

type DemoState = "default" | "empty" | "partial" | "error"
type DatePreset = "30d" | "7d" | "90d"
type CompareMode = "prev" | "year" | "none"
type ChartTab = "Sales" | "Orders" | "AOV"
type NavKey =
  | "Home"
  | "Orders"
  | "Products"
  | "Customers"
  | "Content"
  | "Analytics"
  | "Marketing"
  | "Discounts"

interface DayPoint {
  date: string
  shortLabel?: string
  sales: number
  prevSales: number
  orders: number
  prevOrders: number
  aov: number
  prevAov: number
  partial?: boolean
}

const DAILY_DATA: DayPoint[] = [
  { date: "Sep 22", shortLabel: "Sep 22", sales: 2450, prevSales: 5050, orders: 19, prevOrders: 34, aov: 129, prevAov: 148 },
  { date: "Sep 23", sales: 4020, prevSales: 2780, orders: 29, prevOrders: 21, aov: 138, prevAov: 132 },
  { date: "Sep 24", sales: 3180, prevSales: 2050, orders: 24, prevOrders: 16, aov: 132, prevAov: 128 },
  { date: "Sep 25", sales: 3150, prevSales: 3820, orders: 23, prevOrders: 28, aov: 137, prevAov: 136 },
  { date: "Sep 26", shortLabel: "Sep 26", sales: 7520, prevSales: 3880, orders: 54, prevOrders: 29, aov: 139, prevAov: 134 },
  { date: "Sep 27", sales: 8740, prevSales: 4610, orders: 62, prevOrders: 34, aov: 141, prevAov: 135 },
  { date: "Sep 28", sales: 3760, prevSales: 4320, orders: 28, prevOrders: 31, aov: 134, prevAov: 139 },
  { date: "Sep 29", sales: 2720, prevSales: 3410, orders: 21, prevOrders: 25, aov: 129, prevAov: 136 },
  { date: "Sep 30", shortLabel: "Sep 30", sales: 4180, prevSales: 3120, orders: 31, prevOrders: 23, aov: 135, prevAov: 135 },
  { date: "Oct 1", sales: 2280, prevSales: 3840, orders: 18, prevOrders: 29, aov: 127, prevAov: 132 },
  { date: "Oct 2", sales: 4920, prevSales: 2510, orders: 36, prevOrders: 19, aov: 136, prevAov: 132 },
  { date: "Oct 3", shortLabel: "Oct 3", sales: 5610, prevSales: 3020, orders: 41, prevOrders: 23, aov: 137, prevAov: 131 },
  { date: "Oct 4", sales: 3720, prevSales: 3250, orders: 28, prevOrders: 24, aov: 133, prevAov: 135 },
  { date: "Oct 5", sales: 3650, prevSales: 5580, orders: 27, prevOrders: 40, aov: 135, prevAov: 139 },
  { date: "Oct 6", shortLabel: "Oct 6", sales: 3320, prevSales: 3710, orders: 25, prevOrders: 28, aov: 133, prevAov: 132 },
  { date: "Oct 7", sales: 3780, prevSales: 3310, orders: 28, prevOrders: 25, aov: 135, prevAov: 132 },
  { date: "Oct 8", sales: 2240, prevSales: 2980, orders: 17, prevOrders: 23, aov: 131, prevAov: 130 },
  { date: "Oct 9", shortLabel: "Oct 9", sales: 4410, prevSales: 2490, orders: 32, prevOrders: 19, aov: 138, prevAov: 131 },
  { date: "Oct 10", sales: 4420, prevSales: 2860, orders: 33, prevOrders: 21, aov: 134, prevAov: 136 },
  { date: "Oct 11", sales: 4450, prevSales: 4820, orders: 33, prevOrders: 35, aov: 135, prevAov: 138 },
  { date: "Oct 12", shortLabel: "Oct 12", sales: 2680, prevSales: 5420, orders: 20, prevOrders: 39, aov: 134, prevAov: 139 },
  { date: "Oct 13", sales: 2520, prevSales: 3240, orders: 19, prevOrders: 24, aov: 133, prevAov: 135 },
  { date: "Oct 14", sales: 3890, prevSales: 2760, orders: 29, prevOrders: 21, aov: 134, prevAov: 131 },
  { date: "Oct 15", shortLabel: "Oct 15", sales: 4520, prevSales: 3820, orders: 33, prevOrders: 28, aov: 137, prevAov: 136 },
  { date: "Oct 16", sales: 3260, prevSales: 2910, orders: 25, prevOrders: 22, aov: 130, prevAov: 132 },
  { date: "Oct 17", sales: 3340, prevSales: 2650, orders: 25, prevOrders: 20, aov: 134, prevAov: 133 },
  { date: "Oct 18", shortLabel: "Oct 18", sales: 4160, prevSales: 4420, orders: 31, prevOrders: 33, aov: 134, prevAov: 134 },
  { date: "Oct 19", sales: 3580, prevSales: 4910, orders: 27, prevOrders: 36, aov: 133, prevAov: 136 },
  { date: "Oct 20", sales: 3090, prevSales: 5190, orders: 23, prevOrders: 38, aov: 134, prevAov: 137 },
  { date: "Oct 21", shortLabel: "Oct 21", sales: 111.49, prevSales: 2180, orders: 1, prevOrders: 16, aov: 111.49, prevAov: 136, partial: true },
]

const DATE_PRESETS: Record<
  DatePreset,
  {
    title: string
    rangeText: string
    compareText: string
    sales: string
    salesDelta: string
    orders: string
    ordersDelta: string
    aov: string
    aovDelta: string
    scale: number
  }
> = {
  "30d": {
    title: "Last 30 days",
    rangeText: "Sep 22–Oct 21",
    compareText: "vs Aug 23–Sep 21",
    sales: "$113,717.59",
    salesDelta: "5.5%",
    orders: "849",
    ordersDelta: "5.9%",
    aov: "$133.94",
    aovDelta: "0.3%",
    scale: 1,
  },
  "7d": {
    title: "Last 7 days",
    rangeText: "Oct 15–Oct 21",
    compareText: "vs Oct 8–Oct 14",
    sales: "$21,951.49",
    salesDelta: "8.2%",
    orders: "165",
    ordersDelta: "7.1%",
    aov: "$133.04",
    aovDelta: "1.0%",
    scale: 0.24,
  },
  "90d": {
    title: "Last 90 days",
    rangeText: "Jul 24–Oct 21",
    compareText: "vs Apr 25–Jul 23",
    sales: "$342,890.12",
    salesDelta: "12.4%",
    orders: "2,518",
    ordersDelta: "10.9%",
    aov: "$136.18",
    aovDelta: "1.4%",
    scale: 2.95,
  },
}

const RECENT_ORDERS = [
  { initials: "LM", name: "Lucas Moreau", code: "#1048", meta: "2 items · Asheville, NC", amount: "$162.64", time: "2 hr. ago", status: "Unfulfilled" },
  { initials: "SA", name: "Sofia Alvarez", code: "#1047", meta: "3 items · Chicago, IL", amount: "$357.62", time: "15 hr. ago", status: "Unfulfilled" },
  { initials: "FW", name: "Felix Wagner", code: "#1046", meta: "2 items · Berlin, DE", amount: "$229.54", time: "yesterday", status: "Fulfilled" },
  { initials: "JM", name: "Jonah Mercer", code: "#1045", meta: "2 items · Portland, OR", amount: "$80.00", time: "2 days ago", status: "Fulfilled" },
]

function smoothLine(points: { x: number; y: number }[]) {
  if (points.length < 2) return ""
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

function DualSparkline({
  current,
  prev,
  showCompare,
}: {
  current: number[]
  prev: number[]
  showCompare: boolean
}) {
  const W = 240
  const H = 34
  const max = Math.max(...current, ...(showCompare ? prev : [1]), 1)
  const min = Math.min(...current, ...(showCompare ? prev : [0]))
  const span = Math.max(1, max - min)

  const mapPts = (arr: number[]) =>
    arr.map((v, i) => ({
      x: 2 + (i / (arr.length - 1)) * (W - 4),
      y: H - 3 - ((v - min) / span) * (H - 7),
    }))

  const cPts = mapPts(current)
  const pPts = mapPts(prev)
  const solidPart = cPts.slice(0, -1)
  const lastPair = cPts.slice(-2)

  const poly = (pts: { x: number; y: number }[]) =>
    pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ")

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-9 w-full overflow-visible">
      {showCompare && (
        <path d={poly(pPts)} fill="none" stroke="#9ca3af" strokeWidth="1.15" strokeDasharray="2.5 2.5" opacity="0.85" />
      )}
      <path d={poly(solidPart)} fill="none" stroke="#2563eb" strokeWidth="1.4" />
      <path d={poly(lastPair)} fill="none" stroke="#2563eb" strokeWidth="1.4" strokeDasharray="2 2.5" />
    </svg>
  )
}

export default function HextauiCommerceDashboardDemo() {
  const [demoState, setDemoState] = React.useState<DemoState>("default")
  const [demoMenuOpen, setDemoMenuOpen] = React.useState(false)

  const [sidebarOpen, setSidebarOpen] = React.useState(true)
  const [narrowPreview, setNarrowPreview] = React.useState(false)
  const [drawerOpen, setDrawerOpen] = React.useState(false)
  const [activeNav, setActiveNav] = React.useState<NavKey>("Home")

  const [datePreset, setDatePreset] = React.useState<DatePreset>("30d")
  const [compareMode, setCompareMode] = React.useState<CompareMode>("prev")
  const [openDropdown, setOpenDropdown] = React.useState<null | "date" | "compare" | "notif">(null)

  const [chartTab, setChartTab] = React.useState<ChartTab>("Sales")
  const [viewAsTable, setViewAsTable] = React.useState(false)
  const [hoverIdx, setHoverIdx] = React.useState<number | null>(null)

  const [setupDismissed, setSetupDismissed] = React.useState(false)
  const [setupDone, setSetupDone] = React.useState(3)
  const [visitors, setVisitors] = React.useState(38)
  const [searchTerm, setSearchTerm] = React.useState("")
  const [selectedOrderCode, setSelectedOrderCode] = React.useState<string | null>(null)

  React.useEffect(() => {
    const id = window.setInterval(() => {
      setVisitors((v) => Math.max(24, Math.min(54, v + (Math.random() > 0.5 ? 1 : -1))))
    }, 3500)
    return () => window.clearInterval(id)
  }, [])

  const preset = DATE_PRESETS[datePreset]
  const showCompare = compareMode !== "none"
  const compareLabel =
    compareMode === "prev"
      ? "Previous period"
      : compareMode === "year"
        ? "Previous year"
        : "No comparison"

  const sliceData = React.useMemo(() => {
    if (datePreset === "7d") return DAILY_DATA.slice(-7)
    return DAILY_DATA
  }, [datePreset])

  const getMetricVal = (d: DayPoint, isPrev: boolean) => {
    const mult = compareMode === "year" && isPrev ? 0.91 : 1
    if (chartTab === "Orders") return (isPrev ? d.prevOrders : d.orders) * mult
    if (chartTab === "AOV") return (isPrev ? d.prevAov : d.aov) * mult
    return (isPrev ? d.prevSales : d.sales) * mult
  }

  const formatMetric = (v: number) => {
    if (chartTab === "Orders") return `${Math.round(v)}`
    if (chartTab === "AOV") return `$${v.toFixed(2)}`
    return `$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  // Main chart SVG coordinates
  const CW = 720
  const CH = 216
  const cPadL = 44
  const cPadR = 14
  const cPadT = 14
  const cPadB = 26
  const cPlotW = CW - cPadL - cPadR
  const cPlotH = CH - cPadT - cPadB

  const yMax = chartTab === "Sales" ? 10000 : chartTab === "Orders" ? 80 : 180
  const yTicks =
    chartTab === "Sales"
      ? [
          { v: 0, l: "$0" },
          { v: 2500, l: "$2.5K" },
          { v: 5000, l: "$5K" },
          { v: 7500, l: "$7.5K" },
          { v: 10000, l: "$10K" },
        ]
      : chartTab === "Orders"
        ? [
            { v: 0, l: "0" },
            { v: 20, l: "20" },
            { v: 40, l: "40" },
            { v: 60, l: "60" },
            { v: 80, l: "80" },
          ]
        : [
            { v: 0, l: "$0" },
            { v: 45, l: "$45" },
            { v: 90, l: "$90" },
            { v: 135, l: "$135" },
            { v: 180, l: "$180" },
          ]

  const currPts = sliceData.map((d, i) => ({
    x: cPadL + (i / (sliceData.length - 1)) * cPlotW,
    y: cPadT + (1 - Math.min(yMax, getMetricVal(d, false)) / yMax) * cPlotH,
  }))
  const prevPts = sliceData.map((d, i) => ({
    x: cPadL + (i / (sliceData.length - 1)) * cPlotW,
    y: cPadT + (1 - Math.min(yMax, getMetricVal(d, true)) / yMax) * cPlotH,
  }))

  const solidPts = currPts.slice(0, -1)
  const tailPts = currPts.slice(-2)
  const solidPath = smoothLine(solidPts)
  const prevPath = smoothLine(prevPts)
  const baseY = cPadT + cPlotH
  const solidArea = `${solidPath} L ${solidPts[solidPts.length - 1].x.toFixed(1)} ${baseY} L ${solidPts[0].x.toFixed(1)} ${baseY} Z`

  const navItems: { key: NavKey; icon: React.ComponentType<{ className?: string }>; badge?: string; arrow?: boolean }[] = [
    { key: "Home", icon: Home },
    { key: "Orders", icon: ClipboardList, badge: demoState === "empty" ? "0" : "9", arrow: true },
    { key: "Products", icon: Package, arrow: true },
    { key: "Customers", icon: Users, arrow: true },
    { key: "Content", icon: FileText },
    { key: "Analytics", icon: BarChart3, arrow: true },
    { key: "Marketing", icon: Megaphone },
    { key: "Discounts", icon: Percent },
  ]

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-[#f8f8f9] px-2.5 py-2.5 text-[12.5px] dark:bg-neutral-900/95">
      <div className="space-y-2.5 overflow-y-auto pr-0.5">
        {/* Store Switcher */}
        <div className="flex items-center justify-between rounded-lg px-1.5 py-1 hover:bg-neutral-200/60 dark:hover:bg-neutral-800">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white text-[11px] font-semibold text-neutral-700 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
              H
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-semibold leading-tight text-neutral-900 dark:text-neutral-100">Halden</p>
              <p className="truncate text-[10.5px] text-neutral-500">halden.com</p>
            </div>
          </div>
          <ChevronsUpDown className="size-3.5 shrink-0 text-neutral-400" />
        </div>

        {/* Search + Bell */}
        <div className="flex items-center gap-1.5">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-neutral-400" />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search..."
              className="h-7 w-full rounded-lg border border-neutral-200/90 bg-white pr-10 pl-7 text-[11.5px] outline-none placeholder:text-neutral-400 focus:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-950"
            />
            <span className="pointer-events-none absolute top-1/2 right-1.5 inline-flex -translate-y-1/2 items-center gap-0.5 text-[9.5px] text-neutral-400">
              <kbd className="rounded border border-neutral-200 bg-neutral-50 px-1 dark:border-neutral-700 dark:bg-neutral-900">⌘</kbd>
              <kbd className="rounded border border-neutral-200 bg-neutral-50 px-1 dark:border-neutral-700 dark:bg-neutral-900">K</kbd>
            </span>
          </label>
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === "notif" ? null : "notif")}
              aria-label="Notifications"
              className="relative inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-200/70 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              <Bell className="size-3.5" />
              <span className="absolute -top-0.5 -right-0.5 inline-flex size-3.5 items-center justify-center rounded-full bg-neutral-900 text-[9px] font-semibold text-white dark:bg-white dark:text-neutral-950">
                3
              </span>
            </button>
            {openDropdown === "notif" && (
              <div className="absolute left-0 z-40 mt-1 w-56 rounded-xl border border-neutral-200 bg-white p-2 text-[11.5px] shadow-lg dark:border-neutral-700 dark:bg-neutral-900">
                <p className="mb-1.5 font-semibold text-neutral-800 dark:text-neutral-100">Notifications (3)</p>
                <div className="space-y-1.5 text-neutral-600 dark:text-neutral-300">
                  <p className="rounded-md bg-neutral-50 p-1.5 dark:bg-neutral-800">9 orders awaiting fulfillment</p>
                  <p className="rounded-md bg-neutral-50 p-1.5 dark:bg-neutral-800">Wholesale invoice #412 overdue</p>
                  <p className="rounded-md bg-neutral-50 p-1.5 dark:bg-neutral-800">Payout of $8,420 scheduled</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Primary Nav */}
        <nav className="space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = activeNav === item.key
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setActiveNav(item.key)
                  setDrawerOpen(false)
                }}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-left text-[12.5px] transition-colors",
                  active
                    ? "bg-neutral-200/75 font-medium text-neutral-950 dark:bg-neutral-800 dark:text-white"
                    : "text-neutral-600 hover:bg-neutral-200/45 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800/60 dark:hover:text-neutral-100",
                )}
              >
                <span className="flex items-center gap-2">
                  <Icon className="size-3.5 text-neutral-500" />
                  <span>{item.key}</span>
                </span>
                <span className="flex items-center gap-1 text-[11px] text-neutral-500">
                  {item.badge && <span className="font-medium text-neutral-700 dark:text-neutral-300">{item.badge}</span>}
                  {item.arrow && <ChevronRight className="size-3 text-neutral-400" />}
                </span>
              </button>
            )
          })}
        </nav>

        {/* Sales channels */}
        <div className="pt-1">
          <div className="mb-1 flex items-center justify-between px-2 text-[11px] font-medium text-neutral-400">
            <span>Sales channels</span>
            <Plus className="size-3" />
          </div>
          <div className="space-y-0.5 text-[12px] text-neutral-600 dark:text-neutral-400">
            <div className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-neutral-200/45 dark:hover:bg-neutral-800/60">
              <Globe className="size-3.5 text-neutral-500" />
              <span>Online Store</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-neutral-200/45 dark:hover:bg-neutral-800/60">
              <Store className="size-3.5 text-neutral-500" />
              <span>Point of Sale</span>
            </div>
            <div className="flex items-center justify-between rounded-lg px-2 py-1 hover:bg-neutral-200/45 dark:hover:bg-neutral-800/60">
              <span className="flex items-center gap-2">
                <Warehouse className="size-3.5 text-neutral-500" />
                <span>Wholesale</span>
              </span>
              <span className="size-1.5 rounded-full bg-orange-500" />
            </div>
          </div>
        </div>

        {/* Apps */}
        <div>
          <div className="mb-1 flex items-center justify-between px-2 text-[11px] font-medium text-neutral-400">
            <span>Apps</span>
            <Plus className="size-3" />
          </div>
          <div className="space-y-0.5 text-[12px] text-neutral-600 dark:text-neutral-400">
            <div className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-neutral-200/45 dark:hover:bg-neutral-800/60">
              <Star className="size-3.5 text-neutral-500" />
              <span>Product reviews</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-neutral-200/45 dark:hover:bg-neutral-800/60">
              <Repeat className="size-3.5 text-neutral-500" />
              <span>Subscriptions</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Setup Card + User */}
      <div className="mt-2 space-y-2 border-t border-neutral-200/70 pt-2 dark:border-neutral-800">
        {!setupDismissed && (
          <div className="rounded-xl border border-neutral-200/90 bg-white p-2.5 shadow-2xs dark:border-neutral-800 dark:bg-neutral-950">
            <div className="flex items-center justify-between">
              <p className="text-[11.5px] font-semibold text-neutral-900 dark:text-neutral-100">Set up Halden</p>
              <button
                type="button"
                onClick={() => setSetupDismissed(true)}
                aria-label="Dismiss setup"
                className="cursor-pointer text-neutral-400 hover:text-neutral-700"
              >
                <X className="size-3" />
              </button>
            </div>
            <div className="my-1.5 h-1 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
              <div
                className="h-full rounded-full bg-neutral-900 transition-all dark:bg-white"
                style={{ width: `${(setupDone / 5) * 100}%` }}
              />
            </div>
            <p className="text-[10.5px] leading-snug text-neutral-500">
              {setupDone} of 5 done · {setupDone >= 5 ? "All set!" : "Next: Connect a payment provider"}
            </p>
            <button
              type="button"
              onClick={() => setSetupDone((n) => (n >= 5 ? 3 : n + 1))}
              className="mt-2 h-6 cursor-pointer rounded-md border border-neutral-200 bg-white px-2 text-[11px] font-medium text-neutral-800 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
            >
              {setupDone >= 5 ? "Reset steps" : "Continue setup"}
            </button>
          </div>
        )}

        <div className="space-y-0.5 text-[12px] text-neutral-600 dark:text-neutral-400">
          <div className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-neutral-200/45 dark:hover:bg-neutral-800/60">
            <HelpCircle className="size-3.5" />
            <span>Help & support</span>
          </div>
          <div className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-neutral-200/45 dark:hover:bg-neutral-800/60">
            <Settings className="size-3.5" />
            <span>Settings</span>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg px-1.5 py-1 hover:bg-neutral-200/50 dark:hover:bg-neutral-800">
          <div className="flex min-w-0 items-center gap-2">
            <span className="relative inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-neutral-200 text-[10.5px] font-semibold text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200">
              MC
              <span className="absolute right-0 bottom-0 size-2 rounded-full border border-white bg-emerald-500 dark:border-neutral-900" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12px] font-medium text-neutral-900 dark:text-neutral-100">Maya Chen</p>
              <p className="truncate text-[10px] text-neutral-500">maya@halden.com</p>
            </div>
          </div>
          <ChevronsUpDown className="size-3 text-neutral-400" />
        </div>
      </div>
    </div>
  )

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border border-neutral-200 bg-[#f8f8f9] text-neutral-900 shadow-xs dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100">
      {/* Top Preview Chrome Bar */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-neutral-200/90 bg-white px-3.5 text-[12.5px] dark:border-neutral-800 dark:bg-neutral-950">
        <div className="flex items-center gap-2 font-medium text-neutral-900 dark:text-neutral-100">
          <ArrowLeft className="size-3.5 text-neutral-500" />
          <span>Commerce Dashboard</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setNarrowPreview((v) => !v)
              setDrawerOpen(false)
            }}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-[11.5px] font-medium transition-colors",
              narrowPreview
                ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                : "border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300",
            )}
          >
            <Smartphone className="size-3" />
            <span>{narrowPreview ? "Desktop" : "Narrow"}</span>
          </button>

          {/* Demo State Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setDemoMenuOpen((v) => !v)}
              className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 text-[11.5px] font-medium text-neutral-800 shadow-2xs hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
            >
              <SlidersHorizontal className="size-3 text-neutral-500" />
              <span>Demo{demoState !== "default" ? `: ${demoState}` : ""}</span>
              <ChevronDown className="size-3 text-neutral-400" />
            </button>
            {demoMenuOpen && (
              <div className="absolute right-0 z-40 mt-1 w-48 rounded-xl border border-neutral-200 bg-white p-1 text-[12px] shadow-lg dark:border-neutral-700 dark:bg-neutral-900">
                {(
                  [
                    ["default", "Normal store"],
                    ["partial", "Partial today highlight"],
                    ["empty", "Empty store state"],
                    ["error", "Report error state"],
                  ] as [DemoState, string][]
                ).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      setDemoState(k)
                      setDemoMenuOpen(false)
                    }}
                    className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left hover:bg-neutral-100 dark:hover:bg-neutral-800"
                  >
                    <span>{label}</span>
                    {demoState === k && <Check className="size-3.5 text-blue-600" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* App Shell Container */}
      <div className="relative flex min-h-0 flex-1 justify-center overflow-hidden bg-[#f4f4f5] dark:bg-neutral-950">
        <div
          className={cn(
            "relative flex h-full w-full overflow-hidden bg-[#f8f8f9] transition-all duration-200 dark:bg-neutral-950",
            narrowPreview && "max-w-[430px] border-x border-neutral-200 shadow-lg dark:border-neutral-800",
          )}
        >
          {/* Desktop Sidebar */}
          {!narrowPreview && sidebarOpen && (
            <aside className="h-full w-[220px] shrink-0 overflow-hidden border-r border-neutral-200/70 dark:border-neutral-800">
              {renderSidebarContent()}
            </aside>
          )}

          {/* Narrow Drawer Overlay */}
          {narrowPreview && drawerOpen && (
            <div className="absolute inset-0 z-40 flex bg-black/25 backdrop-blur-[1px]">
              <aside className="h-full w-[230px] shrink-0 overflow-hidden border-r border-neutral-200 bg-[#f8f8f9] shadow-xl dark:border-neutral-800">
                {renderSidebarContent()}
              </aside>
              <button type="button" aria-label="Close drawer" className="flex-1" onClick={() => setDrawerOpen(false)} />
            </div>
          )}

          {/* Right Inset Main Panel */}
          <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-white dark:bg-neutral-950">
            {/* Inset Header */}
            <div className="flex h-10 shrink-0 items-center justify-between border-b border-neutral-100 px-4 text-[12.5px] dark:border-neutral-800/80">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => (narrowPreview ? setDrawerOpen(true) : setSidebarOpen((v) => !v))}
                  aria-label="Toggle sidebar"
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  {narrowPreview ? <Menu className="size-4" /> : <PanelLeft className="size-4" />}
                </button>
                <span className="font-medium text-neutral-800 dark:text-neutral-200">{activeNav}</span>
              </div>
              {activeNav !== "Home" && (
                <button
                  type="button"
                  onClick={() => setActiveNav("Home")}
                  className="cursor-pointer text-[11.5px] font-medium text-blue-600 hover:underline"
                >
                  Back to Home
                </button>
              )}
            </div>

            {/* Scrollable Dashboard Content */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {activeNav !== "Home" ? (
                <div className="mx-auto max-w-[960px] space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-[19px] font-semibold">{activeNav}</h2>
                      <p className="text-[12px] text-neutral-500">Halden store · {preset.rangeText}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveNav("Home")}
                      className="h-8 cursor-pointer rounded-lg border border-neutral-200 px-3 text-[12px] font-medium hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-800"
                    >
                      Return to overview
                    </button>
                  </div>
                  <div className="rounded-xl border border-neutral-200/80 p-4 dark:border-neutral-800">
                    <p className="mb-3 text-[13px] font-medium">Recent activity in {activeNav}</p>
                    <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                      {RECENT_ORDERS.map((o) => (
                        <div key={o.code} className="flex items-center justify-between py-2.5 text-[12.5px]">
                          <div>
                            <p className="font-medium">
                              {o.name} <span className="text-neutral-400">{o.code}</span>
                            </p>
                            <p className="text-[11px] text-neutral-500">{o.meta}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold tabular-nums">{o.amount}</p>
                            <p className="text-[11px] text-neutral-400">{o.status}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mx-auto max-w-[1140px] space-y-4">
                  {/* Greeting + Period Compare Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h1 className="text-[20px] font-semibold tracking-tight text-neutral-950 dark:text-white">Good morning, Maya</h1>
                      <p className="text-[12px] text-neutral-500 dark:text-neutral-400">
                        {demoState === "empty" ? (
                          "No orders yet. Share your storefront to get your first sale."
                        ) : (
                          <>
                            You have{" "}
                            <button
                              type="button"
                              onClick={() => setActiveNav("Orders")}
                              className="cursor-pointer font-medium text-neutral-900 underline underline-offset-2 dark:text-neutral-100"
                            >
                              9 orders to fulfill
                            </button>
                            .
                          </>
                        )}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* Date Preset Dropdown */}
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setOpenDropdown(openDropdown === "date" ? null : "date")}
                          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 text-[12px] shadow-2xs hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900"
                        >
                          <Calendar className="size-3.5 text-neutral-500" />
                          <span className="font-medium text-neutral-900 dark:text-neutral-100">{preset.title}</span>
                          <span className="text-neutral-500">{preset.rangeText}</span>
                          <ChevronDown className="size-3.5 text-neutral-400" />
                        </button>
                        {openDropdown === "date" && (
                          <div className="absolute right-0 z-30 mt-1 w-52 rounded-xl border border-neutral-200 bg-white p-1 text-[12px] shadow-lg dark:border-neutral-700 dark:bg-neutral-900">
                            {(Object.keys(DATE_PRESETS) as DatePreset[]).map((k) => (
                              <button
                                key={k}
                                type="button"
                                onClick={() => {
                                  setDatePreset(k)
                                  setOpenDropdown(null)
                                }}
                                className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                              >
                                <span>{DATE_PRESETS[k].title}</span>
                                {datePreset === k && <Check className="size-3.5 text-blue-600" />}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Compare Dropdown */}
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setOpenDropdown(openDropdown === "compare" ? null : "compare")}
                          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 text-[12px] shadow-2xs hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900"
                        >
                          <span className="text-neutral-400">vs</span>
                          <span className="font-medium text-neutral-900 dark:text-neutral-100">{compareLabel}</span>
                          <ChevronsUpDown className="size-3 text-neutral-400" />
                        </button>
                        {openDropdown === "compare" && (
                          <div className="absolute right-0 z-30 mt-1 w-44 rounded-xl border border-neutral-200 bg-white p-1 text-[12px] shadow-lg dark:border-neutral-700 dark:bg-neutral-900">
                            {(
                              [
                                ["prev", "Previous period"],
                                ["year", "Previous year"],
                                ["none", "No comparison"],
                              ] as [CompareMode, string][]
                            ).map(([k, label]) => (
                              <button
                                key={k}
                                type="button"
                                onClick={() => {
                                  setCompareMode(k)
                                  setOpenDropdown(null)
                                }}
                                className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                              >
                                <span>{label}</span>
                                {compareMode === k && <Check className="size-3.5 text-blue-600" />}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Error Banner State */}
                  {demoState === "error" && (
                    <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12.5px] text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
                      <div className="flex items-center gap-2.5">
                        <AlertTriangle className="size-4 shrink-0" />
                        <span>Analytics telemetry timed out while loading store aggregates. Cached metrics may be stale.</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDemoState("default")}
                        className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-rose-300 bg-white px-2.5 text-[11.5px] font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:bg-neutral-900 dark:text-rose-300"
                      >
                        <RefreshCw className="size-3" />
                        Retry
                      </button>
                    </div>
                  )}

                  {/* Partial Today Banner */}
                  {demoState === "partial" && (
                    <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2 text-[12px] text-blue-800 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
                      <span>Oct 21 is still in progress — dotted chart tail reflects incomplete intraday totals.</span>
                      <button type="button" onClick={() => setDemoState("default")} className="cursor-pointer font-medium underline">
                        Dismiss
                      </button>
                    </div>
                  )}

                  {/* Empty State */}
                  {demoState === "empty" ? (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-neutral-50/50 px-6 py-16 text-center dark:border-neutral-700 dark:bg-neutral-900/40">
                      <span className="inline-flex size-11 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-500 shadow-2xs dark:border-neutral-700 dark:bg-neutral-900">
                        <Box className="size-5" />
                      </span>
                      <h3 className="mt-3 text-[15px] font-semibold">No sales recorded for {preset.rangeText}</h3>
                      <p className="mt-1 max-w-sm text-[12.5px] text-neutral-500">
                        Once customers place orders on Online Store or Point of Sale, live sales charts and cohort comparisons appear here.
                      </p>
                      <button
                        type="button"
                        onClick={() => setDemoState("default")}
                        className="mt-4 h-8 cursor-pointer rounded-lg bg-neutral-900 px-3.5 text-[12px] font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
                      >
                        Load sample store data
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* 3-Col Comparison Sparkline KPI Cards */}
                      <section className={cn("grid gap-3", narrowPreview ? "grid-cols-1" : "grid-cols-3")}>
                        {[
                          {
                            label: "Total sales",
                            value: preset.sales,
                            delta: preset.salesDelta,
                            up: true,
                            current: sliceData.map((d) => d.sales),
                            prev: sliceData.map((d) => d.prevSales),
                          },
                          {
                            label: "Orders",
                            value: preset.orders,
                            delta: preset.ordersDelta,
                            up: true,
                            current: sliceData.map((d) => d.orders),
                            prev: sliceData.map((d) => d.prevOrders),
                          },
                          {
                            label: "Average order value",
                            value: preset.aov,
                            delta: preset.aovDelta,
                            up: datePreset !== "30d",
                            current: sliceData.map((d) => d.aov),
                            prev: sliceData.map((d) => d.prevAov),
                          },
                        ].map((kpi) => (
                          <div
                            key={kpi.label}
                            className="rounded-xl border border-neutral-200/85 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] dark:border-neutral-800 dark:bg-neutral-900/50"
                          >
                            <div className="flex items-center gap-1.5 text-[12px] text-neutral-500 dark:text-neutral-400">
                              <span>{kpi.label}</span>
                              <Info className="size-3.5 text-neutral-400" />
                            </div>
                            <div className="mt-2 flex items-center justify-between gap-2">
                              <span className="text-[22px] font-semibold tracking-tight tabular-nums text-neutral-950 dark:text-white">
                                {kpi.value}
                              </span>
                              {showCompare && (
                                <span
                                  className={cn(
                                    "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-medium",
                                    kpi.up
                                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                      : "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
                                  )}
                                >
                                  {kpi.up ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />}
                                  {kpi.delta}
                                </span>
                              )}
                            </div>
                            <p className="mt-2 mb-2 text-[11px] text-neutral-400">
                              {showCompare ? preset.compareText : "Comparison hidden"}
                            </p>
                            <DualSparkline current={kpi.current} prev={kpi.prev} showCompare={showCompare} />
                          </div>
                        ))}
                      </section>

                      {/* Main Chart + Live View Row */}
                      <section className={cn("grid gap-3", narrowPreview ? "grid-cols-1" : "grid-cols-12")}>
                        {/* Sales by day (8 cols) */}
                        <div
                          className={cn(
                            "rounded-xl border border-neutral-200/85 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] dark:border-neutral-800 dark:bg-neutral-900/50",
                            !narrowPreview && "col-span-8",
                          )}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-[14px] font-semibold text-neutral-950 dark:text-white">{chartTab} by day</h3>
                            <button
                              type="button"
                              onClick={() => setViewAsTable((v) => !v)}
                              className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-[12px] font-medium text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
                            >
                              <Table2 className="size-3.5" />
                              <span>{viewAsTable ? "View as chart" : "View as table"}</span>
                            </button>
                          </div>

                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                            <div className="inline-flex rounded-lg border border-neutral-200/90 bg-neutral-50 p-0.5 text-[12px] dark:border-neutral-700 dark:bg-neutral-900">
                              {(["Sales", "Orders", "AOV"] as ChartTab[]).map((tab) => (
                                <button
                                  key={tab}
                                  type="button"
                                  onClick={() => setChartTab(tab)}
                                  className={cn(
                                    "cursor-pointer rounded-md px-2.5 py-1 font-medium transition-colors",
                                    chartTab === tab
                                      ? "bg-white text-neutral-950 shadow-2xs dark:bg-neutral-800 dark:text-white"
                                      : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400",
                                  )}
                                >
                                  {tab}
                                </button>
                              ))}
                            </div>

                            <div className="flex items-center gap-3 text-[11px] text-neutral-500 dark:text-neutral-400">
                              <span className="inline-flex items-center gap-1.5">
                                <span className="h-[2px] w-2.5 rounded-full bg-blue-600" />
                                {preset.rangeText}
                              </span>
                              {showCompare && (
                                <span className="inline-flex items-center gap-1.5">
                                  <span className="h-[2px] w-2.5 rounded-full bg-neutral-400" />
                                  {preset.compareText.replace("vs ", "")}
                                </span>
                              )}
                            </div>
                          </div>

                          {viewAsTable ? (
                            <div className="mt-3 max-h-[218px] overflow-y-auto rounded-lg border border-neutral-200/80 dark:border-neutral-800">
                              <table className="w-full text-left text-[12px]">
                                <thead className="sticky top-0 bg-neutral-50 text-[11px] text-neutral-500 dark:bg-neutral-900">
                                  <tr>
                                    <th className="px-3 py-2 font-medium">Date</th>
                                    <th className="px-3 py-2 text-right font-medium">{chartTab}</th>
                                    {showCompare && <th className="px-3 py-2 text-right font-medium">Comparison</th>}
                                    {showCompare && <th className="px-3 py-2 text-right font-medium">Change</th>}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                                  {sliceData.map((d) => {
                                    const cur = getMetricVal(d, false)
                                    const prv = getMetricVal(d, true)
                                    const diff = prv ? ((cur - prv) / prv) * 100 : 0
                                    return (
                                      <tr key={d.date} className="hover:bg-neutral-50/70 dark:hover:bg-neutral-800/40">
                                        <td className="px-3 py-1.5 font-medium">
                                          {d.date} {d.partial && <span className="text-[10px] text-blue-600">(today)</span>}
                                        </td>
                                        <td className="px-3 py-1.5 text-right tabular-nums">{formatMetric(cur)}</td>
                                        {showCompare && <td className="px-3 py-1.5 text-right tabular-nums text-neutral-500">{formatMetric(prv)}</td>}
                                        {showCompare && (
                                          <td className={cn("px-3 py-1.5 text-right tabular-nums font-medium", diff >= 0 ? "text-emerald-600" : "text-rose-600")}>
                                            {diff >= 0 ? "+" : ""}
                                            {diff.toFixed(1)}%
                                          </td>
                                        )}
                                      </tr>
                                    )
                                  })}
                                </tbody>
                              </table>
                            </div>
                          ) : (
                            <div className="relative mt-3">
                              <svg viewBox={`0 0 ${CW} ${CH}`} className="h-[218px] w-full overflow-visible" onMouseLeave={() => setHoverIdx(null)}>
                                <defs>
                                  <linearGradient id="hextaui-cd-area" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#2563eb" stopOpacity="0.14" />
                                    <stop offset="100%" stopColor="#2563eb" stopOpacity="0.01" />
                                  </linearGradient>
                                </defs>

                                {yTicks.map((t) => {
                                  const y = cPadT + (1 - t.v / yMax) * cPlotH
                                  return (
                                    <g key={t.l}>
                                      <line
                                        x1={cPadL}
                                        x2={CW - cPadR}
                                        y1={y}
                                        y2={y}
                                        stroke="currentColor"
                                        className="text-neutral-100 dark:text-neutral-800"
                                      />
                                      <text x={cPadL - 8} y={y + 3.5} textAnchor="end" className="fill-neutral-400 text-[10px] tabular-nums">
                                        {t.l}
                                      </text>
                                    </g>
                                  )
                                })}

                                {showCompare && (
                                  <path d={prevPath} fill="none" stroke="#9ca3af" strokeWidth="1.4" strokeDasharray="3 3" />
                                )}
                                <path d={solidArea} fill="url(#hextaui-cd-area)" />
                                <path d={solidPath} fill="none" stroke="#2563eb" strokeWidth="1.8" />
                                <line
                                  x1={tailPts[0].x}
                                  y1={tailPts[0].y}
                                  x2={tailPts[1].x}
                                  y2={tailPts[1].y}
                                  stroke="#2563eb"
                                  strokeWidth="1.8"
                                  strokeDasharray="2.5 3"
                                />

                                {hoverIdx !== null && (
                                  <g>
                                    <line
                                      x1={currPts[hoverIdx].x}
                                      x2={currPts[hoverIdx].x}
                                      y1={cPadT}
                                      y2={baseY}
                                      stroke="#cbd5e1"
                                      strokeWidth="1"
                                      strokeDasharray="3 3"
                                    />
                                    <circle cx={currPts[hoverIdx].x} cy={currPts[hoverIdx].y} r="4" fill="#2563eb" stroke="#fff" strokeWidth="2" />
                                    {showCompare && (
                                      <circle cx={prevPts[hoverIdx].x} cy={prevPts[hoverIdx].y} r="3" fill="#9ca3af" stroke="#fff" strokeWidth="1.5" />
                                    )}
                                  </g>
                                )}

                                {sliceData.map((d, i) =>
                                  d.shortLabel || datePreset === "7d" ? (
                                    <text
                                      key={d.date}
                                      x={currPts[i].x}
                                      y={CH - 6}
                                      textAnchor={i === 0 ? "start" : i === sliceData.length - 1 ? "end" : "middle"}
                                      className="fill-neutral-400 text-[10px]"
                                    >
                                      {d.shortLabel ?? d.date}
                                    </text>
                                  ) : null,
                                )}

                                {currPts.map((pt, i) => {
                                  const sw = cPlotW / currPts.length
                                  return (
                                    <rect
                                      key={i}
                                      x={pt.x - sw / 2}
                                      y={cPadT}
                                      width={sw}
                                      height={cPlotH}
                                      fill="transparent"
                                      className="cursor-crosshair"
                                      onMouseEnter={() => setHoverIdx(i)}
                                    />
                                  )
                                })}
                              </svg>

                              {hoverIdx !== null && (
                                <div
                                  style={{ left: `${Math.min(70, Math.max(8, (hoverIdx / (sliceData.length - 1)) * 72))}%` }}
                                  className="pointer-events-none absolute top-1 z-10 w-44 rounded-lg border border-neutral-200 bg-white/95 p-2 text-[11px] shadow-md backdrop-blur dark:border-neutral-700 dark:bg-neutral-900/95"
                                >
                                  <p className="mb-1 font-medium text-neutral-900 dark:text-neutral-100">
                                    {sliceData[hoverIdx].date}
                                    {sliceData[hoverIdx].partial ? " (in progress)" : ""}
                                  </p>
                                  <div className="flex items-center justify-between">
                                    <span className="text-blue-600 dark:text-blue-400">{chartTab}</span>
                                    <span className="font-semibold tabular-nums">
                                      {formatMetric(getMetricVal(sliceData[hoverIdx], false))}
                                    </span>
                                  </div>
                                  {showCompare && (
                                    <div className="flex items-center justify-between text-neutral-500">
                                      <span>Previous</span>
                                      <span className="tabular-nums">{formatMetric(getMetricVal(sliceData[hoverIdx], true))}</span>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Live View (4 cols) */}
                        <div
                          className={cn(
                            "rounded-xl border border-neutral-200/85 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] dark:border-neutral-800 dark:bg-neutral-900/50",
                            !narrowPreview && "col-span-4",
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <h3 className="text-[14px] font-semibold text-neutral-950 dark:text-white">Live view</h3>
                            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-neutral-500">
                              <span className="relative flex size-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                              </span>
                              Live
                            </span>
                          </div>

                          <div className="mt-3">
                            <p className="text-[11.5px] text-neutral-500">Visitors right now</p>
                            <p className="text-[24px] font-semibold tracking-tight tabular-nums text-neutral-950 dark:text-white">{visitors}</p>
                          </div>

                          <div className="mt-2.5 grid grid-cols-2 gap-3 border-b border-neutral-100 pb-3 dark:border-neutral-800">
                            <div>
                              <p className="text-[11px] text-neutral-500">Orders today</p>
                              <p className="text-[14px] font-semibold tabular-nums">1</p>
                            </div>
                            <div>
                              <p className="text-[11px] text-neutral-500">Sales today</p>
                              <p className="text-[14px] font-semibold tabular-nums">$111.49</p>
                            </div>
                          </div>

                          <p className="mt-3 mb-2 text-[11.5px] font-medium text-neutral-500">Recent orders</p>
                          <div className="space-y-2">
                            {RECENT_ORDERS.map((o) => {
                              const active = selectedOrderCode === o.code
                              return (
                                <button
                                  key={o.code}
                                  type="button"
                                  onClick={() => setSelectedOrderCode(active ? null : o.code)}
                                  className={cn(
                                    "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg p-1.5 text-left transition-colors",
                                    active
                                      ? "bg-blue-50/80 dark:bg-blue-950/40"
                                      : "hover:bg-neutral-50 dark:hover:bg-neutral-800/50",
                                  )}
                                >
                                  <div className="flex min-w-0 items-center gap-2">
                                    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-[10.5px] font-semibold text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                                      {o.initials}
                                    </span>
                                    <div className="min-w-0">
                                      <p className="truncate text-[12px] font-medium text-neutral-900 dark:text-neutral-100">
                                        {o.name} <span className="font-normal text-neutral-400">· {o.code}</span>
                                      </p>
                                      <p className="truncate text-[10.5px] text-neutral-400">{o.meta}</p>
                                    </div>
                                  </div>
                                  <div className="shrink-0 text-right">
                                    <p className="text-[12px] font-semibold tabular-nums text-neutral-900 dark:text-neutral-100">{o.amount}</p>
                                    <p className="text-[10.5px] text-neutral-400">{o.time}</p>
                                  </div>
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      </section>

                      {/* Bottom 3 Breakdown Cards */}
                      <section className={cn("grid gap-3 pb-2", narrowPreview ? "grid-cols-1" : "grid-cols-3")}>
                        {/* Sales by channel */}
                        <div className="rounded-xl border border-neutral-200/85 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900/50">
                          <h4 className="mb-3 text-[13.5px] font-semibold">Sales by channel</h4>
                          <div className="space-y-2.5 text-[12px]">
                            {[
                              { name: "Online store", amount: "$80,993.42", pct: "71.2%", w: 71.2, color: "bg-blue-600" },
                              { name: "Point of sale", amount: "$21,492.60", pct: "18.9%", w: 18.9, color: "bg-emerald-500" },
                              { name: "Wholesale", amount: "$11,231.57", pct: "9.9%", w: 9.9, color: "bg-amber-500" },
                            ].map((ch) => (
                              <div key={ch.name} className="space-y-1">
                                <div className="flex items-center justify-between">
                                  <span className="text-neutral-700 dark:text-neutral-300">{ch.name}</span>
                                  <span className="tabular-nums">
                                    <strong className="font-medium">{ch.amount}</strong>{" "}
                                    <span className="text-[11px] text-neutral-400">{ch.pct}</span>
                                  </span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                                  <div className={cn("h-full rounded-full", ch.color)} style={{ width: `${ch.w}%` }} />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Top products */}
                        <div className="rounded-xl border border-neutral-200/85 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900/50">
                          <h4 className="mb-3 text-[13.5px] font-semibold">Top products</h4>
                          <div className="space-y-2.5 text-[12px]">
                            {[
                              { name: "Washed Linen Duvet Cover", units: "121 sold", rev: "$21,780", tint: "bg-stone-200 dark:bg-stone-700" },
                              { name: "Ceramic Pour-Over Set", units: "184 sold", rev: "$14,320", tint: "bg-amber-100 dark:bg-amber-900/60" },
                              { name: "Merino Throw Blanket", units: "92 sold", rev: "$11,890", tint: "bg-slate-200 dark:bg-slate-700" },
                            ].map((p) => (
                              <div key={p.name} className="flex items-center justify-between gap-2">
                                <div className="flex min-w-0 items-center gap-2.5">
                                  <span className={cn("size-7 shrink-0 rounded-md", p.tint)} />
                                  <div className="min-w-0">
                                    <p className="truncate font-medium text-neutral-800 dark:text-neutral-200">{p.name}</p>
                                    <p className="text-[10.5px] text-neutral-400">{p.units}</p>
                                  </div>
                                </div>
                                <span className="shrink-0 font-semibold tabular-nums">{p.rev}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Sessions by device */}
                        <div className="rounded-xl border border-neutral-200/85 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900/50">
                          <h4 className="mb-3 text-[13.5px] font-semibold">Sessions by device</h4>
                          <div className="mb-3 flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full">
                            <div className="h-full bg-blue-600" style={{ width: "54%" }} />
                            <div className="h-full bg-emerald-500" style={{ width: "39%" }} />
                            <div className="h-full bg-amber-500" style={{ width: "7%" }} />
                          </div>
                          <div className="space-y-2 text-[12px]">
                            {[
                              { name: "Desktop", dot: "bg-blue-600", val: "14,820", pct: "54%" },
                              { name: "Mobile", dot: "bg-emerald-500", val: "10,704", pct: "39%" },
                              { name: "Tablet", dot: "bg-amber-500", val: "1,921", pct: "7%" },
                            ].map((dev) => (
                              <div key={dev.name} className="flex items-center justify-between">
                                <span className="inline-flex items-center gap-2 text-neutral-600 dark:text-neutral-300">
                                  <span className={cn("size-2 rounded-full", dev.dot)} />
                                  {dev.name}
                                </span>
                                <span className="tabular-nums">
                                  <strong className="font-medium">{dev.val}</strong>{" "}
                                  <span className="text-[11px] text-neutral-400">{dev.pct}</span>
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </section>
                    </>
                  )}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
