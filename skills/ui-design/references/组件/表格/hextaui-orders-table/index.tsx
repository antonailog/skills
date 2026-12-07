// 自建仿制：参考 https://hextaui.com/blocks/orders-table，不是原作代码
// 照原站实拍截图与交互观察实现：顶部计数页签、快捷键搜索、多维条件筛选、7 种排序、列显隐、行多选表头切换批量操作条、侧滑订单详情、Shortcuts 面板、Demo 边界态控制（Live/Loading/Empty/Error + Simulate new order）与分页。

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import {
  AlertCircle,
  AlertTriangle,
  Archive,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  CircleDot,
  Columns3,
  CreditCard,
  Download,
  Globe,
  HelpCircle,
  ListFilter,
  Minus,
  MoreHorizontal,
  Package,
  PackageCheck,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Tag,
  X,
} from "lucide-react"

import { cn } from "@/lib/utils"
import {
  INITIAL_ORDERS,
  SIMULATED_CUSTOMERS,
  type DeliveryMethod,
  type FulfillmentStatus,
  type OrderRecord,
  type OrderRisk,
  type PaymentStatus,
  type SalesChannel,
} from "./data"

type OrderTab = "all" | "unfulfilled" | "unpaid" | "open" | "archived"

type SortOption =
  | "newest"
  | "oldest"
  | "highest"
  | "lowest"
  | "order_desc"
  | "customer_az"
  | "most_items"

type DemoScenario = "live" | "loading" | "empty" | "error"

type FilterField =
  | "status"
  | "payment"
  | "fulfillment"
  | "date"
  | "channel"
  | "tag"
  | "risk"

type ActiveFilter = {
  field: FilterField
  value: string
}

type ColumnKey =
  | "date"
  | "customer"
  | "channel"
  | "total"
  | "payment"
  | "fulfillment"
  | "items"
  | "delivery"
  | "tags"

const COLUMN_DEFS: Array<{ key: ColumnKey; label: string }> = [
  { key: "date", label: "Date" },
  { key: "customer", label: "Customer" },
  { key: "channel", label: "Channel" },
  { key: "total", label: "Total" },
  { key: "payment", label: "Payment status" },
  { key: "fulfillment", label: "Fulfillment status" },
  { key: "items", label: "Items" },
  { key: "delivery", label: "Delivery method" },
  { key: "tags", label: "Tags" },
]

const SORT_OPTIONS: Array<{ key: SortOption; label: string }> = [
  { key: "newest", label: "Newest first" },
  { key: "oldest", label: "Oldest first" },
  { key: "highest", label: "Highest total" },
  { key: "lowest", label: "Lowest total" },
  { key: "order_desc", label: "Order number, high to low" },
  { key: "customer_az", label: "Customer, A to Z" },
  { key: "most_items", label: "Most items" },
]

const FILTER_MENU: Array<{
  field: FilterField
  label: string
  icon: React.ComponentType<{ className?: string }>
  options: string[]
}> = [
  { field: "status", label: "Status", icon: CircleDot, options: ["Open", "Archived"] },
  {
    field: "payment",
    label: "Payment status",
    icon: CreditCard,
    options: ["Paid", "Pending", "Authorized", "Partially refunded", "Refunded"],
  },
  {
    field: "fulfillment",
    label: "Fulfillment status",
    icon: Package,
    options: ["Unfulfilled", "Fulfilled", "Partially fulfilled", "On hold"],
  },
  {
    field: "date",
    label: "Date",
    icon: Calendar,
    options: ["Today", "Yesterday", "Last 7 days", "Older"],
  },
  {
    field: "channel",
    label: "Channel",
    icon: Globe,
    options: ["Online Store", "Instagram", "Point of Sale", "Shop App"],
  },
  {
    field: "tag",
    label: "Tag",
    icon: Tag,
    options: ["vip", "gift", "pre-order", "wholesale"],
  },
  {
    field: "risk",
    label: "Risk",
    icon: ShieldAlert,
    options: ["High", "Medium", "Low"],
  },
]

const PAGE_SIZE = 20

function formatMoney(v: number) {
  return `$${v.toFixed(2)}`
}

/** 实心双圈图标（Paid / Fulfilled） */
function SolidDotIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 14 14" className={cn("size-3.5 shrink-0", className)} aria-hidden="true">
      <circle cx="7" cy="7" r="5.5" className="fill-neutral-300/80 dark:fill-neutral-600/80" />
      <circle cx="7" cy="7" r="3" className="fill-neutral-600 dark:fill-neutral-300" />
    </svg>
  )
}

/** 虚线圆环图标（Pending / Authorized / Unfulfilled / On hold） */
function DashedRingIcon({ tone = "amber" }: { tone?: "amber" | "red" | "neutral" }) {
  const stroke =
    tone === "red"
      ? "stroke-red-500"
      : tone === "neutral"
        ? "stroke-neutral-400"
        : "stroke-amber-600 dark:stroke-amber-500"
  return (
    <svg viewBox="0 0 14 14" className="size-3.5 shrink-0" aria-hidden="true">
      <circle
        cx="7"
        cy="7"
        r="4.75"
        fill="none"
        strokeWidth="1.5"
        strokeDasharray="2.5 2.1"
        strokeLinecap="round"
        className={stroke}
      />
    </svg>
  )
}

/** 半满圆图标（Partially refunded / Partially fulfilled） */
function HalfCircleIcon({ tone = "neutral" }: { tone?: "neutral" | "amber" }) {
  const stroke =
    tone === "amber" ? "stroke-amber-600 dark:stroke-amber-500" : "stroke-neutral-500 dark:stroke-neutral-400"
  const fill =
    tone === "amber" ? "fill-amber-600 dark:fill-amber-500" : "fill-neutral-600 dark:fill-neutral-300"
  return (
    <svg viewBox="0 0 14 14" className="size-3.5 shrink-0" aria-hidden="true">
      <circle cx="7" cy="7" r="4.8" fill="none" strokeWidth="1.4" className={stroke} />
      <path d="M 7 2.2 A 4.8 4.8 0 0 1 7 11.8 Z" className={fill} />
    </svg>
  )
}

function PaymentBadge({ status }: { status: PaymentStatus }) {
  const dashed = status === "Pending" || status === "Authorized"
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11.5px] font-medium whitespace-nowrap",
        dashed
          ? "border border-dashed border-neutral-300 bg-neutral-50/70 text-neutral-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
          : "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200",
      )}
    >
      {status === "Paid" && <SolidDotIcon />}
      {(status === "Pending" || status === "Authorized") && <DashedRingIcon tone="amber" />}
      {status === "Partially refunded" && <HalfCircleIcon tone="neutral" />}
      {status === "Refunded" && <DashedRingIcon tone="neutral" />}
      <span>{status}</span>
    </span>
  )
}

function FulfillmentBadge({ status }: { status: FulfillmentStatus }) {
  const dashed = status === "Unfulfilled" || status === "On hold"
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11.5px] font-medium whitespace-nowrap",
        dashed
          ? "border border-dashed border-neutral-300 bg-neutral-50/70 text-neutral-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
          : "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200",
      )}
    >
      {status === "Fulfilled" && <SolidDotIcon />}
      {status === "Unfulfilled" && <DashedRingIcon tone="amber" />}
      {status === "Partially fulfilled" && <HalfCircleIcon tone="amber" />}
      {status === "On hold" && <DashedRingIcon tone="red" />}
      <span>{status}</span>
    </span>
  )
}

function OrderCheckbox({
  checked,
  indeterminate,
  onChange,
  label,
}: {
  checked: boolean
  indeterminate?: boolean
  onChange: () => void
  label: string
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-label={label}
      aria-checked={indeterminate ? "mixed" : checked}
      onClick={(e) => {
        e.stopPropagation()
        onChange()
      }}
      className={cn(
        "inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
        checked || indeterminate
          ? "border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900"
          : "border-neutral-300 bg-background hover:border-neutral-400 dark:border-neutral-600 dark:hover:border-neutral-500",
      )}
    >
      {indeterminate ? (
        <Minus className="size-3 stroke-[2.6]" />
      ) : checked ? (
        <Check className="size-3 stroke-[2.6]" />
      ) : null}
    </button>
  )
}

type OpenPopover = null | "filter" | "sort" | "columns" | "demo" | "shortcuts" | "bulk-more"

export default function Demo() {
  const [orders, setOrders] = React.useState<OrderRecord[]>(INITIAL_ORDERS)
  const [activeTab, setActiveTab] = React.useState<OrderTab>("all")
  const [search, setSearch] = React.useState("")
  const [filters, setFilters] = React.useState<ActiveFilter[]>([])
  const [filterSubField, setFilterSubField] = React.useState<FilterField | null>(null)
  const [sortBy, setSortBy] = React.useState<SortOption>("newest")
  const [visibleCols, setVisibleCols] = React.useState<Record<ColumnKey, boolean>>({
    date: true,
    customer: true,
    channel: true,
    total: true,
    payment: true,
    fulfillment: true,
    items: true,
    delivery: true,
    tags: true,
  })
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(() => new Set())
  const [focusedRowIdx, setFocusedRowIdx] = React.useState<number>(-1)
  const [page, setPage] = React.useState(0)
  const [scenario, setScenario] = React.useState<DemoScenario>("live")
  const [openPopover, setOpenPopover] = React.useState<OpenPopover>(null)
  const [detailOrderId, setDetailOrderId] = React.useState<string | null>(null)
  const [exportState, setExportState] = React.useState<"idle" | "exporting" | "exported">("idle")
  const [highlightId, setHighlightId] = React.useState<string | null>(null)
  const [toast, setToast] = React.useState<{ title: string; description?: string } | null>(null)

  const searchRef = React.useRef<HTMLInputElement>(null)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const toastTimerRef = React.useRef<number | null>(null)

  const showToast = React.useCallback((title: string, description?: string) => {
    setToast({ title, description })
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200)
  }, [])

  React.useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    }
  }, [])

  // 点击弹出层外部时关闭弹层
  React.useEffect(() => {
    if (!openPopover) return
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target?.closest("[data-hextaui-popover]")) {
        setOpenPopover(null)
        setFilterSubField(null)
      }
    }
    document.addEventListener("mousedown", handlePointerDown)
    return () => document.removeEventListener("mousedown", handlePointerDown)
  }, [openPopover])

  const effectiveOrders = scenario === "empty" ? [] : orders

  // 页签统计
  const tabCounts = React.useMemo(() => {
    const list = effectiveOrders
    return {
      all: list.length,
      unfulfilled: list.filter((o) => o.fulfillmentStatus === "Unfulfilled").length,
      unpaid: list.filter((o) => o.paymentStatus === "Pending" || o.paymentStatus === "Authorized").length,
      open: list.filter((o) => !o.archived && o.paymentStatus !== "Refunded").length,
      archived: list.filter((o) => o.archived).length,
    }
  }, [effectiveOrders])

  // 过滤 + 排序
  const filteredOrders = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = effectiveOrders.filter((o) => {
      if (activeTab === "unfulfilled" && o.fulfillmentStatus !== "Unfulfilled") return false
      if (activeTab === "unpaid" && o.paymentStatus !== "Pending" && o.paymentStatus !== "Authorized")
        return false
      if (activeTab === "open" && (o.archived || o.paymentStatus === "Refunded")) return false
      if (activeTab === "archived" && !o.archived) return false

      if (q) {
        const hay = `#${o.orderNumber} ${o.customer} ${o.channel} ${o.deliveryMethod} ${o.tags.join(" ")} ${o.paymentStatus} ${o.fulfillmentStatus}`.toLowerCase()
        if (!hay.includes(q)) return false
      }

      for (const f of filters) {
        if (f.field === "status") {
          if (f.value === "Archived" && !o.archived) return false
          if (f.value === "Open" && (o.archived || o.paymentStatus === "Refunded")) return false
        } else if (f.field === "payment" && o.paymentStatus !== f.value) {
          return false
        } else if (f.field === "fulfillment" && o.fulfillmentStatus !== f.value) {
          return false
        } else if (f.field === "channel" && o.channel !== f.value) {
          return false
        } else if (f.field === "tag" && !o.tags.includes(f.value)) {
          return false
        } else if (f.field === "risk" && o.risk !== f.value) {
          return false
        } else if (f.field === "date") {
          if (f.value === "Today" && !o.dateLabel.startsWith("Today")) return false
          if (f.value === "Yesterday" && !o.dateLabel.startsWith("Yesterday")) return false
          if (
            f.value === "Last 7 days" &&
            !(
              o.dateLabel.startsWith("Today") ||
              o.dateLabel.startsWith("Yesterday") ||
              o.orderNumber >= 1035
            )
          )
            return false
          if (
            f.value === "Older" &&
            (o.dateLabel.startsWith("Today") ||
              o.dateLabel.startsWith("Yesterday") ||
              o.orderNumber >= 1035)
          )
            return false
        }
      }
      return true
    })

    const sorted = [...list]
    sorted.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return b.timestamp - a.timestamp
        case "oldest":
          return a.timestamp - b.timestamp
        case "highest":
          return b.total - a.total
        case "lowest":
          return a.total - b.total
        case "order_desc":
          return b.orderNumber - a.orderNumber
        case "customer_az":
          return a.customer.localeCompare(b.customer)
        case "most_items":
          return b.itemsCount - a.itemsCount
      }
    })
    return sorted
  }, [effectiveOrders, activeTab, search, filters, sortBy])

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages - 1)
  const pageRows = React.useMemo(
    () => filteredOrders.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE),
    [filteredOrders, safePage],
  )

  const rangeStart = filteredOrders.length === 0 ? 0 : safePage * PAGE_SIZE + 1
  const rangeEnd = Math.min((safePage + 1) * PAGE_SIZE, filteredOrders.length)

  const selectedInFiltered = React.useMemo(
    () => filteredOrders.filter((o) => selectedIds.has(o.id)),
    [filteredOrders, selectedIds],
  )
  const allPageSelected = pageRows.length > 0 && pageRows.every((r) => selectedIds.has(r.id))
  const somePageSelected = pageRows.some((r) => selectedIds.has(r.id))

  const toggleRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleAllPage = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (allPageSelected) {
        for (const r of pageRows) next.delete(r.id)
      } else {
        for (const r of pageRows) next.add(r.id)
      }
      return next
    })
  }

  const addFilter = (field: FilterField, value: string) => {
    setFilters((prev) => {
      const exists = prev.some((f) => f.field === field && f.value === value)
      if (exists) return prev.filter((f) => !(f.field === field && f.value === value))
      return [...prev.filter((f) => f.field !== field), { field, value }]
    })
    setPage(0)
    setOpenPopover(null)
    setFilterSubField(null)
  }

  const removeFilter = (field: FilterField, value: string) => {
    setFilters((prev) => prev.filter((f) => !(f.field === field && f.value === value)))
    setPage(0)
  }

  const handleBulkFulfill = () => {
    const count = selectedIds.size
    setOrders((prev) =>
      prev.map((o) => (selectedIds.has(o.id) ? { ...o, fulfillmentStatus: "Fulfilled" } : o)),
    )
    setSelectedIds(new Set())
    showToast(`${count} ${count === 1 ? "order" : "orders"} marked as fulfilled`)
  }

  const handleBulkCapture = () => {
    const count = selectedIds.size
    setOrders((prev) =>
      prev.map((o) => (selectedIds.has(o.id) ? { ...o, paymentStatus: "Paid" } : o)),
    )
    setSelectedIds(new Set())
    showToast(`Captured payment for ${count} ${count === 1 ? "order" : "orders"}`)
  }

  const handleBulkAddTag = () => {
    const count = selectedIds.size
    setOrders((prev) =>
      prev.map((o) =>
        selectedIds.has(o.id)
          ? { ...o, tags: o.tags.includes("priority") ? o.tags : [...o.tags, "priority"] }
          : o,
      ),
    )
    setSelectedIds(new Set())
    showToast(`Added "priority" tag to ${count} ${count === 1 ? "order" : "orders"}`)
  }

  const handleBulkArchive = () => {
    const count = selectedIds.size
    setOrders((prev) => prev.map((o) => (selectedIds.has(o.id) ? { ...o, archived: true } : o)))
    setSelectedIds(new Set())
    showToast(`Archived ${count} ${count === 1 ? "order" : "orders"}`)
  }

  const handleSimulateNewOrder = (isDraft = false) => {
    const maxNum = orders.reduce((m, o) => Math.max(m, o.orderNumber), 1048)
    const nextNum = maxNum + 1
    const cust = SIMULATED_CUSTOMERS[nextNum % SIMULATED_CUSTOMERS.length]
    const channels: SalesChannel[] = ["Online Store", "Instagram", "Shop App", "Point of Sale"]
    const deliveries: DeliveryMethod[] = ["Express shipping", "Standard shipping"]
    const total = Number((94 + ((nextNum * 29) % 240) + 0.5).toFixed(2))
    const newOrder: OrderRecord = {
      id: `ord-${nextNum}`,
      orderNumber: nextNum,
      dateLabel: "Just now",
      fullDate: "Wednesday, October 21, 2026 at Just now",
      timestamp: Date.now(),
      customer: isDraft ? `${cust} (Draft)` : cust,
      email: `${cust.toLowerCase().replace(/\s+/g, ".")}@example.com`,
      channel: channels[nextNum % channels.length],
      total,
      paymentStatus: isDraft ? "Pending" : "Paid",
      fulfillmentStatus: "Unfulfilled",
      itemsCount: 2,
      deliveryMethod: deliveries[nextNum % deliveries.length],
      tags: isDraft ? ["draft"] : ["vip"],
      risk: "Low" as OrderRisk,
      archived: false,
      lineItems: [
        { name: "Desk Clock", sku: "DC-041", qty: 1, price: Number((total * 0.55).toFixed(2)) },
        { name: "Walnut Valet Tray", sku: "WVT-154", qty: 1, price: Number((total * 0.45).toFixed(2)) },
      ],
    }
    setScenario("live")
    setOrders((prev) => [newOrder, ...prev])
    setActiveTab("all")
    setPage(0)
    setHighlightId(newOrder.id)
    window.setTimeout(() => setHighlightId((cur) => (cur === newOrder.id ? null : cur)), 2000)

    if (isDraft) {
      showToast("Draft order created", "Add products and a customer to send an invoice.")
    } else {
      showToast(`New order #${nextNum} received`, `${cust} · ${formatMoney(total)}`)
    }
  }

  const handleExport = () => {
    if (exportState !== "idle") return
    setExportState("exporting")
    window.setTimeout(() => {
      setExportState("exported")
      showToast("Orders exported", `${filteredOrders.length} rows prepared as CSV.`)
      window.setTimeout(() => setExportState("idle"), 1800)
    }, 550)
  }

  const handleResetDemo = () => {
    setOrders(INITIAL_ORDERS)
    setScenario("live")
    setActiveTab("all")
    setSearch("")
    setFilters([])
    setSortBy("newest")
    setSelectedIds(new Set())
    setPage(0)
    setDetailOrderId(null)
    showToast("Demo reset", "Restored 48 sample orders.")
  }

  // 框内局部快捷键（不绑定 window，避免和页面其他 Demo 冲突）
  const handleContainerKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const tag = (e.target as HTMLElement)?.tagName
    const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT"

    if (e.key === "Escape") {
      if (detailOrderId) {
        setDetailOrderId(null)
        return
      }
      if (openPopover) {
        setOpenPopover(null)
        setFilterSubField(null)
        return
      }
      if (selectedIds.size > 0) {
        setSelectedIds(new Set())
        return
      }
    }

    if (isTyping) return

    if (e.key === "/") {
      e.preventDefault()
      searchRef.current?.focus()
    } else if (e.key === "j" || e.key === "J") {
      e.preventDefault()
      const next = Math.min(pageRows.length - 1, focusedRowIdx + 1)
      setFocusedRowIdx(next)
      if (e.shiftKey && pageRows[next]) {
        setSelectedIds((prev) => new Set(prev).add(pageRows[next].id))
      }
    } else if (e.key === "k" || e.key === "K") {
      e.preventDefault()
      setFocusedRowIdx((i) => Math.max(0, i - 1))
    } else if ((e.key === "x" || e.key === "X") && focusedRowIdx >= 0 && pageRows[focusedRowIdx]) {
      e.preventDefault()
      toggleRow(pageRows[focusedRowIdx].id)
    } else if (e.key === "Enter" && focusedRowIdx >= 0 && pageRows[focusedRowIdx]) {
      e.preventDefault()
      setDetailOrderId(pageRows[focusedRowIdx].id)
    }
  }

  const detailOrder = React.useMemo(
    () => orders.find((o) => o.id === detailOrderId) ?? null,
    [orders, detailOrderId],
  )

  const TABS: Array<{ key: OrderTab; label: string; count: number }> = [
    { key: "all", label: "All", count: tabCounts.all },
    { key: "unfulfilled", label: "Unfulfilled", count: tabCounts.unfulfilled },
    { key: "unpaid", label: "Unpaid", count: tabCounts.unpaid },
    { key: "open", label: "Open", count: tabCounts.open },
    { key: "archived", label: "Archived", count: tabCounts.archived },
  ]

  const activeSortLabel = SORT_OPTIONS.find((s) => s.key === sortBy)?.label ?? "Newest first"

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      onKeyDown={handleContainerKeyDown}
      className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border border-border bg-background text-foreground outline-none"
    >
      {/* Top header */}
      <div className="flex shrink-0 items-center justify-between gap-3 px-5 pt-4 pb-2.5">
        <h2 className="text-[19px] font-semibold tracking-tight">Orders</h2>
        <div className="flex items-center gap-2">
          {/* Demo scenario switcher */}
          <div className="relative" data-hextaui-popover>
            <button
              type="button"
              onClick={() => setOpenPopover(openPopover === "demo" ? null : "demo")}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent",
                scenario !== "live" && "border-amber-400/70 bg-amber-50/70 dark:bg-amber-950/40",
              )}
            >
              <SlidersHorizontal className="size-3.5 text-muted-foreground" />
              <span>Demo{scenario !== "live" ? ` · ${scenario}` : ""}</span>
              <ChevronDown className="size-3.5 text-muted-foreground" />
            </button>

            <AnimatePresence>
              {openPopover === "demo" && (
                <motion.div
                  initial={{ opacity: 0, y: -4, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.98 }}
                  transition={{ duration: 0.14 }}
                  className="absolute top-full right-0 z-40 mt-1.5 w-72 rounded-xl border border-border bg-popover p-3.5 text-popover-foreground shadow-lg"
                >
                  <div className="flex items-start justify-between gap-2 pb-2.5">
                    <div>
                      <p className="text-xs font-semibold">Demo controls</p>
                      <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                        Switch the table between its states and watch new orders arrive.
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={handleResetDemo}
                        title="Reset demo"
                        className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
                      >
                        <RefreshCw className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpenPopover(null)}
                        title="Close"
                        className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2.5 border-t border-border pt-2.5">
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-muted-foreground">
                        Scenario
                      </label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(
                          [
                            { key: "live", label: "Live (48)" },
                            { key: "loading", label: "Loading" },
                            { key: "empty", label: "Empty" },
                            { key: "error", label: "Error" },
                          ] as const
                        ).map((item) => (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => {
                              setScenario(item.key)
                              setSelectedIds(new Set())
                            }}
                            className={cn(
                              "cursor-pointer rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition-colors",
                              scenario === item.key
                                ? "border-foreground bg-foreground text-background"
                                : "border-border bg-background hover:bg-accent",
                            )}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        handleSimulateNewOrder(false)
                        setOpenPopover(null)
                      }}
                      className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium shadow-xs transition-colors hover:bg-accent"
                    >
                      <Sparkles className="size-3.5 text-muted-foreground" />
                      Simulate new order
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={handleExport}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent"
          >
            {exportState === "exported" ? (
              <Check className="size-3.5 text-emerald-600" />
            ) : (
              <Download className="size-3.5 text-muted-foreground" />
            )}
            <span>
              {exportState === "exporting"
                ? "Exporting..."
                : exportState === "exported"
                  ? "Exported"
                  : "Export"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSimulateNewOrder(true)}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-900 px-3 text-xs font-medium text-white shadow-xs transition-colors hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
          >
            <Plus className="size-3.5" />
            <span>Create order</span>
          </button>
        </div>
      </div>

      {/* Status tabs */}
      <div className="flex shrink-0 items-center gap-1 border-b border-border px-5">
        {TABS.map((t) => {
          const active = activeTab === t.key
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setActiveTab(t.key)
                setPage(0)
                setSelectedIds(new Set())
              }}
              className={cn(
                "relative inline-flex cursor-pointer items-center gap-1.5 px-2.5 py-2 text-[13px] transition-colors",
                active
                  ? "font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span>{t.label}</span>
              <span className="text-xs text-muted-foreground tabular-nums">{t.count}</span>
              {active && (
                <motion.span
                  layoutId="hextaui-orders-table-tab-underline"
                  className="absolute inset-x-1 -bottom-px h-[2px] rounded-full bg-foreground"
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                />
              )}
            </button>
          )
        })}
      </div>

      {/* Toolbar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-5 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {/* Search input with / hint */}
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
            <input
              ref={searchRef}
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(0)
              }}
              placeholder="Search orders"
              aria-label="Search orders"
              className="h-8 w-56 rounded-lg border border-border bg-background pr-8 pl-8 text-xs text-foreground shadow-2xs outline-none placeholder:text-muted-foreground focus:border-neutral-400 dark:focus:border-neutral-600"
            />
            {search ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearch("")
                  setPage(0)
                }}
                className="absolute right-2 inline-flex size-4 cursor-pointer items-center justify-center rounded text-muted-foreground hover:text-foreground"
              >
                <X className="size-3" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-2 inline-flex h-5 min-w-5 items-center justify-center rounded border border-border bg-muted/60 px-1 font-mono text-[10px] text-muted-foreground">
                /
              </kbd>
            )}
          </div>

          {/* Add filter */}
          <div className="relative" data-hextaui-popover>
            <button
              type="button"
              onClick={() => {
                setOpenPopover(openPopover === "filter" ? null : "filter")
                setFilterSubField(null)
              }}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-accent",
                openPopover === "filter" && "bg-accent",
              )}
            >
              <ListFilter className="size-3.5 text-muted-foreground" />
              <span>Add filter</span>
            </button>

            <AnimatePresence>
              {openPopover === "filter" && (
                <motion.div
                  initial={{ opacity: 0, y: -4, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.98 }}
                  transition={{ duration: 0.13 }}
                  className="absolute top-full left-0 z-40 mt-1.5 w-52 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg"
                >
                  {!filterSubField ? (
                    <div className="space-y-0.5">
                      {FILTER_MENU.map((item) => {
                        const Icon = item.icon
                        const activeVal = filters.find((f) => f.field === item.field)?.value
                        return (
                          <button
                            key={item.field}
                            type="button"
                            onClick={() => setFilterSubField(item.field)}
                            className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs hover:bg-accent"
                          >
                            <span className="flex items-center gap-2">
                              <Icon className="size-3.5 text-muted-foreground" />
                              <span>{item.label}</span>
                            </span>
                            {activeVal ? (
                              <span className="truncate rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                                {activeVal}
                              </span>
                            ) : (
                              <ChevronRight className="size-3 text-muted-foreground/70" />
                            )}
                          </button>
                        )
                      })}
                    </div>
                  ) : (
                    <div>
                      <button
                        type="button"
                        onClick={() => setFilterSubField(null)}
                        className="mb-1 flex w-full cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
                      >
                        <ChevronLeft className="size-3" />
                        <span>
                          {FILTER_MENU.find((m) => m.field === filterSubField)?.label}
                        </span>
                      </button>
                      <div className="space-y-0.5 border-t border-border pt-1">
                        {FILTER_MENU.find((m) => m.field === filterSubField)?.options.map(
                          (opt) => {
                            const selected = filters.some(
                              (f) => f.field === filterSubField && f.value === opt,
                            )
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => addFilter(filterSubField, opt)}
                                className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-xs hover:bg-accent"
                              >
                                <span>{opt}</span>
                                {selected && <Check className="size-3.5 text-foreground" />}
                              </button>
                            )
                          },
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Active filter pills */}
          {filters.map((f) => {
            const label = FILTER_MENU.find((m) => m.field === f.field)?.label ?? f.field
            return (
              <span
                key={`${f.field}:${f.value}`}
                className="inline-flex h-7 items-center gap-1 rounded-full border border-border bg-muted/60 px-2.5 text-[11.5px]"
              >
                <span className="text-muted-foreground">{label}:</span>
                <span className="font-medium text-foreground">{f.value}</span>
                <button
                  type="button"
                  onClick={() => removeFilter(f.field, f.value)}
                  className="ml-0.5 inline-flex size-4 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  <X className="size-3" />
                </button>
              </span>
            )
          })}
          {filters.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setFilters([])
                setPage(0)
              }}
              className="cursor-pointer px-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              Clear all
            </button>
          )}
        </div>

        {/* Right toolbar controls: Sort + Columns */}
        <div className="flex items-center gap-2">
          {/* Sort dropdown */}
          <div className="relative" data-hextaui-popover>
            <button
              type="button"
              onClick={() => setOpenPopover(openPopover === "sort" ? null : "sort")}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground shadow-2xs transition-colors hover:bg-accent"
            >
              <span>{activeSortLabel}</span>
              <ChevronsUpDown className="size-3.5 text-muted-foreground" />
            </button>

            <AnimatePresence>
              {openPopover === "sort" && (
                <motion.div
                  initial={{ opacity: 0, y: -4, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.98 }}
                  transition={{ duration: 0.13 }}
                  className="absolute top-full right-0 z-40 mt-1.5 w-52 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => {
                        setSortBy(opt.key)
                        setOpenPopover(null)
                      }}
                      className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-xs hover:bg-accent"
                    >
                      <span>{opt.label}</span>
                      {sortBy === opt.key && <Check className="size-3.5 text-foreground" />}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Columns dropdown */}
          <div className="relative" data-hextaui-popover>
            <button
              type="button"
              onClick={() => setOpenPopover(openPopover === "columns" ? null : "columns")}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground shadow-2xs transition-colors hover:bg-accent"
            >
              <Columns3 className="size-3.5 text-muted-foreground" />
              <span>Columns</span>
              <ChevronDown className="size-3.5 text-muted-foreground" />
            </button>

            <AnimatePresence>
              {openPopover === "columns" && (
                <motion.div
                  initial={{ opacity: 0, y: -4, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.98 }}
                  transition={{ duration: 0.13 }}
                  className="absolute top-full right-0 z-40 mt-1.5 w-48 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg"
                >
                  <p className="px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                    Show columns
                  </p>
                  {COLUMN_DEFS.map((col) => {
                    const on = visibleCols[col.key]
                    return (
                      <button
                        key={col.key}
                        type="button"
                        onClick={() =>
                          setVisibleCols((prev) => ({ ...prev, [col.key]: !prev[col.key] }))
                        }
                        className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs hover:bg-accent"
                      >
                        <Check
                          className={cn(
                            "size-3.5 shrink-0",
                            on ? "opacity-100 text-foreground" : "opacity-0",
                          )}
                        />
                        <span>{col.label}</span>
                      </button>
                    )
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Main bordered table container */}
      <div className="min-h-0 flex-1 px-5 pb-2">
        <div className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-background">
          {scenario === "error" ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2.5 p-8 text-center">
              <div className="inline-flex size-10 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400">
                <AlertCircle className="size-5" />
              </div>
              <p className="text-sm font-medium">Couldn&apos;t load orders</p>
              <p className="max-w-xs text-xs text-muted-foreground">
                The upstream orders endpoint timed out. Retry to reconnect the table feed.
              </p>
              <button
                type="button"
                onClick={() => setScenario("live")}
                className="mt-1 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium shadow-xs hover:bg-accent"
              >
                <RefreshCw className="size-3.5" />
                Retry
              </button>
            </div>
          ) : (
            <div className="flex-1 overflow-auto">
              {/* Bulk selection header bar replaces table header when rows are selected */}
              {selectedInFiltered.length > 0 && scenario === "live" && (
                <div className="sticky top-0 z-20 flex h-10 items-center justify-between gap-2 border-b border-border bg-muted/60 px-3 backdrop-blur-sm">
                  <div className="flex items-center gap-2.5">
                    <OrderCheckbox
                      checked={allPageSelected}
                      indeterminate={somePageSelected && !allPageSelected}
                      onChange={toggleAllPage}
                      label="Toggle all orders on page"
                    />
                    <span className="text-xs font-medium tabular-nums">
                      {selectedInFiltered.length} selected
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleBulkFulfill}
                      className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium shadow-2xs transition-colors hover:bg-accent"
                    >
                      <PackageCheck className="size-3.5 text-muted-foreground" />
                      Mark as fulfilled
                    </button>
                    <button
                      type="button"
                      onClick={handleBulkCapture}
                      className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium shadow-2xs transition-colors hover:bg-accent"
                    >
                      <CreditCard className="size-3.5 text-muted-foreground" />
                      Capture payment
                    </button>
                    <button
                      type="button"
                      onClick={handleBulkAddTag}
                      className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium shadow-2xs transition-colors hover:bg-accent"
                    >
                      <Tag className="size-3.5 text-muted-foreground" />
                      Add tags
                    </button>
                    <div className="relative" data-hextaui-popover>
                      <button
                        type="button"
                        aria-label="More bulk actions"
                        onClick={() =>
                          setOpenPopover(openPopover === "bulk-more" ? null : "bulk-more")
                        }
                        className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-muted-foreground shadow-2xs hover:bg-accent hover:text-foreground"
                      >
                        <MoreHorizontal className="size-3.5" />
                      </button>
                      {openPopover === "bulk-more" && (
                        <div className="absolute top-full right-0 z-40 mt-1 w-40 rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg">
                          <button
                            type="button"
                            onClick={() => {
                              handleBulkArchive()
                              setOpenPopover(null)
                            }}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs hover:bg-accent"
                          >
                            <Archive className="size-3.5 text-muted-foreground" />
                            Archive orders
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedIds(new Set())
                              setOpenPopover(null)
                            }}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
                          >
                            <X className="size-3.5" />
                            Clear selection
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <table className="w-full border-collapse text-left text-[12.5px]">
                {selectedInFiltered.length === 0 && (
                  <thead className="sticky top-0 z-10 bg-muted/45 text-[11.5px] font-medium text-muted-foreground backdrop-blur-sm">
                    <tr className="h-9 border-b border-border">
                      <th className="w-9 pl-3 pr-1">
                        <OrderCheckbox
                          checked={allPageSelected}
                          indeterminate={somePageSelected && !allPageSelected}
                          onChange={toggleAllPage}
                          label="Select all orders on page"
                        />
                      </th>
                      <th className="px-2 font-medium">Order</th>
                      {visibleCols.date && <th className="px-2 font-medium">Date</th>}
                      {visibleCols.customer && <th className="px-2 font-medium">Customer</th>}
                      {visibleCols.channel && <th className="px-2 font-medium">Channel</th>}
                      {visibleCols.total && (
                        <th className="px-2 text-right font-medium">Total</th>
                      )}
                      {visibleCols.payment && <th className="px-2 font-medium">Payment status</th>}
                      {visibleCols.fulfillment && (
                        <th className="px-2 font-medium">Fulfillment status</th>
                      )}
                      {visibleCols.items && (
                        <th className="px-2 text-right font-medium">Items</th>
                      )}
                      {visibleCols.delivery && (
                        <th className="px-2 font-medium">Delivery method</th>
                      )}
                      {visibleCols.tags && <th className="px-2 pr-3 font-medium">Tags</th>}
                    </tr>
                  </thead>
                )}

                <tbody className="divide-y divide-border/70">
                  {scenario === "loading" ? (
                    Array.from({ length: 10 }).map((_, idx) => (
                      <tr key={idx} className="h-10">
                        <td className="pl-3 pr-1">
                          <div className="size-4 animate-pulse rounded bg-muted" />
                        </td>
                        <td className="px-2">
                          <div className="h-3.5 w-14 animate-pulse rounded bg-muted" />
                        </td>
                        {visibleCols.date && (
                          <td className="px-2">
                            <div className="h-3.5 w-24 animate-pulse rounded bg-muted" />
                          </td>
                        )}
                        {visibleCols.customer && (
                          <td className="px-2">
                            <div className="h-3.5 w-28 animate-pulse rounded bg-muted" />
                          </td>
                        )}
                        {visibleCols.channel && (
                          <td className="px-2">
                            <div className="h-3.5 w-20 animate-pulse rounded bg-muted" />
                          </td>
                        )}
                        {visibleCols.total && (
                          <td className="px-2">
                            <div className="ml-auto h-3.5 w-14 animate-pulse rounded bg-muted" />
                          </td>
                        )}
                        {visibleCols.payment && (
                          <td className="px-2">
                            <div className="h-5 w-16 animate-pulse rounded-full bg-muted" />
                          </td>
                        )}
                        {visibleCols.fulfillment && (
                          <td className="px-2">
                            <div className="h-5 w-24 animate-pulse rounded-full bg-muted" />
                          </td>
                        )}
                        {visibleCols.items && (
                          <td className="px-2">
                            <div className="ml-auto h-3.5 w-12 animate-pulse rounded bg-muted" />
                          </td>
                        )}
                        {visibleCols.delivery && (
                          <td className="px-2">
                            <div className="h-3.5 w-28 animate-pulse rounded bg-muted" />
                          </td>
                        )}
                        {visibleCols.tags && (
                          <td className="px-2 pr-3">
                            <div className="h-4 w-10 animate-pulse rounded bg-muted" />
                          </td>
                        )}
                      </tr>
                    ))
                  ) : pageRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={2 + Object.values(visibleCols).filter(Boolean).length}
                        className="py-16 text-center"
                      >
                        <div className="mx-auto flex max-w-xs flex-col items-center gap-2">
                          <div className="inline-flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                            <Package className="size-5" />
                          </div>
                          <p className="text-sm font-medium">No orders found</p>
                          <p className="text-xs text-muted-foreground">
                            {scenario === "empty"
                              ? "Your store doesn't have any orders yet. Create or simulate one to get started."
                              : "Try clearing search terms or removing active filters."}
                          </p>
                          <div className="mt-1 flex items-center gap-2">
                            {scenario === "empty" ? (
                              <button
                                type="button"
                                onClick={() => setScenario("live")}
                                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-foreground px-3 text-xs font-medium text-background"
                              >
                                Restore sample orders
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setSearch("")
                                  setFilters([])
                                  setActiveTab("all")
                                  setPage(0)
                                }}
                                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium hover:bg-accent"
                              >
                                Reset filters
                              </button>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    pageRows.map((order, idx) => {
                      const isSelected = selectedIds.has(order.id)
                      const isFocused = focusedRowIdx === idx
                      const isNew = highlightId === order.id
                      return (
                        <tr
                          key={order.id}
                          onClick={() => setFocusedRowIdx(idx)}
                          className={cn(
                            "h-10 transition-colors hover:bg-muted/40",
                            isSelected && "bg-muted/50",
                            isFocused && "ring-1 ring-inset ring-neutral-400/70",
                            isNew && "bg-emerald-50/80 dark:bg-emerald-950/30",
                          )}
                        >
                          <td className="w-9 pl-3 pr-1">
                            <OrderCheckbox
                              checked={isSelected}
                              onChange={() => toggleRow(order.id)}
                              label={`Select order #${order.orderNumber}`}
                            />
                          </td>
                          <td className="px-2 whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setDetailOrderId(order.id)
                                }}
                                className="cursor-pointer font-semibold text-foreground tabular-nums hover:underline"
                              >
                                #{order.orderNumber}
                              </button>
                              {order.risk === "High" && (
                                <span
                                  title="High fraud risk — review before fulfilling"
                                  className="inline-flex items-center text-amber-700 dark:text-amber-500"
                                >
                                  <AlertTriangle className="size-3.5 fill-amber-700 text-white dark:fill-amber-500 dark:text-neutral-950" />
                                </span>
                              )}
                            </div>
                          </td>
                          {visibleCols.date && (
                            <td className="px-2 whitespace-nowrap text-muted-foreground tabular-nums">
                              {order.dateLabel}
                            </td>
                          )}
                          {visibleCols.customer && (
                            <td className="px-2 whitespace-nowrap font-medium text-foreground">
                              {order.customer}
                            </td>
                          )}
                          {visibleCols.channel && (
                            <td className="px-2 whitespace-nowrap text-muted-foreground">
                              {order.channel}
                            </td>
                          )}
                          {visibleCols.total && (
                            <td className="px-2 text-right font-semibold whitespace-nowrap text-foreground tabular-nums">
                              {formatMoney(order.total)}
                            </td>
                          )}
                          {visibleCols.payment && (
                            <td className="px-2 whitespace-nowrap">
                              <PaymentBadge status={order.paymentStatus} />
                            </td>
                          )}
                          {visibleCols.fulfillment && (
                            <td className="px-2 whitespace-nowrap">
                              <FulfillmentBadge status={order.fulfillmentStatus} />
                            </td>
                          )}
                          {visibleCols.items && (
                            <td className="px-2 text-right whitespace-nowrap text-muted-foreground tabular-nums">
                              {order.itemsCount} {order.itemsCount === 1 ? "item" : "items"}
                            </td>
                          )}
                          {visibleCols.delivery && (
                            <td className="px-2 whitespace-nowrap text-muted-foreground">
                              {order.deliveryMethod}
                            </td>
                          )}
                          {visibleCols.tags && (
                            <td className="px-2 pr-3 whitespace-nowrap">
                              {order.tags.length > 0 ? (
                                <div className="inline-flex items-center gap-1">
                                  {order.tags.map((t) => (
                                    <span
                                      key={t}
                                      className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground"
                                    >
                                      {t}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-muted-foreground/60">—</span>
                              )}
                            </td>
                          )}
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Footer: Shortcuts + Pagination */}
      <div className="flex shrink-0 items-center justify-between px-5 pt-1 pb-3">
        <div className="relative" data-hextaui-popover>
          <button
            type="button"
            onClick={() => setOpenPopover(openPopover === "shortcuts" ? null : "shortcuts")}
            className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <HelpCircle className="size-3.5" />
            <span>Shortcuts</span>
          </button>

          <AnimatePresence>
            {openPopover === "shortcuts" && (
              <motion.div
                initial={{ opacity: 0, y: 4, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.13 }}
                className="absolute bottom-full left-0 z-40 mb-1.5 w-64 rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-lg"
              >
                <p className="mb-2 text-xs font-semibold">Keyboard shortcuts</p>
                <div className="space-y-1.5 text-xs">
                  {[
                    { label: "Move down or up", keys: ["J", "K"] },
                    { label: "Select the focused order", keys: ["X"] },
                    { label: "Extend the selection", keys: ["Shift", "J"] },
                    { label: "Open the order", keys: ["Enter"] },
                    { label: "Search", keys: ["/"] },
                    { label: "Clear the selection", keys: ["Esc"] },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between gap-2">
                      <span className="text-muted-foreground">{item.label}</span>
                      <span className="inline-flex items-center gap-1">
                        {item.keys.map((k) => (
                          <kbd
                            key={k}
                            className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-border bg-muted/60 px-1.5 font-mono text-[10px] text-foreground"
                          >
                            {k}
                          </kbd>
                        ))}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-2.5 text-xs text-muted-foreground tabular-nums">
          <span>
            {rangeStart}–{rangeEnd} of {filteredOrders.length}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous page"
              disabled={safePage === 0 || scenario !== "live"}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="size-3.5" />
            </button>
            <button
              type="button"
              aria-label="Next page"
              disabled={safePage >= totalPages - 1 || scenario !== "live"}
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="size-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Order detail slide-over drawer (contained within mini app frame) */}
      <AnimatePresence>
        {detailOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setDetailOrderId(null)}
            className="absolute inset-0 z-40 flex justify-end bg-black/15 backdrop-blur-[2px]"
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 420, damping: 38 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-80 max-w-full flex-col border-l border-border bg-background p-5 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold tracking-tight tabular-nums">
                    Order #{detailOrder.orderNumber}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {detailOrder.fullDate} · {detailOrder.customer}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close order details"
                  onClick={() => setDetailOrderId(null)}
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <PaymentBadge status={detailOrder.paymentStatus} />
                <FulfillmentBadge status={detailOrder.fulfillmentStatus} />
                {detailOrder.risk === "High" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                    <AlertTriangle className="size-3" />
                    High risk
                  </span>
                )}
              </div>

              <div className="mt-5 flex-1 divide-y divide-border overflow-y-auto border-t border-border">
                {detailOrder.lineItems.map((item) => (
                  <div key={item.sku} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                        <Package className="size-4" />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-foreground">{item.name}</p>
                        <p className="text-[11px] text-muted-foreground">× {item.qty}</p>
                      </div>
                    </div>
                    <span className="text-xs font-medium tabular-nums">
                      {formatMoney(item.price)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-3 space-y-3 border-t border-border pt-3">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{detailOrder.deliveryMethod}</span>
                  <span>{detailOrder.channel}</span>
                </div>
                <div className="flex items-center justify-between text-sm font-semibold">
                  <span>Total</span>
                  <span className="tabular-nums">{formatMoney(detailOrder.total)}</span>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  {detailOrder.fulfillmentStatus !== "Fulfilled" && (
                    <button
                      type="button"
                      onClick={() => {
                        setOrders((prev) =>
                          prev.map((o) =>
                            o.id === detailOrder.id
                              ? { ...o, fulfillmentStatus: "Fulfilled" }
                              : o,
                          ),
                        )
                        showToast(`Order #${detailOrder.orderNumber} fulfilled`)
                      }}
                      className="flex-1 cursor-pointer rounded-lg bg-foreground py-1.5 text-xs font-medium text-background transition-opacity hover:opacity-90"
                    >
                      Mark fulfilled
                    </button>
                  )}
                  {detailOrder.paymentStatus !== "Paid" && (
                    <button
                      type="button"
                      onClick={() => {
                        setOrders((prev) =>
                          prev.map((o) =>
                            o.id === detailOrder.id ? { ...o, paymentStatus: "Paid" } : o,
                          ),
                        )
                        showToast(`Captured payment for #${detailOrder.orderNumber}`)
                      }}
                      className="flex-1 cursor-pointer rounded-lg border border-border bg-background py-1.5 text-xs font-medium hover:bg-accent"
                    >
                      Capture payment
                    </button>
                  )}
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom-right in-frame toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            className="pointer-events-none absolute right-4 bottom-4 z-50 max-w-xs rounded-xl border border-border bg-popover px-3.5 py-2.5 text-popover-foreground shadow-lg"
          >
            <p className="text-xs font-semibold">{toast.title}</p>
            {toast.description && (
              <p className="mt-0.5 text-[11px] text-muted-foreground">{toast.description}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
