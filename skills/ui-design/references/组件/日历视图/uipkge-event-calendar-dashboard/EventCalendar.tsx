import * as React from "react"
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  MapPin,
  Users,
  Search,
  CalendarDays,
  ListFilter,
  Copy,
  X,
  CalendarPlus,
  ArrowRight,
  MousePointer2,
  Pencil,
  Trash2,
  Eye,
  CopyPlus,
} from "lucide-react"
import { useMonthGrid, dateFromKey } from "./use-month-grid"
import { defaultEventTypes, type CalendarEvent, type EventTypeMeta } from "./types"
import { Button } from "@/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select"
import { Avatar, AvatarFallback } from "@/ui/avatar"
import { Separator } from "@/ui/separator"
import { Skeleton } from "@/ui/skeleton"
import { Input } from "@/ui/input"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
  ContextMenuLabel,
} from "./context-menu"

const STAT_GRID_COLS: Record<number, string> = {
  1: "lg:grid-cols-1",
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
}

const RANGE_GRID_COLS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
}

export interface EventCalendarProps {
  events?: CalendarEvent[]
  onEventsChange?: (value: CalendarEvent[]) => void
  eventTypes?: Record<string, EventTypeMeta>
  initialDate?: string
  weekStartsOn?: 0 | 1
  loading?: boolean
  title?: string
  description?: string
  showStats?: boolean
  showSideRail?: boolean
  showSearch?: boolean
  showViewSelect?: boolean
  showLegend?: boolean
  showUpcoming?: boolean
  onEventClick?: (event: CalendarEvent) => void
  onEventCreate?: (dateKey: string) => void
  onEventEdit?: (event: CalendarEvent) => void
  onEventDuplicate?: (event: CalendarEvent) => void
  onEventDelete?: (event: CalendarEvent) => void
  onRangeChange?: (bounds: { lo: string; hi: string }) => void
  headerActions?: React.ReactNode
  eventDialog?: (event: CalendarEvent) => React.ReactNode
  emptyDay?: React.ReactNode
}

export function EventCalendar({
  events = [],
  onEventsChange: _onEventsChange,
  eventTypes = defaultEventTypes,
  initialDate,
  weekStartsOn = 0,
  loading = false,
  title = "Calendar",
  description = "Schedule, meetings, and deadlines. Drag or shift-click to select a range.",
  showStats = true,
  showSideRail = true,
  showSearch = true,
  showViewSelect = true,
  showLegend = true,
  showUpcoming = true,
  onEventClick,
  onEventCreate,
  onEventEdit,
  onEventDuplicate,
  onEventDelete,
  onRangeChange,
  headerActions,
  eventDialog,
  emptyDay,
}: EventCalendarProps) {
  const [view, setView] = React.useState<"month" | "week" | "day">("month")
  const [eventOpen, setEventOpen] = React.useState(false)
  const [selectedEvent, setSelectedEvent] = React.useState<CalendarEvent | null>(null)
  const [search, setSearch] = React.useState("")

  const {
    todayKey,
    cursor,
    monthLabel,
    gridDays,
    weekdays,
    rangeStart,
    rangeBounds,
    rangeDayCount,
    isRange,
    inRange,
    prevMonth,
    nextMonth,
    goToToday,
    selectWeekOf,
    clearRange,
    onCellMouseDown,
    onCellMouseEnter,
    endDrag,
  } = useMonthGrid({ initialDate, weekStartsOn })

  React.useEffect(() => {
    onRangeChange?.(rangeBounds)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rangeBounds.lo, rangeBounds.hi])

  const neutralMeta: EventTypeMeta = {
    label: "Event",
    icon: CalendarDays,
    chip: "bg-muted text-muted-foreground ring-muted-foreground/20",
    bar: "bg-muted-foreground",
    dot: "bg-muted-foreground",
    glow: "bg-muted-foreground/10",
    text: "text-muted-foreground",
    ring: "hover:ring-muted-foreground/30",
  }
  function metaFor(type: string): EventTypeMeta {
    return eventTypes[type] ?? neutralMeta
  }

  const typeKeys = React.useMemo(() => Object.keys(eventTypes), [eventTypes])

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return events
    return events.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        (e.description ?? "").toLowerCase().includes(q) ||
        (e.location ?? "").toLowerCase().includes(q) ||
        metaFor(e.type).label.toLowerCase().includes(q)
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events, search, eventTypes])

  const eventsByDate = React.useMemo(() => {
    const map = new Map<string, CalendarEvent[]>()
    for (const e of filtered) {
      if (!map.has(e.date)) map.set(e.date, [])
      map.get(e.date)!.push(e)
    }
    for (const arr of map.values()) arr.sort((a, b) => a.start.localeCompare(b.start))
    return map
  }, [filtered])

  const monthCounts = React.useMemo(() => {
    const y = cursor.getFullYear()
    const m = cursor.getMonth()
    const out: Record<string, number> & { total: number } = { total: 0 }
    for (const k of typeKeys) out[k] = 0
    for (const e of events) {
      const d = dateFromKey(e.date)
      if (d.getFullYear() === y && d.getMonth() === m) {
        if (out[e.type] !== undefined) out[e.type]!++
        out.total++
      }
    }
    return out
  }, [cursor, typeKeys, events])

  const typeStats = React.useMemo(() => {
    const y = cursor.getFullYear()
    const m = cursor.getMonth()
    const out: Record<string, { weeks: number[]; next: CalendarEvent | null }> = {}
    for (const k of typeKeys) out[k] = { weeks: [0, 0, 0, 0, 0, 0], next: null }
    const firstOffset = new Date(y, m, 1).getDay()

    for (const e of events) {
      const d = dateFromKey(e.date)
      if (d.getFullYear() === y && d.getMonth() === m && out[e.type]) {
        const week = Math.min(5, Math.floor((d.getDate() - 1 + firstOffset) / 7))
        out[e.type]!.weeks[week]!++
      }
    }
    for (const t of typeKeys) {
      const next = events
        .filter((e) => e.type === t && e.date >= todayKey)
        .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start))[0]
      out[t]!.next = next ?? null
    }
    return out
  }, [cursor, typeKeys, events, todayKey])

  function fmtNextDate(key: string) {
    if (key === todayKey) return "Today"
    return dateFromKey(key).toLocaleDateString("en-US", { month: "short", day: "numeric" })
  }

  const rangeEvents = React.useMemo(() => {
    const { lo, hi } = rangeBounds
    return filtered
      .filter((e) => e.date >= lo && e.date <= hi)
      .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start))
  }, [filtered, rangeBounds])

  const rangeTypeCounts = React.useMemo(() => {
    const init: Record<string, number> = {}
    for (const k of typeKeys) init[k] = 0
    for (const e of rangeEvents) {
      if (init[e.type] !== undefined) init[e.type]!++
    }
    return init
  }, [typeKeys, rangeEvents])

  const selectedDayEvents = eventsByDate.get(rangeStart) ?? []

  const upcoming = React.useMemo(
    () =>
      filtered
        .filter((e) => e.date > todayKey)
        .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start))
        .slice(0, 4),
    [filtered, todayKey]
  )

  function openEvent(e: CalendarEvent) {
    setSelectedEvent(e)
    setEventOpen(true)
    onEventClick?.(e)
  }

  function copyDate(key: string) {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(key).catch(() => {})
    }
  }

  function fmtDayLong(key: string) {
    return dateFromKey(key).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    })
  }
  function fmtDayShort(key: string) {
    return dateFromKey(key).toLocaleDateString("en-US", { month: "short", day: "numeric" })
  }

  function initials(name: string) {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
  }

  function cellRangeClass(key: string, inMonth: boolean) {
    const { lo, hi } = rangeBounds
    if (!inRange(key))
      return inMonth ? "bg-background hover:bg-accent/40" : "bg-muted/20 hover:bg-muted/30"
    if (key === lo && key === hi) return "bg-accent/30 ring-1 ring-inset ring-primary/60"
    let cls = "bg-primary/10 hover:bg-primary/15"
    if (key === lo) cls += " ring-1 ring-inset ring-primary/60"
    if (key === hi) cls += " ring-1 ring-inset ring-primary/60"
    return cls
  }

  const statColsClass = STAT_GRID_COLS[Math.min(typeKeys.length, 4)] ?? "lg:grid-cols-4"
  const rangeColsClass = RANGE_GRID_COLS[Math.min(typeKeys.length, 4)] ?? "grid-cols-4"

  return (
    <div data-slot="event-calendar" className="flex flex-col gap-4" onMouseUp={endDrag}>
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
          {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {showSearch && (
            <div className="relative">
              <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events"
                className="h-8 w-48 pl-8 text-xs"
              />
            </div>
          )}
          {showViewSelect && (
            <Select value={view} onValueChange={(v) => setView(v as "month" | "week" | "day")}>
              <SelectTrigger className="h-8 w-24 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="month">Month</SelectItem>
                <SelectItem value="week">Week</SelectItem>
                <SelectItem value="day">Day</SelectItem>
              </SelectContent>
            </Select>
          )}
          {headerActions ?? (
            <Button size="sm" className="h-8 gap-1.5 text-xs" onClick={() => onEventCreate?.(rangeStart)}>
              <Plus className="size-3.5" />
              New event
            </Button>
          )}
        </div>
      </header>

      {/* Stats strip */}
      {showStats && (
        <div className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${statColsClass}`}>
          {typeKeys.map((key) => {
            const Icon = eventTypes[key]!.icon
            const isActiveFilter = search.toLowerCase() === eventTypes[key]!.label.toLowerCase()
            return (
              <button
                key={key}
                type="button"
                className={[
                  "group relative isolate flex flex-col overflow-hidden rounded-xl border bg-card p-3.5 text-left ring-1 transition-[colors,box-shadow,transform] duration-150 ring-inset hover:bg-muted/40 hover:shadow-xs active:scale-[0.98]",
                  isActiveFilter ? "ring-primary/50" : "ring-transparent",
                  eventTypes[key]!.ring,
                ].join(" ")}
                onClick={() =>
                  setSearch(isActiveFilter ? "" : eventTypes[key]!.label.toLowerCase())
                }
              >
                <Icon
                  className={[
                    "pointer-events-none absolute -top-4 -right-4 size-20 opacity-[0.06] transition-opacity group-hover:opacity-[0.12]",
                    eventTypes[key]!.text,
                  ].join(" ")}
                />

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className={["size-1.5 rounded-full", eventTypes[key]!.dot].join(" ")} />
                    <p className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                      {eventTypes[key]!.label}
                    </p>
                  </div>
                  <div
                    className={[
                      "flex size-6 items-center justify-center rounded-md ring-1 ring-inset",
                      eventTypes[key]!.chip,
                    ].join(" ")}
                  >
                    <Icon className="size-3.5" />
                  </div>
                </div>

                <div className="mt-1.5 flex items-baseline gap-1.5">
                  <p className="text-2xl leading-none font-semibold tabular-nums">
                    {monthCounts[key] ?? 0}
                  </p>
                  <p className="text-[11px] tracking-wider text-muted-foreground uppercase">
                    this month
                  </p>
                </div>

                <div className="mt-2.5 flex h-5 items-end gap-1">
                  {typeStats[key]!.weeks.slice(0, 6).map((n, i) => (
                    <span
                      key={i}
                      className={[
                        "flex-1 rounded-sm transition-colors",
                        n > 0 ? eventTypes[key]!.bar : "bg-muted/50",
                        n > 0 ? "opacity-75 group-hover:opacity-100" : "",
                      ].join(" ")}
                      style={{ height: n > 0 ? `${Math.min(100, 30 + n * 35)}%` : "20%" }}
                      title={`Week ${i + 1}: ${n} ${eventTypes[key]!.label.toLowerCase()}${n === 1 ? "" : "s"}`}
                    />
                  ))}
                </div>

                <div className="mt-2.5 min-h-[2rem] border-t border-border/50 pt-1.5">
                  {typeStats[key]!.next ? (
                    <>
                      <p className="text-[11px] tracking-wider text-muted-foreground uppercase">
                        Next{" "}
                        <span className={eventTypes[key]!.text}>
                          {fmtNextDate(typeStats[key]!.next!.date)}
                        </span>
                      </p>
                      <p className="mt-0.5 truncate text-xs font-medium">
                        {typeStats[key]!.next!.title}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-[11px] tracking-wider text-muted-foreground uppercase">
                        No upcoming
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground/70">All clear</p>
                    </>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      )}

      {/* Main: calendar + side rail */}
      <div
        className={[
          "grid gap-4",
          showSideRail ? "lg:grid-cols-[minmax(0,1fr)_310px]" : "",
        ].join(" ")}
      >
        {/* Month grid */}
        <div className="overflow-hidden rounded-xl border bg-card/40">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/30 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                className="size-7"
                aria-label="Previous month"
                onClick={prevMonth}
              >
                <ChevronLeft className="size-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="size-7"
                aria-label="Next month"
                onClick={nextMonth}
              >
                <ChevronRight className="size-4" />
              </Button>
              <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={goToToday}>
                Today
              </Button>
              <h2 className="ml-2 text-sm font-semibold">{monthLabel}</h2>
            </div>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              {isRange && (
                <div className="flex items-center gap-1.5 rounded-full bg-primary/10 px-2 py-0.5 text-primary ring-1 ring-primary/20 ring-inset">
                  <MousePointer2 className="size-3" />
                  <span>
                    {rangeDayCount} days, {rangeEvents.length} events
                  </span>
                  <button
                    className="ml-0.5 hover:text-foreground"
                    aria-label="Clear date range"
                    onClick={clearRange}
                  >
                    <X className="size-3" />
                  </button>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <CalendarDays className="size-3" />
                <span>
                  {monthCounts.total} event{monthCounts.total === 1 ? "" : "s"} this month
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b bg-muted/10 text-xs tracking-wider text-muted-foreground uppercase">
            {weekdays.map((w) => (
              <div key={w} className="px-2 py-2 font-medium">
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 select-none">
            {loading
              ? Array.from({ length: 42 }).map((_, i) => (
                  <div key={i} className="h-24 border-r border-b p-1.5 last:border-r-0">
                    <Skeleton className="h-3 w-6" />
                    <Skeleton className="mt-2 h-3 w-full" />
                  </div>
                ))
              : gridDays.map((d, i) => (
                  <ContextMenu key={d.key}>
                    <ContextMenuTrigger asChild>
                      <button
                        type="button"
                        className={[
                          "group relative flex h-24 flex-col gap-1 border-r border-b p-1.5 text-left transition-colors focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                          (i + 1) % 7 === 0 ? "border-r-0" : "",
                          i >= 35 ? "border-b-0" : "",
                          cellRangeClass(d.key, d.inMonth),
                          !d.inMonth && !inRange(d.key) ? "text-muted-foreground/60" : "",
                        ].join(" ")}
                        onMouseDown={(e) => onCellMouseDown(d.key, e)}
                        onMouseEnter={() => onCellMouseEnter(d.key)}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span
                            className={[
                              "inline-flex size-5 items-center justify-center rounded-full text-xs tabular-nums",
                              d.key === todayKey
                                ? "bg-primary font-semibold text-primary-foreground"
                                : "",
                              d.key !== todayKey && d.inMonth ? "text-foreground" : "",
                              !d.inMonth ? "text-muted-foreground/60" : "",
                            ].join(" ")}
                          >
                            {d.date.getDate()}
                          </span>
                          {(eventsByDate.get(d.key)?.length ?? 0) > 0 && (
                            <span className="text-[11px] text-muted-foreground tabular-nums">
                              {eventsByDate.get(d.key)!.length}
                            </span>
                          )}
                        </div>
                        <div className="flex w-full flex-col gap-0.5">
                          {(eventsByDate.get(d.key) ?? []).slice(0, 2).map((e) => (
                            <ContextMenu key={e.id}>
                              <ContextMenuTrigger asChild>
                                <span
                                  className={[
                                    "flex cursor-pointer items-center gap-1 truncate rounded px-1 py-0.5 text-[11px] ring-1 ring-inset",
                                    metaFor(e.type).chip,
                                  ].join(" ")}
                                  onMouseDown={(ev) => ev.stopPropagation()}
                                  onClick={(ev) => {
                                    ev.stopPropagation()
                                    openEvent(e)
                                  }}
                                  onContextMenu={(ev) => ev.stopPropagation()}
                                >
                                  <span className="tabular-nums opacity-70">{e.start}</span>
                                  <span className="truncate">{e.title}</span>
                                </span>
                              </ContextMenuTrigger>
                              <ContextMenuContent className="w-52">
                                <ContextMenuLabel className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                  <span
                                    className={[
                                      "size-1.5 rounded-full",
                                      metaFor(e.type).dot,
                                    ].join(" ")}
                                  />
                                  <span className="truncate">{e.title}</span>
                                </ContextMenuLabel>
                                <ContextMenuSeparator />
                                <ContextMenuItem className="gap-2" onSelect={() => openEvent(e)}>
                                  <Eye className="size-3.5" /> View details
                                  <ContextMenuShortcut>Enter</ContextMenuShortcut>
                                </ContextMenuItem>
                                <ContextMenuItem
                                  className="gap-2"
                                  onSelect={() => onEventEdit?.(e)}
                                >
                                  <Pencil className="size-3.5" /> Edit
                                </ContextMenuItem>
                                <ContextMenuItem
                                  className="gap-2"
                                  onSelect={() => onEventDuplicate?.(e)}
                                >
                                  <CopyPlus className="size-3.5" /> Duplicate
                                </ContextMenuItem>
                                <ContextMenuItem
                                  className="gap-2"
                                  onSelect={() => copyDate(e.date)}
                                >
                                  <Copy className="size-3.5" /> Copy date
                                </ContextMenuItem>
                                <ContextMenuSeparator />
                                <ContextMenuItem
                                  className="gap-2 text-destructive focus:text-destructive"
                                  onSelect={() => onEventDelete?.(e)}
                                >
                                  <Trash2 className="size-3.5" /> Cancel event
                                </ContextMenuItem>
                              </ContextMenuContent>
                            </ContextMenu>
                          ))}
                          {(eventsByDate.get(d.key)?.length ?? 0) > 2 && (
                            <span className="px-1 text-[11px] text-muted-foreground">
                              +{eventsByDate.get(d.key)!.length - 2} more
                            </span>
                          )}
                        </div>
                      </button>
                    </ContextMenuTrigger>
                    <ContextMenuContent className="w-56">
                      <ContextMenuLabel className="text-xs text-muted-foreground">
                        {fmtDayLong(d.key)}
                      </ContextMenuLabel>
                      <ContextMenuSeparator />
                      <ContextMenuItem
                        className="gap-2"
                        onSelect={() => onEventCreate?.(d.key)}
                      >
                        <CalendarPlus className="size-3.5" /> New event
                        <ContextMenuShortcut>N</ContextMenuShortcut>
                      </ContextMenuItem>
                      <ContextMenuItem
                        className="gap-2"
                        onSelect={() => selectWeekOf(d.key)}
                      >
                        <CalendarDays className="size-3.5" /> Select this week
                      </ContextMenuItem>
                      <ContextMenuSeparator />
                      <ContextMenuItem className="gap-2" onSelect={() => copyDate(d.key)}>
                        <Copy className="size-3.5" /> Copy date
                        <ContextMenuShortcut className="tabular-nums">{d.key}</ContextMenuShortcut>
                      </ContextMenuItem>
                      <ContextMenuItem className="gap-2" onSelect={goToToday}>
                        <ArrowRight className="size-3.5" /> Go to today
                      </ContextMenuItem>
                      {isRange && (
                        <ContextMenuItem
                          className="gap-2 text-destructive focus:text-destructive"
                          onSelect={clearRange}
                        >
                          <X className="size-3.5" /> Clear range
                        </ContextMenuItem>
                      )}
                    </ContextMenuContent>
                  </ContextMenu>
                ))}
          </div>

          {showLegend && (
            <div className="flex flex-wrap items-center gap-3 border-t bg-muted/20 px-4 py-2 text-xs text-muted-foreground">
              <ListFilter className="size-3" />
              {typeKeys.map((key) => (
                <div key={key} className="flex items-center gap-1.5">
                  <span className={["size-2 rounded-full", eventTypes[key]!.dot].join(" ")} />
                  {eventTypes[key]!.label}
                </div>
              ))}
              <span className="ml-auto text-xs">
                Tip: drag or shift-click to range. Right-click for actions.
              </span>
            </div>
          )}
        </div>

        {/* Side rail */}
        {showSideRail && (
          <aside className="flex flex-col gap-4">
            {!isRange ? (
              <div className="overflow-hidden rounded-xl border bg-card/40">
                <div className="border-b bg-muted/30 px-4 py-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[11px] tracking-wider text-muted-foreground uppercase">
                        {rangeStart === todayKey ? "Today" : "Selected"}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold">{fmtDayLong(rangeStart)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] tracking-wider text-muted-foreground uppercase">
                        Events
                      </p>
                      <p className="text-sm font-semibold tabular-nums">
                        {selectedDayEvents.length}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="max-h-[340px] overflow-y-auto p-3">
                  {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="mb-2 space-y-2 rounded-lg border p-3">
                        <Skeleton className="h-3 w-32" />
                        <Skeleton className="h-2 w-20" />
                      </div>
                    ))
                  ) : selectedDayEvents.length === 0 ? (
                    emptyDay ?? (
                      <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
                        <div className="flex size-10 items-center justify-center rounded-full bg-muted">
                          <CalendarDays className="size-5 text-muted-foreground" />
                        </div>
                        <p className="text-sm font-medium">Nothing scheduled</p>
                        <p className="text-xs text-muted-foreground">
                          Click a date or add a new event.
                        </p>
                        <Button
                          size="sm"
                          variant="outline"
                          className="mt-1 h-7 gap-1.5 text-xs"
                          onClick={() => onEventCreate?.(rangeStart)}
                        >
                          <Plus className="size-3" /> New event
                        </Button>
                      </div>
                    )
                  ) : (
                    selectedDayEvents.map((e) => (
                      <ContextMenu key={e.id}>
                        <ContextMenuTrigger asChild>
                          <div
                            className="group relative flex cursor-pointer gap-3 rounded-lg p-2.5 transition-colors hover:bg-accent/50"
                            onClick={() => openEvent(e)}
                          >
                            <div
                              className={[
                                "w-0.5 shrink-0 rounded-full",
                                metaFor(e.type).bar,
                              ].join(" ")}
                            />
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-sm leading-tight font-medium">{e.title}</p>
                                <span
                                  className={[
                                    "shrink-0 rounded px-1.5 py-0.5 text-[10px] tracking-wider uppercase ring-1 ring-inset",
                                    metaFor(e.type).chip,
                                  ].join(" ")}
                                >
                                  {metaFor(e.type).label}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="size-3" />
                                  {e.start}-{e.end}
                                </span>
                                {e.location && (
                                  <span className="inline-flex items-center gap-1">
                                    <MapPin className="size-3" />
                                    {e.location}
                                  </span>
                                )}
                              </div>
                              {e.attendees?.length ? (
                                <div className="flex items-center -space-x-1.5 pt-0.5">
                                  {e.attendees.slice(0, 4).map((a, i) => (
                                    <Avatar key={i} className="size-5 border-2 border-background">
                                      <AvatarFallback className="bg-primary/10 text-[10px] text-primary">
                                        {initials(a)}
                                      </AvatarFallback>
                                    </Avatar>
                                  ))}
                                  {e.attendees.length > 4 && (
                                    <span className="pl-2 text-xs text-muted-foreground">
                                      +{e.attendees.length - 4}
                                    </span>
                                  )}
                                </div>
                              ) : null}
                            </div>
                          </div>
                        </ContextMenuTrigger>
                        <ContextMenuContent className="w-48">
                          <ContextMenuLabel className="truncate text-xs text-muted-foreground">
                            {e.title}
                          </ContextMenuLabel>
                          <ContextMenuSeparator />
                          <ContextMenuItem className="gap-2" onSelect={() => openEvent(e)}>
                            <Eye className="size-3.5" /> View details
                          </ContextMenuItem>
                          <ContextMenuItem className="gap-2" onSelect={() => onEventEdit?.(e)}>
                            <Pencil className="size-3.5" /> Edit
                          </ContextMenuItem>
                          <ContextMenuItem
                            className="gap-2"
                            onSelect={() => onEventDuplicate?.(e)}
                          >
                            <CopyPlus className="size-3.5" /> Duplicate
                          </ContextMenuItem>
                          <ContextMenuSeparator />
                          <ContextMenuItem
                            className="gap-2 text-destructive focus:text-destructive"
                            onSelect={() => onEventDelete?.(e)}
                          >
                            <Trash2 className="size-3.5" /> Cancel event
                          </ContextMenuItem>
                        </ContextMenuContent>
                      </ContextMenu>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border bg-card/40">
                <div className="border-b bg-gradient-to-r from-primary/10 to-transparent px-4 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] tracking-wider text-muted-foreground uppercase">
                        Range, {rangeDayCount} days
                      </p>
                      <p className="mt-0.5 truncate text-sm font-semibold">
                        {fmtDayShort(rangeBounds.lo)} → {fmtDayShort(rangeBounds.hi)}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-7"
                      aria-label="Clear date range"
                      onClick={clearRange}
                    >
                      <X className="size-3.5" />
                    </Button>
                  </div>
                  <div className={`mt-3 grid gap-2 ${rangeColsClass}`}>
                    {typeKeys.map((key) => (
                      <div key={key} className="rounded-md border bg-background/40 px-2 py-1.5">
                        <div className="flex items-center gap-1 text-[10px] tracking-wider text-muted-foreground uppercase">
                          <span className={["size-1.5 rounded-full", eventTypes[key]!.dot].join(" ")} />
                          <span className="truncate">{eventTypes[key]!.label}</span>
                        </div>
                        <p className="mt-0.5 text-sm font-semibold tabular-nums">
                          {rangeTypeCounts[key] ?? 0}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="max-h-[340px] overflow-y-auto">
                  {rangeEvents.length === 0 ? (
                    <p className="px-4 py-8 text-center text-xs text-muted-foreground">
                      No events in range.
                    </p>
                  ) : (
                    rangeEvents.map((e) => (
                      <div
                        key={e.id}
                        className="flex cursor-pointer items-start gap-3 border-b px-3 py-2.5 transition-colors last:border-b-0 hover:bg-accent/40"
                        onClick={() => openEvent(e)}
                      >
                        <div className="flex w-10 shrink-0 flex-col items-center rounded-md border bg-background/60 px-1 py-1 text-center">
                          <span className="text-[10px] text-muted-foreground uppercase">
                            {dateFromKey(e.date).toLocaleDateString("en-US", { month: "short" })}
                          </span>
                          <span className="text-sm leading-none font-semibold tabular-nums">
                            {dateFromKey(e.date).getDate()}
                          </span>
                        </div>
                        <div
                          className={[
                            "w-0.5 shrink-0 self-stretch rounded-full",
                            metaFor(e.type).bar,
                          ].join(" ")}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium">{e.title}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                            {e.start}-{e.end}
                            {e.location && <span> · {e.location}</span>}
                          </p>
                        </div>
                        <span
                          className={[
                            "shrink-0 rounded px-1.5 py-0.5 text-[10px] tracking-wider uppercase ring-1 ring-inset",
                            metaFor(e.type).chip,
                          ].join(" ")}
                        >
                          {metaFor(e.type).label}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {showUpcoming && (
              <div className="overflow-hidden rounded-xl border bg-card/40">
                <div className="border-b bg-muted/30 px-4 py-2.5">
                  <p className="text-sm font-semibold">Up next</p>
                  <p className="text-xs text-muted-foreground">After today</p>
                </div>
                <div className="divide-y">
                  {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="flex items-center gap-3 p-3">
                        <Skeleton className="size-9 rounded-md" />
                        <div className="flex-1 space-y-1">
                          <Skeleton className="h-3 w-32" />
                          <Skeleton className="h-2 w-20" />
                        </div>
                      </div>
                    ))
                  ) : upcoming.length === 0 ? (
                    <p className="px-4 py-6 text-center text-xs text-muted-foreground">
                      Nothing on the horizon.
                    </p>
                  ) : (
                    upcoming.map((e) => (
                      <button
                        key={e.id}
                        type="button"
                        className="group flex w-full items-center gap-3 p-3 text-left transition-colors hover:bg-accent/40"
                        onClick={() => openEvent(e)}
                      >
                        <div className="flex size-10 shrink-0 flex-col items-center justify-center rounded-md border bg-background text-center">
                          <span className="text-[10px] text-muted-foreground uppercase">
                            {dateFromKey(e.date).toLocaleDateString("en-US", { month: "short" })}
                          </span>
                          <span className="text-sm leading-none font-semibold tabular-nums">
                            {dateFromKey(e.date).getDate()}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={["size-1.5 rounded-full", metaFor(e.type).dot].join(" ")}
                            />
                            <p className="truncate text-xs font-medium">{e.title}</p>
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                            {e.start}-{e.end}
                            {e.location && <span> · {e.location}</span>}
                          </p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </aside>
        )}
      </div>

      {/* In-frame Event Detail Overlay */}
      {eventOpen && selectedEvent && (
        <div
          className="absolute inset-0 z-40 flex items-center justify-center bg-black/30 p-4"
          onClick={() => setEventOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border bg-background p-5 shadow-xl"
          >
            {eventDialog ? (
              eventDialog(selectedEvent)
            ) : (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={[
                        "flex size-8 items-center justify-center rounded-md ring-1 ring-inset",
                        metaFor(selectedEvent.type).chip,
                      ].join(" ")}
                    >
                      {React.createElement(metaFor(selectedEvent.type).icon, {
                        className: "size-4",
                      })}
                    </div>
                    <div>
                      <h3 className="text-base font-semibold">{selectedEvent.title}</h3>
                      <p className="text-xs text-muted-foreground">
                        {metaFor(selectedEvent.type).label}
                        {selectedEvent.status && <span> · {selectedEvent.status}</span>}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Close"
                    onClick={() => setEventOpen(false)}
                    className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <X className="size-4" />
                  </button>
                </div>
                <div className="space-y-3 py-3">
                  {selectedEvent.description && (
                    <p className="text-sm text-muted-foreground">{selectedEvent.description}</p>
                  )}
                  <Separator />
                  <div className="grid gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Clock className="size-4 text-muted-foreground" />
                      <span>
                        {selectedEvent.date} · {selectedEvent.start} - {selectedEvent.end}
                      </span>
                    </div>
                    {selectedEvent.location && (
                      <div className="flex items-center gap-2">
                        <MapPin className="size-4 text-muted-foreground" />
                        <span>{selectedEvent.location}</span>
                      </div>
                    )}
                    {selectedEvent.attendees?.length ? (
                      <div className="flex items-start gap-2">
                        <Users className="mt-0.5 size-4 text-muted-foreground" />
                        <div className="flex flex-wrap items-center gap-1.5">
                          {selectedEvent.attendees.map((a) => (
                            <div
                              key={a}
                              className="flex items-center gap-1.5 rounded-full bg-muted px-2 py-0.5 text-xs"
                            >
                              <Avatar className="size-4">
                                <AvatarFallback className="bg-primary/10 text-[9px] text-primary">
                                  {initials(a)}
                                </AvatarFallback>
                              </Avatar>
                              <span>{a}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      onEventEdit?.(selectedEvent)
                      setEventOpen(false)
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      onEventDelete?.(selectedEvent)
                      setEventOpen(false)
                    }}
                  >
                    Cancel event
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
