// 自建仿制：参考 https://www.boardui.com/templates/calendar，不是原作代码
import { useMemo, useState } from "react"
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns"
import {
  Bell,
  Calendar as CalendarIcon,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Clock,
  CornerDownLeft,
  FolderKanban,
  Globe,
  Headphones,
  Home,
  Image as ImageIcon,
  Inbox,
  Landmark,
  Megaphone,
  MessageSquare,
  Moon,
  PanelLeft,
  Plus,
  Search,
  Settings,
  Smile,
  Sparkles,
  Sun,
  Trash2,
  UserPlus,
  Video,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  BOARD_COLOR_STYLES,
  BOARD_NOTIFICATIONS,
  INITIAL_BOARD_EVENTS,
  type BoardCalendarEvent,
  type BoardEventColor,
} from "./data"

const NAV_ITEMS = [
  { key: "home", label: "Home", icon: Home, badge: "152" },
  { key: "board", label: "Project board", icon: FolderKanban },
  { key: "marketing", label: "Marketing", icon: Megaphone },
  { key: "calendar", label: "Calendar", icon: CalendarIcon },
  { key: "finance", label: "Finance", icon: Landmark },
  { key: "medical", label: "Medical Report", icon: Sparkles },
  { key: "chat", label: "AI Chat", icon: MessageSquare },
  { key: "image", label: "AI Image Generation", icon: ImageIcon },
  { key: "profile", label: "Profile", icon: Smile },
] as const

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

export default function BoardUICalendarTemplateDemo() {
  const [currentMonth, setCurrentMonth] = useState(() => new Date(2026, 7, 1)) // August 2026
  const [events, setEvents] = useState<BoardCalendarEvent[]>(INITIAL_BOARD_EVENTS)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [activeNav, setActiveNav] = useState<string>("calendar")
  const [frameDark, setFrameDark] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  // Popovers & modals (all in-frame absolute)
  const [selectedEvent, setSelectedEvent] = useState<BoardCalendarEvent | null>(null)
  const [moreDayKey, setMoreDayKey] = useState<string | null>(null)
  const [newEventOpen, setNewEventOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [inboxOpen, setInboxOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(5)
  const [joinedId, setJoinedId] = useState<string | null>(null)

  // New event form state
  const [draftTitle, setDraftTitle] = useState("")
  const [draftDate, setDraftDate] = useState("2026-08-12")
  const [draftStart, setDraftStart] = useState("10:00")
  const [draftEnd, setDraftEnd] = useState("11:00")
  const [draftAllDay, setDraftAllDay] = useState(false)
  const [draftColor, setDraftColor] = useState<BoardEventColor>("blue")

  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 0 })
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 0 })
    return eachDayOfInterval({ start, end })
  }, [currentMonth])

  const eventsByDate = useMemo(() => {
    const map = new Map<string, BoardCalendarEvent[]>()
    const q = searchQuery.trim().toLowerCase()
    for (const ev of events) {
      if (q && !ev.title.toLowerCase().includes(q)) continue
      const list = map.get(ev.date) ?? []
      list.push(ev)
      map.set(ev.date, list)
    }
    for (const list of map.values()) {
      list.sort((a, b) => (a.startTime ?? "").localeCompare(b.startTime ?? ""))
    }
    return map
  }, [events, searchQuery])

  const openNewEventModal = (prefillDate?: string) => {
    setSelectedEvent(null)
    setMoreDayKey(null)
    setNotifOpen(false)
    setInboxOpen(false)
    setDraftTitle("")
    setDraftDate(prefillDate ?? format(currentMonth, "yyyy-MM-12"))
    setDraftStart("10:00")
    setDraftEnd("11:00")
    setDraftAllDay(false)
    setDraftColor("blue")
    setNewEventOpen(true)
  }

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault()
    const title = draftTitle.trim()
    if (!title) return
    const created: BoardCalendarEvent = {
      id: `b-${Date.now()}`,
      title,
      date: draftDate,
      startTime: draftAllDay ? undefined : draftStart,
      endTime: draftAllDay ? undefined : draftEnd,
      durationLabel: draftAllDay ? "All day" : "1h",
      color: draftColor,
      meetingCode: draftAllDay ? undefined : "brd-new-420",
      timezone: "GMT-8 Amsterdam",
      reminder: "30m before",
      participants: [
        {
          initial: "M",
          email: "hi@mertcan.works",
          bg: "bg-zinc-200 dark:bg-zinc-700",
          text: "text-zinc-700 dark:text-zinc-200",
        },
      ],
    }
    setEvents((prev) => [...prev, created])
    setNewEventOpen(false)
    setSelectedEvent(created)
  }

  const handleDeleteEvent = (id: string) => {
    setEvents((prev) => prev.filter((ev) => ev.id !== id))
    if (selectedEvent?.id === id) setSelectedEvent(null)
  }

  const monthLabel = format(currentMonth, "MMMM yyyy")

  return (
    <div
      className={cn(
        "relative h-[560px] w-full overflow-hidden rounded-xl border bg-background text-foreground select-none",
        frameDark && "dark"
      )}
    >
      <div className="flex h-full w-full bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
        {/* Left Admin Sidebar */}
        <aside
          className={cn(
            "flex h-full shrink-0 flex-col border-r border-zinc-200/80 bg-[#f7f7f9] p-2.5 transition-[width] duration-200 dark:border-zinc-800 dark:bg-zinc-900/90",
            sidebarOpen ? "w-[214px]" : "w-[58px]"
          )}
        >
          {/* User / Workspace Header */}
          <div className="mb-2.5 flex items-center justify-between gap-1.5 px-1">
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-zinc-200/90 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                M
              </div>
              {sidebarOpen && (
                <div className="flex min-w-0 items-center gap-1">
                  <span className="truncate text-[13px] font-medium text-zinc-900 dark:text-zinc-100">
                    Mertcan Esmergul
                  </span>
                  <ChevronsUpDown className="size-3 shrink-0 text-zinc-400" />
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
              className="flex size-6 shrink-0 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-200/70 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <PanelLeft className="size-3.5" />
            </button>
          </div>

          {/* Quick Search */}
          {sidebarOpen ? (
            <div className="mb-2.5 flex items-center gap-1.5 rounded-lg bg-zinc-200/65 px-2.5 py-1.5 dark:bg-zinc-800/80">
              <Search className="size-3.5 shrink-0 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Quick Search"
                className="w-full min-w-0 bg-transparent text-xs text-zinc-800 outline-none placeholder:text-zinc-500 dark:text-zinc-100 dark:placeholder:text-zinc-400"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-zinc-400 hover:text-zinc-600"
                >
                  <X className="size-3" />
                </button>
              ) : (
                <span className="rounded bg-zinc-300/70 px-1 py-0.5 text-[10px] font-medium text-zinc-500 dark:bg-zinc-700 dark:text-zinc-300">
                  ⌘L
                </span>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="mx-auto mb-2.5 flex size-8 items-center justify-center rounded-lg bg-zinc-200/65 text-zinc-500 hover:bg-zinc-200 dark:bg-zinc-800"
              title="Quick Search"
            >
              <Search className="size-3.5" />
            </button>
          )}

          {/* Nav List */}
          <nav className="flex-1 space-y-0.5 overflow-y-auto pr-0.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const isActive = activeNav === item.key
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveNav(item.key)}
                  title={!sidebarOpen ? item.label : undefined}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-[12.5px] transition-colors",
                    isActive
                      ? "bg-[#1a73f7] font-medium text-white shadow-xs"
                      : "text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100",
                    !sidebarOpen && "justify-center px-0"
                  )}
                >
                  <Icon className="size-3.5 shrink-0" />
                  {sidebarOpen && <span className="flex-1 truncate">{item.label}</span>}
                  {sidebarOpen && "badge" in item && item.badge && (
                    <span
                      className={cn(
                        "rounded-md px-1.5 py-0.5 text-[10px] font-medium",
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-zinc-200/80 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>

          {/* Bottom Controls */}
          <div className="mt-2 space-y-1.5 border-t border-zinc-200/70 pt-2 dark:border-zinc-800">
            {sidebarOpen ? (
              <div className="inline-flex items-center gap-0.5 rounded-full border border-zinc-200/80 bg-white p-0.5 dark:border-zinc-700 dark:bg-zinc-800">
                <button
                  type="button"
                  onClick={() => setFrameDark(false)}
                  aria-label="Light theme"
                  className={cn(
                    "flex size-6 items-center justify-center rounded-full transition-colors",
                    !frameDark
                      ? "bg-zinc-100 text-zinc-900 shadow-2xs"
                      : "text-zinc-400 hover:text-zinc-200"
                  )}
                >
                  <Sun className="size-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setFrameDark(true)}
                  aria-label="Dark theme"
                  className={cn(
                    "flex size-6 items-center justify-center rounded-full transition-colors",
                    frameDark
                      ? "bg-zinc-700 text-white shadow-2xs"
                      : "text-zinc-400 hover:text-zinc-700"
                  )}
                >
                  <Moon className="size-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setFrameDark((v) => !v)}
                className="mx-auto flex size-7 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                title="Toggle theme"
              >
                {frameDark ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
              </button>
            )}

            {sidebarOpen && (
              <div className="space-y-0.5 text-[12px] text-zinc-600 dark:text-zinc-400">
                <button
                  type="button"
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1 hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
                >
                  <Headphones className="size-3.5" />
                  <span>Support</span>
                </button>
                <button
                  type="button"
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1 hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
                >
                  <Settings className="size-3.5" />
                  <span>Settings</span>
                </button>
              </div>
            )}

            {/* Team Footer Card */}
            <div
              className={cn(
                "flex items-center gap-2 rounded-xl border border-zinc-200/70 bg-white/90 p-1.5 dark:border-zinc-800 dark:bg-zinc-950",
                !sidebarOpen && "justify-center p-1"
              )}
            >
              <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#1a73f7] text-xs font-bold text-white">
                b
              </div>
              {sidebarOpen && (
                <>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[11.5px] font-semibold leading-tight text-zinc-900 dark:text-zinc-100">
                      Board team
                    </div>
                    <div className="truncate text-[10.5px] text-zinc-500 dark:text-zinc-400">
                      hi@boardui.com
                    </div>
                  </div>
                  <ChevronDown className="size-3.5 shrink-0 text-zinc-400" />
                </>
              )}
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="relative flex min-w-0 flex-1 flex-col bg-white dark:bg-zinc-950">
          {/* Breadcrumb Strip */}
          <div className="flex items-center justify-between px-4 pt-2.5 pb-1">
            <div className="flex items-center gap-1.5 text-[11.5px] text-zinc-500 dark:text-zinc-400">
              <span className="flex size-4 items-center justify-center rounded-full bg-[#1a73f7] text-[9px] font-bold text-white">
                B
              </span>
              <span>Board team</span>
              <span className="text-zinc-300 dark:text-zinc-700">›</span>
              <span className="flex size-4 items-center justify-center rounded-full bg-zinc-200 text-[9px] font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                M
              </span>
              <span>Mertcan</span>
              <span className="text-zinc-300 dark:text-zinc-700">›</span>
              <CalendarIcon className="size-3 text-zinc-600 dark:text-zinc-300" />
              <span className="font-medium text-zinc-800 dark:text-zinc-200">
                {activeNav === "calendar"
                  ? "Calendar"
                  : NAV_ITEMS.find((n) => n.key === activeNav)?.label ?? "Calendar"}
              </span>
            </div>
            {activeNav !== "calendar" && (
              <button
                type="button"
                onClick={() => setActiveNav("calendar")}
                className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-600 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300"
              >
                Back to Calendar
              </button>
            )}
          </div>

          {/* Header Bar */}
          <header className="flex items-center justify-between gap-3 px-4 pb-2.5">
            <h2 className="text-[17px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              {monthLabel}
            </h2>

            <div className="flex items-center gap-2">
              {/* Notifications */}
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v)
                  setInboxOpen(false)
                  setSelectedEvent(null)
                }}
                className="relative flex size-8 items-center justify-center rounded-xl border border-zinc-200/90 bg-white text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                aria-label="Notifications"
              >
                <Bell className="size-3.5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Inbox */}
              <button
                type="button"
                onClick={() => {
                  setInboxOpen((v) => !v)
                  setNotifOpen(false)
                  setSelectedEvent(null)
                }}
                className="flex size-8 items-center justify-center rounded-xl border border-zinc-200/90 bg-white text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                aria-label="Inbox"
              >
                <Inbox className="size-3.5" />
              </button>

              {/* Month Switcher Pill */}
              <div className="flex h-8 items-center rounded-xl border border-zinc-200/90 bg-white px-1 dark:border-zinc-800 dark:bg-zinc-900">
                <button
                  type="button"
                  onClick={() => setCurrentMonth((m) => subMonths(m, 1))}
                  className="flex size-6 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentMonth(new Date(2026, 7, 1))}
                  className="min-w-[116px] px-2 text-center text-xs font-medium text-zinc-800 hover:text-blue-600 dark:text-zinc-200"
                  title="Jump to August 2026"
                >
                  {monthLabel}
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
                  className="flex size-6 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  aria-label="Next month"
                >
                  <ChevronRight className="size-3.5" />
                </button>
              </div>

              {/* + New Event CTA */}
              <button
                type="button"
                onClick={() => openNewEventModal()}
                className="flex h-8 items-center gap-1.5 rounded-xl bg-[#1a73f7] px-3 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[#1564db]"
              >
                <Plus className="size-3.5" />
                <span>New event</span>
              </button>
            </div>
          </header>

          {/* Rounded Gray Calendar Tray */}
          <div className="mx-4 mb-3 flex min-h-0 flex-1 flex-col rounded-2xl bg-[#f3f4f6] p-2 dark:bg-zinc-900/75">
            {/* Weekday Labels */}
            <div className="grid grid-cols-7 gap-1.5 pb-1.5">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="text-center text-[11px] font-medium text-zinc-500 dark:text-zinc-400"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Rounded White Day Cells Grid */}
            <div className="grid min-h-0 flex-1 auto-rows-[minmax(108px,1fr)] grid-cols-7 gap-1.5 overflow-y-auto pr-0.5">
              {calendarDays.map((day) => {
                const dateKey = format(day, "yyyy-MM-dd")
                const inMonth = isSameMonth(day, currentMonth)
                const dayEvents = eventsByDate.get(dateKey) ?? []
                const maxVisible = 4
                const overflowCount = Math.max(0, dayEvents.length - maxVisible)
                const visibleEvents = dayEvents.slice(0, maxVisible)

                return (
                  <div
                    key={dateKey}
                    onClick={() => {
                      setSelectedEvent(null)
                      setMoreDayKey(null)
                    }}
                    onDoubleClick={() => openNewEventModal(dateKey)}
                    className={cn(
                      "group flex flex-col justify-between rounded-xl p-1.5 transition-shadow",
                      inMonth
                        ? "bg-white hover:ring-1 hover:ring-zinc-300/90 dark:bg-zinc-950 dark:hover:ring-zinc-700"
                        : "bg-[#e6e7ea]/80 text-zinc-400 dark:bg-zinc-800/45 dark:text-zinc-500"
                    )}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span
                          className={cn(
                            "block text-[11.5px] leading-none font-medium",
                            inMonth
                              ? "text-zinc-800 dark:text-zinc-200"
                              : "text-zinc-500 dark:text-zinc-500"
                          )}
                        >
                          {format(day, "d")}
                        </span>
                        {overflowCount > 0 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setSelectedEvent(null)
                              setMoreDayKey(dateKey)
                            }}
                            className="mt-0.5 text-[10px] font-medium text-zinc-500 hover:text-blue-600 dark:text-zinc-400 dark:hover:text-blue-400"
                          >
                            +{overflowCount} more
                          </button>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          openNewEventModal(dateKey)
                        }}
                        title="Add event on this day"
                        className="flex size-4 items-center justify-center rounded text-zinc-400 opacity-0 transition-opacity hover:bg-zinc-100 hover:text-zinc-700 group-hover:opacity-100 dark:hover:bg-zinc-800"
                      >
                        <Plus className="size-3" />
                      </button>
                    </div>

                    {/* Bottom-aligned Pastel Pills */}
                    <div className="mt-1 flex flex-col gap-[2px]">
                      {visibleEvents.map((ev) => {
                        const style = BOARD_COLOR_STYLES[ev.color]
                        const isSelected = selectedEvent?.id === ev.id
                        return (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setMoreDayKey(null)
                              setNotifOpen(false)
                              setInboxOpen(false)
                              setSelectedEvent(ev)
                            }}
                            className={cn(
                              "flex w-full items-center justify-between gap-1 rounded-[5px] px-1.5 py-[1.5px] text-left text-[10px] leading-tight font-medium transition-all",
                              style.pill,
                              isSelected && "ring-2 ring-blue-500/70"
                            )}
                          >
                            <span className="truncate">{ev.title}</span>
                            {ev.startTime && (
                              <span className={cn("shrink-0 tabular-nums text-[9.5px]", style.time)}>
                                {ev.startTime}
                              </span>
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Notifications Dropdown (in-frame) */}
          {notifOpen && (
            <div className="absolute top-14 right-4 z-30 w-72 rounded-2xl border border-zinc-200/90 bg-white p-3 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold">Notifications</span>
                <button
                  type="button"
                  onClick={() => setUnreadCount(0)}
                  className="text-[11px] font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  Mark all read
                </button>
              </div>
              <div className="space-y-1.5">
                {BOARD_NOTIFICATIONS.map((n) => (
                  <div
                    key={n.id}
                    className="flex items-start gap-2 rounded-lg p-1.5 text-xs hover:bg-zinc-50 dark:hover:bg-zinc-800/70"
                  >
                    <span
                      className={cn(
                        "mt-1 size-1.5 shrink-0 rounded-full",
                        unreadCount > 0 ? "bg-blue-500" : "bg-zinc-300"
                      )}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-zinc-800 dark:text-zinc-200">{n.title}</div>
                      <div className="text-[10.5px] text-zinc-400">{n.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Inbox Dropdown (in-frame) */}
          {inboxOpen && (
            <div className="absolute top-14 right-4 z-30 w-64 rounded-2xl border border-zinc-200/90 bg-white p-3 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold">Calendar Invites</span>
                <button
                  type="button"
                  onClick={() => setInboxOpen(false)}
                  className="text-zinc-400 hover:text-zinc-600"
                >
                  <X className="size-3.5" />
                </button>
              </div>
              <div className="rounded-xl bg-zinc-50 p-2.5 text-xs dark:bg-zinc-800/70">
                <div className="font-medium text-zinc-900 dark:text-zinc-100">Q3 Design Review</div>
                <div className="mt-0.5 text-[11px] text-zinc-500">Aug 25 · 14:00 – 15:00</div>
                <div className="mt-2 flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEvents((prev) => [
                        ...prev,
                        {
                          id: `b-inv-${Date.now()}`,
                          title: "Q3 Design Review",
                          date: "2026-08-25",
                          startTime: "14:00",
                          endTime: "15:00",
                          durationLabel: "1h",
                          color: "blue",
                          meetingCode: "q3d-rev-100",
                          timezone: "GMT-8 Amsterdam",
                          reminder: "30m before",
                        },
                      ])
                      setInboxOpen(false)
                    }}
                    className="flex-1 rounded-lg bg-[#1a73f7] py-1 text-[11px] font-medium text-white hover:bg-[#1564db]"
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => setInboxOpen(false)}
                    className="flex-1 rounded-lg border border-zinc-200 bg-white py-1 text-[11px] font-medium text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                  >
                    Decline
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Event Detail Card Popover (BoardUI style, in-frame) */}
          {selectedEvent && (
            <div
              className="absolute inset-0 z-30 flex items-center justify-center bg-black/15 p-4 backdrop-blur-[1px]"
              onClick={() => setSelectedEvent(null)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-[310px] rounded-2xl border border-zinc-200/90 bg-white p-2.5 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
              >
                {/* Header Box */}
                <div className="flex items-start justify-between rounded-xl bg-zinc-100/90 px-3 py-2.5 dark:bg-zinc-800/80">
                  <div>
                    <div className="text-[14px] font-semibold text-zinc-900 dark:text-zinc-100">
                      {selectedEvent.title}
                    </div>
                    <div className="mt-0.5 text-[11.5px] text-zinc-500 dark:text-zinc-400">
                      {format(parseISO(selectedEvent.date), "MMM d, EEE")}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleDeleteEvent(selectedEvent.id)}
                      title="Delete event"
                      className="flex size-6 items-center justify-center rounded-lg text-zinc-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/60"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedEvent(null)}
                      title="Close"
                      className="flex size-6 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-700 dark:hover:bg-zinc-700"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-2 space-y-1.5">
                  {/* Google Meet Row */}
                  {selectedEvent.meetingCode && (
                    <div className="flex items-center justify-between rounded-xl bg-zinc-50 px-2.5 py-2 dark:bg-zinc-800/50">
                      <div className="flex items-center gap-2">
                        <span className="flex size-5 items-center justify-center rounded bg-emerald-500/15 text-emerald-600">
                          <Video className="size-3.5" />
                        </span>
                        <span className="text-xs font-medium">Google Meet</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-md bg-zinc-200/80 px-1.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300">
                          {selectedEvent.meetingCode}
                        </span>
                        <button
                          type="button"
                          onClick={() => setJoinedId(selectedEvent.id)}
                          className="rounded-md bg-[#1a73f7] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#1564db]"
                        >
                          {joinedId === selectedEvent.id ? "Joined" : "Join"}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Time Row */}
                  <div className="flex items-center justify-between rounded-xl bg-zinc-50 px-2.5 py-2 dark:bg-zinc-800/50">
                    <div className="flex items-center gap-2 text-xs text-zinc-800 dark:text-zinc-200">
                      <Clock className="size-3.5 text-zinc-400" />
                      {selectedEvent.startTime ? (
                        <span className="tabular-nums font-medium">
                          {selectedEvent.startTime} → {selectedEvent.endTime ?? "12:00"}
                        </span>
                      ) : (
                        <span className="font-medium">All day</span>
                      )}
                    </div>
                    <span className="rounded-md bg-zinc-200/70 px-1.5 py-0.5 text-[10.5px] font-medium text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300">
                      {selectedEvent.durationLabel ?? "All day"}
                    </span>
                  </div>

                  {/* Timezone Row */}
                  <div className="flex items-center justify-between rounded-xl bg-zinc-50 px-2.5 py-2 dark:bg-zinc-800/50">
                    <div className="flex items-center gap-2 text-xs">
                      <Globe className="size-3.5 text-zinc-400" />
                      <span className="text-zinc-500">GMT-8</span>
                      <span className="font-medium text-zinc-800 dark:text-zinc-200">Amsterdam</span>
                    </div>
                    <span className="flex size-5 items-center justify-center rounded border border-zinc-200 bg-white text-zinc-400 dark:border-zinc-700 dark:bg-zinc-900">
                      <CornerDownLeft className="size-3" />
                    </span>
                  </div>

                  {/* Participants Card */}
                  {selectedEvent.participants && selectedEvent.participants.length > 0 && (
                    <div className="rounded-xl bg-zinc-50 px-2.5 py-2 dark:bg-zinc-800/50">
                      <div className="mb-2 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs text-zinc-500">
                          <Globe className="size-3.5" />
                          <span>Participants</span>
                        </div>
                        <span className="flex size-5 items-center justify-center rounded border border-zinc-200 bg-white text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900">
                          <UserPlus className="size-3" />
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {selectedEvent.participants.map((p) => (
                          <div key={p.email} className="flex items-center gap-2 text-[11.5px]">
                            <span
                              className={cn(
                                "flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold",
                                p.bg,
                                p.text
                              )}
                            >
                              {p.initial}
                            </span>
                            <span className="truncate text-zinc-800 dark:text-zinc-200">{p.email}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Reminders Row */}
                  <div className="flex items-center justify-between rounded-xl bg-zinc-50 px-2.5 py-2 dark:bg-zinc-800/50">
                    <div className="flex items-center gap-2 text-xs">
                      <Bell className="size-3.5 text-zinc-400" />
                      <span className="text-zinc-500">Reminders</span>
                      <span className="font-medium text-zinc-800 dark:text-zinc-200">
                        {selectedEvent.reminder ?? "30m before"}
                      </span>
                    </div>
                    <span className="flex size-5 items-center justify-center rounded border border-zinc-200 bg-white text-zinc-400 dark:border-zinc-700 dark:bg-zinc-900">
                      <CornerDownLeft className="size-3" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Overflow Day Popover (+2 more) */}
          {moreDayKey && (
            <div
              className="absolute inset-0 z-30 flex items-center justify-center bg-black/15 p-4 backdrop-blur-[1px]"
              onClick={() => setMoreDayKey(null)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-72 rounded-2xl border border-zinc-200 bg-white p-3 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="mb-2.5 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold">
                      {format(parseISO(moreDayKey), "EEEE, MMM d")}
                    </div>
                    <div className="text-[11px] text-zinc-500">
                      {(eventsByDate.get(moreDayKey) ?? []).length} events
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMoreDayKey(null)}
                    className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
                <div className="space-y-1.5">
                  {(eventsByDate.get(moreDayKey) ?? []).map((ev) => {
                    const style = BOARD_COLOR_STYLES[ev.color]
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => {
                          setMoreDayKey(null)
                          setSelectedEvent(ev)
                        }}
                        className={cn(
                          "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium",
                          style.pill
                        )}
                      >
                        <span className="truncate">{ev.title}</span>
                        {ev.startTime && (
                          <span className={cn("tabular-nums text-[11px]", style.time)}>
                            {ev.startTime}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* New Event Modal (in-frame) */}
          {newEventOpen && (
            <div
              className="absolute inset-0 z-30 flex items-center justify-center bg-black/20 p-4 backdrop-blur-[1px]"
              onClick={() => setNewEventOpen(false)}
            >
              <form
                onSubmit={handleCreateEvent}
                onClick={(e) => e.stopPropagation()}
                className="w-[330px] rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold">New event</h3>
                  <button
                    type="button"
                    onClick={() => setNewEventOpen(false)}
                    className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-300">
                      Title
                    </label>
                    <input
                      type="text"
                      required
                      value={draftTitle}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      placeholder="e.g. Design review"
                      className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs outline-none focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-800"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-300">
                        Date
                      </label>
                      <input
                        type="date"
                        value={draftDate}
                        onChange={(e) => setDraftDate(e.target.value)}
                        className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1.5 text-xs outline-none focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-800"
                      />
                    </div>
                    <div className="flex items-end pb-1.5">
                      <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
                        <input
                          type="checkbox"
                          checked={draftAllDay}
                          onChange={(e) => setDraftAllDay(e.target.checked)}
                          className="rounded border-zinc-300 accent-blue-600"
                        />
                        All day
                      </label>
                    </div>
                  </div>

                  {!draftAllDay && (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-300">
                          Start
                        </label>
                        <input
                          type="time"
                          value={draftStart}
                          onChange={(e) => setDraftStart(e.target.value)}
                          className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1.5 text-xs outline-none focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-800"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block font-medium text-zinc-600 dark:text-zinc-300">
                          End
                        </label>
                        <input
                          type="time"
                          value={draftEnd}
                          onChange={(e) => setDraftEnd(e.target.value)}
                          className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1.5 text-xs outline-none focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-800"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="mb-1.5 block font-medium text-zinc-600 dark:text-zinc-300">
                      Color
                    </label>
                    <div className="flex items-center gap-2">
                      {(Object.keys(BOARD_COLOR_STYLES) as BoardEventColor[]).map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setDraftColor(c)}
                          title={BOARD_COLOR_STYLES[c].label}
                          className={cn(
                            "size-6 rounded-full transition-transform",
                            BOARD_COLOR_STYLES[c].swatch,
                            draftColor === c && "scale-110 ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-zinc-900"
                          )}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setNewEventOpen(false)}
                    className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#1a73f7] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1564db]"
                  >
                    Create event
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
