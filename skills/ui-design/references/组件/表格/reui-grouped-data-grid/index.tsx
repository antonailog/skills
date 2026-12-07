// 自建仿制：参考 https://reui.io/blocks/data-grid/grouping，不是原作代码
// 照原站实拍截图与交互观察实现：Roadmap Queue 顶栏信号计数条、搜索/Signals/Display（密度+上下文行+显示属性胶囊）/Collapse groups/+ New task 工具栏、4 阶段可折叠分组、叠放头像、彩色领域标签、环形进度圈、行操作菜单与底部 Stage Mix 汇总栏。

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import {
  Bell,
  BookOpen,
  Bot,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  CreditCard,
  Database,
  Eye,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react"

import { cn } from "@/lib/utils"
import {
  INITIAL_TASKS,
  LABEL_DOT_MAP,
  OWNERS,
  STAGE_META,
  STAGE_ORDER,
  type RoadmapIconKey,
  type RoadmapSignal,
  type RoadmapStage,
  type RoadmapTask,
} from "./data"

type DensityMode = "Compact" | "Standard" | "Comfortable"

type DisplayProps = {
  owner: boolean
  label: boolean
  dueDate: boolean
  completion: boolean
  signal: boolean
}

const ALL_SIGNALS: RoadmapSignal[] = ["Blocked", "At risk", "On track", "Queued", "Done"]

const ICON_MAP: Record<RoadmapIconKey, React.ComponentType<{ className?: string }>> = {
  sparkles: Sparkles,
  card: CreditCard,
  book: BookOpen,
  bot: Bot,
  shield: ShieldCheck,
  bell: Bell,
  mobile: Smartphone,
  database: Database,
}

function SignalBadge({ signal }: { signal: RoadmapSignal }) {
  const styles: Record<RoadmapSignal, string> = {
    Queued: "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300",
    "On track": "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300",
    "At risk": "bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300",
    Blocked: "bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300",
    Done: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300",
  }
  return (
    <span
      className={cn(
        "inline-flex min-w-[66px] items-center justify-center rounded-md px-2 py-0.5 text-[11.5px] font-medium whitespace-nowrap",
        styles[signal],
      )}
    >
      {signal}
    </span>
  )
}

function CircularProgress({ value }: { value: number | null }) {
  if (value === null) {
    return (
      <span className="inline-flex w-14 items-center justify-end text-xs text-muted-foreground">
        -
      </span>
    )
  }
  const radius = 6.5
  const circumference = 2 * Math.PI * radius
  const clamped = Math.max(0, Math.min(100, value))
  const offset = circumference - (clamped / 100) * circumference
  const strokeClass =
    clamped >= 70
      ? "stroke-emerald-500"
      : clamped >= 40
        ? "stroke-amber-500"
        : "stroke-rose-500"

  return (
    <div className="inline-flex w-14 items-center justify-end gap-1.5 tabular-nums">
      <svg viewBox="0 0 18 18" className="size-4 shrink-0 -rotate-90" aria-hidden="true">
        <circle
          cx="9"
          cy="9"
          r={radius}
          fill="none"
          strokeWidth="2"
          className="stroke-neutral-200 dark:stroke-neutral-700"
        />
        <circle
          cx="9"
          cy="9"
          r={radius}
          fill="none"
          strokeWidth="2"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={cn("transition-all duration-300", strokeClass)}
        />
      </svg>
      <span className="w-8 text-right text-xs font-medium text-foreground">{clamped}%</span>
    </div>
  )
}

export default function Demo() {
  const [tasks, setTasks] = React.useState<RoadmapTask[]>(INITIAL_TASKS)
  const [search, setSearch] = React.useState("")
  const [selectedSignals, setSelectedSignals] = React.useState<Set<RoadmapSignal>>(
    () => new Set(),
  )
  const [onlyUnassigned, setOnlyUnassigned] = React.useState(false)
  const [stageFilter, setStageFilter] = React.useState<RoadmapStage | null>(null)
  const [collapsedStages, setCollapsedStages] = React.useState<Set<RoadmapStage>>(
    () => new Set(),
  )
  const [density, setDensity] = React.useState<DensityMode>("Compact")
  const [showContextLine, setShowContextLine] = React.useState(false)
  const [displayProps, setDisplayProps] = React.useState<DisplayProps>({
    owner: true,
    label: true,
    dueDate: true,
    completion: true,
    signal: true,
  })

  const [openMenu, setOpenMenu] = React.useState<null | "signals" | "display" | string>(null)
  const [newTaskOpen, setNewTaskOpen] = React.useState(false)
  const [newTitle, setNewTitle] = React.useState("")
  const [newStage, setNewStage] = React.useState<RoadmapStage>("Backlog")
  const [newSignal, setNewSignal] = React.useState<RoadmapSignal>("Queued")
  const [newLabel, setNewLabel] = React.useState("Adoption")
  const [detailTaskId, setDetailTaskId] = React.useState<string | null>(null)
  const [toast, setToast] = React.useState<{ title: string; description: string } | null>(null)
  const toastTimer = React.useRef<number | null>(null)

  const showToast = React.useCallback((title: string, description: string) => {
    setToast({ title, description })
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2800)
  }, [])

  React.useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current)
    }
  }, [])

  React.useEffect(() => {
    if (!openMenu) return
    const handleOutside = (e: MouseEvent) => {
      const el = e.target as HTMLElement | null
      if (!el?.closest("[data-reui-popover]")) {
        setOpenMenu(null)
      }
    }
    document.addEventListener("mousedown", handleOutside)
    return () => document.removeEventListener("mousedown", handleOutside)
  }, [openMenu])

  // 顶部全局统计（始终反映全部任务状态）
  const metrics = React.useMemo(
    () => ({
      total: tasks.length,
      blocked: tasks.filter((t) => t.signal === "Blocked").length,
      atRisk: tasks.filter((t) => t.signal === "At risk").length,
      unassigned: tasks.filter((t) => t.owners.length === 0).length,
    }),
    [tasks],
  )

  const filteredTasks = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    return tasks.filter((t) => {
      if (stageFilter && t.stage !== stageFilter) return false
      if (selectedSignals.size > 0 && !selectedSignals.has(t.signal)) return false
      if (onlyUnassigned && t.owners.length > 0) return false
      if (q) {
        const hay = `${t.key} ${t.title} ${t.context} ${t.label} ${t.signal} ${t.stage} ${t.owners.map((o) => o.name).join(" ")}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [tasks, search, selectedSignals, onlyUnassigned, stageFilter])

  const grouped = React.useMemo(() => {
    return STAGE_ORDER.map((stage) => ({
      stage,
      meta: STAGE_META[stage],
      items: filteredTasks.filter((t) => t.stage === stage),
      totalInStage: tasks.filter((t) => t.stage === stage).length,
    })).filter((g) => (stageFilter ? g.stage === stageFilter : g.items.length > 0 || !search && selectedSignals.size === 0 && !onlyUnassigned))
  }, [filteredTasks, tasks, stageFilter, search, selectedSignals, onlyUnassigned])

  const allCollapsed =
    grouped.length > 0 && grouped.every((g) => collapsedStages.has(g.stage))

  const toggleCollapseAll = () => {
    if (allCollapsed) {
      setCollapsedStages(new Set())
    } else {
      setCollapsedStages(new Set(STAGE_ORDER))
    }
  }

  const toggleStageCollapse = (stage: RoadmapStage) => {
    setCollapsedStages((prev) => {
      const next = new Set(prev)
      if (next.has(stage)) next.delete(stage)
      else next.add(stage)
      return next
    })
  }

  const toggleSignalFilter = (sig: RoadmapSignal) => {
    setSelectedSignals((prev) => {
      const next = new Set(prev)
      if (next.has(sig)) next.delete(sig)
      else next.add(sig)
      return next
    })
  }

  const hasActiveFilters =
    Boolean(search.trim()) || selectedSignals.size > 0 || onlyUnassigned || stageFilter !== null

  const clearFilters = () => {
    setSearch("")
    setSelectedSignals(new Set())
    setOnlyUnassigned(false)
    setStageFilter(null)
  }

  const handleCycleStatus = (task: RoadmapTask) => {
    const idx = STAGE_ORDER.indexOf(task.stage)
    const nextStage = STAGE_ORDER[(idx + 1) % STAGE_ORDER.length]
    const nextSignal: RoadmapSignal =
      nextStage === "Done" ? "Done" : task.signal === "Done" ? "On track" : task.signal
    const nextCompletion = nextStage === "Done" ? 100 : task.completion ?? 25

    setTasks((prev) =>
      prev.map((t) =>
        t.id === task.id
          ? { ...t, stage: nextStage, signal: nextSignal, completion: nextCompletion }
          : t,
      ),
    )
    setOpenMenu(null)
    showToast("Status updated", `${task.key} moved to ${nextStage}.`)
  }

  const handleCopyKey = (task: RoadmapTask) => {
    navigator.clipboard?.writeText(task.key).catch(() => {})
    setOpenMenu(null)
    showToast("Key copied", `Copied ${task.key} to clipboard.`)
  }

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault()
    const title = newTitle.trim()
    if (!title) return
    const nextNum = 101 + tasks.length
    const item: RoadmapTask = {
      id: `t-${Date.now()}`,
      key: `RM-${nextNum}`,
      title,
      context: "Newly created roadmap item queued for review.",
      stage: newStage,
      icon: "sparkles",
      owners: [OWNERS.elena],
      label: newLabel,
      labelColor: LABEL_DOT_MAP[newLabel] ?? "bg-neutral-500",
      dueDate: "15 Dec",
      completion: newStage === "Done" ? 100 : newStage === "In Progress" ? 45 : 10,
      signal: newStage === "Done" ? "Done" : newSignal,
    }
    setTasks((prev) => [item, ...prev])
    setNewTitle("")
    setNewTaskOpen(false)
    setCollapsedStages((prev) => {
      const next = new Set(prev)
      next.delete(newStage)
      return next
    })
    showToast("New task added", `${item.key} · Added to ${newStage}.`)
  }

  const rowPadding =
    density === "Compact"
      ? "py-2"
      : density === "Standard"
        ? "py-2.5"
        : "py-3.5"

  const detailTask = React.useMemo(
    () => tasks.find((t) => t.id === detailTaskId) ?? null,
    [tasks, detailTaskId],
  )

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border border-border bg-background text-foreground">
      {/* Top centered toast (matches ReUI preview style) */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            className="pointer-events-none absolute top-3 left-1/2 z-50 flex -translate-x-1/2 items-start gap-2.5 rounded-xl border border-border bg-popover px-3.5 py-2.5 text-popover-foreground shadow-lg"
          >
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
            <div>
              <p className="text-xs font-semibold leading-tight">{toast.title}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">{toast.description}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header bar: title + right signal summary */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border/80 px-5 pt-4 pb-3">
        <div>
          <h2 className="text-[17px] font-semibold tracking-tight leading-snug">Roadmap Queue</h2>
          <p className="text-xs text-muted-foreground">Track work by stage, owner, and signal.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex cursor-pointer items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
          >
            <span>Tasks</span>
            <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-semibold text-foreground tabular-nums">
              {metrics.total}
            </span>
          </button>

          <span className="h-3.5 w-px bg-border" />

          <button
            type="button"
            onClick={() => {
              setOnlyUnassigned(false)
              setSelectedSignals((prev) =>
                prev.size === 1 && prev.has("Blocked") ? new Set() : new Set(["Blocked"]),
              )
            }}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 transition-opacity hover:opacity-80",
              selectedSignals.has("Blocked") ? "font-medium text-foreground" : "text-muted-foreground",
            )}
          >
            <span>Blocked</span>
            <span className="rounded-md bg-rose-50 px-1.5 py-0.5 text-[11px] font-semibold text-rose-700 tabular-nums dark:bg-rose-950/70 dark:text-rose-300">
              {metrics.blocked}
            </span>
          </button>

          <span className="h-3.5 w-px bg-border" />

          <button
            type="button"
            onClick={() => {
              setOnlyUnassigned(false)
              setSelectedSignals((prev) =>
                prev.size === 1 && prev.has("At risk") ? new Set() : new Set(["At risk"]),
              )
            }}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 transition-opacity hover:opacity-80",
              selectedSignals.has("At risk") ? "font-medium text-foreground" : "text-muted-foreground",
            )}
          >
            <span>At risk</span>
            <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[11px] font-semibold text-amber-700 tabular-nums dark:bg-amber-950/70 dark:text-amber-300">
              {metrics.atRisk}
            </span>
          </button>

          <span className="h-3.5 w-px bg-border" />

          <button
            type="button"
            onClick={() => {
              setSelectedSignals(new Set())
              setOnlyUnassigned((v) => !v)
            }}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 transition-opacity hover:opacity-80",
              onlyUnassigned ? "font-medium text-foreground" : "text-muted-foreground",
            )}
          >
            <span>Unassigned</span>
            <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-semibold text-foreground tabular-nums">
              {metrics.unassigned}
            </span>
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/70 px-5 py-2.5">
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search roadmap..."
            aria-label="Search roadmap"
            className="h-8 w-64 rounded-lg border border-border bg-background pr-7 pl-8 text-xs text-foreground shadow-2xs outline-none placeholder:text-muted-foreground focus:border-neutral-400 dark:focus:border-neutral-600"
          />
          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearch("")}
              className="absolute right-2 inline-flex size-4 cursor-pointer items-center justify-center text-muted-foreground hover:text-foreground"
            >
              <X className="size-3" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Signals dropdown */}
          <div className="relative" data-reui-popover>
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === "signals" ? null : "signals")}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium shadow-2xs transition-colors hover:bg-accent",
                selectedSignals.size > 0 && "border-foreground/40 bg-muted/60",
              )}
            >
              <Bell className="size-3.5 text-muted-foreground" />
              <span>Signals</span>
              {selectedSignals.size > 0 && (
                <span className="inline-flex size-4 items-center justify-center rounded-full bg-foreground text-[10px] font-semibold text-background">
                  {selectedSignals.size}
                </span>
              )}
            </button>

            <AnimatePresence>
              {openMenu === "signals" && (
                <motion.div
                  initial={{ opacity: 0, y: -4, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.98 }}
                  transition={{ duration: 0.13 }}
                  className="absolute top-full right-0 z-40 mt-1.5 w-44 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg"
                >
                  <p className="px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                    Signal
                  </p>
                  {ALL_SIGNALS.map((sig) => {
                    const active = selectedSignals.has(sig)
                    return (
                      <button
                        key={sig}
                        type="button"
                        onClick={() => toggleSignalFilter(sig)}
                        className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-xs hover:bg-accent"
                      >
                        <span>{sig}</span>
                        {active && <Check className="size-3.5 text-foreground" />}
                      </button>
                    )
                  })}
                  {selectedSignals.size > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedSignals(new Set())}
                      className="mt-1 w-full cursor-pointer border-t border-border pt-1.5 pb-1 text-center text-[11px] text-muted-foreground hover:text-foreground"
                    >
                      Clear signals
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Display popover */}
          <div className="relative" data-reui-popover>
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === "display" ? null : "display")}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium shadow-2xs transition-colors hover:bg-accent"
            >
              <SlidersHorizontal className="size-3.5 text-muted-foreground" />
              <span>Display</span>
            </button>

            <AnimatePresence>
              {openMenu === "display" && (
                <motion.div
                  initial={{ opacity: 0, y: -4, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.98 }}
                  transition={{ duration: 0.13 }}
                  className="absolute top-full right-0 z-40 mt-1.5 w-64 rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-lg"
                >
                  <p className="mb-2 text-[11px] font-medium text-muted-foreground">Table</p>
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium">Density</span>
                      <select
                        aria-label="Table density"
                        value={density}
                        onChange={(e) => setDensity(e.target.value as DensityMode)}
                        className="h-7 cursor-pointer rounded-lg border border-border bg-background px-2 text-xs outline-none"
                      >
                        <option value="Compact">Compact</option>
                        <option value="Standard">Standard</option>
                        <option value="Comfortable">Comfortable</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium">Context line</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={showContextLine}
                        onClick={() => setShowContextLine((v) => !v)}
                        className={cn(
                          "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors",
                          showContextLine ? "bg-foreground" : "bg-neutral-200 dark:bg-neutral-700",
                        )}
                      >
                        <span
                          className={cn(
                            "inline-block size-3.5 rounded-full bg-background shadow transition-transform",
                            showContextLine ? "translate-x-4.5" : "translate-x-1",
                          )}
                        />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 border-t border-border pt-2.5">
                    <p className="mb-2 text-[11px] font-medium text-muted-foreground">
                      Display properties
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { key: "owner", label: "Owner" },
                          { key: "label", label: "Label" },
                          { key: "dueDate", label: "Due date" },
                          { key: "completion", label: "Completion" },
                          { key: "signal", label: "Signal" },
                        ] as const
                      ).map((prop) => {
                        const on = displayProps[prop.key]
                        return (
                          <button
                            key={prop.key}
                            type="button"
                            onClick={() =>
                              setDisplayProps((prev) => ({ ...prev, [prop.key]: !prev[prop.key] }))
                            }
                            className={cn(
                              "inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                              on
                                ? "border-border bg-muted/70 text-foreground"
                                : "border-border/60 bg-background text-muted-foreground hover:text-foreground",
                            )}
                          >
                            {on && <Check className="size-3" />}
                            <span>{prop.label}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Collapse / Expand all groups */}
          <button
            type="button"
            onClick={toggleCollapseAll}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium shadow-2xs transition-colors hover:bg-accent"
          >
            {allCollapsed ? "Expand groups" : "Collapse groups"}
          </button>

          {/* New task */}
          <button
            type="button"
            onClick={() => setNewTaskOpen(true)}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-900 px-3 text-xs font-medium text-white shadow-xs transition-colors hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
          >
            <Plus className="size-3.5" />
            <span>New task</span>
          </button>
        </div>
      </div>

      {/* Grouped table body */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {grouped.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-8 text-center">
            <p className="text-sm font-medium">No roadmap tasks match your filters</p>
            <p className="text-xs text-muted-foreground">
              Try clearing active signals or adjusting your search query.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-1 inline-flex h-8 cursor-pointer items-center rounded-lg border border-border bg-background px-3 text-xs font-medium hover:bg-accent"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="divide-y divide-border/80">
            {grouped.map((group) => {
              const collapsed = collapsedStages.has(group.stage)
              return (
                <section key={group.stage}>
                  {/* Group header */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => toggleStageCollapse(group.stage)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault()
                        toggleStageCollapse(group.stage)
                      }
                    }}
                    className="sticky top-0 z-10 flex cursor-pointer items-center justify-between gap-3 bg-muted/45 px-5 py-2 backdrop-blur-sm transition-colors hover:bg-muted/70"
                  >
                    <div className="flex items-center gap-2">
                      <span className="inline-flex size-5 items-center justify-center rounded-md border border-border/70 bg-background text-muted-foreground">
                        {collapsed ? (
                          <ChevronRight className="size-3.5" />
                        ) : (
                          <ChevronDown className="size-3.5" />
                        )}
                      </span>
                      <span className={cn("size-2 rounded-full", group.meta.dotClass)} />
                      <span className="text-[13px] font-semibold text-foreground">
                        {group.stage}
                      </span>
                      <span className="rounded-md border border-border/80 bg-background px-1.5 py-0.2 text-[11px] font-medium text-muted-foreground tabular-nums">
                        {group.items.length}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">{group.meta.description}</span>
                  </div>

                  {/* Group rows */}
                  <AnimatePresence initial={false}>
                    {!collapsed && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        className="overflow-hidden divide-y divide-border/60"
                      >
                        {group.items.map((task) => {
                          const Icon = ICON_MAP[task.icon]
                          const menuId = `row-${task.id}`
                          return (
                            <div
                              key={task.id}
                              className={cn(
                                "flex items-center justify-between gap-4 px-5 transition-colors hover:bg-muted/30",
                                rowPadding,
                              )}
                            >
                              {/* Title + icon */}
                              <div className="flex min-w-0 flex-1 items-center gap-3 pl-5">
                                <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-background text-muted-foreground shadow-2xs">
                                  <Icon className="size-3.5" />
                                </span>
                                <div className="min-w-0 flex-1">
                                  <button
                                    type="button"
                                    onClick={() => setDetailTaskId(task.id)}
                                    className="block max-w-full cursor-pointer truncate text-left text-[13px] font-medium text-foreground hover:underline"
                                  >
                                    {task.title}
                                  </button>
                                  {showContextLine && (
                                    <p className="mt-0.5 truncate text-[11.5px] text-muted-foreground">
                                      {task.key} · {task.context}
                                    </p>
                                  )}
                                </div>
                              </div>

                              {/* Right metadata columns */}
                              <div className="flex shrink-0 items-center gap-4">
                                {/* Owners */}
                                {displayProps.owner && (
                                  <div className="flex w-16 items-center justify-end">
                                    {task.owners.length > 0 ? (
                                      <div className="flex -space-x-1.5">
                                        {task.owners.map((owner) => (
                                          <span
                                            key={owner.id}
                                            title={owner.name}
                                            className={cn(
                                              "inline-flex size-6 items-center justify-center rounded-full border-2 border-background text-[10px] font-semibold",
                                              owner.bg,
                                              owner.fg,
                                            )}
                                          >
                                            {owner.initials}
                                          </span>
                                        ))}
                                      </div>
                                    ) : (
                                      <span
                                        title="Unassigned"
                                        className="inline-flex size-6 items-center justify-center rounded-full border border-dashed border-neutral-300 bg-muted/60 text-[10px] text-muted-foreground dark:border-neutral-700"
                                      >
                                        --
                                      </span>
                                    )}
                                  </div>
                                )}

                                {/* Domain label */}
                                {displayProps.label && (
                                  <div className="flex w-28 justify-start">
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background px-2.5 py-0.5 text-[11.5px] font-medium text-foreground shadow-2xs">
                                      <span
                                        className={cn("size-1.5 rounded-full", task.labelColor)}
                                      />
                                      <span className="truncate">{task.label}</span>
                                    </span>
                                  </div>
                                )}

                                {/* Due date */}
                                {displayProps.dueDate && (
                                  <div className="flex w-24 justify-start">
                                    <span className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-background px-2 py-0.5 text-[11.5px] text-foreground tabular-nums shadow-2xs">
                                      <Calendar className="size-3 text-muted-foreground" />
                                      <span>{task.dueDate}</span>
                                    </span>
                                  </div>
                                )}

                                {/* Completion ring */}
                                {displayProps.completion && (
                                  <CircularProgress value={task.completion} />
                                )}

                                {/* Signal badge */}
                                {displayProps.signal && (
                                  <div className="flex w-[74px] justify-center">
                                    <SignalBadge signal={task.signal} />
                                  </div>
                                )}

                                {/* Row action menu */}
                                <div className="relative" data-reui-popover>
                                  <button
                                    type="button"
                                    aria-label={`Actions for ${task.title}`}
                                    onClick={() =>
                                      setOpenMenu(openMenu === menuId ? null : menuId)
                                    }
                                    className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                                  >
                                    <MoreHorizontal className="size-4" />
                                  </button>

                                  {openMenu === menuId && (
                                    <div className="absolute top-full right-0 z-40 mt-1 w-40 rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setDetailTaskId(task.id)
                                          setOpenMenu(null)
                                        }}
                                        className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs hover:bg-accent"
                                      >
                                        <Eye className="size-3.5 text-muted-foreground" />
                                        Open task
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleCopyKey(task)}
                                        className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs hover:bg-accent"
                                      >
                                        <Copy className="size-3.5 text-muted-foreground" />
                                        Copy key
                                      </button>
                                      <div className="my-1 h-px bg-border" />
                                      <button
                                        type="button"
                                        onClick={() => handleCycleStatus(task)}
                                        className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs hover:bg-accent"
                                      >
                                        <Pencil className="size-3.5 text-muted-foreground" />
                                        Advance stage
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </section>
              )
            })}
          </div>
        )}
      </div>

      {/* Footer: Stage Mix summary */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border bg-background px-5 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-semibold text-foreground">Stage Mix</span>
          {STAGE_ORDER.map((stage) => {
            const cnt = tasks.filter((t) => t.stage === stage).length
            const active = stageFilter === stage
            return (
              <button
                key={stage}
                type="button"
                onClick={() => setStageFilter(active ? null : stage)}
                className={cn(
                  "cursor-pointer rounded-md border px-2 py-0.5 text-[11px] tabular-nums transition-colors",
                  active
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-muted/40 text-muted-foreground hover:border-neutral-400 hover:text-foreground",
                )}
              >
                {stage}: {cnt}
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-2 text-muted-foreground tabular-nums">
          <span>
            <strong className="font-semibold text-foreground">{filteredTasks.length}</strong>{" "}
            visible of {tasks.length} tasks
          </span>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="cursor-pointer rounded-md border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-foreground hover:bg-accent"
            >
              Reset filters
            </button>
          ) : (
            <span className="rounded-md border border-border bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground">
              All tasks
            </span>
          )}
        </div>
      </div>

      {/* In-frame New Task composer modal */}
      <AnimatePresence>
        {newTaskOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setNewTaskOpen(false)}
            className="absolute inset-0 z-40 flex items-center justify-center bg-black/20 p-4 backdrop-blur-[1px]"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.14 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleCreateTask}
              className="w-full max-w-md rounded-xl border border-border bg-background p-4 shadow-xl"
            >
              <div className="flex items-center justify-between pb-3">
                <h3 className="text-sm font-semibold">New roadmap task</h3>
                <button
                  type="button"
                  onClick={() => setNewTaskOpen(false)}
                  className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">
                    Task title
                  </label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Add webhook delivery latency chart"
                    className="h-8 w-full rounded-lg border border-border bg-background px-2.5 text-xs outline-none focus:border-neutral-400"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-muted-foreground">
                      Stage
                    </label>
                    <select
                      value={newStage}
                      onChange={(e) => setNewStage(e.target.value as RoadmapStage)}
                      className="h-8 w-full rounded-lg border border-border bg-background px-2 text-xs outline-none"
                    >
                      {STAGE_ORDER.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-muted-foreground">
                      Label
                    </label>
                    <select
                      value={newLabel}
                      onChange={(e) => setNewLabel(e.target.value)}
                      className="h-8 w-full rounded-lg border border-border bg-background px-2 text-xs outline-none"
                    >
                      {Object.keys(LABEL_DOT_MAP).map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-muted-foreground">
                      Signal
                    </label>
                    <select
                      value={newSignal}
                      onChange={(e) => setNewSignal(e.target.value as RoadmapSignal)}
                      className="h-8 w-full rounded-lg border border-border bg-background px-2 text-xs outline-none"
                    >
                      {ALL_SIGNALS.map((sig) => (
                        <option key={sig} value={sig}>
                          {sig}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewTaskOpen(false)}
                  className="h-8 cursor-pointer rounded-lg border border-border px-3 text-xs font-medium hover:bg-accent"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newTitle.trim()}
                  className="h-8 cursor-pointer rounded-lg bg-foreground px-3 text-xs font-medium text-background disabled:opacity-40"
                >
                  Create task
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* In-frame task detail drawer */}
      <AnimatePresence>
        {detailTask && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDetailTaskId(null)}
            className="absolute inset-0 z-40 flex justify-end bg-black/15 backdrop-blur-[1px]"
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
                <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                  {detailTask.key}
                </span>
                <button
                  type="button"
                  onClick={() => setDetailTaskId(null)}
                  className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>
              <h3 className="mt-2 text-sm font-semibold leading-snug">{detailTask.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {detailTask.context}
              </p>

              <div className="mt-4 space-y-3 border-t border-border pt-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Stage</span>
                  <select
                    value={detailTask.stage}
                    onChange={(e) => {
                      const nextStage = e.target.value as RoadmapStage
                      setTasks((prev) =>
                        prev.map((t) =>
                          t.id === detailTask.id
                            ? {
                                ...t,
                                stage: nextStage,
                                signal: nextStage === "Done" ? "Done" : t.signal,
                                completion: nextStage === "Done" ? 100 : t.completion,
                              }
                            : t,
                        ),
                      )
                    }}
                    className="h-7 rounded-md border border-border bg-background px-2 text-xs outline-none"
                  >
                    {STAGE_ORDER.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Signal</span>
                  <select
                    value={detailTask.signal}
                    onChange={(e) => {
                      const nextSig = e.target.value as RoadmapSignal
                      setTasks((prev) =>
                        prev.map((t) =>
                          t.id === detailTask.id ? { ...t, signal: nextSig } : t,
                        ),
                      )
                    }}
                    className="h-7 rounded-md border border-border bg-background px-2 text-xs outline-none"
                  >
                    {ALL_SIGNALS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Due date</span>
                  <span className="font-medium tabular-nums">{detailTask.dueDate}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Completion</span>
                  <CircularProgress value={detailTask.completion} />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Owners</span>
                  <span className="text-right font-medium">
                    {detailTask.owners.length > 0
                      ? detailTask.owners.map((o) => o.name).join(", ")
                      : "Unassigned"}
                  </span>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
