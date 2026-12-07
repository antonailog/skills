// 自建仿制：参考 https://shadcnstore.com/blocks/application/app-shells#app-shell-5，不是原作代码
import * as React from "react"
import {
  Archive,
  ArrowLeft,
  Check,
  ChevronDown,
  Inbox,
  Menu,
  MoreHorizontal,
  PanelRight,
  Search,
  Settings,
  Star,
  Users,
  X,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { VariantTabs } from "@/lib/variant-tabs"

const VIEWS = [
  { key: "desktop", label: "桌面" },
  { key: "mobile", label: "窄屏" },
] as const

type NavRailId = "inbox" | "people" | "settings"

type InboxStatus = "Waiting on you" | "Open" | "In review" | "Resolved"

interface InboxStep {
  id: string
  text: string
  done: boolean
}

interface ActivityEntry {
  id: string
  text: string
  time: string
}

interface InboxItem {
  id: string
  title: string
  snippet: string
  time: string
  sender: string
  initials: string
  avatarTone: string
  unread: boolean
  starred: boolean
  archived?: boolean
  summary: string
  steps: InboxStep[]
  activity: ActivityEntry[]
  assignee: string
  labels: string[]
  status: InboxStatus
}

const ALL_LABELS = ["Sales", "Priority", "Design", "Engineering", "Billing", "Security"] as const
const ALL_ASSIGNEES = ["Mina Patel", "Eli Brooks", "Noah Patel", "Sora Kim", "Devon Ross"] as const
const ALL_STATUSES: readonly InboxStatus[] = ["Waiting on you", "Open", "In review", "Resolved"]

const INITIAL_ITEMS: InboxItem[] = [
  {
    id: "renewal-terms",
    title: "Renewal terms",
    snippet: "Can you review the updated proposal before Friday?",
    time: "4m",
    sender: "Mina Patel",
    initials: "MP",
    avatarTone: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
    unread: true,
    starred: false,
    summary:
      "They want a 24-month term at the current rate in exchange for a case study and two reference calls. Legal has cleared the term length; the discount is the open question.",
    steps: [
      { id: "s1", text: "Confirm the 24-month rate with finance", done: false },
      { id: "s2", text: "Send the redlined agreement", done: false },
      { id: "s3", text: "Book the reference calls", done: false },
    ],
    activity: [
      { id: "a1", text: "Mina Patel shared this with the workspace", time: "4m ago" },
      { id: "a2", text: "Labelled Sales and Priority", time: "4m ago" },
      { id: "a3", text: "Status set to Waiting on you", time: "4m ago" },
    ],
    assignee: "Mina Patel",
    labels: ["Sales", "Priority"],
    status: "Waiting on you",
  },
  {
    id: "design-handoff",
    title: "Design handoff",
    snippet: "The final files are ready for review.",
    time: "28m",
    sender: "Eli Brooks",
    initials: "EB",
    avatarTone: "bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200",
    unread: true,
    starred: true,
    summary:
      "Every screen is in the shared library with tokens attached. The empty and error states are new since the last review and have not been walked through with engineering.",
    steps: [
      { id: "s1", text: "Walk the empty and error states with engineering", done: false },
      { id: "s2", text: "File the icon set as a separate ticket", done: false },
    ],
    activity: [
      { id: "a1", text: "Eli Brooks shared this with the workspace", time: "28m ago" },
      { id: "a2", text: "Labelled Design", time: "28m ago" },
      { id: "a3", text: "Status set to Open", time: "28m ago" },
    ],
    assignee: "Eli Brooks",
    labels: ["Design"],
    status: "Open",
  },
  {
    id: "migration-plan",
    title: "Migration plan",
    snippet: "I added the rollback steps to the brief.",
    time: "2h",
    sender: "Noah Patel",
    initials: "NP",
    avatarTone: "bg-indigo-100 text-indigo-900 dark:bg-indigo-950 dark:text-indigo-200",
    unread: true,
    starred: false,
    summary:
      "Schema cutover runs in two zero-downtime phases with dual writes enabled for 24 hours. Rollback script has been verified against staging snapshots.",
    steps: [
      { id: "s1", text: "Dry-run migration on staging replica", done: true },
      { id: "s2", text: "Confirm maintenance banner window", done: false },
    ],
    activity: [
      { id: "a1", text: "Noah Patel updated the brief", time: "2h ago" },
      { id: "a2", text: "Labelled Engineering", time: "2h ago" },
      { id: "a3", text: "Status set to In review", time: "2h ago" },
    ],
    assignee: "Noah Patel",
    labels: ["Engineering"],
    status: "In review",
  },
  {
    id: "q3-onboarding",
    title: "Q3 onboarding",
    snippet: "Let's confirm the owner for each milestone.",
    time: "3h",
    sender: "Devon Ross",
    initials: "DR",
    avatarTone: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
    unread: false,
    starred: false,
    summary:
      "Three enterprise cohorts kick off next Monday. Training decks are finalized; we only need dedicated solution engineers assigned to each kickoff call.",
    steps: [
      { id: "s1", text: "Assign SE owners for Cohort A and B", done: false },
      { id: "s2", text: "Share sandbox credentials 48h prior", done: false },
    ],
    activity: [
      { id: "a1", text: "Devon Ross shared this with the workspace", time: "3h ago" },
      { id: "a2", text: "Status set to Open", time: "3h ago" },
    ],
    assignee: "Devon Ross",
    labels: ["Sales"],
    status: "Open",
  },
  {
    id: "invoice-4471",
    title: "Invoice 4471 is overdue",
    snippet: "Nineteen days past terms. Do we pause the workspace?",
    time: "5h",
    sender: "Billing Ledger",
    initials: "BL",
    avatarTone: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200",
    unread: true,
    starred: false,
    summary:
      "Automated reminders went out on day 7 and day 14 without reply. Account manager requested a 5-day grace window while AP clears the PO number.",
    steps: [
      { id: "s1", text: "Approve 5-day grace window", done: false },
      { id: "s2", text: "Verify PO number with customer AP", done: false },
    ],
    activity: [
      { id: "a1", text: "Billing Ledger created thread", time: "5h ago" },
      { id: "a2", text: "Labelled Billing and Priority", time: "5h ago" },
      { id: "a3", text: "Status set to Waiting on you", time: "5h ago" },
    ],
    assignee: "Mina Patel",
    labels: ["Billing", "Priority"],
    status: "Waiting on you",
  },
  {
    id: "security-questionnaire",
    title: "Security questionnaire",
    snippet: "Their team needs the SOC 2 report and the penetration summary.",
    time: "8h",
    sender: "Sora Kim",
    initials: "SK",
    avatarTone: "bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200",
    unread: false,
    starred: false,
    summary:
      "Procurement sent a 64-item vendor risk assessment. Most controls are already covered by our latest SOC 2 Type II bridge letter.",
    steps: [
      { id: "s1", text: "Attach SOC 2 Type II PDF", done: true },
      { id: "s2", text: "Complete data residency section", done: false },
    ],
    activity: [
      { id: "a1", text: "Sora Kim uploaded questionnaire", time: "8h ago" },
      { id: "a2", text: "Labelled Security", time: "8h ago" },
      { id: "a3", text: "Status set to In review", time: "8h ago" },
    ],
    assignee: "Sora Kim",
    labels: ["Security"],
    status: "In review",
  },
  {
    id: "staging-deploy",
    title: "Staging deploy failed",
    snippet: "Migration 2026_08_19 timed out on the read replica.",
    time: "11h",
    sender: "Deploy Bot",
    initials: "DB",
    avatarTone: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200",
    unread: false,
    starred: false,
    summary:
      "Lock contention on the events table blocked the index creation past the 120s statement timeout. Re-running with CONCURRENTLY resolves it.",
    steps: [
      { id: "s1", text: "Switch index creation to CONCURRENTLY", done: true },
      { id: "s2", text: "Re-trigger staging pipeline", done: false },
    ],
    activity: [
      { id: "a1", text: "Deploy Bot flagged pipeline #8912", time: "11h ago" },
      { id: "a2", text: "Status set to Open", time: "11h ago" },
    ],
    assignee: "Noah Patel",
    labels: ["Engineering", "Priority"],
    status: "Open",
  },
  {
    id: "pricing-copy",
    title: "Pricing page copy",
    snippet: "Second pass is in the doc. Two open comments on enterprise tier.",
    time: "1d",
    sender: "Clara Wu",
    initials: "CW",
    avatarTone: "bg-violet-100 text-violet-900 dark:bg-violet-950 dark:text-violet-200",
    unread: false,
    starred: false,
    summary:
      "Tightened value props on Pro and Enterprise columns and aligned FAQ wording with updated seat minimums.",
    steps: [
      { id: "s1", text: "Resolve Enterprise SLA footnote", done: false },
    ],
    activity: [
      { id: "a1", text: "Clara Wu requested review", time: "1d ago" },
      { id: "a2", text: "Status set to In review", time: "1d ago" },
    ],
    assignee: "Eli Brooks",
    labels: ["Design"],
    status: "In review",
  },
  {
    id: "support-escalation",
    title: "Support escalation · Halvorsen",
    snippet: "Third report of the same export bug this week.",
    time: "1d",
    sender: "Hannah Lind",
    initials: "HL",
    avatarTone: "bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-200",
    unread: true,
    starred: false,
    summary:
      "CSV export truncates multi-line UTF-8 notes when rows exceed 10,000 entries. Customer needs a clean export before month-end close.",
    steps: [
      { id: "s1", text: "Reproduce with 15k row fixture", done: true },
      { id: "s2", text: "Ship streaming encoder hotfix", done: false },
    ],
    activity: [
      { id: "a1", text: "Hannah Lind escalated from Zendesk", time: "1d ago" },
      { id: "a2", text: "Status set to Waiting on you", time: "1d ago" },
    ],
    assignee: "Noah Patel",
    labels: ["Priority", "Engineering"],
    status: "Waiting on you",
  },
  {
    id: "contractor-agreement",
    title: "Contractor agreement",
    snippet: "Signed and countersigned. Filed under vendor records.",
    time: "2d",
    sender: "Legal Group",
    initials: "LG",
    avatarTone: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200",
    unread: false,
    starred: false,
    summary:
      "Standard mutual NDA and SOW executed for Q3 design systems engagement. Counter-signed copy stored in archive.",
    steps: [
      { id: "s1", text: "Provision Figma and GitHub guest access", done: true },
    ],
    activity: [
      { id: "a1", text: "Legal Group marked as Resolved", time: "2d ago" },
    ],
    assignee: "Mina Patel",
    labels: ["Billing"],
    status: "Resolved",
  },
]

function CartBrandIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-5 shrink-0", className)}
      aria-hidden="true"
    >
      <path d="M2.5 4h2.6l2.1 10.6a1.5 1.5 0 0 0 1.5 1.2h8.8a1.5 1.5 0 0 0 1.4-1.1l1.8-6.7H6.2" />
      <path d="M10.5 11.5 13 9" />
      <path d="M13.8 11.5 15.5 9.8" />
      <circle cx="9.2" cy="19.5" r="1.3" />
      <circle cx="17.2" cy="19.5" r="1.3" />
    </svg>
  )
}

export default function Demo() {
  const [view, setView] = React.useState<string>("desktop")
  const [rail, setRail] = React.useState<NavRailId>("inbox")
  const [items, setItems] = React.useState<InboxItem[]>(INITIAL_ITEMS)
  const [selectedId, setSelectedId] = React.useState<string>(INITIAL_ITEMS[0].id)
  const [search, setSearch] = React.useState("")
  const [filterMode, setFilterMode] = React.useState<"All" | "Unread">("All")
  const [filterOpen, setFilterOpen] = React.useState(false)
  const [moreOpen, setMoreOpen] = React.useState(false)
  const [inspectorMenu, setInspectorMenu] = React.useState<"assignee" | "status" | "labels" | null>(null)

  // Resizable column widths (percentages of the 3-pane area after 48px rail)
  const [listPct, setListPct] = React.useState(27.5)
  const [inspectorPct, setInspectorPct] = React.useState(24.5)
  const [draggingHandle, setDraggingHandle] = React.useState<"left" | "right" | null>(null)
  const panesRef = React.useRef<HTMLDivElement>(null)

  // Mobile state
  const [mobileScreen, setMobileScreen] = React.useState<"list" | "detail">("list")
  const [mobileInspectorOpen, setMobileInspectorOpen] = React.useState(false)
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false)

  const mobile = view === "mobile"

  const visibleItems = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter((item) => {
      if (item.archived) return false
      if (filterMode === "Unread" && !item.unread) return false
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        item.snippet.toLowerCase().includes(q) ||
        item.sender.toLowerCase().includes(q)
      )
    })
  }, [items, search, filterMode])

  const activeItem =
    visibleItems.find((i) => i.id === selectedId) ?? visibleItems[0] ?? null

  // Close menus on outside click
  React.useEffect(() => {
    const onDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target?.closest("[data-shell5-menu]")) {
        setFilterOpen(false)
        setMoreOpen(false)
        setInspectorMenu(null)
      }
    }
    document.addEventListener("mousedown", onDown)
    return () => document.removeEventListener("mousedown", onDown)
  }, [])

  // Drag resize handlers
  React.useEffect(() => {
    if (!draggingHandle) return
    const onMove = (e: PointerEvent) => {
      const box = panesRef.current?.getBoundingClientRect()
      if (!box || box.width <= 0) return
      const relPct = ((e.clientX - box.left) / box.width) * 100
      if (draggingHandle === "left") {
        const clamped = Math.max(19, Math.min(40, relPct))
        setListPct(clamped)
      } else {
        const rightPct = 100 - relPct
        const clamped = Math.max(16, Math.min(36, rightPct))
        setInspectorPct(clamped)
      }
    }
    const onUp = () => setDraggingHandle(null)
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
    return () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
    }
  }, [draggingHandle])

  const selectItem = (id: string) => {
    setSelectedId(id)
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, unread: false } : it))
    )
    if (mobile) {
      setMobileScreen("detail")
      setMobileInspectorOpen(false)
    }
  }

  const handleListKeyDown = (e: React.KeyboardEvent) => {
    if (!visibleItems.length) return
    const idx = visibleItems.findIndex((i) => i.id === activeItem?.id)
    if (e.key === "ArrowDown") {
      e.preventDefault()
      const next = visibleItems[Math.min(visibleItems.length - 1, idx + 1)]
      if (next) selectItem(next.id)
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      const prev = visibleItems[Math.max(0, idx - 1)]
      if (prev) selectItem(prev.id)
    }
  }

  const toggleStep = (stepId: string) => {
    if (!activeItem) return
    setItems((prev) =>
      prev.map((it) =>
        it.id === activeItem.id
          ? {
              ...it,
              steps: it.steps.map((s) =>
                s.id === stepId ? { ...s, done: !s.done } : s
              ),
            }
          : it
      )
    )
  }

  const toggleStar = () => {
    if (!activeItem) return
    setItems((prev) =>
      prev.map((it) =>
        it.id === activeItem.id ? { ...it, starred: !it.starred } : it
      )
    )
  }

  const archiveActive = () => {
    if (!activeItem) return
    const idx = visibleItems.findIndex((i) => i.id === activeItem.id)
    const fallback = visibleItems[idx + 1] ?? visibleItems[idx - 1]
    setItems((prev) =>
      prev.map((it) =>
        it.id === activeItem.id ? { ...it, archived: true } : it
      )
    )
    if (fallback) setSelectedId(fallback.id)
    if (mobile) setMobileScreen("list")
  }

  const updateActive = (
    updater: (it: InboxItem) => InboxItem,
    activityText?: string
  ) => {
    if (!activeItem) return
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== activeItem.id) return it
        const next = updater(it)
        if (!activityText) return next
        return {
          ...next,
          activity: [
            ...next.activity,
            { id: `act-${Date.now()}`, text: activityText, time: "Just now" },
          ],
        }
      })
    )
  }

  const toggleLabel = (label: string) => {
    if (!activeItem) return
    const has = activeItem.labels.includes(label)
    updateActive(
      (it) => ({
        ...it,
        labels: has
          ? it.labels.filter((l) => l !== label)
          : [...it.labels, label],
      }),
      has ? `Removed label ${label}` : `Labelled ${label}`
    )
  }

  const renderListPane = () => (
    <div className="flex h-full min-h-0 flex-col bg-background">
      {/* List header */}
      <div className="shrink-0 space-y-2.5 border-b border-border px-3.5 pt-3 pb-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[14px] font-semibold text-foreground">
            {rail === "inbox"
              ? "Inbox"
              : rail === "people"
                ? "Team threads"
                : "Rule alerts"}
          </h2>
          <span className="inline-flex h-5 min-w-6 items-center justify-center rounded-full bg-muted px-1.5 text-[11px] font-medium text-muted-foreground tabular-nums">
            {visibleItems.length}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <input
              type="text"
              aria-label="Search inbox"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 w-full rounded-md border border-border bg-background px-2.5 text-[13px] text-foreground outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
            />
          </div>
          <div className="relative shrink-0" data-shell5-menu>
            <button
              type="button"
              aria-expanded={filterOpen}
              onClick={() => setFilterOpen((o) => !o)}
              className="inline-flex h-8 min-w-[66px] cursor-pointer items-center justify-between gap-1.5 rounded-md border border-border bg-background px-2.5 text-[13px] text-foreground transition-colors hover:bg-accent"
            >
              <span>{filterMode}</span>
              <ChevronDown className="size-3.5 text-muted-foreground" />
            </button>
            {filterOpen && (
              <div className="absolute top-[calc(100%+4px)] right-0 z-40 w-32 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg">
                {(["All", "Unread"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setFilterMode(mode)
                      setFilterOpen(false)
                    }}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors hover:bg-accent",
                      filterMode === mode && "bg-accent/70 font-medium"
                    )}
                  >
                    <span>{mode}</span>
                    {filterMode === mode && <Check className="size-3.5" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Scrollable thread list */}
      <div
        role="listbox"
        tabIndex={0}
        aria-label="Inbox items"
        onKeyDown={handleListKeyDown}
        className="flex-1 space-y-0.5 overflow-y-auto p-2 outline-none"
      >
        {visibleItems.length === 0 ? (
          <div className="flex h-36 flex-col items-center justify-center gap-2 text-center text-xs text-muted-foreground">
            <Search className="size-4 opacity-50" />
            <span>No matching threads</span>
            {(search || filterMode !== "All" || items.some((i) => i.archived)) && (
              <button
                type="button"
                onClick={() => {
                  setSearch("")
                  setFilterMode("All")
                  setItems(INITIAL_ITEMS)
                }}
                className="cursor-pointer rounded-md border border-border px-2.5 py-1 text-foreground hover:bg-accent"
              >
                Reset list
              </button>
            )}
          </div>
        ) : (
          visibleItems.map((item) => {
            const selected = activeItem?.id === item.id
            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => selectItem(item.id)}
                className={cn(
                  "flex w-full cursor-pointer items-start gap-2.5 rounded-lg px-2.5 py-2.5 text-left transition-colors",
                  selected
                    ? "bg-muted/85 text-foreground"
                    : "hover:bg-accent/55"
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                    item.avatarTone
                  )}
                >
                  {item.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-1.5 truncate text-[13px] font-semibold text-foreground">
                      {item.unread && (
                        <span className="size-1.5 shrink-0 rounded-full bg-blue-500" />
                      )}
                      <span className="truncate">{item.title}</span>
                    </span>
                    <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
                      {item.time}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[12px] text-muted-foreground">
                    {item.snippet}
                  </p>
                </div>
              </button>
            )
          })
        )}
      </div>
    </div>
  )

  const renderDetailPane = () => {
    if (!activeItem) {
      return (
        <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
          Select a thread to inspect
        </div>
      )
    }

    return (
      <div className="flex h-full min-h-0 flex-col bg-background">
        {/* Detail header */}
        <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border px-5">
          <div className="flex min-w-0 items-center gap-2">
            {mobile && (
              <button
                type="button"
                aria-label="Back to inbox"
                onClick={() => setMobileScreen("list")}
                className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <ArrowLeft className="size-4" />
              </button>
            )}
            <h2 className="truncate text-[14.5px] font-semibold text-foreground">
              {activeItem.title}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {mobile && (
              <button
                type="button"
                aria-label="Toggle inspector"
                onClick={() => setMobileInspectorOpen((o) => !o)}
                className={cn(
                  "inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground",
                  mobileInspectorOpen && "bg-accent text-foreground"
                )}
              >
                <PanelRight className="size-4" />
              </button>
            )}
            <button
              type="button"
              title="Archive"
              aria-label="Archive thread"
              onClick={archiveActive}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-foreground/80 transition-colors hover:bg-accent hover:text-foreground"
            >
              <Archive className="size-4" />
            </button>
            <button
              type="button"
              title={activeItem.starred ? "Unstar" : "Star"}
              aria-label="Star thread"
              onClick={toggleStar}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-foreground/80 transition-colors hover:bg-accent hover:text-foreground"
            >
              <Star
                className={cn(
                  "size-4",
                  activeItem.starred && "fill-amber-400 text-amber-500"
                )}
              />
            </button>
            <div className="relative" data-shell5-menu>
              <button
                type="button"
                aria-label="More actions"
                aria-expanded={moreOpen}
                onClick={() => setMoreOpen((o) => !o)}
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-foreground/80 transition-colors hover:bg-accent hover:text-foreground"
              >
                <MoreHorizontal className="size-4" />
              </button>
              {moreOpen && (
                <div className="absolute top-[calc(100%+4px)] right-0 z-40 w-40 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg">
                  <button
                    type="button"
                    onClick={() => {
                      updateActive((it) => ({ ...it, unread: !it.unread }))
                      setMoreOpen(false)
                    }}
                    className="flex w-full cursor-pointer rounded-md px-2.5 py-1.5 text-left text-xs hover:bg-accent"
                  >
                    Mark as {activeItem.unread ? "read" : "unread"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updateActive(
                        (it) => ({ ...it, status: "Resolved" }),
                        "Status set to Resolved"
                      )
                      setMoreOpen(false)
                    }}
                    className="flex w-full cursor-pointer rounded-md px-2.5 py-1.5 text-left text-xs hover:bg-accent"
                  >
                    Mark resolved
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setItems(INITIAL_ITEMS)
                      setMoreOpen(false)
                    }}
                    className="flex w-full cursor-pointer rounded-md px-2.5 py-1.5 text-left text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
                  >
                    Reset demo data
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Detail body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Sender */}
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "inline-flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                activeItem.avatarTone
              )}
            >
              {activeItem.initials}
            </span>
            <div className="min-w-0">
              <div className="text-[13.5px] font-semibold text-foreground">
                {activeItem.sender}
              </div>
              <div className="text-xs text-muted-foreground">
                Shared with the workspace · {activeItem.time} ago
              </div>
            </div>
          </div>

          {/* Summary */}
          <section className="space-y-1.5">
            <h3 className="text-[13.5px] font-semibold text-foreground">
              Summary
            </h3>
            <p className="text-[13.5px] leading-6 text-muted-foreground">
              {activeItem.summary}
            </p>
          </section>

          {/* Next steps */}
          <section className="space-y-2.5">
            <h3 className="text-[13.5px] font-semibold text-foreground">
              Next steps
            </h3>
            <ul className="space-y-2">
              {activeItem.steps.map((step) => (
                <li key={step.id}>
                  <button
                    type="button"
                    onClick={() => toggleStep(step.id)}
                    className="group flex w-full cursor-pointer items-center gap-2.5 text-left text-[13.5px]"
                  >
                    <span
                      className={cn(
                        "inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors",
                        step.done
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-background group-hover:border-foreground/50"
                      )}
                    >
                      {step.done && <Check className="size-3 stroke-[2.5]" />}
                    </span>
                    <span
                      className={cn(
                        "transition-colors",
                        step.done
                          ? "text-muted-foreground line-through"
                          : "text-foreground"
                      )}
                    >
                      {step.text}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          {/* Activity timeline */}
          <section className="space-y-2.5">
            <h3 className="text-[13.5px] font-semibold text-foreground">
              Activity
            </h3>
            <ol className="relative ml-1.5 space-y-4 border-l border-border pl-4">
              {activeItem.activity.map((entry, idx) => {
                const isLatest = idx === activeItem.activity.length - 1
                return (
                  <li key={entry.id} className="relative">
                    <span
                      className={cn(
                        "absolute top-1.5 -left-[20.5px] size-2 rounded-full ring-2 ring-background",
                        isLatest ? "bg-foreground" : "bg-muted-foreground/35"
                      )}
                    />
                    <div className="text-[13px] font-medium text-foreground">
                      {entry.text}
                    </div>
                    <div className="mt-0.5 text-[11.5px] text-muted-foreground">
                      {entry.time}
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>
        </div>
      </div>
    )
  }

  const renderInspectorPane = () => (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-border px-4">
        <h2 className="text-[14px] font-semibold text-foreground">Inspector</h2>
        {mobile && (
          <button
            type="button"
            aria-label="Close inspector"
            onClick={() => setMobileInspectorOpen(false)}
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {activeItem ? (
        <div className="flex-1 divide-y divide-border overflow-y-auto px-4">
          {/* Assignee */}
          <div className="relative py-4" data-shell5-menu>
            <div className="text-[12px] text-muted-foreground">Assignee</div>
            <button
              type="button"
              onClick={() =>
                setInspectorMenu(inspectorMenu === "assignee" ? null : "assignee")
              }
              className="mt-1 inline-flex w-full cursor-pointer items-center justify-between rounded-md py-0.5 text-left text-[13.5px] font-medium text-foreground transition-colors hover:text-foreground/80"
            >
              <span>{activeItem.assignee}</span>
              <ChevronDown className="size-3.5 text-muted-foreground opacity-60" />
            </button>
            {inspectorMenu === "assignee" && (
              <div className="mt-1.5 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md">
                {ALL_ASSIGNEES.map((person) => (
                  <button
                    key={person}
                    type="button"
                    onClick={() => {
                      updateActive(
                        (it) => ({ ...it, assignee: person }),
                        `Assigned to ${person}`
                      )
                      setInspectorMenu(null)
                    }}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-left text-xs hover:bg-accent",
                      activeItem.assignee === person && "bg-accent/70 font-medium"
                    )}
                  >
                    <span>{person}</span>
                    {activeItem.assignee === person && <Check className="size-3" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Labels */}
          <div className="relative py-4" data-shell5-menu>
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-muted-foreground">Labels</span>
              <button
                type="button"
                onClick={() =>
                  setInspectorMenu(inspectorMenu === "labels" ? null : "labels")
                }
                className="cursor-pointer text-[11px] text-muted-foreground hover:text-foreground"
              >
                {inspectorMenu === "labels" ? "Done" : "Edit"}
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {activeItem.labels.length > 0 ? (
                activeItem.labels.map((label) => (
                  <span
                    key={label}
                    className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-[12px] font-medium text-foreground"
                  >
                    {label}
                  </span>
                ))
              ) : (
                <span className="text-xs text-muted-foreground">None</span>
              )}
            </div>
            {inspectorMenu === "labels" && (
              <div className="mt-2 flex flex-wrap gap-1 rounded-lg border border-border bg-popover p-1.5 shadow-sm">
                {ALL_LABELS.map((label) => {
                  const on = activeItem.labels.includes(label)
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => toggleLabel(label)}
                      className={cn(
                        "cursor-pointer rounded-md border px-2 py-0.5 text-[11.5px] transition-colors",
                        on
                          ? "border-foreground bg-foreground text-background"
                          : "border-border text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {label}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Status */}
          <div className="relative py-4" data-shell5-menu>
            <div className="text-[12px] text-muted-foreground">Status</div>
            <button
              type="button"
              onClick={() =>
                setInspectorMenu(inspectorMenu === "status" ? null : "status")
              }
              className="mt-1 inline-flex w-full cursor-pointer items-center justify-between rounded-md py-0.5 text-left text-[13.5px] font-medium text-foreground transition-colors hover:text-foreground/80"
            >
              <span>{activeItem.status}</span>
              <ChevronDown className="size-3.5 text-muted-foreground opacity-60" />
            </button>
            {inspectorMenu === "status" && (
              <div className="mt-1.5 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md">
                {ALL_STATUSES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      updateActive(
                        (it) => ({ ...it, status: st }),
                        `Status set to ${st}`
                      )
                      setInspectorMenu(null)
                    }}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-left text-xs hover:bg-accent",
                      activeItem.status === st && "bg-accent/70 font-medium"
                    )}
                  >
                    <span>{st}</span>
                    {activeItem.status === st && <Check className="size-3" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  )

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <VariantTabs
          items={VIEWS}
          value={view}
          onChange={(v) => {
            setView(v)
            setMobileScreen("list")
            setMobileInspectorOpen(false)
            setMobileNavOpen(false)
          }}
        />
      </div>

      <div
        className={cn(
          "relative isolate h-[560px] w-full overflow-hidden rounded-xl border bg-background text-foreground",
          draggingHandle && "select-none"
        )}
      >
        <div className={cn("h-full", mobile && "bg-muted/40")}>
          {mobile ? (
            <div className="relative mx-auto flex h-full w-[390px] max-w-full flex-col overflow-hidden border-x bg-background shadow-sm">
              {/* Mobile top bar */}
              <header className="flex h-12 shrink-0 items-center justify-between border-b border-border px-4">
                <div className="flex items-center gap-2 font-semibold">
                  <CartBrandIcon className="size-4" />
                  <span className="text-sm">ShadcnStore</span>
                </div>
                <button
                  type="button"
                  aria-label="Open navigation"
                  onClick={() => setMobileNavOpen(true)}
                  className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-foreground hover:bg-accent"
                >
                  <Menu className="size-4" />
                </button>
              </header>

              <div className="relative min-h-0 flex-1">
                {mobileScreen === "list" ? renderListPane() : renderDetailPane()}

                {/* Mobile Inspector overlay */}
                {mobileInspectorOpen && (
                  <>
                    <div
                      aria-hidden
                      onClick={() => setMobileInspectorOpen(false)}
                      className="absolute inset-0 z-30 bg-black/35"
                    />
                    <div className="absolute inset-y-0 right-0 z-40 w-64 border-l border-border bg-background shadow-xl">
                      {renderInspectorPane()}
                    </div>
                  </>
                )}
              </div>

              {/* Mobile Nav drawer */}
              {mobileNavOpen && (
                <>
                  <div
                    aria-hidden
                    onClick={() => setMobileNavOpen(false)}
                    className="absolute inset-0 z-40 bg-black/40"
                  />
                  <div className="absolute inset-y-0 left-0 z-50 flex w-56 flex-col border-r border-border bg-background p-3 shadow-xl">
                    <div className="mb-3 flex items-center justify-between px-1">
                      <span className="text-xs font-semibold text-muted-foreground uppercase">
                        Navigation
                      </span>
                      <button
                        type="button"
                        onClick={() => setMobileNavOpen(false)}
                        className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md hover:bg-accent"
                      >
                        <X className="size-4" />
                      </button>
                    </div>
                    {(
                      [
                        { id: "inbox", label: "Inbox", icon: Inbox },
                        { id: "people", label: "Team", icon: Users },
                        { id: "settings", label: "Settings", icon: Settings },
                      ] as const
                    ).map((nav) => (
                      <button
                        key={nav.id}
                        type="button"
                        onClick={() => {
                          setRail(nav.id)
                          setMobileNavOpen(false)
                        }}
                        className={cn(
                          "flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium",
                          rail === nav.id
                            ? "bg-muted text-foreground"
                            : "text-muted-foreground hover:bg-accent hover:text-foreground"
                        )}
                      >
                        <nav.icon className="size-4" />
                        <span>{nav.label}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          ) : (
            /* Desktop 4-Column Shell: 48px Icon Rail + 3 Resizable Panes */
            <div className="flex h-full w-full">
              {/* Left 48px Icon Rail */}
              <aside
                aria-label="Primary rail"
                className="flex w-12 shrink-0 flex-col items-center gap-2 border-r border-border bg-background py-3"
              >
                <button
                  type="button"
                  title="ShadcnStore"
                  onClick={() => setRail("inbox")}
                  className="mb-2 inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-foreground transition-colors hover:bg-accent"
                >
                  <CartBrandIcon className="size-5" />
                </button>
                {(
                  [
                    { id: "inbox", label: "Inbox", icon: Inbox },
                    { id: "people", label: "Team", icon: Users },
                    { id: "settings", label: "Settings", icon: Settings },
                  ] as const
                ).map((item) => {
                  const active = rail === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={item.label}
                      aria-label={item.label}
                      aria-pressed={active}
                      onClick={() => setRail(item.id)}
                      className={cn(
                        "inline-flex size-8 cursor-pointer items-center justify-center rounded-lg transition-colors",
                        active
                          ? "bg-muted text-foreground"
                          : "text-muted-foreground hover:bg-accent hover:text-foreground"
                      )}
                    >
                      <item.icon className="size-4" />
                    </button>
                  )
                })}
              </aside>

              {/* Resizable 3-Pane Area */}
              <div ref={panesRef} className="flex min-w-0 flex-1">
                {/* Pane 1: Inbox List */}
                <div
                  style={{ width: `${listPct}%` }}
                  className="h-full min-w-0 shrink-0"
                >
                  {renderListPane()}
                </div>

                {/* Resize Handle 1 */}
                <div
                  role="separator"
                  aria-orientation="vertical"
                  aria-label="Resize list and detail panes"
                  onPointerDown={(e) => {
                    e.preventDefault()
                    setDraggingHandle("left")
                  }}
                  onDoubleClick={() => setListPct(27.5)}
                  className={cn(
                    "group relative flex w-px shrink-0 cursor-col-resize items-center justify-center bg-border transition-colors hover:bg-foreground/30",
                    draggingHandle === "left" && "bg-foreground/45"
                  )}
                >
                  <span className="absolute inset-y-0 -inset-x-1.5 z-10" />
                  <span
                    className={cn(
                      "z-20 h-7 w-[3px] rounded-full bg-border transition-colors group-hover:bg-muted-foreground",
                      draggingHandle === "left" && "bg-foreground"
                    )}
                  />
                </div>

                {/* Pane 2: Detail */}
                <div className="h-full min-w-0 flex-1">
                  {renderDetailPane()}
                </div>

                {/* Resize Handle 2 */}
                <div
                  role="separator"
                  aria-orientation="vertical"
                  aria-label="Resize detail and inspector panes"
                  onPointerDown={(e) => {
                    e.preventDefault()
                    setDraggingHandle("right")
                  }}
                  onDoubleClick={() => setInspectorPct(24.5)}
                  className={cn(
                    "group relative flex w-px shrink-0 cursor-col-resize items-center justify-center bg-border transition-colors hover:bg-foreground/30",
                    draggingHandle === "right" && "bg-foreground/45"
                  )}
                >
                  <span className="absolute inset-y-0 -inset-x-1.5 z-10" />
                  <span
                    className={cn(
                      "z-20 h-7 w-[3px] rounded-full bg-border transition-colors group-hover:bg-muted-foreground",
                      draggingHandle === "right" && "bg-foreground"
                    )}
                  />
                </div>

                {/* Pane 3: Inspector */}
                <div
                  style={{ width: `${inspectorPct}%` }}
                  className="h-full min-w-0 shrink-0"
                >
                  {renderInspectorPane()}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
