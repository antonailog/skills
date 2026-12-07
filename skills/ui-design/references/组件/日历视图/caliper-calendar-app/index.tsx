// Source: https://caliperui.site/docs/components/calendar-app | License: MIT (Caliper UI)
// Ported into 560px mini app frame with scoped CSS, MiniCalendar + RollingValue, animated SegmentedControl, pointer drag move/resize/create, and in-frame EventEditor overlay.
import { ChevronLeft, ChevronRight, MapPin, Plus, SlidersHorizontal, X } from "lucide-react"
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type PointerEvent,
} from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/ui/button"
import { Checkbox } from "@/ui/checkbox"
import { Input } from "@/ui/input"
import { Label } from "@/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select"
import { Switch } from "@/ui/switch"
import { Textarea } from "@/ui/textarea"
import {
  addMinutes,
  dayKey,
  formatLocal,
  hm,
  layoutColumns,
  minutesOf,
  parseLocal,
  startOfWeek,
  useSlideOnChange,
} from "./calendar-time"
import { MiniCalendar, SegmentedControl } from "./controls"
import "./styles.css"

type CalendarSource = { id: string; label: string; tone: 1 | 2 | 3 | 4 | 5 | 6 }
type CalendarAppEvent = {
  id: string
  title: string
  start: string
  end: string
  calendar: string
  allDay?: boolean
  location?: string
  notes?: string
}
type CalendarView = "day" | "week" | "month" | "agenda"

const HOUR = 48
const SNAP = 15
const snap = (minutes: number) => Math.round(minutes / SNAP) * SNAP

const quarterHours = Array.from({ length: 96 }, (_, index) => {
  const value = `${String(Math.floor(index / 4)).padStart(2, "0")}:${String((index % 4) * 15).padStart(2, "0")}`
  return { value, label: clockLabel(value) }
})

function clockLabel(value: string) {
  const [hour, minute] = value.split(":").map(Number)
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`
}

const longDay = (date: Date) =>
  date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })
const plusDays = (date: Date, days: number) => addMinutes(date, 0, days)

let seq = 0
const newEventId = () => `caliper-ev-${Date.now().toString(36)}-${(seq += 1)}`

const minutesStore = {
  subscribe(notify: () => void) {
    const timer = window.setInterval(notify, 15_000)
    return () => window.clearInterval(timer)
  },
  get: () => Math.floor(Date.now() / 60_000) * 60_000,
  server: () => 0,
}

type Draft = {
  id?: string
  title: string
  date: string
  start: string
  end: string
  calendar: string
  allDay: boolean
  location: string
  notes: string
}

type Drag = {
  id: string
  mode: "move" | "size" | "create"
  x: number
  y: number
  origin: { start: Date; end: Date }
  start: Date
  end: Date
  moved: boolean
}

const SAMPLE_CALENDARS: CalendarSource[] = [
  { id: "work", label: "Work", tone: 1 },
  { id: "design", label: "Design & UX", tone: 2 },
  { id: "shipping", label: "Releases", tone: 3 },
  { id: "personal", label: "Personal", tone: 4 },
]

function buildSampleEvents(): CalendarAppEvent[] {
  const today = new Date()
  const sun = startOfWeek(today, 0)
  const mk = (dayOffset: number, h: number, m: number) => {
    const d = plusDays(sun, dayOffset)
    d.setHours(h, m, 0, 0)
    return formatLocal(d)
  }
  const mkDay = (dayOffset: number) => dayKey(plusDays(sun, dayOffset))

  return [
    {
      id: "c1",
      title: "Architecture standup",
      start: mk(1, 9, 30),
      end: mk(1, 10, 15),
      calendar: "work",
      location: "Meet · Core",
    },
    {
      id: "c2",
      title: "Design system tokens critique",
      start: mk(1, 11, 0),
      end: mk(1, 12, 30),
      calendar: "design",
      location: "Studio 2",
    },
    {
      id: "c3",
      title: "API v3 launch freeze",
      start: `${mkDay(2)}T00:00`,
      end: `${mkDay(2)}T23:59`,
      calendar: "shipping",
      allDay: true,
    },
    {
      id: "c4",
      title: "Sprint planning",
      start: mk(2, 10, 0),
      end: mk(2, 11, 30),
      calendar: "work",
      location: "Room Atlas",
    },
    {
      id: "c5",
      title: "Customer interview: Acme",
      start: mk(2, 10, 30),
      end: mk(2, 11, 30),
      calendar: "design",
      location: "Zoom",
    },
    {
      id: "c6",
      title: "Lunch run by the bay",
      start: mk(2, 12, 30),
      end: mk(2, 13, 30),
      calendar: "personal",
    },
    {
      id: "c7",
      title: "Quarterly roadmap review",
      start: mk(3, 14, 0),
      end: mk(3, 15, 30),
      calendar: "work",
      location: "Boardroom",
    },
    {
      id: "c8",
      title: "Accessibility audit pass",
      start: mk(4, 9, 30),
      end: mk(4, 11, 0),
      calendar: "design",
      location: "Figma Live",
    },
    {
      id: "c9",
      title: "Production deploy window",
      start: mk(4, 15, 0),
      end: mk(4, 16, 30),
      calendar: "shipping",
      location: "#deploys",
    },
    {
      id: "c10",
      title: "Demo Friday",
      start: mk(5, 11, 0),
      end: mk(5, 12, 0),
      calendar: "work",
      location: "All-hands hall",
    },
    {
      id: "c11",
      title: "Team offsite prep",
      start: `${mkDay(5)}T00:00`,
      end: `${mkDay(5)}T23:59`,
      calendar: "personal",
      allDay: true,
    },
    {
      id: "c12",
      title: "Coffee with Sara",
      start: mk(5, 14, 30),
      end: mk(5, 15, 30),
      calendar: "personal",
      location: "Blue Bottle",
    },
  ]
}

export default function CaliperCalendarAppDemo() {
  const [events, setEvents] = useState<CalendarAppEvent[]>(() => buildSampleEvents())
  const calendars = SAMPLE_CALENDARS
  const today = dayKey(new Date())
  const weekStart: 0 | 1 = 0

  const id = useId()
  const [view, setView] = useState<CalendarView>("week")
  const [anchor, setAnchor] = useState(today)
  const { ref: body, toward } = useSlideOnChange(`${view}|${anchor}`)
  const [hidden, setHidden] = useState<string[]>([])
  const [draft, setDraft] = useState<Draft | null>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  const [narrow, setNarrow] = useState(false)
  const minute = useSyncExternalStore(minutesStore.subscribe, minutesStore.get, minutesStore.server)
  const clock = minute ? new Date(minute) : null
  const root = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = root.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setNarrow(entry!.contentRect.width < 640))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (grid.current) grid.current.scrollTop = 8 * HOUR
  }, [view])

  const anchorDate = parseLocal(anchor)
  const days = useMemo(() => {
    if (view === "day") return [anchorDate]
    if (view === "week") {
      if (narrow) return [0, 1, 2].map((n) => plusDays(anchorDate, n))
      const first = startOfWeek(anchorDate, weekStart)
      return Array.from({ length: 7 }, (_, n) => plusDays(first, n))
    }
    return []
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, anchor, narrow])

  const visible = events.filter((event) => !hidden.includes(event.calendar))
  const toneOf = (event: CalendarAppEvent) =>
    calendars.find((source) => source.id === event.calendar)?.tone ?? 1
  const onDay = (date: Date) =>
    visible.filter((event) => dayKey(parseLocal(event.start)) === dayKey(date))

  const title = (() => {
    if (view === "day") return longDay(anchorDate)
    if (view === "month" || view === "agenda")
      return anchorDate.toLocaleDateString("en-GB", { month: "long", year: "numeric" })
    const a = days[0]!
    const b = days[days.length - 1]!
    return a.getMonth() === b.getMonth()
      ? `${a.getDate()}–${b.getDate()} ${b.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}`
      : `${a.toLocaleDateString("en-GB", { day: "numeric", month: "short" })} – ${b.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`
  })()

  function go(step: number) {
    toward(step)
    const next =
      view === "day"
        ? plusDays(anchorDate, step)
        : view === "week"
          ? plusDays(anchorDate, step * (narrow ? 3 : 7))
          : new Date(anchorDate.getFullYear(), anchorDate.getMonth() + step, 1)
    setAnchor(dayKey(next))
  }

  function save(event: CalendarAppEvent) {
    setEvents((prev) => {
      const exists = prev.some((item) => item.id === event.id)
      return exists ? prev.map((item) => (item.id === event.id ? event : item)) : [...prev, event]
    })
  }

  const draftFor = (event: CalendarAppEvent): Draft => ({
    id: event.id,
    title: event.title,
    date: event.start.slice(0, 10),
    start: event.start.slice(11, 16),
    end: event.end.slice(11, 16),
    calendar: event.calendar,
    allDay: !!event.allDay,
    location: event.location ?? "",
    notes: event.notes ?? "",
  })

  const newDraft = (start: Date, end: Date, allDay = false): Draft => ({
    title: "",
    date: dayKey(start),
    start: hm(start),
    end: hm(end),
    calendar: calendars.find((source) => !hidden.includes(source.id))?.id ?? calendars[0]!.id,
    allDay,
    location: "",
    notes: "",
  })

  function keys(event: KeyboardEvent, item: CalendarAppEvent) {
    if (!event.altKey || item.allDay) return
    const start = parseLocal(item.start)
    const end = parseLocal(item.end)
    let next: [Date, Date] | null = null
    if (event.shiftKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      const finish = addMinutes(end, event.key === "ArrowUp" ? -SNAP : SNAP)
      if (finish.getTime() - start.getTime() >= SNAP * 60_000) next = [start, finish]
    } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      const delta = event.key === "ArrowUp" ? -SNAP : SNAP
      next = [addMinutes(start, delta), addMinutes(end, delta)]
    } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      const delta = event.key === "ArrowLeft" ? -1 : 1
      next = [addMinutes(start, 0, delta), addMinutes(end, 0, delta)]
    }
    if (!next) return
    event.preventDefault()
    save({ ...item, start: formatLocal(next[0]), end: formatLocal(next[1]) })
  }

  const columnWidth = () =>
    grid.current?.querySelector<HTMLElement>("[data-day]")?.getBoundingClientRect().width ?? 1

  function startCreate(event: PointerEvent<HTMLDivElement>, date: Date) {
    if (event.button !== 0 || event.target !== event.currentTarget) return
    const rect = event.currentTarget.getBoundingClientRect()
    const mins = Math.floor((((event.clientY - rect.top) / HOUR) * 60) / SNAP) * SNAP
    const start = addMinutes(new Date(date.getFullYear(), date.getMonth(), date.getDate()), mins)
    event.currentTarget.setPointerCapture(event.pointerId)
    setDrag({
      id: "new",
      mode: "create",
      x: event.clientX,
      y: event.clientY,
      origin: { start, end: addMinutes(start, 30) },
      start,
      end: addMinutes(start, 30),
      moved: false,
    })
  }

  function startDrag(event: PointerEvent<HTMLElement>, item: CalendarAppEvent, mode: "move" | "size") {
    if (event.button !== 0) return
    event.stopPropagation()
    event.currentTarget.setPointerCapture(event.pointerId)
    const origin = { start: parseLocal(item.start), end: parseLocal(item.end) }
    setDrag({ id: item.id, mode, x: event.clientX, y: event.clientY, origin, ...origin, moved: false })
  }

  function moveDrag(event: PointerEvent<HTMLElement>) {
    if (!drag) return
    const mins = snap(((event.clientY - drag.y) / HOUR) * 60)
    const moved =
      drag.moved || Math.abs(event.clientY - drag.y) > 4 || Math.abs(event.clientX - drag.x) > 4
    if (drag.mode === "move") {
      const dayShift = Math.round((event.clientX - drag.x) / columnWidth())
      setDrag({
        ...drag,
        moved,
        start: addMinutes(drag.origin.start, mins, dayShift),
        end: addMinutes(drag.origin.end, mins, dayShift),
      })
    } else {
      const end = addMinutes(
        drag.mode === "create" ? drag.origin.start : drag.origin.end,
        drag.mode === "create" ? Math.max(SNAP, mins + SNAP) : mins
      )
      if (end.getTime() - drag.start.getTime() >= SNAP * 60_000) setDrag({ ...drag, moved, end })
    }
  }

  function endDrag(event: PointerEvent<HTMLElement>) {
    if (!drag) return
    event.currentTarget.releasePointerCapture?.(event.pointerId)
    const current = drag
    setDrag(null)
    if (current.mode === "create") {
      const end = current.moved ? current.end : addMinutes(current.start, 30)
      setDraft(newDraft(current.start, end))
      return
    }
    const item = events.find((candidate) => candidate.id === current.id)
    if (!item) return
    if (!current.moved) {
      setDraft(draftFor(item))
      return
    }
    save({ ...item, start: formatLocal(current.start), end: formatLocal(current.end) })
  }

  const nowLine = clock && (
    <span data-slot="cal-now" style={{ top: (minutesOf(clock) / 60) * HOUR }} aria-hidden="true" />
  )

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <div
        ref={root}
        data-slot="cal-app"
        className={cn(
          "caliper-calendar-app-root @container flex h-full min-w-0 flex-col gap-3 p-3.5"
        )}
      >
        <div data-slot="cal-toolbar" className="shrink-0">
          <div className="flex items-center gap-1">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                toward(today < anchor ? -1 : today > anchor ? 1 : 0)
                setAnchor(today)
              }}
            >
              Today
            </Button>
            <Button size="icon-sm" variant="ghost" aria-label="Previous" onClick={() => go(-1)}>
              <ChevronLeft className="size-4" aria-hidden="true" />
            </Button>
            <Button size="icon-sm" variant="ghost" aria-label="Next" onClick={() => go(1)}>
              <ChevronRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
          <h2 id={`${id}-title`} className="min-w-0 flex-1 truncate text-base font-semibold">
            {title}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl
              label="View"
              value={view}
              onValueChange={(value) => setView(value as CalendarView)}
              options={[
                { value: "day", label: "Day" },
                { value: "week", label: narrow ? "3 days" : "Week" },
                { value: "month", label: "Month" },
                { value: "agenda", label: "Agenda" },
              ]}
            />
            <Popover modal={false}>
              <PopoverTrigger asChild>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  data-slot="cal-filter-button"
                  aria-label="Calendars"
                >
                  <SlidersHorizontal className="size-4" aria-hidden="true" />
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-56">
                <Sources calendars={calendars} hidden={hidden} setHidden={setHidden} />
              </PopoverContent>
            </Popover>
            <Button
              size="sm"
              onClick={() => {
                const start = addMinutes(new Date(anchorDate), 9 * 60)
                setDraft(newDraft(start, addMinutes(start, 30)))
              }}
            >
              <Plus className="size-4" aria-hidden="true" />
              New event
            </Button>
          </div>
        </div>

        <div data-slot="cal-body">
          <aside data-slot="cal-side" aria-label="Date and calendars">
            <MiniCalendar
              label="Go to date"
              year={anchorDate.getFullYear()}
              month={anchorDate.getMonth()}
              onMonthChange={(year, month) => setAnchor(dayKey(new Date(year, month, 1)))}
              selected={anchor}
              onSelect={(iso) => setAnchor(iso)}
              marks={(iso) =>
                events.some((event) => event.start.startsWith(iso)) ? "has events" : undefined
              }
              showToday
            />
            <Sources calendars={calendars} hidden={hidden} setHidden={setHidden} />
          </aside>

          <div ref={body} className="flex min-h-0 min-w-0 flex-1 flex-col">
            {(view === "day" || view === "week") && (
              <div data-slot="cal-frame" style={{ ["--cal-days" as string]: days.length }}>
                <div data-slot="cal-head">
                  <span />
                  {days.map((date) => (
                    <button
                      key={dayKey(date)}
                      type="button"
                      data-today={dayKey(date) === today || undefined}
                      onClick={() => {
                        setAnchor(dayKey(date))
                        setView("day")
                      }}
                    >
                      <span>{date.toLocaleDateString("en-GB", { weekday: "short" })}</span>
                      <b>{date.getDate()}</b>
                    </button>
                  ))}
                </div>
                <div data-slot="cal-allday">
                  <span>All day</span>
                  {days.map((date) => (
                    <div key={dayKey(date)}>
                      {onDay(date)
                        .filter((event) => event.allDay)
                        .map((event) => (
                          <button
                            key={event.id}
                            type="button"
                            data-event={event.id}
                            data-slot="cal-chip"
                            style={{ ["--tone" as string]: `var(--caliper-chart-${toneOf(event)})` }}
                            onClick={() => setDraft(draftFor(event))}
                          >
                            {event.title}
                          </button>
                        ))}
                    </div>
                  ))}
                </div>
                <div ref={grid} data-slot="cal-grid" role="grid" aria-labelledby={`${id}-title`}>
                  <div data-slot="cal-hours" aria-hidden="true">
                    {Array.from({ length: 24 }, (_, hour) => (
                      <span key={hour}>
                        {hour === 0 ? "" : `${String(hour).padStart(2, "0")}:00`}
                      </span>
                    ))}
                  </div>
                  {days.map((date) => {
                    const key = dayKey(date)
                    const timed = visible
                      .filter((event) => !event.allDay)
                      .map((event) => {
                        const live =
                          drag && drag.id === event.id && drag.mode !== "create" ? drag : null
                        const start = live?.start ?? parseLocal(event.start)
                        const end = live?.end ?? parseLocal(event.end)
                        return {
                          event,
                          start,
                          end,
                          s: minutesOf(start),
                          f: Math.max(
                            minutesOf(start) + SNAP,
                            dayKey(end) !== dayKey(start) ? 24 * 60 : minutesOf(end)
                          ),
                        }
                      })
                      .filter((item) => dayKey(item.start) === key)

                    return (
                      <div
                        key={key}
                        data-day={key}
                        role="row"
                        aria-label={longDay(date)}
                        onPointerDown={(e) => startCreate(e, date)}
                        onPointerMove={moveDrag}
                        onPointerUp={endDrag}
                      >
                        {layoutColumns(timed).map(({ event, start, end, s, f, col, cols }) => (
                          <div
                            key={event.id}
                            role="gridcell"
                            tabIndex={0}
                            data-event={event.id}
                            data-slot="cal-event"
                            data-dragging={drag?.id === event.id || undefined}
                            data-short={f - s < 45 || undefined}
                            style={{
                              top: (s / 60) * HOUR,
                              height: Math.max(20, ((f - s) / 60) * HOUR - 2),
                              left: `calc(${(col / cols) * 100}% + 2px)`,
                              width: `calc(${100 / cols}% - 4px)`,
                              ["--tone" as string]: `var(--caliper-chart-${toneOf(event)})`,
                            }}
                            onPointerDown={(e) => startDrag(e, event, "move")}
                            onPointerMove={moveDrag}
                            onPointerUp={endDrag}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") setDraft(draftFor(event))
                              else keys(e, event)
                            }}
                          >
                            <b>{event.title}</b>
                            <span>
                              {hm(start)}–{hm(end)}
                              {event.location ? ` · ${event.location}` : ""}
                            </span>
                            <i
                              data-slot="cal-grip"
                              aria-hidden="true"
                              onPointerDown={(e) => startDrag(e, event, "size")}
                              onPointerMove={moveDrag}
                              onPointerUp={endDrag}
                            />
                          </div>
                        ))}
                        {drag?.mode === "create" && dayKey(drag.start) === key && drag.moved && (
                          <div
                            data-slot="cal-event"
                            data-ghost=""
                            aria-hidden="true"
                            style={{
                              top: (minutesOf(drag.start) / 60) * HOUR,
                              height:
                                ((drag.end.getTime() - drag.start.getTime()) / 3_600_000) * HOUR,
                              left: 2,
                              right: 2,
                              ["--tone" as string]: "var(--caliper-brand)",
                            }}
                          >
                            <span>
                              {hm(drag.start)}–{hm(drag.end)}
                            </span>
                          </div>
                        )}
                        {clock && dayKey(clock) === key && nowLine}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {view === "month" && (
              <MonthGrid
                anchor={anchorDate}
                today={today}
                weekStart={weekStart}
                events={visible}
                toneOf={toneOf}
                onOpenDay={(iso) => {
                  setAnchor(iso)
                  setView("day")
                }}
                onOpen={(event) => setDraft(draftFor(event))}
                onCreate={(date) => {
                  const start = addMinutes(date, 9 * 60)
                  setDraft(newDraft(start, addMinutes(start, 60)))
                }}
              />
            )}

            {view === "agenda" && (
              <Agenda
                from={anchorDate}
                events={visible}
                calendars={calendars}
                onOpen={(event) => setDraft(draftFor(event))}
              />
            )}
          </div>
        </div>
      </div>

      {/* In-frame EventEditor overlay */}
      {draft && (
        <EventEditorOverlay
          draft={draft}
          calendars={calendars}
          onClose={() => setDraft(null)}
          onSave={(next) => {
            const eventId = next.id ?? newEventId()
            const start = next.allDay ? `${next.date}T00:00` : `${next.date}T${next.start}`
            const end = next.allDay ? `${next.date}T23:59` : `${next.date}T${next.end}`
            save({
              id: eventId,
              title: next.title.trim() || "Untitled event",
              start,
              end,
              calendar: next.calendar,
              allDay: next.allDay,
              location: next.location.trim() || undefined,
              notes: next.notes.trim() || undefined,
            })
            setDraft(null)
          }}
          onDelete={(eventId) => {
            setEvents((prev) => prev.filter((e) => e.id !== eventId))
            setDraft(null)
          }}
        />
      )}
    </div>
  )
}

function Sources({
  calendars,
  hidden,
  setHidden,
}: {
  calendars: readonly CalendarSource[]
  hidden: string[]
  setHidden: (next: string[]) => void
}) {
  return (
    <fieldset data-slot="cal-sources">
      <legend>Calendars</legend>
      {calendars.map((source) => {
        const checked = !hidden.includes(source.id)
        return (
          <label
            key={source.id}
            style={{ ["--tone" as string]: `var(--caliper-chart-${source.tone})` }}
          >
            <Checkbox
              checked={checked}
              onCheckedChange={(val) =>
                setHidden(
                  val === true
                    ? hidden.filter((item) => item !== source.id)
                    : [...hidden, source.id]
                )
              }
            />
            <span data-slot="cal-swatch" aria-hidden="true" />
            <span>{source.label}</span>
          </label>
        )
      })}
    </fieldset>
  )
}

function MonthGrid({
  anchor,
  today,
  weekStart,
  events,
  toneOf,
  onOpenDay,
  onOpen,
  onCreate,
}: {
  anchor: Date
  today: string
  weekStart: 0 | 1
  events: readonly CalendarAppEvent[]
  toneOf: (event: CalendarAppEvent) => number
  onOpenDay: (iso: string) => void
  onOpen: (event: CalendarAppEvent) => void
  onCreate: (date: Date) => void
}) {
  const first = startOfWeek(new Date(anchor.getFullYear(), anchor.getMonth(), 1), weekStart)
  const cells = Array.from({ length: 42 }, (_, n) => plusDays(first, n))
  const weekdays = cells
    .slice(0, 7)
    .map((date) => date.toLocaleDateString("en-GB", { weekday: "short" }))
  return (
    <div data-slot="cal-month" role="grid">
      <div role="row" data-slot="cal-month-head">
        {weekdays.map((day) => (
          <span key={day} role="columnheader">
            {day}
          </span>
        ))}
      </div>
      {Array.from({ length: 6 }, (_, week) => (
        <div role="row" key={week} data-slot="cal-month-row">
          {cells.slice(week * 7, week * 7 + 7).map((date) => {
            const key = dayKey(date)
            const list = events
              .filter((event) => event.start.startsWith(key))
              .sort((a, b) => Number(!a.allDay) - Number(!b.allDay) || a.start.localeCompare(b.start))
            return (
              <div
                key={key}
                role="gridcell"
                data-outside={date.getMonth() !== anchor.getMonth() || undefined}
                data-today={key === today || undefined}
                onDoubleClick={() => onCreate(date)}
              >
                <button
                  type="button"
                  data-slot="cal-month-day"
                  onClick={() => onOpenDay(key)}
                >
                  {date.getDate()}
                </button>
                {list.slice(0, 2).map((event) => (
                  <button
                    key={event.id}
                    type="button"
                    data-event={event.id}
                    data-slot="cal-chip"
                    data-timed={!event.allDay || undefined}
                    style={{ ["--tone" as string]: `var(--caliper-chart-${toneOf(event)})` }}
                    onClick={() => onOpen(event)}
                  >
                    {!event.allDay && (
                      <span className="tabular-nums">{event.start.slice(11, 16)}</span>
                    )}{" "}
                    {event.title}
                  </button>
                ))}
                {list.length > 2 && (
                  <button type="button" data-slot="cal-more" onClick={() => onOpenDay(key)}>
                    +{list.length - 2} more
                  </button>
                )}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

function Agenda({
  from,
  events,
  calendars,
  onOpen,
}: {
  from: Date
  events: readonly CalendarAppEvent[]
  calendars: readonly CalendarSource[]
  onOpen: (event: CalendarAppEvent) => void
}) {
  const start = new Date(from.getFullYear(), from.getMonth(), 1)
  const days = Array.from(
    { length: new Date(from.getFullYear(), from.getMonth() + 1, 0).getDate() },
    (_, n) => plusDays(start, n)
  )
  const withEvents = days
    .map((date) => ({
      date,
      list: events
        .filter((event) => event.start.startsWith(dayKey(date)))
        .sort((a, b) => a.start.localeCompare(b.start)),
    }))
    .filter((day) => day.list.length)

  if (!withEvents.length)
    return (
      <p className="rounded-lg border px-4 py-10 text-center text-sm text-muted-foreground">
        Nothing planned this month.
      </p>
    )

  return (
    <ol data-slot="cal-agenda">
      {withEvents.map(({ date, list }) => (
        <li key={dayKey(date)}>
          <h3>{longDay(date)}</h3>
          <ul>
            {list.map((event) => (
              <li key={event.id}>
                <button
                  type="button"
                  data-event={event.id}
                  onClick={() => onOpen(event)}
                  style={{
                    ["--tone" as string]: `var(--caliper-chart-${calendars.find((s) => s.id === event.calendar)?.tone ?? 1})`,
                  }}
                >
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {event.allDay
                      ? "All day"
                      : `${event.start.slice(11, 16)}–${event.end.slice(11, 16)}`}
                  </span>
                  <span data-slot="cal-swatch" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{event.title}</span>
                  {event.location && (
                    <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:inline-flex">
                      <MapPin aria-hidden="true" className="size-3.5" />
                      {event.location}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}

function EventEditorOverlay({
  draft,
  calendars,
  onClose,
  onSave,
  onDelete,
}: {
  draft: Draft
  calendars: readonly CalendarSource[]
  onClose: () => void
  onSave: (draft: Draft) => void
  onDelete: (id: string) => void
}) {
  const [form, setForm] = useState<Draft>(draft)
  const [error, setError] = useState<string>()

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setForm((current) => ({ ...current, [key]: value }))

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/30 p-3"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[520px] w-full max-w-md flex-col overflow-hidden rounded-xl border bg-background shadow-xl"
      >
        <div className="flex items-start justify-between border-b px-4 py-3">
          <div>
            <h3 className="text-sm font-semibold">{form.id ? "Edit event" : "New event"}</h3>
            <p className="text-xs text-muted-foreground">
              {longDay(parseLocal(form.date))}
              {form.allDay ? ", all day" : `, ${clockLabel(form.start)}–${clockLabel(form.end)}`}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!form.allDay && form.end <= form.start) {
              setError("The end has to be after the start.")
              return
            }
            onSave(form)
          }}
          className="grid gap-3 overflow-y-auto px-4 py-3"
        >
          <div className="space-y-1">
            <Label className="text-xs">Title</Label>
            <Input
              value={form.title}
              placeholder="Untitled event"
              onChange={(e) => set("title", e.target.value)}
              className="h-8 text-xs"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1">
              <Label className="text-xs">Date</Label>
              <Input
                type="date"
                value={form.date}
                onChange={(e) => e.target.value && set("date", e.target.value)}
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Starts</Label>
              <Select
                disabled={form.allDay}
                value={form.start}
                onValueChange={(v) => set("start", v)}
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {quarterHours.map((slot) => (
                    <SelectItem key={slot.value} value={slot.value}>
                      {slot.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Ends</Label>
              <Select
                disabled={form.allDay}
                value={form.end}
                onValueChange={(v) => {
                  set("end", v)
                  setError(undefined)
                }}
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {quarterHours.map((slot) => (
                    <SelectItem key={slot.value} value={slot.value}>
                      {slot.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {error && <p className="text-xs text-destructive">{error}</p>}

          <label className="flex items-center gap-2 text-xs">
            <Switch checked={form.allDay} onCheckedChange={(v) => set("allDay", v)} />
            All day
          </label>

          <div className="space-y-1">
            <Label className="text-xs">Calendar</Label>
            <Select value={form.calendar} onValueChange={(v) => set("calendar", v)}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {calendars.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label className="text-xs">Location</Label>
            <Input
              value={form.location}
              onChange={(e) => set("location", e.target.value)}
              placeholder="Optional"
              className="h-8 text-xs"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs">Notes</Label>
            <Textarea
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
              rows={2}
              placeholder="Optional"
              className="text-xs"
            />
          </div>

          <div className="flex items-center justify-between border-t pt-3">
            {form.id ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive"
                onClick={() => onDelete(form.id!)}
              >
                Delete
              </Button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" size="sm">
                {form.id ? "Save" : "Add event"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
