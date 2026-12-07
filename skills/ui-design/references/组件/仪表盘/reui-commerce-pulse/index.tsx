// 自建仿制：参考 https://reui.io/blocks/application/dashboard/dashboard-7，不是原作代码
// 还原 Retail Pulse 商业总览：双层灰白卡片结构、日期范围选择与导出、4 列柱状微缩 KPI 卡、带斜线填充与计划虚线的 Revenue Pace 面积图（Month/Quarter 切换）、三色斜纹堆叠 Channel Mix 柱图、可搜索/异常筛选/排序/分页/抽屉详情的 Order Queue 队列。
import * as React from "react"
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Box,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  Search,
  ShoppingCart,
  TrendingDown,
  TrendingUp,
  Users,
  X,
  CircleDollarSign,
} from "lucide-react"

import { cn } from "@/lib/utils"

type DateRangeKey = "aug1-4" | "jul25-aug4" | "jul1-31"
type PaceMode = "month" | "quarter"
type ChannelFilter = "Direct" | "All" | "Partners" | "Marketplace"
type SortField = "id" | "customer" | "product" | "fulfillment" | "amount" | "status"

interface OrderItem {
  id: string
  date: string
  customer: string
  channel: "Partner" | "Direct" | "Marketplace" | "Retail"
  avatarInitials: string
  avatarBg: string
  dotColor: string
  product: string
  sku: string
  fulfillmentLabel: "Shipped" | "On Hold" | "Packing" | "Returned"
  fulfillmentPct: number
  fulfillmentColor: string
  amount: number
  qty: number
  status: "Paid" | "Review" | "Pending" | "Refunded"
  isException: boolean
  destination: string
  carrier: string
}

const DATE_RANGES: Record<
  DateRangeKey,
  {
    label: string
    subtitle: string
    syncTime: string
    scale: number
    kpis: {
      revenue: string
      revDelta: string
      revNote: string
      units: string
      unitsDelta: string
      unitsNote: string
      buyers: string
      buyersDelta: string
      buyersNote: string
      recovery: string
      recDelta: string
      recNote: string
    }
    booked: string
    planGap: string
    grossProfit: string
    grossMargin: string
    latestOrders: number
    directShare: string
  }
> = {
  "aug1-4": {
    label: "Aug 1, 2025 - Aug 4, 2025",
    subtitle: "Monday, Aug 04, 2025",
    syncTime: "Synced at 09:20.",
    scale: 1,
    kpis: {
      revenue: "$128,420",
      revDelta: "+12.8%",
      revNote: "8.8% above plan",
      units: "4,892",
      unitsDelta: "+9.4%",
      unitsNote: "84% of monthly goal",
      buyers: "642",
      buyersDelta: "+18.6%",
      buyersNote: "188 via referral",
      recovery: "38.4%",
      recDelta: "-2.1%",
      recNote: "risk in paid social",
    },
    booked: "$128K",
    planGap: "+$10K",
    grossProfit: "$41K",
    grossMargin: "32%",
    latestOrders: 46,
    directShare: "39%",
  },
  "jul25-aug4": {
    label: "Jul 25, 2025 - Aug 4, 2025",
    subtitle: "11-day window ending Aug 04",
    syncTime: "Synced at 09:20.",
    scale: 2.35,
    kpis: {
      revenue: "$304,910",
      revDelta: "+15.2%",
      revNote: "11.4% above plan",
      units: "11,420",
      unitsDelta: "+11.8%",
      unitsNote: "92% of monthly goal",
      buyers: "1,518",
      buyersDelta: "+21.3%",
      buyersNote: "442 via referral",
      recovery: "41.2%",
      recDelta: "+1.4%",
      recNote: "steady across email",
    },
    booked: "$305K",
    planGap: "+$26K",
    grossProfit: "$98K",
    grossMargin: "32%",
    latestOrders: 118,
    directShare: "42%",
  },
  "jul1-31": {
    label: "Jul 1, 2025 - Jul 31, 2025",
    subtitle: "Full month · July 2025",
    syncTime: "Closed Aug 01.",
    scale: 6.1,
    kpis: {
      revenue: "$782,640",
      revDelta: "+9.6%",
      revNote: "5.2% above plan",
      units: "29,180",
      unitsDelta: "+7.1%",
      unitsNote: "104% of monthly goal",
      buyers: "3,890",
      buyersDelta: "+14.0%",
      buyersNote: "1,020 via referral",
      recovery: "39.8%",
      recDelta: "-0.8%",
      recNote: "checkout drop on mobile",
    },
    booked: "$783K",
    planGap: "+$39K",
    grossProfit: "$258K",
    grossMargin: "33%",
    latestOrders: 312,
    directShare: "37%",
  },
}

const KPI_BARS = {
  revenue: [56, 60, 63, 66, 70, 74, 80, 88, 96],
  units: [46, 52, 58, 60, 68, 76, 86, 79, 92],
  buyers: [34, 42, 46, 54, 62, 72, 78, 86, 94],
  recovery: [92, 86, 84, 78, 80, 74, 76, 72, 68],
}

interface PacePoint {
  label: string
  shortLabel?: string
  online: number
  retail: number
  plan: number
}

const PACE_SERIES: Record<PaceMode, PacePoint[]> = {
  month: [
    { label: "Aug 01 AM", online: 28, retail: 50, plan: 54 },
    { label: "Aug 01 PM", online: 35, retail: 62, plan: 56 },
    { label: "Aug 02", shortLabel: "Aug 02", online: 39, retail: 68, plan: 57 },
    { label: "Aug 02 PM", online: 37, retail: 64, plan: 54 },
    { label: "Aug 03", shortLabel: "Aug 03", online: 33, retail: 57, plan: 50 },
    { label: "Aug 03 PM", online: 33.5, retail: 56, plan: 50.5 },
    { label: "Aug 04", shortLabel: "Aug 04", online: 35, retail: 58, plan: 52 },
  ],
  quarter: [
    { label: "May W2", online: 24, retail: 44, plan: 48 },
    { label: "May W4", shortLabel: "May", online: 31, retail: 55, plan: 52 },
    { label: "Jun W2", online: 34, retail: 60, plan: 55 },
    { label: "Jun W4", shortLabel: "Jun", online: 41, retail: 69, plan: 58 },
    { label: "Jul W2", online: 38, retail: 63, plan: 60 },
    { label: "Jul W4", shortLabel: "Jul", online: 44, retail: 74, plan: 63 },
    { label: "Aug MTD", shortLabel: "Aug", online: 47, retail: 78, plan: 66 },
  ],
}

interface ChannelDay {
  day: string
  direct: number
  partners: number
  marketplace: number
}

const CHANNEL_DAYS: ChannelDay[] = [
  { day: "Fri", direct: 50, partners: 22, marketplace: 28 },
  { day: "Sat", direct: 48, partners: 24, marketplace: 28 },
  { day: "Sun", direct: 50, partners: 23, marketplace: 27 },
  { day: "Mon", direct: 39, partners: 26, marketplace: 35 },
]

const ORDERS: OrderItem[] = [
  {
    id: "RVO-8033",
    date: "Aug 02, 2025",
    customer: "Alex Johnson",
    channel: "Partner",
    avatarInitials: "AJ",
    avatarBg: "from-slate-300 to-slate-500",
    dotColor: "bg-emerald-500",
    product: "Aero Carry Kit",
    sku: "AERO-30L",
    fulfillmentLabel: "Shipped",
    fulfillmentPct: 84,
    fulfillmentColor: "#10b981",
    amount: 652,
    qty: 4,
    status: "Paid",
    isException: false,
    destination: "Seattle, WA",
    carrier: "UPS Ground",
  },
  {
    id: "RVO-8131",
    date: "Aug 04, 2025",
    customer: "Mira Stone",
    channel: "Direct",
    avatarInitials: "MS",
    avatarBg: "from-rose-400 to-rose-600",
    dotColor: "bg-emerald-500",
    product: "Aero Carry Kit",
    sku: "AERO-30L",
    fulfillmentLabel: "Shipped",
    fulfillmentPct: 100,
    fulfillmentColor: "#10b981",
    amount: 489,
    qty: 3,
    status: "Paid",
    isException: false,
    destination: "Austin, TX",
    carrier: "FedEx 2Day",
  },
  {
    id: "RVO-8088",
    date: "Aug 03, 2025",
    customer: "Nora Vale",
    channel: "Marketplace",
    avatarInitials: "NV",
    avatarBg: "from-indigo-300 to-violet-500",
    dotColor: "bg-violet-500",
    product: "Orbit Weekender",
    sku: "ORBIT-WK",
    fulfillmentLabel: "On Hold",
    fulfillmentPct: 28,
    fulfillmentColor: "#8b5cf6",
    amount: 319,
    qty: 1,
    status: "Review",
    isException: true,
    destination: "Denver, CO",
    carrier: "Pending verification",
  },
  {
    id: "RVO-8117",
    date: "Aug 04, 2025",
    customer: "Leo Grant",
    channel: "Partner",
    avatarInitials: "LG",
    avatarBg: "from-sky-400 to-blue-600",
    dotColor: "bg-amber-500",
    product: "Pulse Desk Lamp",
    sku: "PULSE-LMP",
    fulfillmentLabel: "Packing",
    fulfillmentPct: 62,
    fulfillmentColor: "#f59e0b",
    amount: 268,
    qty: 2,
    status: "Pending",
    isException: true,
    destination: "Brooklyn, NY",
    carrier: "Warehouse B2",
  },
  {
    id: "RVO-8054",
    date: "Aug 02, 2025",
    customer: "Sana Qureshi",
    channel: "Retail",
    avatarInitials: "SQ",
    avatarBg: "from-blue-500 to-indigo-700",
    dotColor: "bg-rose-500",
    product: "Slate Travel Dock",
    sku: "SLATE-DCK",
    fulfillmentLabel: "Returned",
    fulfillmentPct: 100,
    fulfillmentColor: "#ef4444",
    amount: 238,
    qty: 2,
    status: "Refunded",
    isException: true,
    destination: "Chicago, IL",
    carrier: "USPS Return",
  },
  {
    id: "RVO-8019",
    date: "Aug 01, 2025",
    customer: "Clara Chen",
    channel: "Direct",
    avatarInitials: "CC",
    avatarBg: "from-emerald-400 to-teal-600",
    dotColor: "bg-emerald-500",
    product: "Pulse Desk Lamp",
    sku: "PULSE-LMP",
    fulfillmentLabel: "Shipped",
    fulfillmentPct: 100,
    fulfillmentColor: "#10b981",
    amount: 196,
    qty: 1,
    status: "Paid",
    isException: false,
    destination: "San Francisco, CA",
    carrier: "UPS Next Day",
  },
]

function buildSmoothPath(points: { x: number; y: number }[]) {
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

function StatusBadge({ status }: { status: OrderItem["status"] }) {
  const styles: Record<OrderItem["status"], { wrap: string; dot: string }> = {
    Paid: {
      wrap: "bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60",
      dot: "bg-emerald-500",
    },
    Review: {
      wrap: "bg-violet-50 text-violet-700 border-violet-200/70 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800/60",
      dot: "bg-violet-500",
    },
    Pending: {
      wrap: "bg-amber-50 text-amber-700 border-amber-200/70 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60",
      dot: "bg-amber-500",
    },
    Refunded: {
      wrap: "bg-rose-50 text-rose-700 border-rose-200/70 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60",
      dot: "bg-rose-500",
    },
  }
  const s = styles[status]
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium", s.wrap)}>
      <span className={cn("size-1.5 rounded-full", s.dot)} />
      {status}
    </span>
  )
}

function MiniBarSparkline({
  values,
  color,
  hoverColor,
  unit,
}: {
  values: number[]
  color: string
  hoverColor: string
  unit: string
}) {
  const [hoverIdx, setHoverIdx] = React.useState<number | null>(null)
  return (
    <div className="relative flex h-9 items-end gap-[3px]">
      {values.map((v, idx) => (
        <div
          key={idx}
          onMouseEnter={() => setHoverIdx(idx)}
          onMouseLeave={() => setHoverIdx(null)}
          style={{
            height: `${Math.max(24, v)}%`,
            backgroundColor: hoverIdx === idx ? hoverColor : color,
          }}
          className="w-[4.5px] cursor-pointer rounded-t-[2px] rounded-b-[1px] transition-all duration-150"
          title={`Day ${idx + 1}: ${v}${unit}`}
        />
      ))}
    </div>
  )
}

export default function ReuiCommercePulseDemo() {
  const [dateRange, setDateRange] = React.useState<DateRangeKey>("aug1-4")
  const [dateOpen, setDateOpen] = React.useState(false)
  const [exported, setExported] = React.useState(false)

  const [paceMode, setPaceMode] = React.useState<PaceMode>("month")
  const [paceHover, setPaceHover] = React.useState<number | null>(null)

  const [channelFilter, setChannelFilter] = React.useState<ChannelFilter>("Direct")
  const [channelOpen, setChannelOpen] = React.useState(false)
  const [barHover, setBarHover] = React.useState<number | null>(null)

  const [search, setSearch] = React.useState("")
  const [exceptionsOnly, setExceptionsOnly] = React.useState(false)
  const [sortField, setSortField] = React.useState<SortField>("amount")
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("desc")
  const [rowsPerPage, setRowsPerPage] = React.useState(5)
  const [page, setPage] = React.useState(1)
  const [selectedOrder, setSelectedOrder] = React.useState<OrderItem | null>(null)

  const currentRange = DATE_RANGES[dateRange]
  const pacePoints = PACE_SERIES[paceMode]

  const filteredOrders = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = ORDERS.filter((o) => {
      if (exceptionsOnly && !o.isException) return false
      if (!q) return true
      return (
        o.id.toLowerCase().includes(q) ||
        o.customer.toLowerCase().includes(q) ||
        o.product.toLowerCase().includes(q) ||
        o.sku.toLowerCase().includes(q) ||
        o.status.toLowerCase().includes(q)
      )
    })
    return [...list].sort((a, b) => {
      const mul = sortDir === "asc" ? 1 : -1
      switch (sortField) {
        case "id":
          return a.id.localeCompare(b.id) * mul
        case "customer":
          return a.customer.localeCompare(b.customer) * mul
        case "product":
          return a.product.localeCompare(b.product) * mul
        case "fulfillment":
          return (a.fulfillmentPct - b.fulfillmentPct) * mul
        case "status":
          return a.status.localeCompare(b.status) * mul
        case "amount":
        default:
          return (a.amount - b.amount) * mul
      }
    })
  }, [search, exceptionsOnly, sortField, sortDir])

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / rowsPerPage))
  const safePage = Math.min(page, totalPages)
  const pageOrders = filteredOrders.slice((safePage - 1) * rowsPerPage, safePage * rowsPerPage)

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    } else {
      setSortField(field)
      setSortDir("desc")
    }
  }

  const handleExport = () => {
    setExported(true)
    window.setTimeout(() => setExported(false), 1800)
  }

  // Revenue Pace SVG geometry
  const W = 780
  const H = 195
  const padL = 10
  const padR = 10
  const padT = 18
  const padB = 26
  const plotW = W - padL - padR
  const plotH = H - padT - padB
  const maxVal = 84

  const toXY = (idx: number, val: number) => ({
    x: padL + (idx / (pacePoints.length - 1)) * plotW,
    y: padT + (1 - val / maxVal) * plotH,
  })

  const retailPts = pacePoints.map((p, i) => toXY(i, p.retail))
  const onlinePts = pacePoints.map((p, i) => toXY(i, p.online))
  const planPts = pacePoints.map((p, i) => toXY(i, p.plan))

  const retailLine = buildSmoothPath(retailPts)
  const onlineLine = buildSmoothPath(onlinePts)
  const planLine = buildSmoothPath(planPts)
  const baseY = padT + plotH
  const retailArea = `${retailLine} L ${retailPts[retailPts.length - 1].x.toFixed(1)} ${baseY} L ${retailPts[0].x.toFixed(1)} ${baseY} Z`
  const onlineArea = `${onlineLine} L ${onlinePts[onlinePts.length - 1].x.toFixed(1)} ${baseY} L ${onlinePts[0].x.toFixed(1)} ${baseY} Z`

  const latestShare =
    channelFilter === "Partners"
      ? "26%"
      : channelFilter === "Marketplace"
        ? "35%"
        : currentRange.directShare

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border border-neutral-200 bg-white text-neutral-900 shadow-xs dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100">
      <div className="h-full overflow-y-auto px-5 py-4">
        <div className="mx-auto max-w-[1380px] space-y-3.5">
          {/* Top bar */}
          <header className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-[13px]">
              <span className="font-semibold text-neutral-900 dark:text-neutral-50">Retail Pulse</span>
              <span className="text-neutral-300 dark:text-neutral-700">•</span>
              <span className="text-neutral-500 dark:text-neutral-400">{currentRange.subtitle}</span>
              <span className="text-neutral-300 dark:text-neutral-700">•</span>
              <span className="text-neutral-500 dark:text-neutral-400">{currentRange.syncTime}</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setDateOpen((v) => !v)
                    setChannelOpen(false)
                  }}
                  className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 text-[12px] font-medium text-neutral-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
                >
                  <span>{currentRange.label}</span>
                  <Calendar className="size-3.5 text-neutral-400" />
                </button>
                {dateOpen && (
                  <div className="absolute right-0 z-30 mt-1.5 w-56 rounded-xl border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
                    {(Object.keys(DATE_RANGES) as DateRangeKey[]).map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          setDateRange(key)
                          setDateOpen(false)
                        }}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12px] transition-colors",
                          dateRange === key
                            ? "bg-neutral-100 font-medium text-neutral-900 dark:bg-neutral-800 dark:text-white"
                            : "text-neutral-600 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-800/60",
                        )}
                      >
                        <span>{DATE_RANGES[key].label}</span>
                        {dateRange === key && <Check className="size-3.5 text-neutral-900 dark:text-white" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleExport}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 text-[12px] font-medium text-neutral-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
              >
                {exported ? <Check className="size-3.5 text-emerald-600" /> : <Download className="size-3.5 text-neutral-500" />}
                <span>{exported ? "Exported" : "Export"}</span>
              </button>
            </div>
          </header>

          {/* 4 KPI Cards */}
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              {
                title: "Net Revenue",
                subtitle: currentRange.kpis.revNote,
                value: currentRange.kpis.revenue,
                delta: currentRange.kpis.revDelta,
                positive: true,
                icon: CircleDollarSign,
                pill: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
                bars: KPI_BARS.revenue,
                barColor: "#9ee2cb",
                barHover: "#10b981",
                unit: "k",
              },
              {
                title: "Units Moved",
                subtitle: currentRange.kpis.unitsNote,
                value: currentRange.kpis.units,
                delta: currentRange.kpis.unitsDelta,
                positive: true,
                icon: Box,
                pill: "bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300",
                bars: KPI_BARS.units,
                barColor: "#cabbf9",
                barHover: "#8b5cf6",
                unit: " units",
              },
              {
                title: "New Buyers",
                subtitle: currentRange.kpis.buyersNote,
                value: currentRange.kpis.buyers,
                delta: currentRange.kpis.buyersDelta,
                positive: true,
                icon: Users,
                pill: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
                bars: KPI_BARS.buyers,
                barColor: "#9ee2cb",
                barHover: "#10b981",
                unit: " buyers",
              },
              {
                title: "Cart Recovery",
                subtitle: currentRange.kpis.recNote,
                value: currentRange.kpis.recovery,
                delta: currentRange.kpis.recDelta,
                positive: !currentRange.kpis.recDelta.startsWith("-"),
                icon: ShoppingCart,
                pill: "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
                bars: KPI_BARS.recovery,
                barColor: "#f4d799",
                barHover: "#f59e0b",
                unit: "%",
              },
            ].map((k) => {
              const Icon = k.icon
              return (
                <div
                  key={k.title}
                  className="rounded-2xl border border-neutral-200/80 bg-[#f7f7f8] p-1 dark:border-neutral-800 dark:bg-neutral-900/70"
                >
                  <div className="flex h-full flex-col justify-between gap-4 rounded-xl border border-neutral-200/80 bg-white p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.02)] dark:border-neutral-800 dark:bg-neutral-950">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600 dark:bg-neutral-900 dark:text-neutral-300">
                          <Icon className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium text-neutral-900 dark:text-neutral-100">{k.title}</p>
                          <p className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">{k.subtitle}</p>
                        </div>
                      </div>
                      <span className={cn("inline-flex shrink-0 items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-medium", k.pill)}>
                        {k.positive ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
                        {k.delta}
                      </span>
                    </div>

                    <div className="flex items-end justify-between gap-2">
                      <span className="text-[22px] font-semibold tracking-tight tabular-nums text-neutral-950 dark:text-white">
                        {k.value}
                      </span>
                      <MiniBarSparkline values={k.bars} color={k.barColor} hoverColor={k.barHover} unit={k.unit} />
                    </div>
                  </div>
                </div>
              )
            })}
          </section>

          {/* Middle Charts Row */}
          <section className="grid grid-cols-1 gap-3 lg:grid-cols-12">
            {/* Revenue Pace (Left 7 cols) */}
            <div className="rounded-2xl border border-neutral-200/80 bg-[#f7f7f8] p-1.5 lg:col-span-7 dark:border-neutral-800 dark:bg-neutral-900/70">
              <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 pt-1.5 pb-2.5">
                <div>
                  <h3 className="text-[13.5px] font-semibold text-neutral-900 dark:text-neutral-100">Revenue Pace</h3>
                  <p className="text-[11.5px] text-neutral-500 dark:text-neutral-400">
                    {paceMode === "month" ? "Daily revenue, month to date" : "Monthly revenue, quarter to date"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                    <span className="inline-flex items-center gap-1">
                      <span className="size-1.5 rounded-full bg-sky-500" />
                      Online
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="size-1.5 rounded-full bg-violet-500" />
                      Retail
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="size-1.5 rounded-full bg-slate-500" />
                      Plan
                    </span>
                  </div>

                  <div className="inline-flex rounded-lg border border-neutral-200 bg-white p-0.5 text-[11.5px] dark:border-neutral-800 dark:bg-neutral-950">
                    {(["month", "quarter"] as PaceMode[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPaceMode(m)}
                        className={cn(
                          "cursor-pointer rounded-md px-2.5 py-0.5 font-medium capitalize transition-colors",
                          paceMode === m
                            ? "bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-white"
                            : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200",
                        )}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-neutral-200/80 bg-white p-3.5 dark:border-neutral-800 dark:bg-neutral-950">
                <div className="mb-2 grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">Booked</p>
                    <p className="text-[17px] font-semibold tracking-tight tabular-nums">
                      {paceMode === "month" ? currentRange.booked : "$362K"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">Plan Gap</p>
                    <p className="text-[17px] font-semibold tracking-tight tabular-nums">
                      {paceMode === "month" ? currentRange.planGap : "+$28K"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">Gross Profit</p>
                    <p className="flex items-baseline gap-1.5 text-[17px] font-semibold tracking-tight tabular-nums">
                      <span>{paceMode === "month" ? currentRange.grossProfit : "$121K"}</span>
                      <span className="text-[11.5px] font-medium text-emerald-600 dark:text-emerald-400">
                        {paceMode === "month" ? currentRange.grossMargin : "33%"}
                      </span>
                    </p>
                  </div>
                </div>

                {/* SVG Area Chart with Diagonal Hatch Fills */}
                <div className="relative">
                  <svg
                    viewBox={`0 0 ${W} ${H}`}
                    className="h-[185px] w-full overflow-visible"
                    onMouseLeave={() => setPaceHover(null)}
                  >
                    <defs>
                      <pattern
                        id="reui-cp-hatch-purple"
                        width="7"
                        height="7"
                        patternUnits="userSpaceOnUse"
                        patternTransform="rotate(45)"
                      >
                        <line x1="0" y1="0" x2="0" y2="7" stroke="#8b5cf6" strokeOpacity="0.24" strokeWidth="1.5" />
                      </pattern>
                      <pattern
                        id="reui-cp-hatch-cyan"
                        width="7"
                        height="7"
                        patternUnits="userSpaceOnUse"
                        patternTransform="rotate(45)"
                      >
                        <line x1="0" y1="0" x2="0" y2="7" stroke="#0ea5e9" strokeOpacity="0.28" strokeWidth="1.5" />
                      </pattern>
                    </defs>

                    {[0.2, 0.45, 0.7, 0.95].map((ratio) => {
                      const y = padT + ratio * plotH
                      return (
                        <line
                          key={ratio}
                          x1={padL}
                          x2={W - padR}
                          y1={y}
                          y2={y}
                          stroke="currentColor"
                          className="text-neutral-200/70 dark:text-neutral-800"
                          strokeDasharray="2 3"
                        />
                      )
                    })}

                    {/* Hatched areas */}
                    <path d={retailArea} fill="url(#reui-cp-hatch-purple)" />
                    <path d={onlineArea} fill="url(#reui-cp-hatch-cyan)" />

                    {/* Lines */}
                    <path d={planLine} fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 4" />
                    <path d={retailLine} fill="none" stroke="#8b5cf6" strokeWidth="2" />
                    <path d={onlineLine} fill="none" stroke="#0ea5e9" strokeWidth="2" />

                    {/* Hover crosshair */}
                    {paceHover !== null && (
                      <g>
                        <line
                          x1={retailPts[paceHover].x}
                          x2={retailPts[paceHover].x}
                          y1={padT}
                          y2={baseY}
                          stroke="#94a3b8"
                          strokeWidth="1"
                          strokeDasharray="3 3"
                        />
                        <circle cx={retailPts[paceHover].x} cy={retailPts[paceHover].y} r="4" fill="#8b5cf6" stroke="#fff" strokeWidth="2" />
                        <circle cx={onlinePts[paceHover].x} cy={onlinePts[paceHover].y} r="4" fill="#0ea5e9" stroke="#fff" strokeWidth="2" />
                      </g>
                    )}

                    {/* X labels */}
                    {pacePoints.map((pt, i) =>
                      pt.shortLabel ? (
                        <text
                          key={pt.label}
                          x={retailPts[i].x}
                          y={H - 6}
                          textAnchor={i === pacePoints.length - 1 ? "end" : "middle"}
                          className="fill-neutral-400 text-[10.5px]"
                        >
                          {pt.shortLabel}
                        </text>
                      ) : null,
                    )}

                    {/* Hit zones */}
                    {pacePoints.map((pt, i) => {
                      const sliceW = plotW / pacePoints.length
                      return (
                        <rect
                          key={pt.label}
                          x={retailPts[i].x - sliceW / 2}
                          y={padT}
                          width={sliceW}
                          height={plotH}
                          fill="transparent"
                          className="cursor-crosshair"
                          onMouseEnter={() => setPaceHover(i)}
                        />
                      )
                    })}
                  </svg>

                  {paceHover !== null && (
                    <div
                      style={{
                        left: `${Math.min(72, Math.max(4, (paceHover / (pacePoints.length - 1)) * 74))}%`,
                      }}
                      className="pointer-events-none absolute top-1 z-10 w-36 rounded-lg border border-neutral-200 bg-white/95 p-2 text-[11px] shadow-md backdrop-blur dark:border-neutral-700 dark:bg-neutral-900/95"
                    >
                      <p className="mb-1 font-medium text-neutral-800 dark:text-neutral-100">{pacePoints[paceHover].label}</p>
                      <div className="flex items-center justify-between text-neutral-600 dark:text-neutral-300">
                        <span className="inline-flex items-center gap-1">
                          <span className="size-1.5 rounded-full bg-violet-500" />
                          Retail
                        </span>
                        <span className="font-medium tabular-nums">${(pacePoints[paceHover].retail * 0.68).toFixed(1)}K</span>
                      </div>
                      <div className="flex items-center justify-between text-neutral-600 dark:text-neutral-300">
                        <span className="inline-flex items-center gap-1">
                          <span className="size-1.5 rounded-full bg-sky-500" />
                          Online
                        </span>
                        <span className="font-medium tabular-nums">${(pacePoints[paceHover].online * 0.68).toFixed(1)}K</span>
                      </div>
                      <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                        <span>Plan</span>
                        <span className="tabular-nums">${(pacePoints[paceHover].plan * 0.68).toFixed(1)}K</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Channel Mix (Right 5 cols) */}
            <div className="rounded-2xl border border-neutral-200/80 bg-[#f7f7f8] p-1.5 lg:col-span-5 dark:border-neutral-800 dark:bg-neutral-900/70">
              <div className="flex items-center justify-between gap-2 px-2.5 pt-1.5 pb-2.5">
                <div>
                  <h3 className="text-[13.5px] font-semibold text-neutral-900 dark:text-neutral-100">Channel Mix</h3>
                  <p className="text-[11.5px] text-neutral-500 dark:text-neutral-400">Daily order share</p>
                </div>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setChannelOpen((v) => !v)
                      setDateOpen(false)
                    }}
                    className="inline-flex h-7 cursor-pointer items-center rounded-lg border border-neutral-200 bg-white px-2.5 text-[11.5px] font-medium text-neutral-800 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200"
                  >
                    {channelFilter}
                  </button>
                  {channelOpen && (
                    <div className="absolute right-0 z-30 mt-1 w-32 rounded-xl border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
                      {(["Direct", "Partners", "Marketplace", "All"] as ChannelFilter[]).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setChannelFilter(opt)
                            setChannelOpen(false)
                          }}
                          className={cn(
                            "flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-left text-[11.5px]",
                            channelFilter === opt
                              ? "bg-neutral-100 font-medium text-neutral-900 dark:bg-neutral-800 dark:text-white"
                              : "text-neutral-600 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-800/60",
                          )}
                        >
                          <span>{opt}</span>
                          {channelFilter === opt && <Check className="size-3" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-neutral-200/80 bg-white p-3.5 dark:border-neutral-800 dark:bg-neutral-950">
                <div className="mb-2.5 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">Latest Orders</p>
                    <p className="text-[17px] font-semibold tracking-tight tabular-nums">{currentRange.latestOrders}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      {channelFilter === "All" ? "Direct Share" : `${channelFilter} Share`}
                    </p>
                    <p className="text-[17px] font-semibold tracking-tight tabular-nums">{latestShare}</p>
                  </div>
                </div>

                <div className="mb-3 flex items-center gap-3 text-[11px] text-neutral-500 dark:text-neutral-400">
                  <span className="inline-flex items-center gap-1">
                    <span className="size-1.5 rounded-full bg-cyan-500" />
                    Direct
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="size-1.5 rounded-full bg-violet-500" />
                    Partners
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="size-1.5 rounded-full bg-amber-500" />
                    Marketplace
                  </span>
                </div>

                {/* Stacked Hatched Bars */}
                <div className="relative">
                  <svg viewBox="0 0 490 158" className="h-[155px] w-full" onMouseLeave={() => setBarHover(null)}>
                    <defs>
                      <pattern
                        id="reui-cp-bar-hatch"
                        width="8"
                        height="8"
                        patternUnits="userSpaceOnUse"
                        patternTransform="rotate(45)"
                      >
                        <line x1="0" y1="0" x2="0" y2="8" stroke="#ffffff" strokeOpacity="0.16" strokeWidth="2" />
                      </pattern>
                    </defs>

                    {CHANNEL_DAYS.map((d, idx) => {
                      const barW = 94
                      const gap = 26
                      const x = 18 + idx * (barW + gap)
                      const totalH = 132
                      const topY = 4
                      const hMarket = (d.marketplace / 100) * totalH
                      const hPartner = (d.partners / 100) * totalH
                      const hDirect = totalH - hMarket - hPartner
                      const dimmed = barHover !== null && barHover !== idx

                      const dimSeg = (seg: ChannelFilter) =>
                        channelFilter === "Partners" || channelFilter === "Marketplace"
                          ? channelFilter === seg
                            ? 1
                            : 0.42
                          : 1

                      return (
                        <g
                          key={d.day}
                          className="cursor-pointer transition-opacity duration-150"
                          opacity={dimmed ? 0.55 : 1}
                          onMouseEnter={() => setBarHover(idx)}
                        >
                          <clipPath id={`reui-cp-clip-${idx}`}>
                            <rect x={x} y={topY} width={barW} height={totalH} rx="4" />
                          </clipPath>
                          <g clipPath={`url(#reui-cp-clip-${idx})`}>
                            <rect x={x} y={topY} width={barW} height={hMarket} fill="#f5b301" opacity={dimSeg("Marketplace")} />
                            <rect x={x} y={topY + hMarket} width={barW} height={hPartner} fill="#8b5cf6" opacity={dimSeg("Partners")} />
                            <rect x={x} y={topY + hMarket + hPartner} width={barW} height={hDirect} fill="#06b6d4" opacity={dimSeg("Direct")} />
                            <rect x={x} y={topY} width={barW} height={totalH} fill="url(#reui-cp-bar-hatch)" />
                          </g>
                          <text x={x + barW / 2} y={152} textAnchor="middle" className="fill-neutral-500 text-[11px] dark:fill-neutral-400">
                            {d.day}
                          </text>
                        </g>
                      )
                    })}
                  </svg>

                  {barHover !== null && (
                    <div className="pointer-events-none absolute top-1 right-1 z-10 rounded-lg border border-neutral-200 bg-white/95 px-2.5 py-1.5 text-[11px] shadow-md backdrop-blur dark:border-neutral-700 dark:bg-neutral-900/95">
                      <p className="mb-0.5 font-medium">{CHANNEL_DAYS[barHover].day} share</p>
                      <p className="text-cyan-600 dark:text-cyan-400">Direct: {CHANNEL_DAYS[barHover].direct}%</p>
                      <p className="text-violet-600 dark:text-violet-400">Partners: {CHANNEL_DAYS[barHover].partners}%</p>
                      <p className="text-amber-600 dark:text-amber-400">Marketplace: {CHANNEL_DAYS[barHover].marketplace}%</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Bottom Order Queue Table */}
          <section className="rounded-2xl border border-neutral-200/80 bg-[#f7f7f8] p-1.5 dark:border-neutral-800 dark:bg-neutral-900/70">
            <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 pt-1.5 pb-2.5">
              <div>
                <h3 className="text-[13.5px] font-semibold text-neutral-900 dark:text-neutral-100">Order Queue</h3>
                <p className="text-[11.5px] text-neutral-500 dark:text-neutral-400">
                  {filteredOrders.length} orders from {currentRange.label}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-neutral-400" />
                  <input
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value)
                      setPage(1)
                    }}
                    placeholder="Search orders"
                    className="h-8 w-48 rounded-lg border border-neutral-200 bg-white pr-2.5 pl-8 text-[12px] text-neutral-800 outline-none placeholder:text-neutral-400 focus:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setExceptionsOnly((v) => !v)
                    setPage(1)
                  }}
                  className={cn(
                    "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-[12px] font-medium transition-colors",
                    exceptionsOnly
                      ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                      : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200",
                  )}
                >
                  <Filter className="size-3.5" />
                  <span>Exceptions</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-neutral-200/80 bg-white dark:border-neutral-800 dark:bg-neutral-950">
              <table className="w-full min-w-[780px] border-collapse text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-neutral-100 bg-neutral-50/70 text-[11.5px] font-medium text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900/40 dark:text-neutral-400">
                    {(
                      [
                        ["id", "Order"],
                        ["customer", "Customer"],
                        ["product", "Product"],
                        ["fulfillment", "Fulfillment"],
                        ["amount", "Amount"],
                        ["status", "Status"],
                      ] as [SortField, string][]
                    ).map(([field, label]) => (
                      <th key={field} className="border-r border-neutral-100 px-3.5 py-2.5 last:border-r-0 dark:border-neutral-800">
                        <button
                          type="button"
                          onClick={() => toggleSort(field)}
                          className="inline-flex cursor-pointer items-center gap-1 hover:text-neutral-900 dark:hover:text-neutral-100"
                        >
                          <span>{label}</span>
                          {sortField === field ? (
                            sortDir === "asc" ? (
                              <ArrowUp className="size-3" />
                            ) : (
                              <ArrowDown className="size-3" />
                            )
                          ) : (
                            <ArrowUpDown className="size-3 opacity-50" />
                          )}
                        </button>
                      </th>
                    ))}
                    <th className="w-20 px-3.5 py-2.5 text-right" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
                  {pageOrders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-[12.5px] text-neutral-500">
                        No matching orders found.
                      </td>
                    </tr>
                  ) : (
                    pageOrders.map((o) => (
                      <tr key={o.id} className="transition-colors hover:bg-neutral-50/70 dark:hover:bg-neutral-900/40">
                        <td className="px-3.5 py-2.5">
                          <p className="font-medium text-neutral-900 dark:text-neutral-100">{o.id}</p>
                          <p className="text-[11px] text-neutral-400">{o.date}</p>
                        </td>
                        <td className="px-3.5 py-2.5">
                          <div className="flex items-center gap-2.5">
                            <span className="relative inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[10.5px] font-semibold text-white shadow-xs">
                              <span className={cn("absolute inset-0 rounded-full bg-gradient-to-br", o.avatarBg)} />
                              <span className="relative">{o.avatarInitials}</span>
                              <span
                                className={cn(
                                  "absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-white dark:border-neutral-950",
                                  o.dotColor,
                                )}
                              />
                            </span>
                            <div>
                              <p className="font-medium text-neutral-900 dark:text-neutral-100">{o.customer}</p>
                              <p className="text-[11px] text-neutral-400">{o.channel}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3.5 py-2.5">
                          <p className="font-medium text-neutral-900 dark:text-neutral-100">{o.product}</p>
                          <p className="font-mono text-[10.5px] text-neutral-400">{o.sku}</p>
                        </td>
                        <td className="w-48 px-3.5 py-2.5">
                          <p className="mb-1 text-[12px] font-medium text-neutral-800 dark:text-neutral-200">{o.fulfillmentLabel}</p>
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                              <div
                                className="h-full rounded-full transition-all"
                                style={{ width: `${o.fulfillmentPct}%`, backgroundColor: o.fulfillmentColor }}
                              />
                            </div>
                            <span className="w-8 text-right text-[11px] tabular-nums text-neutral-500">{o.fulfillmentPct}%</span>
                          </div>
                        </td>
                        <td className="px-3.5 py-2.5">
                          <p className="font-semibold tabular-nums text-neutral-900 dark:text-neutral-100">${o.amount}</p>
                          <p className="text-[11px] text-neutral-400">Qty {o.qty}</p>
                        </td>
                        <td className="px-3.5 py-2.5">
                          <StatusBadge status={o.status} />
                        </td>
                        <td className="px-3.5 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(o)}
                            className="cursor-pointer rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-[11.5px] font-medium text-neutral-700 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 pt-2.5 pb-1 text-[12px] text-neutral-500 dark:text-neutral-400">
              <div className="flex items-center gap-2">
                <span>Rows per page</span>
                <select
                  aria-label="Rows per page"
                  value={rowsPerPage}
                  onChange={(e) => {
                    setRowsPerPage(Number(e.target.value))
                    setPage(1)
                  }}
                  className="h-7 rounded-lg border border-neutral-200 bg-white px-2 text-[12px] font-medium text-neutral-800 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span>
                  {filteredOrders.length === 0 ? 0 : (safePage - 1) * rowsPerPage + 1} -{" "}
                  {Math.min(safePage * rowsPerPage, filteredOrders.length)} of {filteredOrders.length} orders
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    aria-label="Previous page"
                    className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-neutral-600 hover:bg-neutral-200/70 disabled:cursor-not-allowed disabled:opacity-40 dark:text-neutral-300 dark:hover:bg-neutral-800"
                  >
                    <ChevronLeft className="size-3.5" />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setPage(n)}
                      className={cn(
                        "inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-[12px] font-medium transition-colors",
                        n === safePage
                          ? "border border-neutral-200 bg-white text-neutral-900 shadow-2xs dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                          : "text-neutral-500 hover:bg-neutral-200/60 dark:hover:bg-neutral-800",
                      )}
                    >
                      {n}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    aria-label="Next page"
                    className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-neutral-600 hover:bg-neutral-200/70 disabled:cursor-not-allowed disabled:opacity-40 dark:text-neutral-300 dark:hover:bg-neutral-800"
                  >
                    <ChevronRight className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* In-box Order Detail Slide-Over Drawer */}
      {selectedOrder && (
        <div className="absolute inset-0 z-40 flex justify-end bg-black/20 backdrop-blur-[1px]">
          <div className="flex h-full w-80 flex-col border-l border-neutral-200 bg-white p-4 shadow-xl dark:border-neutral-800 dark:bg-neutral-950">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3 dark:border-neutral-800">
              <div>
                <p className="text-[14px] font-semibold">{selectedOrder.id}</p>
                <p className="text-[11.5px] text-neutral-500">{selectedOrder.date}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-4 flex-1 space-y-4 text-[12.5px]">
              <div className="flex items-center justify-between">
                <span className="text-neutral-500">Status</span>
                <StatusBadge status={selectedOrder.status} />
              </div>
              <div className="space-y-1 rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-3 dark:border-neutral-800 dark:bg-neutral-900/50">
                <p className="text-[11px] font-medium text-neutral-400">CUSTOMER</p>
                <p className="font-medium text-neutral-900 dark:text-neutral-100">{selectedOrder.customer}</p>
                <p className="text-[11.5px] text-neutral-500">
                  {selectedOrder.channel} · {selectedOrder.destination}
                </p>
              </div>
              <div className="space-y-1 rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-3 dark:border-neutral-800 dark:bg-neutral-900/50">
                <p className="text-[11px] font-medium text-neutral-400">ITEM & AMOUNT</p>
                <div className="flex items-center justify-between">
                  <span className="font-medium">{selectedOrder.product}</span>
                  <span className="font-semibold tabular-nums">${selectedOrder.amount}</span>
                </div>
                <p className="font-mono text-[11px] text-neutral-500">
                  {selectedOrder.sku} · Qty {selectedOrder.qty}
                </p>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-medium">{selectedOrder.fulfillmentLabel}</span>
                  <span className="tabular-nums text-neutral-500">{selectedOrder.fulfillmentPct}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${selectedOrder.fulfillmentPct}%`, backgroundColor: selectedOrder.fulfillmentColor }}
                  />
                </div>
                <p className="text-[11.5px] text-neutral-500">Carrier: {selectedOrder.carrier}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="mt-4 h-8 w-full cursor-pointer rounded-lg bg-neutral-900 text-[12px] font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
