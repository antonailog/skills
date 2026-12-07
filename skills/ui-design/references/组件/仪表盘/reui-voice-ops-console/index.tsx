// 自建仿制：参考 https://reui.io/blocks/application/dashboard/dashboard-4，不是原作代码
// 还原 Voice AI Ops 运营控制台：顶栏实时 Active Calls 与多维筛选条（时间/粒度/Agent/Add Filter）、6 项紧贴页签条驱动单幅斜纹填充面积图、Most Called Agents 彩色进度排行（支持指标切换与点选联动筛选）及 Integrations 连接状态管理。
import * as React from "react"
import {
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  ExternalLink,
  Headphones,
  HelpCircle,
  Plus,
  Settings,
  SlidersHorizontal,
  Video,
  Waypoints,
  X,
} from "lucide-react"

import { cn } from "@/lib/utils"

type RangeOption = "Last 7 days" | "Last 14 days" | "Last 30 days"
type GranularityOption = "Hourly" | "Daily" | "Weekly"
type MetricKey = "calls" | "duration" | "totalCost" | "avgCost" | "llmCost" | "avgLlmCost"
type AgentSortMetric = "Calls" | "Avg. duration" | "Total cost"

interface MetricDef {
  key: MetricKey
  label: string
  unit?: string
  prefix?: string
  series: number[]
  formatValue: (v: number) => string
  formatTotal: (scale: number) => string
}

const DATES_BY_RANGE: Record<RangeOption, string[]> = {
  "Last 7 days": ["18 Aug", "19 Aug", "20 Aug", "21 Aug", "22 Aug", "23 Aug", "24 Aug"],
  "Last 14 days": ["11 Aug", "13 Aug", "15 Aug", "17 Aug", "19 Aug", "21 Aug", "24 Aug"],
  "Last 30 days": ["26 Jul", "31 Jul", "05 Aug", "10 Aug", "15 Aug", "20 Aug", "24 Aug"],
}

const RANGE_SCALE: Record<RangeOption, number> = {
  "Last 7 days": 1,
  "Last 14 days": 1.92,
  "Last 30 days": 4.15,
}

const METRICS: MetricDef[] = [
  {
    key: "calls",
    label: "Calls",
    series: [81036, 79420, 77180, 69450, 52120, 43457, 77969],
    formatValue: (v) => Math.round(v).toLocaleString(),
    formatTotal: (s) => Math.round(482032 * s).toLocaleString(),
  },
  {
    key: "duration",
    label: "Avg. duration",
    series: [164, 172, 179, 188, 171, 168, 184],
    formatValue: (v) => {
      const m = Math.floor(v / 60)
      const sec = Math.round(v % 60)
      return `${m}:${sec.toString().padStart(2, "0")}`
    },
    formatTotal: (s) => (s > 2 ? "3:04" : s > 1.2 ? "2:59" : "2:55"),
  },
  {
    key: "totalCost",
    label: "Total cost",
    unit: "credits",
    series: [34820, 33910, 32600, 29480, 22950, 19840, 34132],
    formatValue: (v) => `${Math.round(v).toLocaleString()} credits`,
    formatTotal: (s) => Math.round(207732 * s).toLocaleString(),
  },
  {
    key: "avgCost",
    label: "Avg. cost per call",
    unit: "credits",
    series: [0.43, 0.42, 0.42, 0.44, 0.45, 0.46, 0.41],
    formatValue: (v) => `${v.toFixed(2)} credits`,
    formatTotal: (s) => (s > 2 ? "0.41" : "0.43"),
  },
  {
    key: "llmCost",
    label: "Total LLM cost",
    prefix: "$",
    series: [7820, 7540, 7210, 6580, 5120, 4490, 7582],
    formatValue: (v) => `$${Math.round(v).toLocaleString()}`,
    formatTotal: (s) => `$${Math.round(46342 * s).toLocaleString()}`,
  },
  {
    key: "avgLlmCost",
    label: "Avg. LLM cost",
    prefix: "$",
    series: [0.096, 0.095, 0.094, 0.098, 0.101, 0.103, 0.093],
    formatValue: (v) => `$${v.toFixed(3)}`,
    formatTotal: (s) => (s > 2 ? "$0.092" : "$0.096"),
  },
]

interface AgentRow {
  name: string
  calls: number
  durationSec: number
  cost: number
  share: number
  barBg: string
  dotColor: string
  textColor: string
}

const AGENTS: AgentRow[] = [
  {
    name: "Docs Support Agent",
    calls: 190241,
    durationSec: 192,
    cost: 81803,
    share: 0.395,
    barBg: "bg-[#c6dafc] dark:bg-blue-900/60",
    dotColor: "bg-[#2563eb]",
    textColor: "text-[#2563eb] dark:text-blue-400",
  },
  {
    name: "Website Agent",
    calls: 114921,
    durationSec: 158,
    cost: 49416,
    share: 0.238,
    barBg: "bg-[#e3d4fc] dark:bg-violet-900/60",
    dotColor: "bg-[#7c3aed]",
    textColor: "text-[#7c3aed] dark:text-violet-400",
  },
  {
    name: "Billing Triage Agent",
    calls: 53908,
    durationSec: 214,
    cost: 23180,
    share: 0.112,
    barBg: "bg-[#f8e1b9] dark:bg-amber-900/60",
    dotColor: "bg-[#d97706]",
    textColor: "text-[#d97706] dark:text-amber-400",
  },
  {
    name: "Acme Co.",
    calls: 34656,
    durationSec: 146,
    cost: 14902,
    share: 0.072,
    barBg: "bg-[#c4eed9] dark:bg-emerald-900/60",
    dotColor: "bg-[#059669]",
    textColor: "text-[#059669] dark:text-emerald-400",
  },
  {
    name: "Store Assistant",
    calls: 32024,
    durationSec: 138,
    cost: 13770,
    share: 0.066,
    barBg: "bg-[#f8cad3] dark:bg-rose-900/60",
    dotColor: "bg-[#e11d48]",
    textColor: "text-[#e11d48] dark:text-rose-400",
  },
  {
    name: "Onboarding Coach v2.4 Advanced",
    calls: 29591,
    durationSec: 245,
    cost: 12724,
    share: 0.061,
    barBg: "bg-[#c1ebf5] dark:bg-cyan-900/60",
    dotColor: "bg-[#0891b2]",
    textColor: "text-[#0891b2] dark:text-cyan-400",
  },
  {
    name: "Returns Concierge Agent",
    calls: 26691,
    durationSec: 181,
    cost: 11477,
    share: 0.055,
    barBg: "bg-[#dad5fb] dark:bg-indigo-900/60",
    dotColor: "bg-[#4f46e5]",
    textColor: "text-[#4f46e5] dark:text-indigo-400",
  },
]

interface IntegrationItem {
  id: string
  name: string
  desc: string
  status: "Live" | "Syncing" | "Expired"
}

const INITIAL_INTEGRATIONS: IntegrationItem[] = [
  { id: "openai", name: "OpenAI", desc: "Transcripts and response traces", status: "Live" },
  { id: "slack", name: "Slack", desc: "Escalation alerts and handoffs", status: "Live" },
  { id: "sip", name: "Voice Gateway", desc: "SIP routing and failover", status: "Live" },
  { id: "meet", name: "Google Meet", desc: "Meetings and call context", status: "Syncing" },
  { id: "zoom", name: "Zoom", desc: "Voice sessions and recordings", status: "Expired" },
]

const AVAILABLE_FILTERS = ["Region: US-East", "Model: GPT-4o-realtime", "Outcome: Resolved", "Latency < 450ms"]

function smoothSpline(points: { x: number; y: number }[]) {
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

function IntegrationLogo({ id }: { id: string }) {
  if (id === "openai") {
    return (
      <span className="inline-flex size-8 items-center justify-center rounded-lg border border-neutral-200/80 bg-white dark:border-neutral-800 dark:bg-neutral-900">
        <svg viewBox="0 0 24 24" className="size-4 text-neutral-900 dark:text-neutral-100" fill="none" stroke="currentColor" strokeWidth="1.7">
          <circle cx="12" cy="12" r="3" />
          <path d="M12 3a4.5 4.5 0 0 1 4.2 6M19.8 7.5a4.5 4.5 0 0 1-1.3 7.2M19.8 16.5a4.5 4.5 0 0 1-7.8 2M12 21a4.5 4.5 0 0 1-4.2-6M4.2 16.5a4.5 4.5 0 0 1 1.3-7.2M4.2 7.5a4.5 4.5 0 0 1 7.8-2" />
        </svg>
      </span>
    )
  }
  if (id === "slack") {
    return (
      <span className="inline-flex size-8 items-center justify-center rounded-lg border border-neutral-200/80 bg-white dark:border-neutral-800 dark:bg-neutral-900">
        <svg viewBox="0 0 24 24" className="size-4">
          <rect x="10" y="3" width="3" height="7" rx="1.5" fill="#36C5F0" />
          <rect x="14" y="10" width="7" height="3" rx="1.5" fill="#2EB67D" />
          <rect x="11" y="14" width="3" height="7" rx="1.5" fill="#ECB22E" />
          <rect x="3" y="11" width="7" height="3" rx="1.5" fill="#E01E5A" />
        </svg>
      </span>
    )
  }
  if (id === "meet") {
    return (
      <span className="inline-flex size-8 items-center justify-center rounded-lg border border-neutral-200/80 bg-white dark:border-neutral-800 dark:bg-neutral-900">
        <svg viewBox="0 0 24 24" className="size-4">
          <rect x="3" y="6" width="12" height="12" rx="2" fill="#34A853" />
          <path d="M15 10l5-3v10l-5-3z" fill="#4285F4" />
          <path d="M3 6h6v6H3z" fill="#FBBC05" />
          <path d="M3 12h6v6H3z" fill="#EA4335" />
        </svg>
      </span>
    )
  }
  if (id === "zoom") {
    return (
      <span className="inline-flex size-8 items-center justify-center rounded-lg bg-[#2D8CFF] text-white">
        <Video className="size-4" />
      </span>
    )
  }
  return (
    <span className="inline-flex size-8 items-center justify-center rounded-lg border border-neutral-200/80 bg-white text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
      <Waypoints className="size-4" />
    </span>
  )
}

export default function ReuiVoiceOpsConsoleDemo() {
  const [range, setRange] = React.useState<RangeOption>("Last 7 days")
  const [granularity, setGranularity] = React.useState<GranularityOption>("Daily")
  const [agentFilter, setAgentFilter] = React.useState<string>("All agents")
  const [activeFilters, setActiveFilters] = React.useState<string[]>([])
  const [openMenu, setOpenMenu] = React.useState<null | "range" | "gran" | "agent" | "filter" | "add" | "config">(null)

  const [metricKey, setMetricKey] = React.useState<MetricKey>("calls")
  const [hoverIdx, setHoverIdx] = React.useState<number | null>(null)
  const [showTable, setShowTable] = React.useState(false)
  const [agentMetric, setAgentMetric] = React.useState<AgentSortMetric>("Calls")
  const [integrations, setIntegrations] = React.useState<IntegrationItem[]>(INITIAL_INTEGRATIONS)
  const [activeCalls, setActiveCalls] = React.useState(294)
  const [showHatch, setShowHatch] = React.useState(true)

  React.useEffect(() => {
    const id = window.setInterval(() => {
      setActiveCalls((c) => Math.max(270, Math.min(325, c + (Math.random() > 0.5 ? 2 : -1))))
    }, 3200)
    return () => window.clearInterval(id)
  }, [])

  const selectedAgent = AGENTS.find((a) => a.name === agentFilter)
  const scale = RANGE_SCALE[range] * (selectedAgent ? selectedAgent.share : 1) * (activeFilters.length ? 0.86 : 1)

  const activeMetric = METRICS.find((m) => m.key === metricKey) ?? METRICS[0]
  const isRateMetric = metricKey === "duration" || metricKey === "avgCost" || metricKey === "avgLlmCost"
  const dates = DATES_BY_RANGE[range]
  const chartValues = activeMetric.series.map((v, idx) => {
    const granBias = granularity === "Hourly" ? 0.96 + (idx % 2) * 0.06 : granularity === "Weekly" ? 1.04 : 1
    return isRateMetric ? v * granBias : v * scale * granBias
  })

  const minVal = Math.min(...chartValues)
  const maxVal = Math.max(...chartValues)

  // SVG chart dimensions
  const W = 1200
  const H = 225
  const padL = 8
  const padR = 8
  const padT = 20
  const padB = 26
  const plotW = W - padL - padR
  const plotH = H - padT - padB
  const yMin = minVal * 0.84
  const yMax = maxVal * 1.12
  const ySpan = Math.max(0.001, yMax - yMin)

  const pts = chartValues.map((v, i) => ({
    x: padL + (i / (chartValues.length - 1)) * plotW,
    y: padT + (1 - (v - yMin) / ySpan) * plotH,
  }))
  const linePath = smoothSpline(pts)
  const baseY = padT + plotH
  const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${baseY} L ${pts[0].x.toFixed(1)} ${baseY} Z`

  const sortedAgents = React.useMemo(() => {
    const list = [...AGENTS]
    if (agentMetric === "Avg. duration") return list.sort((a, b) => b.durationSec - a.durationSec)
    if (agentMetric === "Total cost") return list.sort((a, b) => b.cost - a.cost)
    return list.sort((a, b) => b.calls - a.calls)
  }, [agentMetric])

  const maxAgentVal = React.useMemo(() => {
    if (agentMetric === "Avg. duration") return Math.max(...sortedAgents.map((a) => a.durationSec))
    if (agentMetric === "Total cost") return Math.max(...sortedAgents.map((a) => a.cost))
    return Math.max(...sortedAgents.map((a) => a.calls))
  }, [agentMetric, sortedAgents])

  const toggleIntegration = (id: string) => {
    setIntegrations((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item
        if (item.status === "Expired") return { ...item, status: "Live" }
        return { ...item, status: "Expired" }
      }),
    )
  }

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border border-neutral-200 bg-white text-neutral-900 shadow-xs dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100">
      <div
        className="h-full overflow-y-auto px-6 py-4"
        onClick={() => {
          if (openMenu) setOpenMenu(null)
        }}
      >
        <div className="mx-auto max-w-[1260px] space-y-3.5">
          {/* Header */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-3">
              <h2 className="text-[20px] font-semibold tracking-tight text-neutral-950 dark:text-white">Overview</h2>
              <span className="inline-flex items-center gap-1.5 text-[12px] text-neutral-500 dark:text-neutral-400">
                <Headphones className="size-3.5 text-blue-600 dark:text-blue-400" />
                <span>Active Calls</span>
                <span className="font-semibold tabular-nums text-neutral-900 dark:text-neutral-100">{activeCalls}</span>
              </span>
            </div>

            {/* Filter & Action Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2" onClick={(e) => e.stopPropagation()}>
              <div className="flex flex-wrap items-center gap-2">
                {/* Range Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenMenu(openMenu === "range" ? null : "range")}
                    className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 bg-white px-2.5 text-[12px] font-medium text-neutral-800 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
                  >
                    <Calendar className="size-3.5 text-neutral-500" />
                    <span>{range}</span>
                    <ChevronDown className="size-3.5 text-neutral-400" />
                  </button>
                  {openMenu === "range" && (
                    <div className="absolute left-0 z-30 mt-1 w-40 rounded-xl border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
                      {(["Last 7 days", "Last 14 days", "Last 30 days"] as RangeOption[]).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setRange(opt)
                            setOpenMenu(null)
                          }}
                          className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-[12px] hover:bg-neutral-100 dark:hover:bg-neutral-800"
                        >
                          <span>{opt}</span>
                          {range === opt && <Check className="size-3.5" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Granularity Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenMenu(openMenu === "gran" ? null : "gran")}
                    className="inline-flex h-8 cursor-pointer items-center gap-4 rounded-lg border border-neutral-200 bg-white px-2.5 text-[12px] font-medium text-neutral-800 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
                  >
                    <span>{granularity}</span>
                    <ChevronDown className="size-3.5 text-neutral-400" />
                  </button>
                  {openMenu === "gran" && (
                    <div className="absolute left-0 z-30 mt-1 w-32 rounded-xl border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
                      {(["Hourly", "Daily", "Weekly"] as GranularityOption[]).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setGranularity(opt)
                            setOpenMenu(null)
                          }}
                          className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-[12px] hover:bg-neutral-100 dark:hover:bg-neutral-800"
                        >
                          <span>{opt}</span>
                          {granularity === opt && <Check className="size-3.5" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Agent Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenMenu(openMenu === "agent" ? null : "agent")}
                    className="inline-flex h-8 cursor-pointer items-center gap-3 rounded-lg border border-neutral-200 bg-white px-2.5 text-[12px] font-medium text-neutral-800 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
                  >
                    <span className="max-w-[140px] truncate">{agentFilter}</span>
                    <ChevronDown className="size-3.5 text-neutral-400" />
                  </button>
                  {openMenu === "agent" && (
                    <div className="absolute left-0 z-30 mt-1 w-56 rounded-xl border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
                      {["All agents", ...AGENTS.map((a) => a.name)].map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setAgentFilter(opt)
                            setOpenMenu(null)
                          }}
                          className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-neutral-100 dark:hover:bg-neutral-800"
                        >
                          <span className="truncate">{opt}</span>
                          {agentFilter === opt && <Check className="size-3.5 shrink-0" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Add Filter */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenMenu(openMenu === "filter" ? null : "filter")}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 text-[12px] font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
                  >
                    <Plus className="size-3.5" />
                    <span>Add Filter</span>
                  </button>
                  {openMenu === "filter" && (
                    <div className="absolute left-0 z-30 mt-1 w-52 rounded-xl border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
                      {AVAILABLE_FILTERS.map((f) => {
                        const on = activeFilters.includes(f)
                        return (
                          <button
                            key={f}
                            type="button"
                            onClick={() => {
                              setActiveFilters((prev) => (on ? prev.filter((x) => x !== f) : [...prev, f]))
                              setOpenMenu(null)
                            }}
                            className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-neutral-100 dark:hover:bg-neutral-800"
                          >
                            <span>{f}</span>
                            {on && <Check className="size-3.5 text-blue-600" />}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>

                {activeFilters.map((f) => (
                  <span
                    key={f}
                    className="inline-flex h-7 items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2 text-[11.5px] font-medium text-blue-700 dark:border-blue-900 dark:bg-blue-950/60 dark:text-blue-300"
                  >
                    {f}
                    <button
                      type="button"
                      onClick={() => setActiveFilters((prev) => prev.filter((x) => x !== f))}
                      className="cursor-pointer opacity-70 hover:opacity-100"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
              </div>

              {/* Right CTA Buttons */}
              <div className="flex items-center gap-2">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenMenu(openMenu === "add" ? null : "add")}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-950 px-3 text-[12px] font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                  >
                    <Plus className="size-3.5" />
                    <span>Add</span>
                  </button>
                  {openMenu === "add" && (
                    <div className="absolute right-0 z-30 mt-1 w-48 rounded-xl border border-neutral-200 bg-white p-1.5 text-[12px] shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
                      <p className="px-2 py-1 text-[10.5px] font-medium text-neutral-400">QUICK ADD</p>
                      {["New Voice Agent", "SIP Routing Rule", "Webhook Alert"].map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setOpenMenu(null)}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-neutral-100 dark:hover:bg-neutral-800"
                        >
                          <Plus className="size-3.5 text-neutral-400" />
                          <span>{item}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenMenu(openMenu === "config" ? null : "config")}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 text-[12px] font-medium text-neutral-800 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
                  >
                    <Settings className="size-3.5 text-neutral-500" />
                    <span>Configure</span>
                  </button>
                  {openMenu === "config" && (
                    <div className="absolute right-0 z-30 mt-1 w-52 rounded-xl border border-neutral-200 bg-white p-2 text-[12px] shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
                      <p className="mb-1.5 px-1 text-[10.5px] font-medium text-neutral-400">CHART DISPLAY</p>
                      <button
                        type="button"
                        onClick={() => setShowHatch((v) => !v)}
                        className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <SlidersHorizontal className="size-3.5 text-neutral-400" />
                          Hatched Area Fill
                        </span>
                        <span className={cn("text-[11px] font-semibold", showHatch ? "text-blue-600" : "text-neutral-400")}>
                          {showHatch ? "ON" : "OFF"}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Main Card: 6-Metric Seamless Tab Strip + Wide Area Chart */}
          <section className="rounded-2xl border border-neutral-200/80 bg-[#f7f7f8] p-1.5 dark:border-neutral-800 dark:bg-neutral-900/70">
            <div className="grid grid-cols-2 divide-x divide-neutral-200/80 sm:grid-cols-3 lg:grid-cols-6 dark:divide-neutral-800">
              {METRICS.map((m) => {
                const active = m.key === metricKey
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setMetricKey(m.key)}
                    className={cn(
                      "relative cursor-pointer px-3.5 py-2.5 text-left transition-colors first:rounded-tl-xl last:rounded-tr-xl",
                      active
                        ? "text-neutral-950 dark:text-white"
                        : "text-neutral-500 hover:bg-neutral-200/40 hover:text-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-800/50",
                    )}
                  >
                    <p className={cn("truncate text-[11.5px]", active ? "font-medium text-neutral-900 dark:text-neutral-100" : "")}>
                      {m.label}
                    </p>
                    <p className="mt-1 flex items-baseline gap-1 text-[14.5px] font-semibold tabular-nums text-neutral-950 dark:text-white">
                      <span>{m.formatTotal(scale)}</span>
                      {m.unit && <span className="text-[11px] font-normal text-neutral-400">{m.unit}</span>}
                    </p>
                    {active && <span className="absolute right-3 bottom-0 left-3 h-[2px] rounded-full bg-neutral-950 dark:bg-white" />}
                  </button>
                )
              })}
            </div>

            <div className="mt-1 rounded-xl border border-neutral-200/80 bg-white px-4 pt-3 pb-3 dark:border-neutral-800 dark:bg-neutral-950">
              <div className="mb-1 flex items-center justify-between text-[11.5px]">
                <span className="text-neutral-400">
                  {agentFilter !== "All agents" ? `Filtered: ${agentFilter}` : `${activeMetric.label} · ${granularity}`}
                </span>
                <div className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400">
                  <span>
                    Min <strong className="font-semibold text-neutral-900 tabular-nums dark:text-white">{activeMetric.formatValue(minVal)}</strong>
                  </span>
                  <span className="text-neutral-300 dark:text-neutral-700">•</span>
                  <span>
                    Max <strong className="font-semibold text-neutral-900 tabular-nums dark:text-white">{activeMetric.formatValue(maxVal)}</strong>
                  </span>
                </div>
              </div>

              {/* Wide Smooth Area Chart */}
              <div className="relative">
                <svg viewBox={`0 0 ${W} ${H}`} className="h-[225px] w-full overflow-visible" onMouseLeave={() => setHoverIdx(null)}>
                  <defs>
                    <pattern
                      id="reui-vo-hatch-blue"
                      width="6"
                      height="6"
                      patternUnits="userSpaceOnUse"
                      patternTransform="rotate(45)"
                    >
                      <line x1="0" y1="0" x2="0" y2="6" stroke="#3b82f6" strokeOpacity="0.16" strokeWidth="1.2" />
                    </pattern>
                    <linearGradient id="reui-vo-grad-blue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.16" />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>

                  {[0.12, 0.38, 0.64, 0.9].map((r) => (
                    <line
                      key={r}
                      x1={padL}
                      x2={W - padR}
                      y1={padT + r * plotH}
                      y2={padT + r * plotH}
                      stroke="currentColor"
                      className="text-neutral-100 dark:text-neutral-800/80"
                      strokeDasharray="3 3"
                    />
                  ))}

                  <path d={areaPath} fill={showHatch ? "url(#reui-vo-hatch-blue)" : "url(#reui-vo-grad-blue)"} />
                  <path d={linePath} fill="none" stroke="#2563eb" strokeWidth="1.75" />

                  {hoverIdx !== null && (
                    <g>
                      <line
                        x1={pts[hoverIdx].x}
                        x2={pts[hoverIdx].x}
                        y1={padT}
                        y2={baseY}
                        stroke="#94a3b8"
                        strokeWidth="1"
                        strokeDasharray="3 3"
                      />
                      <circle cx={pts[hoverIdx].x} cy={pts[hoverIdx].y} r="4.5" fill="#2563eb" stroke="#fff" strokeWidth="2" />
                    </g>
                  )}

                  {dates.map((label, i) => (
                    <text
                      key={label}
                      x={pts[i].x}
                      y={H - 6}
                      textAnchor={i === 0 ? "start" : i === dates.length - 1 ? "end" : "middle"}
                      className="fill-neutral-400 text-[11px]"
                    >
                      {label}
                    </text>
                  ))}

                  {pts.map((pt, i) => {
                    const sw = plotW / pts.length
                    return (
                      <rect
                        key={i}
                        x={pt.x - sw / 2}
                        y={padT}
                        width={sw}
                        height={plotH}
                        fill="transparent"
                        className="cursor-crosshair"
                        onMouseEnter={() => setHoverIdx(i)}
                      />
                    )
                  })}
                </svg>

                {hoverIdx !== null && (
                  <div
                    style={{
                      left: `${Math.min(78, Math.max(4, (hoverIdx / (dates.length - 1)) * 80))}%`,
                    }}
                    className="pointer-events-none absolute top-2 z-10 rounded-lg border border-neutral-200 bg-white/95 px-2.5 py-1.5 text-[11.5px] shadow-md backdrop-blur dark:border-neutral-700 dark:bg-neutral-900/95"
                  >
                    <p className="text-[10.5px] text-neutral-500">{dates[hoverIdx]}</p>
                    <p className="font-semibold tabular-nums text-neutral-900 dark:text-white">
                      {activeMetric.label}: {activeMetric.formatValue(chartValues[hoverIdx])}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-2 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setShowTable((v) => !v)}
                  className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 text-[11.5px] font-medium text-neutral-800 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
                >
                  <span>{showTable ? "Hide breakdown" : "View more"}</span>
                  <ArrowRight className={cn("size-3.5 transition-transform", showTable && "rotate-90")} />
                </button>
              </div>

              {showTable && (
                <div className="mt-2.5 grid grid-cols-7 gap-1.5 border-t border-neutral-100 pt-2.5 text-[11px] dark:border-neutral-800">
                  {dates.map((d, i) => (
                    <div key={d} className="rounded-lg bg-neutral-50 p-2 dark:bg-neutral-900">
                      <p className="text-neutral-400">{d}</p>
                      <p className="mt-0.5 font-semibold tabular-nums text-neutral-900 dark:text-neutral-100">
                        {activeMetric.formatValue(chartValues[i])}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Bottom 2-Column Panels */}
          <section className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {/* Most Called Agents */}
            <div className="rounded-2xl border border-neutral-200/80 bg-[#f7f7f8] p-1.5 dark:border-neutral-800 dark:bg-neutral-900/70">
              <div className="flex items-center justify-between px-2.5 pt-1.5 pb-2.5">
                <div>
                  <h3 className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-neutral-900 dark:text-neutral-100">
                    <span>Most Called Agents</span>
                    <HelpCircle className="size-3.5 text-neutral-400" />
                  </h3>
                  <p className="text-[11.5px] text-neutral-500 dark:text-neutral-400">Call volume by agent (click to filter)</p>
                </div>

                <select
                  aria-label="Agent metric"
                  value={agentMetric}
                  onChange={(e) => setAgentMetric(e.target.value as AgentSortMetric)}
                  className="h-7 rounded-lg border border-neutral-200 bg-white px-2 text-[11.5px] font-medium text-neutral-800 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200"
                >
                  <option value="Calls">Calls</option>
                  <option value="Avg. duration">Avg. duration</option>
                  <option value="Total cost">Total cost</option>
                </select>
              </div>

              <div className="space-y-2 rounded-xl border border-neutral-200/80 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-950">
                {sortedAgents.map((a) => {
                  const raw =
                    agentMetric === "Avg. duration"
                      ? a.durationSec
                      : agentMetric === "Total cost"
                        ? Math.round(a.cost * RANGE_SCALE[range])
                        : Math.round(a.calls * RANGE_SCALE[range])
                  const pct = Math.max(14, Math.round(((agentMetric === "Avg. duration" ? a.durationSec : agentMetric === "Total cost" ? a.cost : a.calls) / maxAgentVal) * 100))
                  const display =
                    agentMetric === "Avg. duration"
                      ? `${Math.floor(raw / 60)}:${(raw % 60).toString().padStart(2, "0")}`
                      : raw.toLocaleString()
                  const isSelected = agentFilter === a.name

                  return (
                    <button
                      key={a.name}
                      type="button"
                      onClick={() => setAgentFilter(isSelected ? "All agents" : a.name)}
                      className={cn(
                        "flex w-full cursor-pointer items-center gap-3 rounded-lg text-left transition-opacity",
                        agentFilter !== "All agents" && !isSelected && "opacity-45 hover:opacity-80",
                      )}
                    >
                      <div className="relative h-7 flex-1 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-900">
                        <div
                          className={cn("h-full rounded-full transition-all duration-300", a.barBg)}
                          style={{ width: `${pct}%` }}
                        />
                        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center gap-2 text-[12px] font-medium text-neutral-900 dark:text-neutral-100">
                          <span className={cn("size-1.5 shrink-0 rounded-full", a.dotColor)} />
                          <span className="truncate">{a.name}</span>
                        </span>
                      </div>
                      <span className={cn("w-16 shrink-0 text-right text-[12px] font-semibold tabular-nums", a.textColor)}>
                        {display}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Integrations */}
            <div className="rounded-2xl border border-neutral-200/80 bg-[#f7f7f8] p-1.5 dark:border-neutral-800 dark:bg-neutral-900/70">
              <div className="flex items-center justify-between px-2.5 pt-1.5 pb-2.5">
                <div>
                  <h3 className="text-[13.5px] font-semibold text-neutral-900 dark:text-neutral-100">Integrations</h3>
                  <p className="text-[11.5px] text-neutral-500 dark:text-neutral-400">Connections for voice ops</p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setIntegrations((prev) =>
                      prev.map((it) => ({ ...it, status: "Live" })),
                    )
                  }
                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2.5 text-[11.5px] font-medium text-neutral-800 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200"
                >
                  <span>Manage</span>
                  <ExternalLink className="size-3 text-neutral-400" />
                </button>
              </div>

              <div className="divide-y divide-neutral-100 rounded-xl border border-neutral-200/80 bg-white px-3.5 dark:divide-neutral-800/80 dark:border-neutral-800 dark:bg-neutral-950">
                {integrations.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <IntegrationLogo id={item.id} />
                      <div className="min-w-0">
                        <p className="truncate text-[12.5px] font-medium text-neutral-900 dark:text-neutral-100">{item.name}</p>
                        <p className="truncate text-[11px] text-neutral-400">{item.desc}</p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={cn(
                          "rounded-md px-2 py-0.5 text-[11px] font-medium",
                          item.status === "Live" &&
                            "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
                          item.status === "Syncing" &&
                            "bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300",
                          item.status === "Expired" &&
                            "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
                        )}
                      >
                        {item.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleIntegration(item.id)}
                        className="h-7 cursor-pointer rounded-lg border border-neutral-200 bg-white px-2.5 text-[11.5px] font-medium text-neutral-700 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
                      >
                        {item.status === "Expired" ? "Reconnect" : "Disconnect"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
