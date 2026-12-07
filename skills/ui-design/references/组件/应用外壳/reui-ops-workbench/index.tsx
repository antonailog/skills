// 自建仿制：参考 https://reui.io/blocks/application/app-shell/app-shell-11，不是原作代码
import * as React from "react"
import {
  Activity,
  BarChart2,
  Bell,
  Bot,
  CalendarPlus,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  CircleDot,
  Columns2,
  Columns3,
  Eye,
  FlaskConical,
  Folder,
  Globe,
  HeartPulse,
  HelpCircle,
  LayoutGrid,
  List,
  Mail,
  Maximize2,
  MessageSquare,
  Minimize2,
  MoreHorizontal,
  PanelBottom,
  PanelLeft,
  PanelRight,
  Phone,
  Plus,
  Rocket,
  ScanSearch,
  ScrollText,
  Search,
  Settings,
  Share2,
  SquarePen,
  Terminal,
  Users,
  Webhook,
  X,
} from "lucide-react"

import { cn } from "@/lib/utils"

const PROJECTS = [
  {
    id: "atlas",
    name: "Atlas Desk",
    sub: "Agent workspace",
    dot: "bg-gradient-to-br from-violet-500 to-fuchsia-500",
  },
  {
    id: "handoff",
    name: "Handoff Kit",
    sub: "Customer handoffs",
    dot: "bg-gradient-to-br from-amber-500 to-rose-500",
  },
  {
    id: "review",
    name: "Review Studio",
    sub: "QA workspace",
    dot: "bg-gradient-to-br from-sky-500 to-indigo-500",
  },
] as const

const ENVIRONMENTS = [
  { id: "Production", icon: Rocket },
  { id: "Preview", icon: Eye },
  { id: "Sandbox", icon: FlaskConical },
] as const

const OPERATORS = [
  { name: "Maya Chen", initials: "MC", status: "bg-emerald-500", tone: "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200" },
  { name: "Owen Price", initials: "OP", status: "bg-emerald-500", tone: "bg-stone-200 text-stone-800 dark:bg-stone-800 dark:text-stone-200" },
  { name: "Noah Singh", initials: "NS", status: "bg-amber-400", tone: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200" },
  { name: "Iris Hale", initials: "IH", status: "bg-emerald-500", tone: "bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200" },
  { name: "Sofia Bennett", initials: "SB", status: "bg-emerald-500", tone: "bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200" },
  { name: "Liam Carter", initials: "LC", status: "bg-neutral-400", tone: "bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-200" },
] as const

const PRIMARY_TABS = [
  { key: "Overview", label: "Overview", icon: LayoutGrid },
  { key: "Activity", label: "Activity", icon: Activity },
  { key: "Briefs", label: "Briefs", icon: Mail, count: 6 },
  { key: "Calls", label: "Calls", icon: Phone, count: 3 },
] as const

const EXTRA_TABS = ["Team", "Notes", "Playbooks", "SLAs"] as const

const WORKBENCH_TABS = [
  { key: "Settings", label: "Settings", icon: Settings },
  { key: "Webhooks", label: "Webhooks", icon: Webhook },
  {
    key: "Events",
    label: "Events",
    icon: Activity,
    count: 8,
    badgeClass: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  },
  {
    key: "Logs",
    label: "Logs",
    icon: ScrollText,
    count: 3,
    badgeClass: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  },
  {
    key: "Health",
    label: "Health",
    icon: HeartPulse,
    count: 12,
    badgeClass: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  },
  { key: "Inspector", label: "Inspector", icon: ScanSearch },
] as const

const MONTHS = [
  { label: "January 2026", days: 31, startOffset: 4, dots: [8, 14, 19, 27] },
  { label: "February 2026", days: 28, startOffset: 0, dots: [20, 22, 24, 25, 27] },
  { label: "March 2026", days: 31, startOffset: 0, dots: [4, 11, 18, 25] },
] as const

interface CalendarEvent {
  id: string
  title: string
  time: string
  calendar: "Work" | "Personal" | "Meetings"
  barClass: string
  attendees: string[]
}

const INITIAL_EVENTS: CalendarEvent[] = [
  {
    id: "e1",
    title: "Weekly Team Standup",
    time: "9:00 AM to 9:30 AM",
    calendar: "Work",
    barClass: "bg-indigo-500",
    attendees: ["MC", "OP", "NS"],
  },
  {
    id: "e2",
    title: "Design Review · Component...",
    time: "11:00 AM to 12:00 PM",
    calendar: "Meetings",
    barClass: "bg-violet-500",
    attendees: ["IH"],
  },
  {
    id: "e3",
    title: "Coffee with Alex",
    time: "2:00 PM to 2:30 PM",
    calendar: "Personal",
    barClass: "bg-amber-500",
    attendees: [],
  },
]

export default function Demo() {
  // Layout toggles
  const [leftOpen, setLeftOpen] = React.useState(true)
  const [splitOpen, setSplitOpen] = React.useState(true)
  const [rightOpen, setRightOpen] = React.useState(true)
  const [workbenchOpen, setWorkbenchOpen] = React.useState(true)
  const [workbenchMaximized, setWorkbenchMaximized] = React.useState(false)

  // Resizable split ratios
  const [splitPct, setSplitPct] = React.useState(63)
  const [workbenchHeight, setWorkbenchHeight] = React.useState(146)
  const [dragAxis, setDragAxis] = React.useState<"x" | "y" | null>(null)
  const centerRef = React.useRef<HTMLDivElement>(null)
  const splitRowRef = React.useRef<HTMLDivElement>(null)

  // Top selectors & menus
  const [project, setProject] = React.useState<(typeof PROJECTS)[number]>(PROJECTS[0])
  const [env, setEnv] = React.useState<(typeof ENVIRONMENTS)[number]["id"]>("Production")
  const [openMenu, setOpenMenu] = React.useState<
    "project" | "env" | "moreTabs" | "ask" | "help" | null
  >(null)
  const [searchOpen, setSearchOpen] = React.useState(false)
  const [searchQuery, setSearchQuery] = React.useState("")

  // Sidebar navigation
  const [activeNav, setActiveNav] = React.useState("Today")
  const [briefQueueOpen, setBriefQueueOpen] = React.useState(false)
  const [accountsOpen, setAccountsOpen] = React.useState(false)
  const [operatorsOpen, setOperatorsOpen] = React.useState(true)
  const [selectedOperator, setSelectedOperator] = React.useState<string | null>(null)

  // Center pane tabs
  const [primaryTab, setPrimaryTab] = React.useState<string>("Overview")
  const [secondaryTab, setSecondaryTab] = React.useState<"Details" | "Comments">("Details")
  const [workbenchTab, setWorkbenchTab] = React.useState<string>("Settings")
  const [notes, setNotes] = React.useState<string[]>([])

  // Calendar sidebar state
  const [monthIdx, setMonthIdx] = React.useState(1)
  const [selectedDay, setSelectedDay] = React.useState(24)
  const [primaryCalOpen, setPrimaryCalOpen] = React.useState(true)
  const [gmailCalOpen, setGmailCalOpen] = React.useState(false)
  const [enabledCals, setEnabledCals] = React.useState<Record<string, boolean>>({
    Work: true,
    Personal: true,
    Meetings: true,
    Family: true,
    Reminders: false,
  })
  const [events, setEvents] = React.useState<CalendarEvent[]>(INITIAL_EVENTS)

  React.useEffect(() => {
    const onDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target?.closest("[data-reui-menu]")) {
        setOpenMenu(null)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null)
        setSearchOpen(false)
      }
    }
    document.addEventListener("mousedown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [])

  React.useEffect(() => {
    if (!dragAxis) return
    const onMove = (e: PointerEvent) => {
      if (dragAxis === "x") {
        const box = splitRowRef.current?.getBoundingClientRect()
        if (!box || box.width <= 0) return
        const pct = ((e.clientX - box.left) / box.width) * 100
        setSplitPct(Math.max(40, Math.min(78, pct)))
      } else {
        const box = centerRef.current?.getBoundingClientRect()
        if (!box) return
        // Anchor bar is 36px at bottom
        const fromBottom = box.bottom - 36 - e.clientY
        setWorkbenchHeight(Math.max(96, Math.min(310, fromBottom)))
      }
    }
    const onUp = () => setDragAxis(null)
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
    return () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
    }
  }, [dragAxis])

  const resetAllPanes = () => {
    setLeftOpen(true)
    setSplitOpen(true)
    setRightOpen(true)
    setWorkbenchOpen(true)
    setWorkbenchMaximized(false)
    setSplitPct(63)
    setWorkbenchHeight(146)
  }

  const month = MONTHS[monthIdx]
  const visibleEvents = events.filter((ev) => enabledCals[ev.calendar])
  const EnvIcon = ENVIRONMENTS.find((e) => e.id === env)?.icon ?? Rocket

  const handleAddNote = () => {
    setSplitOpen(true)
    setWorkbenchMaximized(false)
    setSecondaryTab("Comments")
    setNotes((prev) => [
      `Note #${prev.length + 1} added to ${project.name} (${env})`,
      ...prev,
    ])
  }

  const handleAddEvent = () => {
    const nextNum = events.length + 1
    setEvents((prev) => [
      ...prev,
      {
        id: `e-${Date.now()}`,
        title: `Ops Sync #${nextNum}`,
        time: "4:00 PM to 4:30 PM",
        calendar: "Work",
        barClass: "bg-emerald-500",
        attendees: ["MC"],
      },
    ])
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <div
        className={cn(
          "relative isolate flex h-[560px] w-full overflow-hidden rounded-xl border border-border bg-background text-foreground",
          dragAxis && "select-none"
        )}
      >
        {/* LEFT WORKSPACE SIDEBAR */}
        {leftOpen && (
          <aside className="flex w-[206px] shrink-0 flex-col border-r border-border bg-sidebar/50">
            {/* Brand */}
            <div className="flex h-11 shrink-0 items-center gap-2 px-3">
              <span className="inline-flex size-6 items-center justify-center rounded-md bg-foreground text-[12px] font-bold text-background">
                U
              </span>
              <span className="text-[13.5px] font-semibold tracking-tight">ReUI</span>
            </div>

            {/* Search Trigger */}
            <div className="shrink-0 px-2.5 pb-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="flex h-8 w-full cursor-pointer items-center justify-between rounded-md border border-border bg-background px-2.5 text-xs text-muted-foreground transition-colors hover:bg-accent/50"
              >
                <span className="flex items-center gap-1.5">
                  <Search className="size-3.5" />
                  <span>Search...</span>
                </span>
                <kbd className="rounded bg-muted px-1 py-0.5 font-sans text-[10px] text-muted-foreground">
                  ⌘K
                </kbd>
              </button>
            </div>

            {/* Scrollable Nav */}
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-2 pb-2 text-[12.5px]">
              <button
                type="button"
                onClick={() => setActiveNav("Notifications")}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-accent",
                  activeNav === "Notifications" && "bg-muted font-medium"
                )}
              >
                <Bell className="size-3.5 text-muted-foreground" />
                <span>Notifications</span>
              </button>

              {/* Workspace section */}
              <div className="space-y-0.5">
                <div className="px-2 pb-1 text-[11px] font-medium text-muted-foreground">
                  Workspace
                </div>
                {(
                  [
                    { label: "Today", icon: LayoutGrid },
                    { label: "Handoffs", icon: Folder },
                    { label: "Follow-ups", icon: CheckSquare },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setActiveNav(item.label)}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-accent",
                      activeNav === item.label
                        ? "bg-muted font-medium text-foreground"
                        : "text-foreground/85"
                    )}
                  >
                    <item.icon className="size-3.5 text-muted-foreground" />
                    <span>{item.label}</span>
                  </button>
                ))}

                {/* Brief Queue collapsible */}
                <div>
                  <button
                    type="button"
                    onClick={() => setBriefQueueOpen((o) => !o)}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-foreground/85 transition-colors hover:bg-accent"
                  >
                    <CircleDot className="size-3.5 text-muted-foreground" />
                    <span className="flex-1">Brief Queue</span>
                    <ChevronRight
                      className={cn(
                        "size-3.5 text-muted-foreground transition-transform",
                        briefQueueOpen && "rotate-90"
                      )}
                    />
                  </button>
                  {briefQueueOpen && (
                    <div className="ml-4 space-y-0.5 border-l border-border pl-2.5">
                      {["Unassigned", "Drafting", "Approved"].map((sub) => (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => setActiveNav(`Brief Queue · ${sub}`)}
                          className={cn(
                            "block w-full cursor-pointer rounded-md px-2 py-1 text-left text-[12px] hover:bg-accent",
                            activeNav === `Brief Queue · ${sub}`
                              ? "bg-muted font-medium text-foreground"
                              : "text-muted-foreground"
                          )}
                        >
                          {sub}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Accounts collapsible */}
                <div>
                  <button
                    type="button"
                    onClick={() => setAccountsOpen((o) => !o)}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-foreground/85 transition-colors hover:bg-accent"
                  >
                    <Users className="size-3.5 text-muted-foreground" />
                    <span className="flex-1">Accounts</span>
                    <ChevronRight
                      className={cn(
                        "size-3.5 text-muted-foreground transition-transform",
                        accountsOpen && "rotate-90"
                      )}
                    />
                  </button>
                  {accountsOpen && (
                    <div className="ml-4 space-y-0.5 border-l border-border pl-2.5">
                      {["Enterprise", "Growth", "At Risk"].map((sub) => (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => setActiveNav(`Accounts · ${sub}`)}
                          className={cn(
                            "block w-full cursor-pointer rounded-md px-2 py-1 text-left text-[12px] hover:bg-accent",
                            activeNav === `Accounts · ${sub}`
                              ? "bg-muted font-medium text-foreground"
                              : "text-muted-foreground"
                          )}
                        >
                          {sub}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setActiveNav("Insights")}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-accent",
                    activeNav === "Insights"
                      ? "bg-muted font-medium text-foreground"
                      : "text-foreground/85"
                  )}
                >
                  <BarChart2 className="size-3.5 text-muted-foreground" />
                  <span>Insights</span>
                </button>
              </div>

              {/* Operators */}
              <div className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => setOperatorsOpen((o) => !o)}
                  className="flex w-full cursor-pointer items-center justify-between px-2 pb-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
                >
                  <span>Operators</span>
                  <ChevronDown
                    className={cn(
                      "size-3 transition-transform",
                      !operatorsOpen && "-rotate-90"
                    )}
                  />
                </button>
                {operatorsOpen &&
                  OPERATORS.map((op) => {
                    const active = selectedOperator === op.name
                    return (
                      <button
                        key={op.name}
                        type="button"
                        onClick={() =>
                          setSelectedOperator(active ? null : op.name)
                        }
                        className={cn(
                          "flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-left transition-colors hover:bg-accent",
                          active && "bg-muted font-medium"
                        )}
                      >
                        <span className="relative inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold">
                          <span
                            className={cn(
                              "inline-flex size-5 items-center justify-center rounded-full",
                              op.tone
                            )}
                          >
                            {op.initials}
                          </span>
                          <span
                            className={cn(
                              "absolute -right-0.5 -bottom-0.5 size-2 rounded-full ring-1 ring-background",
                              op.status
                            )}
                          />
                        </span>
                        <span className="truncate text-[12.5px]">{op.name}</span>
                      </button>
                    )
                  })}
              </div>
            </div>

            {/* AI Drafts Usage Card */}
            <div className="mx-2 mb-2 shrink-0 rounded-lg border border-border bg-background p-2.5">
              <div className="text-[11.5px] font-semibold text-foreground">
                AI Drafts
              </div>
              <p className="mt-0.5 text-[10.5px] leading-snug text-muted-foreground">
                Draft credits refresh with the workspace cycle
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div className="h-full w-[78%] rounded-full bg-emerald-500" />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[10.5px] tabular-nums">
                <span>
                  <strong className="font-semibold text-foreground">78%</strong>{" "}
                  <span className="text-muted-foreground">Used</span>
                </span>
                <span>
                  <strong className="font-semibold text-foreground">22%</strong>{" "}
                  <span className="text-muted-foreground">Free</span>
                </span>
              </div>
            </div>

            {/* Sidebar Footer */}
            <div className="flex h-9 shrink-0 items-center justify-between border-t border-border px-2.5">
              <div className="flex items-center gap-2">
                <span className="inline-flex size-5 items-center justify-center rounded-full bg-foreground text-background">
                  <Terminal className="size-3" />
                </span>
                <span className="text-xs font-medium">Codex</span>
              </div>
              <MoreHorizontal className="size-3.5 text-muted-foreground" />
            </div>
          </aside>
        )}

        {/* CENTER WORKBENCH COLUMN */}
        <div ref={centerRef} className="flex min-w-0 flex-1 flex-col bg-background">
          {/* Top Workspace / Environment Bar */}
          <header className="relative z-30 flex h-11 shrink-0 items-center justify-between border-b border-border px-3">
            <div className="flex items-center gap-1.5">
              {!leftOpen && (
                <button
                  type="button"
                  aria-label="Open left sidebar"
                  onClick={() => setLeftOpen(true)}
                  className="mr-1 inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  <PanelLeft className="size-3.5" />
                </button>
              )}

              {/* Project Switcher */}
              <div className="relative" data-reui-menu>
                <button
                  type="button"
                  aria-expanded={openMenu === "project"}
                  onClick={() =>
                    setOpenMenu(openMenu === "project" ? null : "project")
                  }
                  className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2 text-[12.5px] font-medium transition-colors hover:bg-accent"
                >
                  <span className={cn("size-3.5 rounded-full", project.dot)} />
                  <span>{project.name}</span>
                  <ChevronsUpDown className="size-3 text-muted-foreground" />
                </button>
                {openMenu === "project" && (
                  <div className="absolute top-[calc(100%+4px)] left-0 z-50 w-52 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg">
                    <div className="px-2 py-1 text-[11px] font-medium text-muted-foreground">
                      Projects
                    </div>
                    {PROJECTS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setProject(p)
                          setOpenMenu(null)
                        }}
                        className={cn(
                          "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-accent",
                          project.id === p.id && "bg-accent/70"
                        )}
                      >
                        <span className={cn("size-4 shrink-0 rounded-full", p.dot)} />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-medium">{p.name}</div>
                          <div className="truncate text-[10.5px] text-muted-foreground">
                            {p.sub}
                          </div>
                        </div>
                        {project.id === p.id && <Check className="size-3.5 shrink-0" />}
                      </button>
                    ))}
                    <div className="my-1 h-px bg-border" />
                    <button
                      type="button"
                      onClick={() => setOpenMenu(null)}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
                    >
                      <Plus className="size-3.5" />
                      <span>Create Project</span>
                    </button>
                  </div>
                )}
              </div>

              <span className="text-xs text-muted-foreground/60">/</span>

              {/* Environment Switcher */}
              <div className="relative" data-reui-menu>
                <button
                  type="button"
                  aria-expanded={openMenu === "env"}
                  onClick={() => setOpenMenu(openMenu === "env" ? null : "env")}
                  className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2 text-[12.5px] font-medium transition-colors hover:bg-accent"
                >
                  <EnvIcon className="size-3.5 text-foreground/80" />
                  <span>{env}</span>
                  <ChevronsUpDown className="size-3 text-muted-foreground" />
                </button>
                {openMenu === "env" && (
                  <div className="absolute top-[calc(100%+4px)] left-0 z-50 w-40 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg">
                    <div className="px-2 py-1 text-[11px] font-medium text-muted-foreground">
                      Environments
                    </div>
                    {ENVIRONMENTS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setEnv(item.id)
                          setOpenMenu(null)
                        }}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-xs transition-colors hover:bg-accent",
                          env === item.id && "bg-accent/70 font-medium"
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <item.icon className="size-3.5 text-muted-foreground" />
                          <span>{item.id}</span>
                        </span>
                        {env === item.id && <Check className="size-3.5" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right top actions */}
            <div className="flex items-center gap-1.5">
              <div className="relative" data-reui-menu>
                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === "help" ? null : "help")}
                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  <HelpCircle className="size-3.5" />
                  <span>Help</span>
                </button>
                {openMenu === "help" && (
                  <div className="absolute top-[calc(100%+4px)] right-0 z-50 w-56 rounded-xl border border-border bg-popover p-2.5 text-xs text-popover-foreground shadow-lg">
                    <div className="font-semibold">Layout shortcuts</div>
                    <p className="mt-1 text-muted-foreground">
                      Drag dividers between split panes or workbench, or use the 5 layout buttons below to toggle each edge panel.
                    </p>
                  </div>
                )}
              </div>

              <div className="relative" data-reui-menu>
                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === "ask" ? null : "ask")}
                  className={cn(
                    "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium transition-colors hover:bg-accent",
                    openMenu === "ask" && "bg-accent"
                  )}
                >
                  <Bot className="size-3.5" />
                  <span>Ask ReUI</span>
                </button>
                {openMenu === "ask" && (
                  <div className="absolute top-[calc(100%+4px)] right-0 z-50 w-64 rounded-xl border border-border bg-popover p-3 text-xs text-popover-foreground shadow-lg">
                    <div className="flex items-center gap-1.5 font-semibold">
                      <Bot className="size-3.5" />
                      <span>Ask ReUI Assistant</span>
                    </div>
                    <p className="mt-1 text-muted-foreground">
                      Context: {project.name} · {env} · {primaryTab}
                    </p>
                    <div className="mt-2 space-y-1">
                      {[
                        "Summarize 12 health alerts",
                        "Draft handoff brief for Today",
                      ].map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => {
                            setWorkbenchOpen(true)
                            setWorkbenchTab("Health")
                            setOpenMenu(null)
                          }}
                          className="block w-full cursor-pointer rounded-md border border-border px-2 py-1.5 text-left text-[11.5px] hover:bg-accent"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                aria-label="Toggle right schedule panel"
                onClick={() => setRightOpen((o) => !o)}
                className={cn(
                  "inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-border transition-colors hover:bg-accent",
                  rightOpen ? "bg-muted text-foreground" : "text-muted-foreground"
                )}
              >
                <PanelRight className="size-3.5" />
              </button>
            </div>
          </header>

          {/* Sub-header: Codex + Add note + 5 Layout Toggle Buttons */}
          <div className="flex h-11 shrink-0 items-center justify-between border-b border-border px-3.5">
            <div className="flex min-w-0 items-center gap-2">
              <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
                <Terminal className="size-3" />
              </span>
              <span className="truncate text-[14px] font-semibold">
                {activeNav === "Today" ? "Codex" : activeNav}
              </span>
              {selectedOperator && (
                <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                  {selectedOperator}
                  <button
                    type="button"
                    onClick={() => setSelectedOperator(null)}
                    className="cursor-pointer hover:text-foreground"
                  >
                    <X className="size-3" />
                  </button>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleAddNote}
                className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium transition-colors hover:bg-accent"
              >
                <SquarePen className="size-3.5 text-muted-foreground" />
                <span>Add note</span>
              </button>

              {/* 5-button layout mode toggle bar */}
              <div
                role="group"
                aria-label="Workspace layout presets"
                className="inline-flex items-center rounded-md border border-border bg-background p-0.5"
              >
                <button
                  type="button"
                  title="Toggle left sidebar"
                  aria-pressed={leftOpen}
                  onClick={() => setLeftOpen((o) => !o)}
                  className={cn(
                    "inline-flex size-6 cursor-pointer items-center justify-center rounded-[4px] transition-colors hover:bg-accent",
                    leftOpen ? "bg-muted text-foreground" : "text-muted-foreground"
                  )}
                >
                  <PanelLeft className="size-3.5" />
                </button>
                <button
                  type="button"
                  title="Toggle secondary split pane"
                  aria-pressed={splitOpen}
                  onClick={() => {
                    setSplitOpen((o) => !o)
                    setWorkbenchMaximized(false)
                  }}
                  className={cn(
                    "inline-flex size-6 cursor-pointer items-center justify-center rounded-[4px] transition-colors hover:bg-accent",
                    splitOpen ? "bg-muted text-foreground" : "text-muted-foreground"
                  )}
                >
                  <Columns2 className="size-3.5" />
                </button>
                <button
                  type="button"
                  title="Toggle right calendar sidebar"
                  aria-pressed={rightOpen}
                  onClick={() => setRightOpen((o) => !o)}
                  className={cn(
                    "inline-flex size-6 cursor-pointer items-center justify-center rounded-[4px] transition-colors hover:bg-accent",
                    rightOpen ? "bg-muted text-foreground" : "text-muted-foreground"
                  )}
                >
                  <PanelRight className="size-3.5" />
                </button>
                <button
                  type="button"
                  title="Toggle bottom workbench"
                  aria-pressed={workbenchOpen}
                  onClick={() => {
                    setWorkbenchOpen((o) => !o)
                    setWorkbenchMaximized(false)
                  }}
                  className={cn(
                    "inline-flex size-6 cursor-pointer items-center justify-center rounded-[4px] transition-colors hover:bg-accent",
                    workbenchOpen
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground"
                  )}
                >
                  <PanelBottom className="size-3.5" />
                </button>
                <button
                  type="button"
                  title="Restore all panels"
                  onClick={resetAllPanes}
                  className="inline-flex size-6 cursor-pointer items-center justify-center rounded-[4px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  <Columns3 className="size-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* UPPER SPLIT PANES */}
          {!workbenchMaximized && (
            <div ref={splitRowRef} className="flex min-h-0 flex-1 overflow-hidden">
              {/* Primary Pane */}
              <div
                style={splitOpen ? { width: `${splitPct}%` } : undefined}
                className={cn(
                  "flex min-h-0 min-w-0 flex-col",
                  splitOpen ? "shrink-0" : "flex-1"
                )}
              >
                {/* Primary Tabs */}
                <div className="flex h-9 shrink-0 items-center justify-between border-b border-border px-3">
                  <div className="flex items-center gap-0.5 overflow-x-auto [scrollbar-width:none]">
                    {PRIMARY_TABS.map((tab) => {
                      const active = primaryTab === tab.key
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setPrimaryTab(tab.key)}
                          className={cn(
                            "relative inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 px-2 text-[12px] transition-colors",
                            active
                              ? "font-medium text-foreground"
                              : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          <tab.icon className="size-3.5" />
                          <span>{tab.label}</span>
                          {"count" in tab && (
                            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-muted px-1 text-[10px] text-muted-foreground tabular-nums">
                              {tab.count}
                            </span>
                          )}
                          {active && (
                            <span className="absolute inset-x-1 bottom-0 h-[2px] bg-foreground" />
                          )}
                        </button>
                      )
                    })}
                    {!rightOpen &&
                      EXTRA_TABS.slice(0, 2).map((extra) => {
                        const active = primaryTab === extra
                        return (
                          <button
                            key={extra}
                            type="button"
                            onClick={() => setPrimaryTab(extra)}
                            className={cn(
                              "relative inline-flex h-9 shrink-0 cursor-pointer items-center px-2 text-[12px] transition-colors",
                              active
                                ? "font-medium text-foreground"
                                : "text-muted-foreground hover:text-foreground"
                            )}
                          >
                            {extra}
                            {active && (
                              <span className="absolute inset-x-1 bottom-0 h-[2px] bg-foreground" />
                            )}
                          </button>
                        )
                      })}
                  </div>

                  {/* +N more dropdown */}
                  <div className="relative shrink-0" data-reui-menu>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMenu(openMenu === "moreTabs" ? null : "moreTabs")
                      }
                      className="inline-flex h-7 cursor-pointer items-center gap-1 rounded px-1.5 text-[11.5px] text-muted-foreground hover:bg-accent hover:text-foreground"
                    >
                      <span>+{rightOpen ? 4 : 2} more</span>
                      <ChevronDown className="size-3" />
                    </button>
                    {openMenu === "moreTabs" && (
                      <div className="absolute top-[calc(100%+2px)] right-0 z-40 w-32 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg">
                        {EXTRA_TABS.map((extra) => (
                          <button
                            key={extra}
                            type="button"
                            onClick={() => {
                              setPrimaryTab(extra)
                              setOpenMenu(null)
                            }}
                            className={cn(
                              "flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1 text-left text-xs hover:bg-accent",
                              primaryTab === extra && "bg-accent/70 font-medium"
                            )}
                          >
                            <span>{extra}</span>
                            {primaryTab === extra && <Check className="size-3" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Primary Wireframe / Live Surface */}
                <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
                  <div className="grid grid-cols-3 gap-2.5">
                    {[0, 1, 2, 3, 4, 5].map((idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-dashed border-border/80 bg-muted/15 p-2.5"
                      >
                        <div className="h-2.5 w-14 rounded-full bg-muted" />
                        <div className="mt-4 h-2.5 w-20 rounded-full bg-muted/80" />
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2 rounded-lg border border-dashed border-border/80 bg-muted/10 p-3">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>
                        {project.name} · {env} · {primaryTab}
                      </span>
                      <span className="tabular-nums">Synced</span>
                    </div>
                    {[72, 86, 64, 78, 56].map((w, idx) => (
                      <div key={idx} className="flex items-center gap-2.5 py-0.5">
                        <span className="size-1.5 rounded-full bg-muted-foreground/30" />
                        <div
                          style={{ width: `${w}%` }}
                          className="h-2 rounded-full bg-muted"
                        />
                        <div className="ml-auto h-2 w-8 rounded-full bg-muted/80" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Vertical Split Resize Handle */}
              {splitOpen && (
                <>
                  <div
                    role="separator"
                    aria-orientation="vertical"
                    aria-label="Resize split panes"
                    onPointerDown={(e) => {
                      e.preventDefault()
                      setDragAxis("x")
                    }}
                    onDoubleClick={() => setSplitPct(63)}
                    className={cn(
                      "group relative flex w-px shrink-0 cursor-col-resize items-center justify-center bg-border transition-colors hover:bg-foreground/30",
                      dragAxis === "x" && "bg-foreground/50"
                    )}
                  >
                    <span className="absolute inset-y-0 -inset-x-1.5 z-10" />
                    <span className="z-20 h-7 w-[3px] rounded-full bg-border group-hover:bg-muted-foreground" />
                  </div>

                  {/* Secondary Pane (Details / Comments) */}
                  <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                    <div className="flex h-9 shrink-0 items-center justify-between border-b border-border px-2.5">
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => setSecondaryTab("Details")}
                          className={cn(
                            "relative inline-flex h-9 cursor-pointer items-center gap-1.5 px-2 text-[12px] transition-colors",
                            secondaryTab === "Details"
                              ? "font-medium text-foreground"
                              : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          <List className="size-3.5" />
                          <span>Details</span>
                          {secondaryTab === "Details" && (
                            <span className="absolute inset-x-1 bottom-0 h-[2px] bg-foreground" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSecondaryTab("Comments")}
                          className={cn(
                            "relative inline-flex h-9 cursor-pointer items-center gap-1.5 px-2 text-[12px] transition-colors",
                            secondaryTab === "Comments"
                              ? "font-medium text-foreground"
                              : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          <MessageSquare className="size-3.5" />
                          <span>Comments</span>
                          <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-muted px-1 text-[10px] text-muted-foreground tabular-nums">
                            {4 + notes.length}
                          </span>
                          {secondaryTab === "Comments" && (
                            <span className="absolute inset-x-1 bottom-0 h-[2px] bg-foreground" />
                          )}
                        </button>
                      </div>
                      <div className="flex items-center gap-0.5 text-muted-foreground">
                        <button
                          type="button"
                          aria-label="Secondary options"
                          className="inline-flex size-6 cursor-pointer items-center justify-center rounded hover:bg-accent hover:text-foreground"
                        >
                          <MoreHorizontal className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Close split pane"
                          onClick={() => setSplitOpen(false)}
                          className="inline-flex size-6 cursor-pointer items-center justify-center rounded hover:bg-accent hover:text-foreground"
                        >
                          <X className="size-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-3">
                      {secondaryTab === "Details" ? (
                        [0, 1, 2].map((block) => (
                          <div key={block} className="space-y-2">
                            <div className="h-2.5 w-20 rounded-full bg-muted" />
                            <div className="h-2 w-full rounded-full bg-muted/70" />
                            <div className="h-2 w-5/6 rounded-full bg-muted/70" />
                            <div className="h-2 w-2/3 rounded-full bg-muted/60" />
                          </div>
                        ))
                      ) : (
                        <div className="space-y-2 text-xs">
                          {notes.map((n, i) => (
                            <div
                              key={i}
                              className="rounded-md border border-border bg-muted/30 p-2 text-foreground"
                            >
                              {n}
                            </div>
                          ))}
                          {[
                            "Maya: Verified webhook retries on staging.",
                            "Owen: Updated handoff brief checklist.",
                            "Iris: Health latency back under 120ms.",
                            "Noah: Ready for Production cutover.",
                          ].map((msg, i) => (
                            <div
                              key={i}
                              className="rounded-md border border-dashed border-border p-2 text-muted-foreground"
                            >
                              {msg}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* BOTTOM WORKBENCH DRAWER */}
          {workbenchOpen && (
            <div
              style={
                workbenchMaximized
                  ? undefined
                  : { height: `${workbenchHeight}px` }
              }
              className={cn(
                "flex shrink-0 flex-col border-t border-border bg-background",
                workbenchMaximized && "min-h-0 flex-1"
              )}
            >
              {/* Drag handle along top edge when not maximized */}
              {!workbenchMaximized && (
                <div
                  role="separator"
                  aria-orientation="horizontal"
                  aria-label="Resize workbench height"
                  onPointerDown={(e) => {
                    e.preventDefault()
                    setDragAxis("y")
                  }}
                  onDoubleClick={() => setWorkbenchHeight(146)}
                  className="group relative flex h-1.5 w-full shrink-0 cursor-row-resize items-center justify-center hover:bg-accent/70"
                >
                  <span className="h-[3px] w-8 rounded-full bg-border group-hover:bg-muted-foreground" />
                </div>
              )}

              {/* Workbench Header */}
              <div className="flex h-8 shrink-0 items-center justify-between border-b border-border px-3.5">
                <div className="flex items-center gap-2">
                  <span className="text-[12.5px] font-semibold">Workbench</span>
                  <span className="rounded bg-muted px-1.5 py-0.5 text-[10.5px] text-muted-foreground">
                    {workbenchTab}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <button
                    type="button"
                    aria-label="Workbench menu"
                    className="inline-flex size-6 cursor-pointer items-center justify-center rounded hover:bg-accent hover:text-foreground"
                  >
                    <MoreHorizontal className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={workbenchMaximized ? "Restore workbench" : "Maximize workbench"}
                    onClick={() => setWorkbenchMaximized((m) => !m)}
                    className="inline-flex size-6 cursor-pointer items-center justify-center rounded hover:bg-accent hover:text-foreground"
                  >
                    {workbenchMaximized ? (
                      <Minimize2 className="size-3.5" />
                    ) : (
                      <Maximize2 className="size-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label="Close workbench"
                    onClick={() => {
                      setWorkbenchOpen(false)
                      setWorkbenchMaximized(false)
                    }}
                    className="inline-flex size-6 cursor-pointer items-center justify-center rounded hover:bg-accent hover:text-foreground"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              </div>

              {/* Workbench Body */}
              <div className="min-h-0 flex-1 overflow-y-auto p-3">
                <div className="grid grid-cols-2 gap-2.5">
                  {[0, 1].map((col) => (
                    <div
                      key={col}
                      className="space-y-2 rounded-lg border border-dashed border-border/80 bg-muted/10 p-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="h-2.5 w-24 rounded-full bg-muted" />
                        <span className="text-[10px] text-muted-foreground">
                          {workbenchTab} · {col === 0 ? "Stream A" : "Stream B"}
                        </span>
                      </div>
                      {[85, 70, 62].map((w, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <div
                            style={{ width: `${w}%` }}
                            className="h-2 rounded-full bg-muted/80"
                          />
                          <div className="ml-auto h-3 w-7 rounded-full bg-muted" />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* BOTTOM STATUS / WORKBENCH TAB BAR */}
          <footer className="flex h-9 shrink-0 items-center gap-0.5 overflow-x-auto border-t border-border bg-background px-2.5 [scrollbar-width:none]">
            {WORKBENCH_TABS.map((tab) => {
              const active = workbenchOpen && workbenchTab === tab.key
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    if (workbenchOpen && workbenchTab === tab.key) {
                      setWorkbenchOpen(false)
                      setWorkbenchMaximized(false)
                    } else {
                      setWorkbenchTab(tab.key)
                      setWorkbenchOpen(true)
                    }
                  }}
                  className={cn(
                    "relative inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 px-2.5 text-[12px] transition-colors",
                    active
                      ? "font-medium text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {active && (
                    <span className="absolute inset-x-1 top-0 h-[2px] bg-foreground" />
                  )}
                  <tab.icon className="size-3.5" />
                  <span>{tab.label}</span>
                  {"count" in tab && (
                    <span
                      className={cn(
                        "inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-medium tabular-nums",
                        tab.badgeClass
                      )}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              )
            })}
          </footer>
        </div>

        {/* RIGHT CALENDAR & SCHEDULE INSPECTOR SIDEBAR */}
        {rightOpen && (
          <aside className="flex w-[238px] shrink-0 flex-col border-l border-border bg-background">
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-3">
              {/* Mini Calendar */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-semibold">
                    {month.label}
                  </span>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      aria-label="Previous month"
                      onClick={() =>
                        setMonthIdx((i) => (i === 0 ? MONTHS.length - 1 : i - 1))
                      }
                      className="inline-flex size-6 cursor-pointer items-center justify-center rounded hover:bg-accent"
                    >
                      <ChevronLeft className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next month"
                      onClick={() =>
                        setMonthIdx((i) => (i === MONTHS.length - 1 ? 0 : i + 1))
                      }
                      className="inline-flex size-6 cursor-pointer items-center justify-center rounded hover:bg-accent"
                    >
                      <ChevronRight className="size-3.5" />
                    </button>
                  </div>
                </div>
                <div className="mt-2 grid grid-cols-7 text-center text-[10px] text-muted-foreground">
                  {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                    <div key={d} className="py-0.5">
                      {d}
                    </div>
                  ))}
                </div>
                <div className="mt-0.5 grid grid-cols-7 gap-y-0.5 text-center text-[11px]">
                  {Array.from({ length: month.startOffset }).map((_, i) => (
                    <span key={`pad-${i}`} />
                  ))}
                  {Array.from({ length: month.days }, (_, i) => i + 1).map(
                    (day) => {
                      const active = selectedDay === day
                      const hasDot = (month.dots as readonly number[]).includes(day)
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => setSelectedDay(day)}
                          className={cn(
                            "relative mx-auto flex size-6 cursor-pointer items-center justify-center rounded-md tabular-nums transition-colors",
                            active
                              ? "bg-foreground font-semibold text-background"
                              : "text-foreground hover:bg-accent"
                          )}
                        >
                          {day}
                          {hasDot && (
                            <span
                              className={cn(
                                "absolute top-0.5 size-1 rounded-full",
                                active ? "bg-background" : "bg-muted-foreground/70"
                              )}
                            />
                          )}
                        </button>
                      )
                    }
                  )}
                </div>
              </div>

              <div className="h-px bg-border" />

              {/* MY CALENDARS */}
              <div className="space-y-1.5">
                <div className="text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase">
                  My Calendars
                </div>
                <button
                  type="button"
                  onClick={() => setPrimaryCalOpen((o) => !o)}
                  className="flex w-full cursor-pointer items-center justify-between rounded-md bg-muted/60 px-2 py-1 text-[11.5px] font-medium"
                >
                  <span className="flex items-center gap-1">
                    <ChevronDown
                      className={cn(
                        "size-3 transition-transform",
                        !primaryCalOpen && "-rotate-90"
                      )}
                    />
                    <span>nick@company.io</span>
                  </span>
                  <span className="rounded bg-background px-1 text-[10px] text-muted-foreground">
                    3
                  </span>
                </button>
                {primaryCalOpen && (
                  <div className="space-y-1 pl-2">
                    {(
                      [
                        { name: "Work", dot: "bg-indigo-500" },
                        { name: "Personal", dot: "bg-emerald-500" },
                        { name: "Meetings", dot: "bg-violet-500" },
                      ] as const
                    ).map((cal) => {
                      const on = enabledCals[cal.name]
                      return (
                        <button
                          key={cal.name}
                          type="button"
                          onClick={() =>
                            setEnabledCals((prev) => ({
                              ...prev,
                              [cal.name]: !prev[cal.name],
                            }))
                          }
                          className="flex w-full cursor-pointer items-center gap-2 rounded py-0.5 text-left text-[12px] hover:bg-accent/50"
                        >
                          <span className={cn("size-1.5 rounded-full", cal.dot)} />
                          <span
                            className={cn(
                              "inline-flex size-3.5 items-center justify-center rounded-[3px] border",
                              on
                                ? "border-foreground bg-foreground text-background"
                                : "border-border bg-background"
                            )}
                          >
                            {on && <Check className="size-2.5 stroke-[3]" />}
                          </span>
                          <span>{cal.name}</span>
                        </button>
                      )
                    })}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setGmailCalOpen((o) => !o)}
                  className="flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1 text-[11.5px] font-medium hover:bg-accent"
                >
                  <span className="flex items-center gap-1">
                    <ChevronRight
                      className={cn(
                        "size-3 transition-transform",
                        gmailCalOpen && "rotate-90"
                      )}
                    />
                    <span>nick@gmail.com</span>
                  </span>
                  <span className="rounded bg-muted px-1 text-[10px] text-muted-foreground">
                    2
                  </span>
                </button>
                {gmailCalOpen && (
                  <div className="space-y-1 pl-4 text-[11.5px] text-muted-foreground">
                    <div>Family</div>
                    <div>Reminders</div>
                  </div>
                )}

                <button
                  type="button"
                  className="flex items-center gap-1.5 px-2 py-0.5 text-[11.5px] text-muted-foreground hover:text-foreground"
                >
                  <Plus className="size-3" />
                  <span>Add account</span>
                </button>
              </div>

              <div className="h-px bg-border" />

              {/* UP NEXT */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase">
                    Up Next
                  </span>
                  <span className="rounded bg-muted px-1.5 text-[10px] text-muted-foreground tabular-nums">
                    {visibleEvents.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {visibleEvents.map((ev) => (
                    <div key={ev.id} className="flex items-start gap-2">
                      <span
                        className={cn(
                          "mt-0.5 h-7 w-[3px] shrink-0 rounded-full",
                          ev.barClass
                        )}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[11.5px] font-medium text-foreground">
                          {ev.title}
                        </div>
                        <div className="text-[10.5px] text-muted-foreground">
                          {ev.time}
                        </div>
                      </div>
                      {ev.attendees.length > 0 && (
                        <div className="flex shrink-0 -space-x-1">
                          {ev.attendees.map((a, ai) => (
                            <span
                              key={a}
                              className={cn(
                                "inline-flex size-5 items-center justify-center rounded-full border border-background text-[8px] font-semibold",
                                ai === 0
                                  ? "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200"
                                  : ai === 1
                                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
                                    : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200"
                              )}
                            >
                              {a}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Action buttons */}
                <div className="space-y-1.5 pt-1">
                  <button
                    type="button"
                    onClick={handleAddEvent}
                    className="flex h-7 w-full cursor-pointer items-center justify-center gap-1.5 rounded-md bg-foreground text-[11.5px] font-medium text-background transition-opacity hover:opacity-90"
                  >
                    <CalendarPlus className="size-3.5" />
                    <span>New Event</span>
                  </button>
                  <button
                    type="button"
                    className="flex h-7 w-full cursor-pointer items-center justify-center gap-1.5 rounded-md border border-border bg-background text-[11.5px] font-medium text-foreground transition-colors hover:bg-accent"
                  >
                    <Share2 className="size-3.5 text-muted-foreground" />
                    <span>Share Availability</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Timezone Footer */}
            <div className="flex h-9 shrink-0 items-center gap-2 border-t border-border px-3">
              <Globe className="size-3.5 shrink-0 text-muted-foreground" />
              <div className="min-w-0 leading-tight">
                <div className="text-[9.5px] text-muted-foreground">
                  Your timezone
                </div>
                <div className="truncate text-[10.5px] font-medium text-foreground">
                  ET (-04:00) · America/New_York
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* IN-FRAME COMMAND SEARCH OVERLAY */}
        {searchOpen && (
          <div
            onClick={() => setSearchOpen(false)}
            className="absolute inset-0 z-50 flex items-start justify-center bg-black/25 pt-16 backdrop-blur-[1px]"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-96 max-w-[90%] overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-2xl"
            >
              <div className="flex items-center gap-2 border-b border-border px-3 py-2.5">
                <Search className="size-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Jump to workspace, tab, or workbench..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent text-xs outline-none placeholder:text-muted-foreground"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="cursor-pointer rounded p-0.5 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              </div>
              <div className="max-h-52 space-y-0.5 overflow-y-auto p-1.5 text-xs">
                {[
                  { label: "Today", action: () => setActiveNav("Today") },
                  { label: "Handoffs", action: () => setActiveNav("Handoffs") },
                  { label: "Workbench · Events", action: () => { setWorkbenchOpen(true); setWorkbenchTab("Events") } },
                  { label: "Workbench · Health", action: () => { setWorkbenchOpen(true); setWorkbenchTab("Health") } },
                  { label: "Toggle Calendar Inspector", action: () => setRightOpen((o) => !o) },
                ]
                  .filter((x) =>
                    x.label.toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .map((cmd) => (
                    <button
                      key={cmd.label}
                      type="button"
                      onClick={() => {
                        cmd.action()
                        setSearchOpen(false)
                        setSearchQuery("")
                      }}
                      className="flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-left hover:bg-accent"
                    >
                      <span>{cmd.label}</span>
                      <span className="text-[10px] text-muted-foreground">Jump</span>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
