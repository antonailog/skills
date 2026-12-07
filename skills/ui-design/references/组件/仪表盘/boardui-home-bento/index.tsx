// 自建仿制：参考 https://www.boardui.com/templates/dashboard，不是原作代码
// 还原 BoardUI Home Dashboard 轻盈 Bento 看板：左侧可折叠与局部深浅切换工作区侧栏、面包屑与 Filters/+ Create ticket 顶栏、2×2 非对称 Bento 网格（Recent hires 翻页卡、Earned so far 鲜绿胶囊柱图、Revenue 柔和渐变面积图、Contributions this year 四小卡+紫阶热力图）、4 列核心指标卡及底部可筛选可勾选客户订单表。
import * as React from "react"
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Box,
  Calendar,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  Edit3,
  FileSpreadsheet,
  Filter,
  Headphones,
  Home,
  Image,
  Kanban,
  Landmark,
  Megaphone,
  Menu,
  MessageCircle,
  MessageSquare,
  Moon,
  MoreVertical,
  PanelLeft,
  Plus,
  Search,
  Settings,
  ShoppingBasket,
  Sparkles,
  Sun,
  Trash2,
  UserCircle,
  Users,
  X,
} from "lucide-react"

import { cn } from "@/lib/utils"

type PeriodKey = "Weekly" | "Monthly" | "Yearly"
type TeamKey = "Board team" | "Engineering" | "Design"
type PurchaseState = "Waiting" | "Completed" | "Processing"

interface Hire {
  name: string
  joined: string
  role: string
  team: TeamKey
  initials: string
  tint: string
}

const HIRES: Hire[] = [
  { name: "Livia Saris", joined: "Joined today", role: "Backend Engineer", team: "Engineering", initials: "LS", tint: "from-amber-400 to-orange-500" },
  { name: "Jaydon Aminoff", joined: "2 days ago", role: "UI Designer", team: "Design", initials: "JA", tint: "from-sky-400 to-blue-600" },
  { name: "Maria Lubin", joined: "5 days ago", role: "User Researcher", team: "Design", initials: "ML", tint: "from-orange-400 to-rose-500" },
  { name: "Ann Press", joined: "A week ago", role: "DevOps Engineer", team: "Engineering", initials: "AP", tint: "from-emerald-400 to-teal-600" },
  { name: "Zaire Torff", joined: "9 days ago", role: "Frontend Engineer", team: "Engineering", initials: "ZT", tint: "from-violet-400 to-indigo-600" },
  { name: "Kianna Vaccaro", joined: "12 days ago", role: "Brand Designer", team: "Design", initials: "KV", tint: "from-pink-400 to-rose-500" },
  { name: "Omar Vetrovs", joined: "2 weeks ago", role: "Data Engineer", team: "Engineering", initials: "OV", tint: "from-cyan-400 to-blue-500" },
  { name: "Talan Calzoni", joined: "3 weeks ago", role: "Product Designer", team: "Design", initials: "TC", tint: "from-lime-500 to-emerald-600" },
]

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

const EARNED_DATA: Record<PeriodKey, { total: string; delta: string; bars: number[] }> = {
  Weekly: {
    total: "$7,462",
    delta: "+14.8%",
    bars: [28, 68, 86, 65, 32, 20, 33, 44, 60, 40, 100, 74],
  },
  Monthly: {
    total: "$29,840",
    delta: "+11.2%",
    bars: [42, 58, 72, 64, 55, 48, 62, 70, 79, 68, 88, 92],
  },
  Yearly: {
    total: "$348,200",
    delta: "+24.6%",
    bars: [35, 45, 52, 60, 58, 66, 72, 76, 84, 80, 94, 98],
  },
}

const REVENUE_DATA: Record<PeriodKey, { total: string; delta: string; pts: number[] }> = {
  Weekly: {
    total: "$18,240",
    delta: "+9.4%",
    pts: [1.4, 2.0, 2.7, 2.3, 3.5, 3.2, 2.8, 3.9, 4.9, 4.4, 3.8, 5.5],
  },
  Monthly: {
    total: "$74,910",
    delta: "+13.1%",
    pts: [2.1, 2.6, 3.0, 3.4, 3.1, 3.8, 4.2, 4.5, 4.3, 5.0, 5.4, 5.8],
  },
  Yearly: {
    total: "$892,400",
    delta: "+21.7%",
    pts: [1.8, 2.2, 2.8, 3.1, 3.6, 4.0, 4.4, 4.7, 5.1, 5.3, 5.6, 6.0],
  },
}

// Deterministic 26x7 heatmap matrix per period
const HEATMAP_SEEDS: Record<PeriodKey, number[][]> = {
  Weekly: Array.from({ length: 7 }, (_, r) =>
    Array.from({ length: 26 }, (_, c) => {
      const v = (c * 17 + r * 31 + (c % 5) * 7) % 13
      if (v < 4) return 0
      if (v < 7) return 1
      if (v < 10) return 2
      if (v < 12) return 3
      return 4
    }),
  ),
  Monthly: Array.from({ length: 7 }, (_, r) =>
    Array.from({ length: 26 }, (_, c) => {
      const v = (c * 23 + r * 19 + 5) % 11
      if (v < 3) return 0
      if (v < 5) return 1
      if (v < 8) return 2
      if (v < 10) return 3
      return 4
    }),
  ),
  Yearly: Array.from({ length: 7 }, (_, r) =>
    Array.from({ length: 26 }, (_, c) => {
      const v = (c * 13 + r * 29 + 3) % 10
      if (v < 2) return 0
      if (v < 4) return 1
      if (v < 7) return 2
      if (v < 9) return 3
      return 4
    }),
  ),
}

interface CustomerRow {
  id: string
  name: string
  initials: string
  avatarBg: string
  purchase: PurchaseState
  status: "Delivery failed" | "Shipped" | "Delivery waiting" | "Confirmed"
  updated: string
  price: number
  region: "North America" | "Europe" | "APAC"
  product: "Pro Plan" | "Team Seat" | "Enterprise"
}

const INITIAL_CUSTOMERS: CustomerRow[] = [
  { id: "c1", name: "John Clarkson", initials: "JC", avatarBg: "bg-slate-600", purchase: "Waiting", status: "Delivery failed", updated: "Sep 05, 2026", price: 3412, region: "North America", product: "Enterprise" },
  { id: "c2", name: "Aspen Lubin", initials: "AL", avatarBg: "bg-indigo-500", purchase: "Waiting", status: "Delivery failed", updated: "Mar 25, 2026", price: 1899, region: "Europe", product: "Pro Plan" },
  { id: "c3", name: "Michael Ekstrom", initials: "ME", avatarBg: "bg-amber-600", purchase: "Completed", status: "Shipped", updated: "Aug 01, 2026", price: 2752, region: "North America", product: "Enterprise" },
  { id: "c4", name: "Kianna Vaccaro", initials: "KV", avatarBg: "bg-rose-500", purchase: "Completed", status: "Shipped", updated: "Apr 02, 2026", price: 145, region: "APAC", product: "Team Seat" },
  { id: "c5", name: "Livia Saris", initials: "LS", avatarBg: "bg-orange-500", purchase: "Processing", status: "Delivery failed", updated: "Nov 14, 2026", price: 708, region: "Europe", product: "Pro Plan" },
  { id: "c6", name: "Jaydon Aminoff", initials: "JA", avatarBg: "bg-sky-600", purchase: "Processing", status: "Delivery waiting", updated: "Jul 17, 2026", price: 224, region: "North America", product: "Team Seat" },
  { id: "c7", name: "Maria Lubin", initials: "ML", avatarBg: "bg-amber-500", purchase: "Completed", status: "Shipped", updated: "Nov 15, 2026", price: 2959, region: "Europe", product: "Enterprise" },
  { id: "c8", name: "Zaire Torff", initials: "ZT", avatarBg: "bg-blue-500", purchase: "Completed", status: "Confirmed", updated: "Feb 04, 2026", price: 3770, region: "APAC", product: "Enterprise" },
]

function buildSpline(points: { x: number; y: number }[]) {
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

function PeriodTabs({ value, onChange }: { value: PeriodKey; onChange: (p: PeriodKey) => void }) {
  return (
    <div className="inline-flex items-center gap-0.5 text-[11.5px]">
      {(["Weekly", "Monthly", "Yearly"] as PeriodKey[]).map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onChange(p)}
          className={cn(
            "cursor-pointer rounded-lg px-2 py-1 font-medium transition-all",
            value === p
              ? "bg-white text-neutral-900 shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-neutral-800 dark:text-white"
              : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200",
          )}
        >
          {p}
        </button>
      ))}
    </div>
  )
}

export default function BoarduiHomeBentoDemo() {
  const [localDark, setLocalDark] = React.useState(false)
  const [sidebarOpen, setSidebarOpen] = React.useState(true)
  const [activeNav, setActiveNav] = React.useState("Home")
  const [quickSearch, setQuickSearch] = React.useState("")

  const [filtersExpanded, setFiltersExpanded] = React.useState(false)
  const [notifOpen, setNotifOpen] = React.useState(false)
  const [ticketModalOpen, setTicketModalOpen] = React.useState(false)
  const [ticketTitle, setTicketTitle] = React.useState("")
  const [ticketsCount, setTicketsCount] = React.useState(708)

  const [team, setTeam] = React.useState<TeamKey>("Board team")
  const [teamOpen, setTeamOpen] = React.useState(false)
  const [hirePage, setHirePage] = React.useState(0)

  const [earnedPeriod, setEarnedPeriod] = React.useState<PeriodKey>("Weekly")
  const [earnedHover, setEarnedHover] = React.useState<number | null>(null)

  const [revPeriod, setRevPeriod] = React.useState<PeriodKey>("Weekly")
  const [revHover, setRevHover] = React.useState<number | null>(null)

  const [actPeriod, setActPeriod] = React.useState<PeriodKey>("Weekly")
  const [heatHover, setHeatHover] = React.useState<{ r: number; c: number; lvl: number } | null>(null)

  const [customers, setCustomers] = React.useState<CustomerRow[]>(INITIAL_CUSTOMERS)
  const [selectedIds, setSelectedIds] = React.useState<string[]>(["c2", "c3"])
  const [tableSearch, setTableSearch] = React.useState("")
  const [priceFilter, setPriceFilter] = React.useState<"all" | "high" | "low">("all")
  const [regionFilter, setRegionFilter] = React.useState<string>("all")
  const [tablePage, setTablePage] = React.useState(1)

  const filteredHires = React.useMemo(
    () => (team === "Board team" ? HIRES : HIRES.filter((h) => h.team === team)),
    [team],
  )
  const maxHirePage = Math.max(0, Math.ceil(filteredHires.length / 4) - 1)
  const visibleHires = filteredHires.slice(hirePage * 4, hirePage * 4 + 4)

  const earned = EARNED_DATA[earnedPeriod]
  const rev = REVENUE_DATA[revPeriod]
  const heatMatrix = HEATMAP_SEEDS[actPeriod]

  // Revenue SVG
  const RW = 560
  const RH = 172
  const rPadL = 32
  const rPadR = 10
  const rPadT = 14
  const rPadB = 22
  const rPlotW = RW - rPadL - rPadR
  const rPlotH = RH - rPadT - rPadB
  const revPts = rev.pts.map((v, i) => ({
    x: rPadL + (i / (rev.pts.length - 1)) * rPlotW,
    y: rPadT + (1 - v / 6.2) * rPlotH,
  }))
  const revLine = buildSpline(revPts)
  const revBaseY = rPadT + rPlotH
  const revArea = `${revLine} L ${revPts[revPts.length - 1].x.toFixed(1)} ${revBaseY} L ${revPts[0].x.toFixed(1)} ${revBaseY} Z`

  const filteredCustomers = React.useMemo(() => {
    const q = tableSearch.trim().toLowerCase()
    return customers.filter((c) => {
      if (priceFilter === "high" && c.price < 1500) return false
      if (priceFilter === "low" && c.price >= 1500) return false
      if (regionFilter !== "all" && c.region !== regionFilter) return false
      if (q && !c.name.toLowerCase().includes(q) && !c.status.toLowerCase().includes(q)) return false
      return true
    })
  }, [customers, tableSearch, priceFilter, regionFilter])

  const cyclePurchase = (id: string) => {
    const order: PurchaseState[] = ["Waiting", "Processing", "Completed"]
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c
        const next = order[(order.indexOf(c.purchase) + 1) % order.length]
        return { ...c, purchase: next }
      }),
    )
  }

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const navItems = [
    { name: "Home", icon: Home, badge: "152" },
    { name: "Project board", icon: Kanban },
    { name: "Marketing", icon: Megaphone },
    { name: "Calendar", icon: Calendar },
    { name: "Finance", icon: Landmark },
    { name: "Medical Report", icon: FileSpreadsheet },
    { name: "AI Chat", icon: MessageSquare },
    { name: "AI Image Generation", icon: Image },
    { name: "Profile", icon: UserCircle },
  ]

  const heatColors = [
    "bg-[#e4e5e9] dark:bg-neutral-800",
    "bg-[#d8ccf8] dark:bg-violet-950",
    "bg-[#b499f7] dark:bg-violet-800",
    "bg-[#8b5cf6] dark:bg-violet-600",
    "bg-[#6d28d9] dark:bg-violet-500",
  ]

  return (
    <div className={cn("relative h-[560px] w-full overflow-hidden rounded-xl border border-neutral-200 shadow-xs dark:border-neutral-800", localDark && "dark")}>
      <div className="flex h-full w-full bg-white text-neutral-900 transition-colors dark:bg-neutral-950 dark:text-neutral-100">
        {/* Left Sidebar */}
        {sidebarOpen && (
          <aside className="flex h-full w-[216px] shrink-0 flex-col justify-between border-r border-neutral-200/75 bg-[#f7f7f8] p-2.5 dark:border-neutral-800 dark:bg-neutral-900/90">
            <div className="space-y-2.5 overflow-y-auto">
              {/* Profile Row */}
              <div className="flex items-center justify-between px-1 py-0.5">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-neutral-300/80 text-[11px] font-semibold text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200">
                    M
                  </span>
                  <span className="truncate text-[12.5px] font-medium">Mertcan Esmergul</span>
                  <ChevronsUpDown className="size-3 shrink-0 text-neutral-400" />
                </div>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Collapse sidebar"
                  className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-200/70 dark:hover:bg-neutral-800"
                >
                  <PanelLeft className="size-3.5" />
                </button>
              </div>

              {/* Quick Search */}
              <label className="relative block">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-neutral-400" />
                <input
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  placeholder="Quick Search"
                  className="h-8 w-full rounded-xl bg-neutral-200/65 pr-9 pl-8 text-[12px] outline-none placeholder:text-neutral-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:bg-neutral-800 dark:placeholder:text-neutral-400 dark:focus:bg-neutral-950"
                />
                <kbd className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded bg-white/80 px-1 py-0.5 text-[9.5px] font-medium text-neutral-500 dark:bg-neutral-700 dark:text-neutral-300">
                  ⌘L
                </kbd>
              </label>

              {/* Nav Menu */}
              <nav className="space-y-0.5">
                {navItems
                  .filter((n) => !quickSearch.trim() || n.name.toLowerCase().includes(quickSearch.toLowerCase()))
                  .map((item) => {
                    const Icon = item.icon
                    const active = activeNav === item.name
                    return (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => setActiveNav(item.name)}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-[12.5px] font-medium transition-colors",
                          active
                            ? "bg-[#1a74ff] text-white shadow-[0_2px_8px_rgba(26,116,255,0.28)]"
                            : "text-neutral-600 hover:bg-neutral-200/60 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100",
                        )}
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <Icon className="size-3.5 shrink-0" />
                          <span className="truncate">{item.name}</span>
                        </span>
                        {item.badge && (
                          <span
                            className={cn(
                              "rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums",
                              active ? "bg-white/20 text-white" : "bg-neutral-200 text-neutral-600 dark:bg-neutral-700 dark:text-neutral-200",
                            )}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    )
                  })}
              </nav>
            </div>

            {/* Bottom Controls */}
            <div className="space-y-2 border-t border-neutral-200/70 pt-2 dark:border-neutral-800">
              {/* Local Theme Toggle */}
              <div className="inline-flex items-center rounded-full bg-neutral-200/70 p-0.5 dark:bg-neutral-800">
                <button
                  type="button"
                  onClick={() => setLocalDark(false)}
                  aria-label="Light preview"
                  className={cn(
                    "inline-flex size-6 cursor-pointer items-center justify-center rounded-full transition-colors",
                    !localDark ? "bg-white text-neutral-900 shadow-2xs" : "text-neutral-400 hover:text-neutral-200",
                  )}
                >
                  <Sun className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setLocalDark(true)}
                  aria-label="Dark preview"
                  className={cn(
                    "inline-flex size-6 cursor-pointer items-center justify-center rounded-full transition-colors",
                    localDark ? "bg-neutral-950 text-white shadow-2xs" : "text-neutral-500 hover:text-neutral-900",
                  )}
                >
                  <Moon className="size-3.5" />
                </button>
              </div>

              <div className="space-y-0.5 text-[12px] text-neutral-600 dark:text-neutral-400">
                <div className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-neutral-200/60 dark:hover:bg-neutral-800">
                  <Headphones className="size-3.5" />
                  <span>Support</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-neutral-200/60 dark:hover:bg-neutral-800">
                  <Settings className="size-3.5" />
                  <span>Settings</span>
                </div>
              </div>

              {/* Workspace Footer Card */}
              <div className="flex items-center justify-between rounded-xl bg-neutral-200/60 p-2 dark:bg-neutral-800/80">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#1a74ff] text-[12px] font-bold text-white">
                    b
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-semibold leading-tight">Board team</p>
                    <p className="truncate text-[10px] text-neutral-500 dark:text-neutral-400">hi@boardui.com</p>
                  </div>
                </div>
                <ChevronDown className="size-3.5 shrink-0 text-neutral-500" />
              </div>
            </div>
          </aside>
        )}

        {/* Right Main Scrollable Content */}
        <main className="min-w-0 flex-1 overflow-y-auto px-5 py-3.5">
          <div className="mx-auto max-w-[1180px] space-y-3.5">
            {/* Breadcrumb Row */}
            <div className="flex items-center gap-2 text-[11.5px] text-neutral-500 dark:text-neutral-400">
              {!sidebarOpen && (
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  aria-label="Expand sidebar"
                  className="mr-1 inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 hover:bg-neutral-100 dark:border-neutral-800 dark:hover:bg-neutral-800"
                >
                  <Menu className="size-3.5" />
                </button>
              )}
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-flex size-4 items-center justify-center rounded-full bg-sky-400 text-[9px] font-bold text-white">B</span>
                <span>Board team</span>
              </span>
              <ChevronRight className="size-3 text-neutral-400" />
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-flex size-4 items-center justify-center rounded-full bg-neutral-300 text-[9px] font-semibold text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200">
                  M
                </span>
                <span>Mertcan</span>
              </span>
              <ChevronRight className="size-3 text-neutral-400" />
              <span className="inline-flex items-center gap-1 font-medium text-neutral-900 dark:text-neutral-100">
                <Home className="size-3" />
                <span>{activeNav}</span>
              </span>
            </div>

            {/* Welcome + Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-[20px] font-semibold tracking-tight text-neutral-950 dark:text-white">Welcome Mertcan</h1>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setNotifOpen((v) => !v)}
                    aria-label="Notifications"
                    className="relative inline-flex size-8 cursor-pointer items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
                  >
                    <Bell className="size-4" />
                    <span className="absolute -top-1 -right-1 inline-flex size-4 items-center justify-center rounded-full bg-rose-500 text-[9.5px] font-bold text-white">
                      5
                    </span>
                  </button>
                  {notifOpen && (
                    <div className="absolute right-0 z-30 mt-1.5 w-56 rounded-2xl border border-neutral-200 bg-white p-2.5 text-[11.5px] shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
                      <p className="mb-1.5 font-semibold">5 unread updates</p>
                      <ul className="space-y-1 text-neutral-600 dark:text-neutral-300">
                        <li>• Livia Saris joined Backend</li>
                        <li>• Weekly earnings up +14.8%</li>
                        <li>• 2 orders need delivery review</li>
                      </ul>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setFiltersExpanded((v) => !v)}
                  className={cn(
                    "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-[12px] font-medium transition-colors",
                    filtersExpanded
                      ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                      : "border-neutral-200 bg-white text-neutral-800 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200",
                  )}
                >
                  <Filter className="size-3.5" />
                  <span>Filters</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTicketModalOpen(true)}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl bg-[#1a74ff] px-3.5 text-[12px] font-medium text-white shadow-[0_2px_8px_rgba(26,116,255,0.28)] hover:bg-blue-600"
                >
                  <Plus className="size-3.5" />
                  <span>Create ticket</span>
                </button>
              </div>
            </div>

            {filtersExpanded && (
              <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-[#f5f5f7] px-3.5 py-2.5 text-[12px] dark:bg-neutral-900">
                <span className="font-medium text-neutral-500">Quick filters:</span>
                {(["Weekly", "Monthly", "Yearly"] as PeriodKey[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      setEarnedPeriod(p)
                      setRevPeriod(p)
                      setActPeriod(p)
                    }}
                    className={cn(
                      "cursor-pointer rounded-lg px-2.5 py-1 text-[11.5px] font-medium",
                      earnedPeriod === p && revPeriod === p
                        ? "bg-[#1a74ff] text-white"
                        : "bg-white text-neutral-700 hover:bg-neutral-100 dark:bg-neutral-800 dark:text-neutral-200",
                    )}
                  >
                    Sync all charts: {p}
                  </button>
                ))}
              </div>
            )}

            {/* 2x2 Asymmetric Bento Grid */}
            <section className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
              {/* Card 1: Recent hires (5 cols) */}
              <div className="flex flex-col justify-between rounded-2xl bg-[#f5f5f7] p-4 lg:col-span-5 dark:bg-neutral-900">
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[12.5px] text-neutral-500 dark:text-neutral-400">Recent hires</p>
                      <p className="mt-0.5 text-[22px] font-semibold tracking-tight tabular-nums">
                        {team === "Board team" ? 56 : team === "Engineering" ? 31 : 25}
                      </p>
                    </div>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setTeamOpen((v) => !v)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[12px] font-medium text-neutral-800 hover:bg-neutral-200/70 dark:text-neutral-200 dark:hover:bg-neutral-800"
                      >
                        <span>{team}</span>
                        <ChevronDown className="size-3.5 text-neutral-500" />
                      </button>
                      {teamOpen && (
                        <div className="absolute right-0 z-20 mt-1 w-36 rounded-xl border border-neutral-200 bg-white p-1 text-[12px] shadow-lg dark:border-neutral-700 dark:bg-neutral-900">
                          {(["Board team", "Engineering", "Design"] as TeamKey[]).map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() => {
                                setTeam(t)
                                setHirePage(0)
                                setTeamOpen(false)
                              }}
                              className="block w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-left hover:bg-neutral-100 dark:hover:bg-neutral-800"
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    {visibleHires.map((h) => (
                      <div key={h.name} className="rounded-xl bg-white p-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:bg-neutral-950">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[11px] font-semibold text-white",
                              h.tint,
                            )}
                          >
                            {h.initials}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[12px] font-semibold text-neutral-900 dark:text-neutral-100">{h.name}</p>
                            <p className="truncate text-[10.5px] text-neutral-400">{h.joined}</p>
                          </div>
                        </div>
                        <div className="mt-2.5 rounded-lg bg-[#f4f4f6] py-1 text-center text-[10.5px] font-medium text-neutral-600 dark:bg-neutral-900 dark:text-neutral-300">
                          {h.role}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={hirePage === 0}
                    onClick={() => setHirePage((p) => Math.max(0, p - 1))}
                    className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-white text-[12px] font-medium text-neutral-800 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-neutral-950 dark:text-neutral-200"
                  >
                    <ArrowLeft className="size-3.5" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    disabled={hirePage >= maxHirePage}
                    onClick={() => setHirePage((p) => Math.min(maxHirePage, p + 1))}
                    className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-white text-[12px] font-medium text-neutral-800 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-neutral-950 dark:text-neutral-200"
                  >
                    <span>Next</span>
                    <ArrowRight className="size-3.5" />
                  </button>
                </div>
              </div>

              {/* Card 2: Earned so far (7 cols) */}
              <div className="flex flex-col justify-between rounded-2xl bg-[#f5f5f7] p-4 lg:col-span-7 dark:bg-neutral-900">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-[12.5px] text-neutral-500 dark:text-neutral-400">Earned so far</p>
                    <div className="mt-0.5 flex items-center gap-2">
                      <span className="text-[22px] font-semibold tracking-tight tabular-nums">
                        {earnedHover !== null ? `$${Math.round(earned.bars[earnedHover] * 112).toLocaleString()}` : earned.total}
                      </span>
                      <span className="rounded-lg bg-[#d9f99d] px-1.5 py-0.5 text-[11px] font-semibold text-[#3f6212] dark:bg-lime-950 dark:text-lime-300">
                        {earnedHover !== null ? MONTHS[earnedHover] : earned.delta}
                      </span>
                    </div>
                  </div>
                  <PeriodTabs value={earnedPeriod} onChange={setEarnedPeriod} />
                </div>

                {/* Capsule Bar Chart on Gray Tracks */}
                <div className="mt-4 flex items-end gap-2">
                  <div className="flex h-[176px] flex-col justify-between pb-5 text-right text-[10px] text-neutral-400 tabular-nums">
                    <span>$10K</span>
                    <span>$5K</span>
                    <span>$3K</span>
                    <span>$0</span>
                  </div>
                  <div className="grid flex-1 grid-cols-12 gap-2" onMouseLeave={() => setEarnedHover(null)}>
                    {earned.bars.map((pct, i) => {
                      const active = earnedHover === i
                      const dimmed = earnedHover !== null && !active
                      return (
                        <div
                          key={MONTHS[i]}
                          onMouseEnter={() => setEarnedHover(i)}
                          className="flex cursor-pointer flex-col items-center gap-1.5"
                        >
                          <div className="relative flex h-[156px] w-full max-w-[26px] items-end overflow-hidden rounded-lg bg-[#e6e7ea] dark:bg-neutral-800">
                            <div
                              className={cn(
                                "w-full rounded-lg transition-all duration-300",
                                active ? "bg-[#6fd006]" : "bg-[#84e10d]",
                                dimmed && "opacity-55",
                              )}
                              style={{ height: `${pct}%` }}
                            />
                          </div>
                          <span className={cn("text-[10.5px]", active ? "font-semibold text-neutral-900 dark:text-white" : "text-neutral-400")}>
                            {MONTHS[i]}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* Card 3: Revenue Area Chart (6 cols) */}
              <div className="rounded-2xl bg-[#f5f5f7] p-4 lg:col-span-6 dark:bg-neutral-900">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-[12.5px] text-neutral-500 dark:text-neutral-400">Revenue</p>
                    <div className="mt-0.5 flex items-center gap-2">
                      <span className="text-[22px] font-semibold tracking-tight tabular-nums">
                        {revHover !== null ? `$${(rev.pts[revHover] * 1000).toLocaleString()}` : rev.total}
                      </span>
                      <span className="rounded-lg bg-[#d9f99d] px-1.5 py-0.5 text-[11px] font-semibold text-[#3f6212] dark:bg-lime-950 dark:text-lime-300">
                        {revHover !== null ? MONTHS[revHover] : rev.delta}
                      </span>
                    </div>
                  </div>
                  <PeriodTabs value={revPeriod} onChange={setRevPeriod} />
                </div>

                <div className="relative mt-3">
                  <svg viewBox={`0 0 ${RW} ${RH}`} className="h-[172px] w-full overflow-visible" onMouseLeave={() => setRevHover(null)}>
                    <defs>
                      <linearGradient id="boardui-hb-rev-fill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#84e10d" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#84e10d" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>

                    {[0, 2, 4, 6].map((tick) => {
                      const y = rPadT + (1 - tick / 6.2) * rPlotH
                      return (
                        <g key={tick}>
                          <line x1={rPadL} x2={RW - rPadR} y1={y} y2={y} stroke="currentColor" className="text-neutral-200/70 dark:text-neutral-800" />
                          <text x={rPadL - 6} y={y + 3.5} textAnchor="end" className="fill-neutral-400 text-[10px] tabular-nums">
                            {tick === 0 ? "$0" : `$${tick}K`}
                          </text>
                        </g>
                      )
                    })}

                    <path d={revArea} fill="url(#boardui-hb-rev-fill)" />
                    <path d={revLine} fill="none" stroke="#74d608" strokeWidth="2.1" />

                    {revHover !== null && (
                      <g>
                        <line
                          x1={revPts[revHover].x}
                          x2={revPts[revHover].x}
                          y1={rPadT}
                          y2={revBaseY}
                          stroke="#84e10d"
                          strokeDasharray="3 3"
                        />
                        <circle cx={revPts[revHover].x} cy={revPts[revHover].y} r="5.5" fill="#84e10d" fillOpacity="0.25" />
                        <circle cx={revPts[revHover].x} cy={revPts[revHover].y} r="3.2" fill="#65a30d" stroke="#fff" strokeWidth="1.5" />
                      </g>
                    )}

                    {MONTHS.map((m, i) => (
                      <text key={m} x={revPts[i].x} y={RH - 5} textAnchor="middle" className="fill-neutral-400 text-[10px]">
                        {m}
                      </text>
                    ))}

                    {revPts.map((pt, i) => {
                      const sw = rPlotW / revPts.length
                      return (
                        <rect
                          key={i}
                          x={pt.x - sw / 2}
                          y={rPadT}
                          width={sw}
                          height={rPlotH}
                          fill="transparent"
                          className="cursor-crosshair"
                          onMouseEnter={() => setRevHover(i)}
                        />
                      )
                    })}
                  </svg>
                </div>
              </div>

              {/* Card 4: Contributions this year + Purple Heatmap (6 cols) */}
              <div className="flex flex-col justify-between rounded-2xl bg-[#f5f5f7] p-4 lg:col-span-6 dark:bg-neutral-900">
                <div>
                  <p className="text-[12.5px] text-neutral-500 dark:text-neutral-400">Contributions this year</p>
                  <div className="mt-0.5 flex items-center gap-2">
                    <span className="text-[22px] font-semibold tracking-tight tabular-nums">
                      {actPeriod === "Weekly" ? "958" : actPeriod === "Monthly" ? "1,420" : "4,812"}
                    </span>
                    <span className="rounded-lg bg-[#d9f99d] px-1.5 py-0.5 text-[11px] font-semibold text-[#3f6212] dark:bg-lime-950 dark:text-lime-300">
                      +14.8%
                    </span>
                  </div>

                  {/* 4 White Mini KPI Tiles */}
                  <div className="mt-3 grid grid-cols-4 gap-2">
                    {[
                      { val: "9B", sub: "Lifetime tokens" },
                      { val: "562.7M", sub: "Peak tokens" },
                      { val: "12h 54m", sub: "Longest task" },
                      { val: "62 days", sub: "Top streak" },
                    ].map((s) => (
                      <div key={s.sub} className="rounded-xl bg-white p-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:bg-neutral-950">
                        <p className="text-[13px] font-semibold tabular-nums text-neutral-950 dark:text-white">{s.val}</p>
                        <p className="mt-0.5 truncate text-[10px] text-neutral-500 dark:text-neutral-400">{s.sub}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Activity Heatmap */}
                <div className="mt-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[12px] text-neutral-500 dark:text-neutral-400">
                      {heatHover ? `${heatHover.lvl * 4 + 2} contributions · Week ${heatHover.c + 1}` : "Activity"}
                    </span>
                    <PeriodTabs value={actPeriod} onChange={setActPeriod} />
                  </div>

                  <div className="space-y-[3px]" onMouseLeave={() => setHeatHover(null)}>
                    {heatMatrix.map((row, r) => (
                      <div key={r} className="grid grid-cols-26 gap-[3px]">
                        {row.map((lvl, c) => (
                          <div
                            key={c}
                            onMouseEnter={() => setHeatHover({ r, c, lvl })}
                            className={cn(
                              "aspect-square cursor-pointer rounded-[3px] transition-transform hover:scale-125",
                              heatColors[lvl],
                            )}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                  <div className="mt-1.5 flex justify-between text-[10px] text-neutral-400">
                    {MONTHS.map((m) => (
                      <span key={m}>{m}</span>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* 4-Column Stat Cards Row */}
            <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
              {[
                { icon: Users, label: "Customers", value: "14,592", delta: "+5.3%", pill: "bg-[#d9f99d] text-[#3f6212] dark:bg-lime-950 dark:text-lime-300" },
                { icon: Box, label: "Unit sold", value: "385", delta: "-2.1%", pill: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300" },
                { icon: ShoppingBasket, label: "Orders", value: "1,394", delta: "0.00%", pill: "bg-neutral-200/80 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300" },
                { icon: MessageCircle, label: "Support tickets", value: String(ticketsCount), delta: "+12.8%", pill: "bg-[#d9f99d] text-[#3f6212] dark:bg-lime-950 dark:text-lime-300" },
              ].map((stat) => {
                const Icon = stat.icon
                return (
                  <div key={stat.label} className="rounded-2xl bg-[#f5f5f7] p-4 dark:bg-neutral-900">
                    <Icon className="size-4 text-neutral-700 dark:text-neutral-300" />
                    <p className="mt-3 text-[12px] text-neutral-500 dark:text-neutral-400">{stat.label}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-[20px] font-semibold tracking-tight tabular-nums text-neutral-950 dark:text-white">
                        {stat.value}
                      </span>
                      <span className={cn("rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold", stat.pill)}>{stat.delta}</span>
                    </div>
                  </div>
                )
              })}
            </section>

            {/* Bottom Customers Results Table */}
            <section className="rounded-2xl border border-neutral-200/80 bg-white dark:border-neutral-800 dark:bg-neutral-950">
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <div>
                  <p className="text-[11px] text-neutral-400">Total Results</p>
                  <p className="text-[13px] font-semibold">
                    {filteredCustomers.length === INITIAL_CUSTOMERS.length ? "660" : filteredCustomers.length} customers
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[12px]">
                  <select
                    aria-label="Filter by price"
                    value={priceFilter}
                    onChange={(e) => setPriceFilter(e.target.value as "all" | "high" | "low")}
                    className="h-8 rounded-xl border border-neutral-200 bg-white px-2.5 text-[12px] dark:border-neutral-700 dark:bg-neutral-900"
                  >
                    <option value="all">All prices</option>
                    <option value="high">$1,500+</option>
                    <option value="low">Under $1,500</option>
                  </select>

                  <select
                    aria-label="Filter by region"
                    value={regionFilter}
                    onChange={(e) => setRegionFilter(e.target.value)}
                    className="h-8 rounded-xl border border-neutral-200 bg-white px-2.5 text-[12px] dark:border-neutral-700 dark:bg-neutral-900"
                  >
                    <option value="all">All regions</option>
                    <option value="North America">North America</option>
                    <option value="Europe">Europe</option>
                    <option value="APAC">APAC</option>
                  </select>

                  <label className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-neutral-400" />
                    <input
                      value={tableSearch}
                      onChange={(e) => setTableSearch(e.target.value)}
                      placeholder="Search"
                      className="h-8 w-40 rounded-xl bg-[#f4f4f6] pr-2.5 pl-8 text-[12px] outline-none placeholder:text-neutral-400 focus:ring-2 focus:ring-blue-500/20 dark:bg-neutral-900"
                    />
                  </label>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[740px] border-collapse text-left text-[12.5px]">
                  <thead>
                    <tr className="border-y border-neutral-100 bg-[#fafafa] text-[11.5px] font-medium text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900/50">
                      <th className="w-10 px-4 py-2.5">
                        <input
                          type="checkbox"
                          aria-label="Select all customers"
                          checked={selectedIds.length === filteredCustomers.length && filteredCustomers.length > 0}
                          onChange={(e) => setSelectedIds(e.target.checked ? filteredCustomers.map((c) => c.id) : [])}
                          className="size-3.5 rounded accent-[#1a74ff]"
                        />
                      </th>
                      <th className="px-3 py-2.5">Customer name</th>
                      <th className="px-3 py-2.5">Purchase</th>
                      <th className="px-3 py-2.5">Status</th>
                      <th className="px-3 py-2.5">Last updated</th>
                      <th className="px-3 py-2.5">Price</th>
                      <th className="px-4 py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
                    {filteredCustomers.map((c) => {
                      const checked = selectedIds.includes(c.id)
                      const purchaseDot =
                        c.purchase === "Completed"
                          ? "bg-emerald-500"
                          : c.purchase === "Processing"
                            ? "bg-indigo-500"
                            : "bg-amber-400"
                      const statusPill =
                        c.status === "Shipped"
                          ? "bg-[#d9f99d] text-[#3f6212] dark:bg-lime-950 dark:text-lime-300"
                          : c.status === "Delivery failed"
                            ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                            : c.status === "Confirmed"
                              ? "bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300"
                              : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"

                      return (
                        <tr key={c.id} className="hover:bg-neutral-50/70 dark:hover:bg-neutral-900/40">
                          <td className="px-4 py-2.5">
                            <input
                              type="checkbox"
                              aria-label={`Select ${c.name}`}
                              checked={checked}
                              onChange={() => toggleSelect(c.id)}
                              className="size-3.5 rounded accent-[#1a74ff]"
                            />
                          </td>
                          <td className="px-3 py-2.5">
                            <div className="flex items-center gap-2.5">
                              <span
                                className={cn(
                                  "inline-flex size-7 shrink-0 items-center justify-center rounded-full text-[10.5px] font-semibold text-white",
                                  c.avatarBg,
                                )}
                              >
                                {c.initials}
                              </span>
                              <span className="font-medium text-neutral-900 dark:text-neutral-100">{c.name}</span>
                            </div>
                          </td>
                          <td className="px-3 py-2.5">
                            <button
                              type="button"
                              onClick={() => cyclePurchase(c.id)}
                              title="Click to cycle purchase status"
                              className="inline-flex h-7 cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 bg-white px-2.5 text-[11.5px] font-medium hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900"
                            >
                              <span className={cn("size-1.5 rounded-full", purchaseDot)} />
                              <span>{c.purchase}</span>
                              <ChevronDown className="size-3 text-neutral-400" />
                            </button>
                          </td>
                          <td className="px-3 py-2.5">
                            <span className={cn("rounded-md px-2 py-0.5 text-[11px] font-medium", statusPill)}>{c.status}</span>
                          </td>
                          <td className="px-3 py-2.5 text-neutral-600 dark:text-neutral-400">{c.updated}</td>
                          <td className="px-3 py-2.5 font-semibold tabular-nums">${c.price.toLocaleString()}</td>
                          <td className="px-4 py-2.5">
                            <div className="flex items-center justify-end gap-1.5 text-neutral-500">
                              <button
                                type="button"
                                aria-label={`Delete ${c.name}`}
                                onClick={() => setCustomers((prev) => prev.filter((x) => x.id !== c.id))}
                                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Edit ${c.name}`}
                                onClick={() => cyclePurchase(c.id)}
                                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
                              >
                                <Edit3 className="size-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label={`More actions for ${c.name}`}
                                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
                              >
                                <MoreVertical className="size-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between border-t border-neutral-100 px-4 py-2.5 text-[12px] dark:border-neutral-800">
                <button
                  type="button"
                  disabled={tablePage <= 1}
                  onClick={() => setTablePage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-neutral-200 px-2.5 text-neutral-600 disabled:opacity-40 dark:border-neutral-700 dark:text-neutral-300"
                >
                  <ArrowLeft className="size-3" />
                  Previous
                </button>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setTablePage(n)}
                      className={cn(
                        "inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-[12px] font-medium",
                        tablePage === n
                          ? "bg-neutral-100 text-neutral-950 dark:bg-neutral-800 dark:text-white"
                          : "text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800",
                      )}
                    >
                      {n}
                    </button>
                  ))}
                  <span className="px-1 text-neutral-400">...</span>
                  <span className="px-1.5 text-neutral-500">55</span>
                </div>
                <button
                  type="button"
                  onClick={() => setTablePage((p) => Math.min(5, p + 1))}
                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-neutral-200 px-2.5 text-neutral-800 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-200"
                >
                  Next
                  <ArrowRight className="size-3" />
                </button>
              </div>
            </section>
          </div>
        </main>

        {/* In-box Create Ticket Modal */}
        {ticketModalOpen && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/25 p-4 backdrop-blur-[1px]">
            <div className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-4 shadow-xl dark:border-neutral-800 dark:bg-neutral-900">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="size-4 text-[#1a74ff]" />
                  <h3 className="text-[14px] font-semibold">Create support ticket</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setTicketModalOpen(false)}
                  className="cursor-pointer rounded-md p-1 text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  <X className="size-4" />
                </button>
              </div>
              <input
                value={ticketTitle}
                onChange={(e) => setTicketTitle(e.target.value)}
                placeholder="Ticket summary (e.g. Refund webhook timeout)"
                className="mt-3 h-9 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-[12.5px] outline-none focus:border-blue-500 dark:border-neutral-700 dark:bg-neutral-950"
              />
              <div className="mt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setTicketModalOpen(false)}
                  className="h-8 cursor-pointer rounded-xl border border-neutral-200 px-3 text-[12px] font-medium dark:border-neutral-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTicketsCount((n) => n + 1)
                    setTicketTitle("")
                    setTicketModalOpen(false)
                  }}
                  className="h-8 cursor-pointer rounded-xl bg-[#1a74ff] px-3.5 text-[12px] font-medium text-white hover:bg-blue-600"
                >
                  Create
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
