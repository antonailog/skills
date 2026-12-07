// 自建仿制：参考 https://reui.io/blocks/application/event-calendar，不是原作代码
import { useEffect, useMemo, useRef, useState } from "react"
import {
  addDays,
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
  subWeeks,
} from "date-fns"
import {
  Calendar as CalendarIcon,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  MapPin,
  Pencil,
  Plus,
  Repeat2,
  Trash2,
  Users,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  INITIAL_REUI_CALENDARS,
  INITIAL_REUI_EVENTS,
  REUI_COLOR_PALETTE,
  formatDurationCompact,
  formatMinutes12h,
  type ReuiCalendarCategory,
  type ReuiColorKey,
  type ReuiEvent,
} from "./data"

type ViewMode = "week" | "month" | "day" | "agenda"

const START_HOUR = 7
const END_HOUR = 19 // 7 AM - 7 PM
const HOUR_HEIGHT = 44 // px per hour
const MINI_WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]
const ALL_COLOR_KEYS = Object.keys(REUI_COLOR_PALETTE) as ReuiColorKey[]

const TIME_OPTIONS = Array.from({ length: 49 }, (_, i) => {
  const mins = 7 * 60 + i * 15
  return { mins, label: formatMinutes12h(mins) }
})

interface PositionedEvent {
  event: ReuiEvent
  col: number
  totalCols: number
}

function layoutDayEvents(dayEvents: ReuiEvent[]): PositionedEvent[] {
  const sorted = [...dayEvents].sort(
    (a, b) => a.startMin - b.startMin || b.endMin - a.endMin
  )
  const result: PositionedEvent[] = []
  let cluster: ReuiEvent[] = []
  let clusterEnd = -1

  const flushCluster = () => {
    if (cluster.length === 0) return
    const colEnds: number[] = []
    const assigned: { event: ReuiEvent; col: number }[] = []
    for (const ev of cluster) {
      let col = colEnds.findIndex((end) => end <= ev.startMin)
      if (col === -1) {
        col = colEnds.length
        colEnds.push(ev.endMin)
      } else {
        colEnds[col] = ev.endMin
      }
      assigned.push({ event: ev, col })
    }
    const totalCols = Math.max(1, colEnds.length)
    for (const item of assigned) {
      result.push({ event: item.event, col: item.col, totalCols })
    }
    cluster = []
    clusterEnd = -1
  }

  for (const ev of sorted) {
    if (cluster.length === 0 || ev.startMin < clusterEnd) {
      cluster.push(ev)
      clusterEnd = Math.max(clusterEnd, ev.endMin)
    } else {
      flushCluster()
      cluster = [ev]
      clusterEnd = ev.endMin
    }
  }
  flushCluster()
  return result
}

interface DragState {
  eventId: string
  mode: "move" | "resize"
  originClientX: number
  originClientY: number
  origDate: string
  origStartMin: number
  origEndMin: number
  colWidth: number
  dayKeys: string[]
  moved: boolean
}

export default function ReUIEventCalendarWorkspaceDemo() {
  const [selectedDate, setSelectedDate] = useState(() => new Date(2026, 6, 8)) // Wed, Jul 8, 2026
  const [miniMonth, setMiniMonth] = useState(() => new Date(2026, 6, 1))
  const [view, setView] = useState<ViewMode>("week")
  const [viewMenuOpen, setViewMenuOpen] = useState(false)

  const [calendars, setCalendars] = useState<ReuiCalendarCategory[]>(INITIAL_REUI_CALENDARS)
  const [events, setEvents] = useState<ReuiEvent[]>(INITIAL_REUI_EVENTS)

  // Right drawer state (view or create/edit)
  const [drawerMode, setDrawerMode] = useState<"closed" | "view" | "edit" | "create">("closed")
  const [activeEventId, setActiveEventId] = useState<string | null>(null)

  // New calendar modal
  const [newCalOpen, setNewCalOpen] = useState(false)
  const [newCalName, setNewCalName] = useState("")
  const [newCalColor, setNewCalColor] = useState<ReuiColorKey>("blue")

  // Event form fields
  const [formTitle, setFormTitle] = useState("")
  const [formCalendarId, setFormCalendarId] = useState("work")
  const [formAllDay, setFormAllDay] = useState(false)
  const [formDate, setFormDate] = useState("2026-07-08")
  const [formStartMin, setFormStartMin] = useState(9 * 60)
  const [formEndMin, setFormEndMin] = useState(9 * 60 + 30)
  const [formLocation, setFormLocation] = useState("")
  const [formGuests, setFormGuests] = useState("")
  const [formDesc, setFormDesc] = useState("")

  // Pointer drag / resize state
  const [dragState, setDragState] = useState<DragState | null>(null)
  const gridColsRef = useRef<HTMLDivElement | null>(null)
  const suppressClickRef = useRef(false)

  const calendarMap = useMemo(() => {
    const m = new Map<string, ReuiCalendarCategory>()
    for (const c of calendars) m.set(c.id, c)
    return m
  }, [calendars])

  const visibleEvents = useMemo(
    () => events.filter((ev) => calendarMap.get(ev.calendarId)?.visible !== false),
    [events, calendarMap]
  )

  const eventDateSet = useMemo(() => {
    const set = new Set<string>()
    for (const ev of visibleEvents) set.add(ev.date)
    return set
  }, [visibleEvents])

  const miniDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(miniMonth), { weekStartsOn: 1 })
    const end = endOfWeek(endOfMonth(miniMonth), { weekStartsOn: 1 })
    return eachDayOfInterval({ start, end })
  }, [miniMonth])

  const weekDays = useMemo(() => {
    const start = startOfWeek(selectedDate, { weekStartsOn: 1 })
    return Array.from({ length: 7 }, (_, i) => addDays(start, i))
  }, [selectedDate])

  const monthDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(selectedDate), { weekStartsOn: 1 })
    const end = endOfWeek(endOfMonth(selectedDate), { weekStartsOn: 1 })
    return eachDayOfInterval({ start, end })
  }, [selectedDate])

  const upNextEvents = useMemo(() => {
    const anchorKey = format(selectedDate, "yyyy-MM-dd")
    return visibleEvents
      .filter((ev) => !ev.allDay && ev.date >= anchorKey)
      .sort((a, b) => a.date.localeCompare(b.date) || a.startMin - b.startMin)
      .slice(0, 4)
  }, [visibleEvents, selectedDate])

  const activeEvent = useMemo(
    () => events.find((e) => e.id === activeEventId) ?? null,
    [events, activeEventId]
  )

  // Drag/resize pointer listeners scoped while dragging
  useEffect(() => {
    if (!dragState) return
    const handleMove = (e: PointerEvent) => {
      const dx = e.clientX - dragState.originClientX
      const dy = e.clientY - dragState.originClientY
      if (!dragState.moved && Math.abs(dx) < 4 && Math.abs(dy) < 4) return

      const deltaSlots = Math.round(dy / (HOUR_HEIGHT / 4)) // 15-min steps
      const deltaMin = deltaSlots * 15

      setEvents((prev) =>
        prev.map((ev) => {
          if (ev.id !== dragState.eventId) return ev
          if (dragState.mode === "resize") {
            const nextEnd = Math.max(
              ev.startMin + 15,
              Math.min(END_HOUR * 60, dragState.origEndMin + deltaMin)
            )
            return { ...ev, endMin: nextEnd }
          } else {
            const origIdx = dragState.dayKeys.indexOf(dragState.origDate)
            const colShift =
              dragState.colWidth > 0 ? Math.round(dx / dragState.colWidth) : 0
            const nextIdx = Math.max(
              0,
              Math.min(dragState.dayKeys.length - 1, origIdx + colShift)
            )
            const duration = dragState.origEndMin - dragState.origStartMin
            const nextStart = Math.max(
              START_HOUR * 60,
              Math.min(END_HOUR * 60 - duration, dragState.origStartMin + deltaMin)
            )
            return {
              ...ev,
              date: dragState.dayKeys[nextIdx] ?? ev.date,
              startMin: nextStart,
              endMin: nextStart + duration,
            }
          }
        })
      )
      if (!dragState.moved) {
        suppressClickRef.current = true
        setDragState((s) => (s ? { ...s, moved: true } : null))
      }
    }

    const handleUp = () => {
      setDragState(null)
      setTimeout(() => {
        suppressClickRef.current = false
      }, 40)
    }

    window.addEventListener("pointermove", handleMove)
    window.addEventListener("pointerup", handleUp)
    return () => {
      window.removeEventListener("pointermove", handleMove)
      window.removeEventListener("pointerup", handleUp)
    }
  }, [dragState])

  const openCreateDrawer = (prefillDate?: string, prefillStartMin?: number) => {
    setViewMenuOpen(false)
    setActiveEventId(null)
    setFormTitle("")
    setFormCalendarId(calendars[0]?.id ?? "work")
    setFormAllDay(false)
    setFormDate(prefillDate ?? format(selectedDate, "yyyy-MM-dd"))
    const start = prefillStartMin ?? 9 * 60
    setFormStartMin(start)
    setFormEndMin(Math.min(END_HOUR * 60, start + 30))
    setFormLocation("")
    setFormGuests("")
    setFormDesc("")
    setDrawerMode("create")
  }

  const openViewDrawer = (ev: ReuiEvent) => {
    setViewMenuOpen(false)
    setActiveEventId(ev.id)
    setDrawerMode("view")
  }

  const openEditDrawer = (ev: ReuiEvent) => {
    setActiveEventId(ev.id)
    setFormTitle(ev.title)
    setFormCalendarId(ev.calendarId)
    setFormAllDay(Boolean(ev.allDay))
    setFormDate(ev.date)
    setFormStartMin(ev.allDay ? 9 * 60 : ev.startMin)
    setFormEndMin(ev.allDay ? 10 * 60 : ev.endMin)
    setFormLocation(ev.location ?? "")
    setFormGuests((ev.guests ?? []).join(", "))
    setFormDesc(ev.description ?? "")
    setDrawerMode("edit")
  }

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault()
    const title = formTitle.trim() || "Untitled event"
    const guests = formGuests
      .split(",")
      .map((g) => g.trim())
      .filter(Boolean)

    if (drawerMode === "edit" && activeEventId) {
      setEvents((prev) =>
        prev.map((ev) =>
          ev.id === activeEventId
            ? {
                ...ev,
                title,
                calendarId: formCalendarId,
                date: formDate,
                allDay: formAllDay,
                startMin: formAllDay ? 0 : formStartMin,
                endMin: formAllDay ? 24 * 60 : Math.max(formStartMin + 15, formEndMin),
                location: formLocation.trim() || undefined,
                guests: guests.length ? guests : undefined,
                description: formDesc.trim() || undefined,
              }
            : ev
        )
      )
      setDrawerMode("view")
    } else {
      const created: ReuiEvent = {
        id: `r-${Date.now()}`,
        title,
        calendarId: formCalendarId,
        date: formDate,
        allDay: formAllDay,
        startMin: formAllDay ? 0 : formStartMin,
        endMin: formAllDay ? 24 * 60 : Math.max(formStartMin + 15, formEndMin),
        location: formLocation.trim() || undefined,
        guests: guests.length ? guests : undefined,
        description: formDesc.trim() || undefined,
      }
      setEvents((prev) => [...prev, created])
      setActiveEventId(created.id)
      setDrawerMode("closed")
    }
  }

  const handleDeleteEvent = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id))
    setDrawerMode("closed")
    setActiveEventId(null)
  }

  const handleCreateCalendar = (e: React.FormEvent) => {
    e.preventDefault()
    const name = newCalName.trim()
    if (!name) return
    setCalendars((prev) => [
      ...prev,
      { id: `cal-${Date.now()}`, name, color: newCalColor, visible: true },
    ])
    setNewCalName("")
    setNewCalColor("blue")
    setNewCalOpen(false)
  }

  const navigateRange = (dir: -1 | 1) => {
    if (view === "week") {
      const next = dir === 1 ? addWeeks(selectedDate, 1) : subWeeks(selectedDate, 1)
      setSelectedDate(next)
      setMiniMonth(startOfMonth(next))
    } else if (view === "month") {
      const next = dir === 1 ? addMonths(selectedDate, 1) : subMonths(selectedDate, 1)
      setSelectedDate(next)
      setMiniMonth(startOfMonth(next))
    } else {
      const next = dir === 1 ? addDays(selectedDate, 1) : subDays(selectedDate, 1)
      setSelectedDate(next)
      setMiniMonth(startOfMonth(next))
    }
  }

  const headerTitle = useMemo(() => {
    if (view === "week") {
      const s = weekDays[0]
      const e = weekDays[6]
      if (isSameMonth(s, e)) {
        return `${format(s, "MMMM d")} - ${format(e, "d, yyyy")}`
      }
      return `${format(s, "MMM d")} - ${format(e, "MMM d, yyyy")}`
    }
    if (view === "month") return format(selectedDate, "MMMM yyyy")
    if (view === "day") return format(selectedDate, "EEEE, MMMM d, yyyy")
    return `Agenda · ${format(selectedDate, "MMMM yyyy")}`
  }, [view, weekDays, selectedDate])

  const startDrag = (
    e: React.PointerEvent,
    ev: ReuiEvent,
    mode: "move" | "resize",
    dayKeys: string[]
  ) => {
    e.stopPropagation()
    const colWidth = gridColsRef.current
      ? gridColsRef.current.getBoundingClientRect().width / dayKeys.length
      : 140
    setDragState({
      eventId: ev.id,
      mode,
      originClientX: e.clientX,
      originClientY: e.clientY,
      origDate: ev.date,
      origStartMin: ev.startMin,
      origEndMin: ev.endMin,
      colWidth,
      dayKeys,
      moved: false,
    })
  }

  const renderTimeGrid = (days: Date[]) => {
    const dayKeys = days.map((d) => format(d, "yyyy-MM-dd"))
    const hours = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i)

    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {/* Day Column Headers */}
        <div className="flex shrink-0 border-b border-zinc-200/80 dark:border-zinc-800">
          <div className="w-14 shrink-0 border-r border-zinc-200/70 dark:border-zinc-800" />
          <div
            className="grid flex-1"
            style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}
          >
            {days.map((d) => {
              const isSel = isSameDay(d, selectedDate)
              return (
                <button
                  key={d.toISOString()}
                  type="button"
                  onClick={() => setSelectedDate(d)}
                  className={cn(
                    "border-r border-zinc-200/70 px-2 py-2 text-left text-[11.5px] font-medium last:border-r-0 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900",
                    isSel
                      ? "text-zinc-950 dark:text-white"
                      : "text-zinc-600 dark:text-zinc-400"
                  )}
                >
                  <span className={cn(isSel && "font-semibold")}>
                    {format(d, "EEE d")}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* All-day Row */}
        <div className="flex shrink-0 border-b border-zinc-200/80 dark:border-zinc-800">
          <div className="flex w-14 shrink-0 items-center justify-end border-r border-zinc-200/70 pr-2 text-[10.5px] text-zinc-400 dark:border-zinc-800">
            All day
          </div>
          <div
            className="grid min-h-[30px] flex-1"
            style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}
          >
            {days.map((d) => {
              const key = format(d, "yyyy-MM-dd")
              const allDayEvs = visibleEvents.filter((ev) => ev.allDay && ev.date === key)
              return (
                <div
                  key={key}
                  className="flex flex-col gap-1 border-r border-zinc-200/70 p-1 last:border-r-0 dark:border-zinc-800"
                >
                  {allDayEvs.map((ev) => {
                    const colorKey = calendarMap.get(ev.calendarId)?.color ?? "rose"
                    const palette = REUI_COLOR_PALETTE[colorKey]
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => openViewDrawer(ev)}
                        className={cn(
                          "flex items-center gap-1.5 truncate rounded-md border px-2 py-0.5 text-left text-[11px] font-medium",
                          palette.allDay
                        )}
                      >
                        <span className={cn("size-1.5 shrink-0 rounded-full", palette.dot)} />
                        <span className="truncate">{ev.title}</span>
                      </button>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </div>

        {/* Scrollable Hour Grid */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div
            className="relative flex"
            style={{ height: `${hours.length * HOUR_HEIGHT}px` }}
          >
            {/* Hour Gutter */}
            <div className="w-14 shrink-0 border-r border-zinc-200/70 dark:border-zinc-800">
              {hours.map((h) => (
                <div
                  key={h}
                  style={{ height: `${HOUR_HEIGHT}px` }}
                  className="pr-2 pt-0.5 text-right text-[10.5px] text-zinc-400"
                >
                  {h === 12 ? "12 PM" : h > 12 ? `${h - 12} PM` : `${h} AM`}
                </div>
              ))}
            </div>

            {/* Day Columns */}
            <div
              ref={gridColsRef}
              className="relative grid flex-1"
              style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}
            >
              {days.map((d) => {
                const key = format(d, "yyyy-MM-dd")
                const timed = visibleEvents.filter((ev) => !ev.allDay && ev.date === key)
                const positioned = layoutDayEvents(timed)

                return (
                  <div
                    key={key}
                    className="relative border-r border-zinc-200/70 last:border-r-0 dark:border-zinc-800"
                  >
                    {/* Hourly Clickable Slots */}
                    {hours.map((h) => (
                      <div
                        key={h}
                        style={{ height: `${HOUR_HEIGHT}px` }}
                        onClick={() => openCreateDrawer(key, h * 60)}
                        className="cursor-pointer border-b border-zinc-100 transition-colors hover:bg-zinc-50/70 dark:border-zinc-800/70 dark:hover:bg-zinc-900/40"
                      />
                    ))}

                    {/* Positioned Event Blocks */}
                    {positioned.map(({ event: ev, col, totalCols }) => {
                      const colorKey = calendarMap.get(ev.calendarId)?.color ?? "blue"
                      const palette = REUI_COLOR_PALETTE[colorKey]
                      const top = ((ev.startMin - START_HOUR * 60) / 60) * HOUR_HEIGHT
                      const height = Math.max(
                        22,
                        ((ev.endMin - ev.startMin) / 60) * HOUR_HEIGHT - 2
                      )
                      const widthPct = 100 / totalCols
                      const leftPct = col * widthPct
                      const isDragging = dragState?.eventId === ev.id

                      return (
                        <div
                          key={ev.id}
                          onPointerDown={(e) => startDrag(e, ev, "move", dayKeys)}
                          onClick={(e) => {
                            e.stopPropagation()
                            if (suppressClickRef.current) return
                            openViewDrawer(ev)
                          }}
                          style={{
                            top: `${top + 1}px`,
                            height: `${height}px`,
                            left: `calc(${leftPct}% + 3px)`,
                            width: `calc(${widthPct}% - 6px)`,
                          }}
                          className={cn(
                            "group absolute z-10 cursor-grab overflow-hidden rounded-lg border px-2 py-1 text-[11px] leading-tight font-medium transition-shadow active:cursor-grabbing",
                            palette.block,
                            isDragging && "z-20 opacity-90 shadow-lg ring-2 ring-zinc-900/20"
                          )}
                        >
                          <div className="flex items-center gap-1 truncate">
                            {ev.repeats && <Repeat2 className="size-3 shrink-0 opacity-70" />}
                            <span className="truncate">{ev.title}</span>
                          </div>
                          {/* Resize Handle */}
                          <div
                            onPointerDown={(e) => startDrag(e, ev, "resize", dayKeys)}
                            className="absolute inset-x-1 bottom-0 h-2 cursor-ns-resize opacity-0 group-hover:opacity-100"
                            title="Drag to resize duration"
                          >
                            <div className="mx-auto mt-1 h-0.5 w-6 rounded-full bg-current opacity-35" />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background text-foreground select-none">
      <div
        className={cn(
          "flex h-full w-full transition-[filter] duration-200",
          (drawerMode !== "closed" || newCalOpen) && "blur-[1.5px]"
        )}
      >
        {/* Left Workspace Rail */}
        <aside className="flex w-[240px] shrink-0 flex-col gap-2.5 overflow-y-auto border-r border-zinc-200/80 bg-white px-3.5 py-2.5 dark:border-zinc-800 dark:bg-zinc-950">
          {/* Mini Month Calendar */}
          <div>
            <div className="mb-1 flex items-center justify-between px-1">
              <button
                type="button"
                onClick={() => setMiniMonth((m) => subMonths(m, 1))}
                className="flex size-5 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                aria-label="Previous mini month"
              >
                <ChevronLeft className="size-3.5" />
              </button>
              <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                {format(miniMonth, "MMMM yyyy")}
              </span>
              <button
                type="button"
                onClick={() => setMiniMonth((m) => addMonths(m, 1))}
                className="flex size-5 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                aria-label="Next mini month"
              >
                <ChevronRight className="size-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-7 text-center text-[10px] font-medium text-zinc-400">
              {MINI_WEEKDAYS.map((wd) => (
                <div key={wd} className="py-0.5">
                  {wd}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-y-0 text-center text-[10.5px]">
              {miniDays.map((d) => {
                const key = format(d, "yyyy-MM-dd")
                const inMonth = isSameMonth(d, miniMonth)
                const isSel = isSameDay(d, selectedDate)
                const hasEvent = eventDateSet.has(key)
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setSelectedDate(d)
                      if (!isSameMonth(d, miniMonth)) setMiniMonth(startOfMonth(d))
                    }}
                    className={cn(
                      "relative mx-auto flex size-6 flex-col items-center justify-center rounded-md transition-colors",
                      isSel
                        ? "bg-zinc-900 font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900"
                        : inMonth
                          ? "text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                          : "text-zinc-400 hover:bg-zinc-100 dark:text-zinc-600 dark:hover:bg-zinc-800"
                    )}
                  >
                    <span className="leading-none">{format(d, "d")}</span>
                    {hasEvent && (
                      <span
                        className={cn(
                          "mt-[2px] size-[3px] rounded-full",
                          isSel ? "bg-white/80 dark:bg-zinc-900/80" : "bg-zinc-500 dark:bg-zinc-400"
                        )}
                      />
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Up Next Stream */}
          <div>
            <div className="mb-1 text-[10.5px] font-medium text-zinc-500 dark:text-zinc-400">
              Up Next
            </div>
            <div className="space-y-1">
              {upNextEvents.length === 0 ? (
                <div className="text-[11px] text-zinc-400">No upcoming events</div>
              ) : (
                upNextEvents.map((ev) => {
                  const colorKey = calendarMap.get(ev.calendarId)?.color ?? "blue"
                  const palette = REUI_COLOR_PALETTE[colorKey]
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => {
                        setSelectedDate(parseISO(ev.date))
                        openViewDrawer(ev)
                      }}
                      className="flex w-full items-start gap-2 rounded-md px-1 py-0.5 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900"
                    >
                      <span className={cn("mt-1.5 size-1.5 shrink-0 rounded-full", palette.dot)} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[11.5px] leading-tight font-medium text-zinc-900 dark:text-zinc-100">
                          {ev.title}
                        </div>
                        <div className="text-[10px] leading-tight text-zinc-500 dark:text-zinc-400">
                          {format(parseISO(ev.date), "EEE, MMM d")} · {formatMinutes12h(ev.startMin)}
                        </div>
                      </div>
                    </button>
                  )
                })
              )}
            </div>
          </div>

          {/* My Calendars */}
          <div>
            <div className="mb-1 text-[10.5px] font-medium text-zinc-500 dark:text-zinc-400">
              My Calendars
            </div>
            <div className="space-y-1">
              {calendars.map((cal) => {
                const palette = REUI_COLOR_PALETTE[cal.color]
                return (
                  <button
                    key={cal.id}
                    type="button"
                    onClick={() =>
                      setCalendars((prev) =>
                        prev.map((c) => (c.id === cal.id ? { ...c, visible: !c.visible } : c))
                      )
                    }
                    className="flex w-full items-center gap-2 rounded-md py-0.5 text-left text-[12px] text-zinc-800 hover:text-zinc-950 dark:text-zinc-200"
                  >
                    <span
                      style={{
                        backgroundColor: cal.visible ? palette.swatch : "transparent",
                        borderColor: palette.swatch,
                      }}
                      className="flex size-3.5 shrink-0 items-center justify-center rounded-[4px] border transition-colors"
                    >
                      {cal.visible && <Check className="size-2.5 stroke-[3] text-white" />}
                    </span>
                    <span className={cn("truncate", !cal.visible && "text-zinc-400 line-through")}>
                      {cal.name}
                    </span>
                  </button>
                )
              })}
              <button
                type="button"
                onClick={() => setNewCalOpen(true)}
                className="mt-1 flex items-center gap-2 py-0.5 text-[12px] font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                <Plus className="size-3.5" />
                <span>New calendar</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Right Main Schedule Area */}
        <div className="flex min-w-0 flex-1 flex-col bg-white dark:bg-zinc-950">
          {/* Top Bar */}
          <header className="relative flex h-12 shrink-0 items-center justify-between border-b border-zinc-200/80 px-4 dark:border-zinc-800">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const today = new Date(2026, 6, 8)
                  setSelectedDate(today)
                  setMiniMonth(startOfMonth(today))
                }}
                className="rounded-md px-2 py-1 text-xs font-medium text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Today
              </button>

              {/* View Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setViewMenuOpen((v) => !v)}
                  className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <span className="capitalize">{view}</span>
                  <ChevronDown className="size-3.5 text-zinc-400" />
                </button>
                {viewMenuOpen && (
                  <div className="absolute top-full left-0 z-30 mt-1 w-32 rounded-xl border border-zinc-200 bg-white p-1 shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
                    {(["week", "month", "day", "agenda"] as ViewMode[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setView(m)
                          setViewMenuOpen(false)
                        }}
                        className={cn(
                          "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs capitalize transition-colors",
                          view === m
                            ? "bg-zinc-100 font-medium text-zinc-900 dark:bg-zinc-800 dark:text-white"
                            : "text-zinc-600 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800/60"
                        )}
                      >
                        <span>{m}</span>
                        {view === m && <Check className="size-3" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => navigateRange(-1)}
                  className="flex size-7 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  aria-label="Previous period"
                >
                  <ChevronLeft className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateRange(1)}
                  className="flex size-7 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  aria-label="Next period"
                >
                  <ChevronRight className="size-3.5" />
                </button>
              </div>

              <h2 className="text-[13.5px] font-semibold text-zinc-900 dark:text-zinc-100">
                {headerTitle}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => openCreateDrawer()}
              className="flex h-8 items-center gap-1.5 rounded-lg bg-zinc-900 px-3 text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              <Plus className="size-3.5" />
              <span>New event</span>
            </button>
          </header>

          {/* Main Calendar Body */}
          {view === "week" && renderTimeGrid(weekDays)}
          {view === "day" && renderTimeGrid([selectedDate])}

          {view === "month" && (
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="grid grid-cols-7 border-b border-zinc-200/80 dark:border-zinc-800">
                {MINI_WEEKDAYS.map((wd) => (
                  <div
                    key={wd}
                    className="border-r border-zinc-200/70 px-2 py-1.5 text-[11px] font-medium text-zinc-500 last:border-r-0 dark:border-zinc-800"
                  >
                    {wd}
                  </div>
                ))}
              </div>
              <div className="grid min-h-0 flex-1 auto-rows-fr grid-cols-7 overflow-y-auto">
                {monthDays.map((d) => {
                  const key = format(d, "yyyy-MM-dd")
                  const inM = isSameMonth(d, selectedDate)
                  const isSel = isSameDay(d, selectedDate)
                  const dayEvs = visibleEvents.filter((ev) => ev.date === key)
                  return (
                    <div
                      key={key}
                      onClick={() => setSelectedDate(d)}
                      className={cn(
                        "flex flex-col gap-1 border-r border-b border-zinc-200/70 p-1.5 last:border-r-0 dark:border-zinc-800",
                        !inM && "bg-zinc-50/60 dark:bg-zinc-900/30"
                      )}
                    >
                      <span
                        className={cn(
                          "inline-flex size-5 items-center justify-center rounded-md text-[11px] font-medium",
                          isSel
                            ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                            : inM
                              ? "text-zinc-800 dark:text-zinc-200"
                              : "text-zinc-400"
                        )}
                      >
                        {format(d, "d")}
                      </span>
                      <div className="space-y-0.5">
                        {dayEvs.slice(0, 3).map((ev) => {
                          const colorKey = calendarMap.get(ev.calendarId)?.color ?? "blue"
                          const palette = REUI_COLOR_PALETTE[colorKey]
                          return (
                            <button
                              key={ev.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                openViewDrawer(ev)
                              }}
                              className={cn(
                                "block w-full truncate rounded border px-1.5 py-0.5 text-left text-[10px] font-medium",
                                palette.block
                              )}
                            >
                              {ev.title}
                            </button>
                          )
                        })}
                        {dayEvs.length > 3 && (
                          <div className="px-1 text-[10px] text-zinc-400">
                            +{dayEvs.length - 3} more
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {view === "agenda" && (
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              <div className="space-y-4">
                {Array.from(
                  visibleEvents
                    .slice()
                    .sort((a, b) => a.date.localeCompare(b.date) || a.startMin - b.startMin)
                    .reduce((acc, ev) => {
                      const list = acc.get(ev.date) ?? []
                      list.push(ev)
                      acc.set(ev.date, list)
                      return acc
                    }, new Map<string, ReuiEvent[]>())
                ).map(([dateKey, dayEvs]) => (
                  <div key={dateKey} className="flex gap-4 border-b border-zinc-100 pb-3 dark:border-zinc-800/80">
                    <div className="w-28 shrink-0 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      {format(parseISO(dateKey), "EEE, MMM d")}
                    </div>
                    <div className="flex-1 space-y-1.5">
                      {dayEvs.map((ev) => {
                        const colorKey = calendarMap.get(ev.calendarId)?.color ?? "blue"
                        const palette = REUI_COLOR_PALETTE[colorKey]
                        return (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => openViewDrawer(ev)}
                            className={cn(
                              "flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs",
                              palette.block
                            )}
                          >
                            <span className="font-medium">{ev.title}</span>
                            <span className="text-[11px] opacity-80">
                              {ev.allDay
                                ? "All day"
                                : `${formatMinutes12h(ev.startMin)} - ${formatMinutes12h(ev.endMin)}`}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right-Side Slide-Over Sheet (View / Create / Edit — in-frame absolute) */}
      {drawerMode !== "closed" && (
        <div
          className="absolute inset-0 z-30 flex justify-end bg-black/15 p-2.5"
          onClick={() => setDrawerMode("closed")}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-[340px] flex-col rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
          >
            {drawerMode === "view" && activeEvent ? (
              <>
                <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3 dark:border-zinc-800">
                  <h3 className="truncate text-sm font-semibold">{activeEvent.title}</h3>
                  <button
                    type="button"
                    onClick={() => setDrawerMode("closed")}
                    className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                <div className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4 text-xs">
                  <div className="flex items-start gap-2.5">
                    <Clock className="mt-0.5 size-4 shrink-0 text-zinc-400" />
                    <div>
                      <div className="font-medium text-zinc-900 dark:text-zinc-100">
                        {format(parseISO(activeEvent.date), "EEEE, MMMM d")} ·{" "}
                        {activeEvent.allDay
                          ? "All day"
                          : `${formatMinutes12h(activeEvent.startMin)} - ${formatMinutes12h(activeEvent.endMin)}`}
                      </div>
                      <div className="mt-0.5 text-[11px] text-zinc-500">
                        {activeEvent.allDay
                          ? "All day"
                          : formatDurationCompact(activeEvent.startMin, activeEvent.endMin)}
                        {activeEvent.repeats ? ` · ${activeEvent.repeats}` : ""}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <CalendarIcon className="size-4 shrink-0 text-zinc-400" />
                    <span
                      className={cn(
                        "size-2 rounded-full",
                        REUI_COLOR_PALETTE[
                          calendarMap.get(activeEvent.calendarId)?.color ?? "blue"
                        ].dot
                      )}
                    />
                    <span className="font-medium text-zinc-800 dark:text-zinc-200">
                      {calendarMap.get(activeEvent.calendarId)?.name ?? "Work"}
                    </span>
                  </div>

                  {activeEvent.location && (
                    <div className="flex items-center gap-2.5">
                      <MapPin className="size-4 shrink-0 text-zinc-400" />
                      <span className="text-zinc-800 dark:text-zinc-200">{activeEvent.location}</span>
                    </div>
                  )}

                  {activeEvent.guests && activeEvent.guests.length > 0 && (
                    <div className="flex items-center gap-2.5">
                      <Users className="size-4 shrink-0 text-zinc-400" />
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-1.5">
                          {activeEvent.guests.slice(0, 3).map((g) => (
                            <span
                              key={g}
                              className="flex size-5 items-center justify-center rounded-full border border-white bg-zinc-200 text-[9px] font-semibold text-zinc-700 dark:border-zinc-900 dark:bg-zinc-700 dark:text-zinc-200"
                            >
                              {g[0]?.toUpperCase()}
                            </span>
                          ))}
                        </div>
                        <span className="text-zinc-500">
                          {activeEvent.guests.length} guest{activeEvent.guests.length > 1 ? "s" : ""}
                        </span>
                      </div>
                    </div>
                  )}

                  {activeEvent.description && (
                    <div className="flex items-start gap-2.5">
                      <FileText className="mt-0.5 size-4 shrink-0 text-zinc-400" />
                      <p className="leading-relaxed text-zinc-700 dark:text-zinc-300">
                        {activeEvent.description}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-zinc-100 px-4 py-3 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => handleDeleteEvent(activeEvent.id)}
                    className="flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-red-50 hover:text-red-600 dark:border-zinc-700 dark:text-zinc-300"
                  >
                    <Trash2 className="size-3.5" />
                    <span>Delete</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditDrawer(activeEvent)}
                    className="flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    <Pencil className="size-3.5" />
                    <span>Edit</span>
                  </button>
                </div>
              </>
            ) : (
              <form onSubmit={handleSaveEvent} className="flex h-full flex-col">
                <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3 dark:border-zinc-800">
                  <h3 className="text-sm font-semibold">
                    {drawerMode === "edit" ? "Edit event" : "New event"}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setDrawerMode("closed")}
                    className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3 text-xs">
                  <div>
                    <label className="mb-1 block font-medium">Title</label>
                    <input
                      type="text"
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder="Add title"
                      className="w-full rounded-lg border border-zinc-200 bg-transparent px-2.5 py-1.5 text-xs outline-none focus:border-zinc-400 dark:border-zinc-700"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-medium">Calendar</label>
                    <select
                      value={formCalendarId}
                      onChange={(e) => setFormCalendarId(e.target.value)}
                      className="w-full rounded-lg border border-zinc-200 bg-transparent px-2.5 py-1.5 text-xs outline-none dark:border-zinc-700 dark:bg-zinc-900"
                    >
                      {calendars.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="font-medium">All day</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={formAllDay}
                      onClick={() => setFormAllDay((v) => !v)}
                      className={cn(
                        "relative h-5 w-9 rounded-full transition-colors",
                        formAllDay ? "bg-zinc-900 dark:bg-zinc-100" : "bg-zinc-200 dark:bg-zinc-700"
                      )}
                    >
                      <span
                        className={cn(
                          "absolute top-0.5 left-0.5 size-4 rounded-full bg-white transition-transform dark:bg-zinc-900",
                          formAllDay && "translate-x-4"
                        )}
                      />
                    </button>
                  </div>

                  <div>
                    <label className="mb-1 block font-medium">Date</label>
                    <input
                      type="date"
                      value={formDate}
                      onChange={(e) => setFormDate(e.target.value)}
                      className="w-full rounded-lg border border-zinc-200 bg-transparent px-2.5 py-1.5 text-xs outline-none dark:border-zinc-700"
                    />
                  </div>

                  {!formAllDay && (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="mb-1 block font-medium">From</label>
                        <select
                          value={formStartMin}
                          onChange={(e) => {
                            const v = Number(e.target.value)
                            setFormStartMin(v)
                            if (formEndMin <= v) setFormEndMin(v + 30)
                          }}
                          className="w-full rounded-lg border border-zinc-200 bg-transparent px-2 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                        >
                          {TIME_OPTIONS.map((t) => (
                            <option key={t.mins} value={t.mins}>
                              {t.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block font-medium">To</label>
                        <select
                          value={formEndMin}
                          onChange={(e) => setFormEndMin(Number(e.target.value))}
                          className="w-full rounded-lg border border-zinc-200 bg-transparent px-2 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                        >
                          {TIME_OPTIONS.filter((t) => t.mins > formStartMin).map((t) => (
                            <option key={t.mins} value={t.mins}>
                              {t.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="mb-1 block font-medium">Location</label>
                    <input
                      type="text"
                      value={formLocation}
                      onChange={(e) => setFormLocation(e.target.value)}
                      placeholder="Add a room or link"
                      className="w-full rounded-lg border border-zinc-200 bg-transparent px-2.5 py-1.5 text-xs outline-none dark:border-zinc-700"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-medium">Guests</label>
                    <input
                      type="text"
                      value={formGuests}
                      onChange={(e) => setFormGuests(e.target.value)}
                      placeholder="Add guests..."
                      className="w-full rounded-lg border border-zinc-200 bg-transparent px-2.5 py-1.5 text-xs outline-none dark:border-zinc-700"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-medium">Description</label>
                    <textarea
                      rows={2}
                      value={formDesc}
                      onChange={(e) => setFormDesc(e.target.value)}
                      placeholder="Add notes or an agenda"
                      className="w-full resize-none rounded-lg border border-zinc-200 bg-transparent px-2.5 py-1.5 text-xs outline-none dark:border-zinc-700"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-zinc-100 px-4 py-3 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setDrawerMode("closed")}
                    className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    {drawerMode === "edit" ? "Save changes" : "Create event"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* New Calendar Centered Modal (in-frame absolute) */}
      {newCalOpen && (
        <div
          className="absolute inset-0 z-40 flex items-center justify-center bg-black/15 p-4"
          onClick={() => setNewCalOpen(false)}
        >
          <form
            onSubmit={handleCreateCalendar}
            onClick={(e) => e.stopPropagation()}
            className="w-[340px] rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-semibold">New calendar</h3>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Name your calendar and choose a color.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNewCalOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="size-3.5" />
              </button>
            </div>

            <div className="mt-3.5 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Name</label>
                <input
                  type="text"
                  value={newCalName}
                  onChange={(e) => setNewCalName(e.target.value)}
                  placeholder="e.g. Side projects"
                  className="w-full rounded-lg border-2 border-zinc-300 bg-transparent px-2.5 py-1.5 text-xs outline-none focus:border-zinc-900 dark:border-zinc-700 dark:focus:border-zinc-300"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium">Color</label>
                <div className="flex flex-wrap items-center gap-2">
                  {ALL_COLOR_KEYS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewCalColor(c)}
                      style={{ backgroundColor: REUI_COLOR_PALETTE[c].swatch }}
                      className={cn(
                        "size-5 rounded-full transition-transform",
                        newCalColor === c &&
                          "scale-110 ring-2 ring-zinc-400 ring-offset-2 dark:ring-offset-zinc-900"
                      )}
                      aria-label={c}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-end gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setNewCalOpen(false)}
                className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!newCalName.trim()}
                className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 disabled:bg-zinc-400 dark:bg-zinc-100 dark:text-zinc-900"
              >
                Create
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
