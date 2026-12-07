// 自建仿制：参考 https://www.shadcnblocks.com/block/calendar19，不是原作代码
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
  isSameWeek,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
  subWeeks,
} from "date-fns"
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Sparkles,
  Trash2,
  Users,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  INITIAL_NLP_EVENTS,
  NLP_COLOR_STYLES,
  NLP_TODAY,
  formatDurationLabel,
  formatShortTime,
  parseNaturalLanguageInput,
  type NlpEvent,
  type NlpEventColor,
} from "./parser"

const START_HOUR = 7
const END_HOUR = 22
const HOUR_HEIGHT = 44 // px per hour
const MINI_WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"]
const COLOR_ORDER: NlpEventColor[] = ["coral", "teal", "amber"]
const CURRENT_TIME_MIN = 10 * 60 + 45 // 10:45 AM on Wed Oct 21

interface PositionedNlpEvent {
  event: NlpEvent
  col: number
  totalCols: number
}

function layoutOverlapping(dayEvents: NlpEvent[]): PositionedNlpEvent[] {
  const sorted = [...dayEvents].sort(
    (a, b) => a.startMin - b.startMin || b.endMin - a.endMin
  )
  const out: PositionedNlpEvent[] = []
  let cluster: NlpEvent[] = []
  let clusterEnd = -1

  const flush = () => {
    if (!cluster.length) return
    const colEnds: number[] = []
    const items: { event: NlpEvent; col: number }[] = []
    for (const ev of cluster) {
      let col = colEnds.findIndex((end) => end <= ev.startMin)
      if (col === -1) {
        col = colEnds.length
        colEnds.push(ev.endMin)
      } else {
        colEnds[col] = ev.endMin
      }
      items.push({ event: ev, col })
    }
    const totalCols = Math.max(1, colEnds.length)
    for (const item of items) out.push({ ...item, totalCols })
    cluster = []
    clusterEnd = -1
  }

  for (const ev of sorted) {
    if (!cluster.length || ev.startMin < clusterEnd) {
      cluster.push(ev)
      clusterEnd = Math.max(clusterEnd, ev.endMin)
    } else {
      flush()
      cluster = [ev]
      clusterEnd = ev.endMin
    }
  }
  flush()
  return out
}

export default function ShadcnblocksNlpWeekDemo() {
  const [anchorDate, setAnchorDate] = useState<Date>(NLP_TODAY)
  const [miniMonth, setMiniMonth] = useState<Date>(() => startOfMonth(NLP_TODAY))
  const [events, setEvents] = useState<NlpEvent[]>(INITIAL_NLP_EVENTS)
  const [selectedEventId, setSelectedEventId] = useState<string | null>("n-6") // Customer interview

  // Natural language bar state — pre-filled so the signature parsed pills + live dashed draft show immediately
  const [nlpText, setNlpText] = useState("AI Meetup Thu 2pm 90m")
  const [draftColor, setDraftColor] = useState<NlpEventColor>("coral")

  const scrollRef = useRef<HTMLDivElement | null>(null)

  // Scroll the internal time-grid slightly so 8AM..4PM (and the 2pm draft block) are centered inside the 560px frame
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 28
    }
  }, [])

  const weekDays = useMemo(() => {
    const start = startOfWeek(anchorDate, { weekStartsOn: 1 })
    return Array.from({ length: 7 }, (_, i) => addDays(start, i))
  }, [anchorDate])

  const miniWeeks = useMemo(() => {
    const start = startOfWeek(startOfMonth(miniMonth), { weekStartsOn: 1 })
    const end = endOfWeek(endOfMonth(miniMonth), { weekStartsOn: 1 })
    const all = eachDayOfInterval({ start, end })
    const rows: Date[][] = []
    for (let i = 0; i < all.length; i += 7) rows.push(all.slice(i, i + 7))
    return rows
  }, [miniMonth])

  const eventDateSet = useMemo(() => {
    const s = new Set<string>()
    for (const ev of events) s.add(ev.date)
    return s
  }, [events])

  const parsedDraft = useMemo(
    () => parseNaturalLanguageInput(nlpText, anchorDate, draftColor),
    [nlpText, anchorDate, draftColor]
  )

  const selectedEvent = useMemo(
    () => events.find((e) => e.id === selectedEventId) ?? null,
    [events, selectedEventId]
  )

  const upNextEvents = useMemo(() => {
    const todayKey = format(NLP_TODAY, "yyyy-MM-dd")
    return events
      .filter((ev) => {
        if (ev.date > todayKey) return true
        if (ev.date === todayKey && ev.startMin >= CURRENT_TIME_MIN) return true
        return false
      })
      .sort((a, b) => a.date.localeCompare(b.date) || a.startMin - b.startMin)
      .slice(0, 5)
  }, [events])

  const commitDraft = () => {
    if (!parsedDraft) return
    const created: NlpEvent = {
      id: `n-${Date.now()}`,
      title: parsedDraft.title,
      date: parsedDraft.dateKey,
      startMin: parsedDraft.startMin,
      endMin: parsedDraft.endMin,
      color: parsedDraft.color,
      location: "Scheduled via AI command",
    }
    setEvents((prev) => [...prev, created])
    setSelectedEventId(created.id)
    setAnchorDate(parsedDraft.date)
    setMiniMonth(startOfMonth(parsedDraft.date))
    setNlpText("")
  }

  const handleDeleteEvent = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id))
    if (selectedEventId === id) setSelectedEventId(null)
  }

  const cycleDraftColor = () => {
    setDraftColor((prev) => {
      const idx = COLOR_ORDER.indexOf(prev)
      return COLOR_ORDER[(idx + 1) % COLOR_ORDER.length]
    })
  }

  const hours = useMemo(
    () => Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i),
    []
  )

  const todayKey = format(NLP_TODAY, "yyyy-MM-dd")
  const nowLineTop = ((CURRENT_TIME_MIN - START_HOUR * 60) / 60) * HOUR_HEIGHT

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background text-foreground select-none">
      <div className="flex h-full w-full bg-white dark:bg-zinc-950">
        {/* Left Sidebar */}
        <aside className="flex w-[240px] shrink-0 flex-col gap-3.5 overflow-y-auto border-r border-zinc-200/80 px-3.5 py-3 dark:border-zinc-800">
          {/* Mini Month Calendar */}
          <div>
            <div className="mb-2 flex items-center justify-between px-0.5">
              <span className="text-[12.5px] font-semibold text-zinc-900 dark:text-zinc-100">
                {format(miniMonth, "MMMM yyyy")}
              </span>
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => setMiniMonth((m) => subMonths(m, 1))}
                  className="flex size-5 items-center justify-center rounded text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setMiniMonth((m) => addMonths(m, 1))}
                  className="flex size-5 items-center justify-center rounded text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  aria-label="Next month"
                >
                  <ChevronRight className="size-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 text-center text-[10px] font-medium text-zinc-400">
              {MINI_WEEKDAYS.map((wd, i) => (
                <div key={`${wd}-${i}`} className="py-0.5">
                  {wd}
                </div>
              ))}
            </div>

            <div className="mt-0.5 space-y-0.5">
              {miniWeeks.map((row, rowIdx) => {
                const isActiveWeek = isSameWeek(row[0], anchorDate, { weekStartsOn: 1 })
                return (
                  <div
                    key={rowIdx}
                    className={cn(
                      "grid grid-cols-7 rounded-md py-0.5 text-center text-[11px]",
                      isActiveWeek && "bg-zinc-100/90 dark:bg-zinc-800/70"
                    )}
                  >
                    {row.map((d) => {
                      const key = format(d, "yyyy-MM-dd")
                      const inM = isSameMonth(d, miniMonth)
                      const isToday = isSameDay(d, NLP_TODAY)
                      const hasEv = eventDateSet.has(key)
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            setAnchorDate(d)
                            if (!isSameMonth(d, miniMonth)) setMiniMonth(startOfMonth(d))
                          }}
                          className="relative mx-auto flex size-6 flex-col items-center justify-center rounded-full transition-colors hover:bg-zinc-200/70 dark:hover:bg-zinc-700"
                        >
                          <span
                            className={cn(
                              "flex size-5 items-center justify-center rounded-full leading-none",
                              isToday
                                ? "bg-zinc-900 font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900"
                                : inM
                                  ? "font-medium text-zinc-800 dark:text-zinc-200"
                                  : "text-zinc-400 dark:text-zinc-600"
                            )}
                          >
                            {format(d, "d")}
                          </span>
                          {hasEv && !isToday && (
                            <span className="absolute -bottom-0.5 size-[3px] rounded-full bg-zinc-400" />
                          )}
                        </button>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Selected Event Detail Card */}
          {selectedEvent && (
            <div className="rounded-xl border border-zinc-200/90 bg-white p-3 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900/80">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={cn(
                      "size-2 shrink-0 rounded-full",
                      NLP_COLOR_STYLES[selectedEvent.color].dot
                    )}
                  />
                  <span className="truncate text-[12.5px] font-semibold text-zinc-900 dark:text-zinc-100">
                    {selectedEvent.title}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedEventId(null)}
                  className="rounded p-0.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800"
                  aria-label="Close detail"
                >
                  <X className="size-3.5" />
                </button>
              </div>

              <div className="mt-2.5 space-y-1.5 text-[11.5px] text-zinc-600 dark:text-zinc-400">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="size-3.5 shrink-0 text-zinc-400" />
                  <span>{format(parseISO(selectedEvent.date), "EEE, MMM d")}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="size-3.5 shrink-0 text-zinc-400" />
                  <span>
                    {formatShortTime(selectedEvent.startMin)} –{" "}
                    {formatShortTime(selectedEvent.endMin)}
                  </span>
                </div>
                {selectedEvent.location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="size-3.5 shrink-0 text-zinc-400" />
                    <span className="truncate">{selectedEvent.location}</span>
                  </div>
                )}
                {selectedEvent.attendeeInitials && selectedEvent.attendeeInitials.length > 0 && (
                  <div className="flex items-center gap-2">
                    <Users className="size-3.5 shrink-0 text-zinc-400" />
                    <div className="flex -space-x-1">
                      {selectedEvent.attendeeInitials.map((ini) => (
                        <span
                          key={ini}
                          className="flex size-5 items-center justify-center rounded-full border border-white bg-amber-100 text-[9px] font-semibold text-amber-900 dark:border-zinc-900 dark:bg-amber-900/70 dark:text-amber-100"
                        >
                          {ini}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleDeleteEvent(selectedEvent.id)}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-zinc-200 py-1.5 text-[11.5px] font-medium text-zinc-800 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-red-950/50"
              >
                <Trash2 className="size-3.5" />
                <span>Delete event</span>
              </button>
            </div>
          )}

          {/* UP NEXT List */}
          <div>
            <div className="mb-2 text-[10px] font-semibold tracking-wider text-zinc-500 uppercase">
              Up Next
            </div>
            <div className="space-y-2">
              {upNextEvents.map((ev) => {
                const isSel = ev.id === selectedEventId
                const dayLabel =
                  ev.date === todayKey
                    ? "Today"
                    : format(parseISO(ev.date), "EEE, MMM d")
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => {
                      setSelectedEventId(ev.id)
                      setAnchorDate(parseISO(ev.date))
                    }}
                    className={cn(
                      "flex w-full items-stretch gap-2 rounded-lg p-1 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900",
                      isSel && "bg-zinc-100/80 dark:bg-zinc-800/70"
                    )}
                  >
                    <span
                      className={cn(
                        "w-[3px] shrink-0 rounded-full",
                        NLP_COLOR_STYLES[ev.color].bar
                      )}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[11.5px] font-medium text-zinc-900 dark:text-zinc-100">
                        {ev.title}
                      </div>
                      <div className="text-[10.5px] text-zinc-500 dark:text-zinc-400">
                        {dayLabel} · {formatShortTime(ev.startMin)}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </aside>

        {/* Right Main NLP Week Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Header */}
          <header className="flex shrink-0 items-center justify-between px-4 pt-3 pb-2">
            <h2 className="text-[15.5px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              {format(anchorDate, "MMMM yyyy")}
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setAnchorDate(NLP_TODAY)
                  setMiniMonth(startOfMonth(NLP_TODAY))
                }}
                className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => {
                  const prev = subWeeks(anchorDate, 1)
                  setAnchorDate(prev)
                  setMiniMonth(startOfMonth(prev))
                }}
                className="flex size-7 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                aria-label="Previous week"
              >
                <ChevronLeft className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = addWeeks(anchorDate, 1)
                  setAnchorDate(next)
                  setMiniMonth(startOfMonth(next))
                }}
                className="flex size-7 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                aria-label="Next week"
              >
                <ChevronRight className="size-3.5" />
              </button>
            </div>
          </header>

          {/* Natural Language AI Command Input Bar */}
          <div className="shrink-0 px-4 pb-2.5">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                commitDraft()
              }}
              className="flex items-center gap-2 rounded-xl border border-zinc-300/90 bg-white px-3 py-1.5 shadow-2xs transition-colors focus-within:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-900"
            >
              <Sparkles className="size-3.5 shrink-0 text-zinc-400" />
              <input
                type="text"
                value={nlpText}
                onChange={(e) => setNlpText(e.target.value)}
                placeholder='Try "Lunch with Mariana fri 1pm 45m"'
                className="min-w-0 flex-1 bg-transparent text-[12.5px] text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-100"
              />
              {nlpText && (
                <button
                  type="button"
                  onClick={() => setNlpText("")}
                  className="rounded p-0.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800"
                  aria-label="Clear command"
                >
                  <X className="size-3.5" />
                </button>
              )}
              <button
                type="submit"
                disabled={!parsedDraft}
                className="shrink-0 rounded-md border border-zinc-200/90 bg-zinc-50 px-2 py-0.5 font-mono text-[10.5px] text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-45 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400"
              >
                ↵ to add
              </button>
            </form>

            {/* Parsed Semantic Token Pills */}
            {parsedDraft && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={cycleDraftColor}
                  title="Click to cycle event color"
                  className="flex items-center gap-1.5 rounded-md bg-zinc-900 px-2 py-0.5 font-medium text-white transition-opacity hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900"
                >
                  <span
                    className={cn(
                      "size-2 rounded-full",
                      NLP_COLOR_STYLES[parsedDraft.color].dot
                    )}
                  />
                  <span>{parsedDraft.title}</span>
                </button>
                <span className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                  Day{" "}
                  <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {format(parsedDraft.date, "EEE, MMM d")}
                  </strong>
                </span>
                <span className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                  Time{" "}
                  <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {formatShortTime(parsedDraft.startMin)}
                  </strong>
                </span>
                <span className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                  Duration{" "}
                  <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {formatDurationLabel(parsedDraft.durationMin)}
                  </strong>
                </span>
              </div>
            )}
          </div>

          {/* Week Column Headers */}
          <div className="flex shrink-0 border-y border-zinc-200/80 dark:border-zinc-800">
            <div className="w-12 shrink-0 border-r border-zinc-200/70 dark:border-zinc-800" />
            <div className="grid flex-1 grid-cols-7">
              {weekDays.map((d) => {
                const isToday = isSameDay(d, NLP_TODAY)
                return (
                  <div
                    key={d.toISOString()}
                    className="flex items-center justify-center gap-1.5 border-r border-zinc-200/70 py-2 text-xs last:border-r-0 dark:border-zinc-800"
                  >
                    <span className="text-zinc-500 dark:text-zinc-400">
                      {format(d, "EEE")}
                    </span>
                    <span
                      className={cn(
                        "flex size-6 items-center justify-center rounded-full font-semibold",
                        isToday
                          ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                          : "text-zinc-900 dark:text-zinc-100"
                      )}
                    >
                      {format(d, "d")}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Scrollable Time Grid */}
          <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
            <div
              className="relative flex"
              style={{ height: `${hours.length * HOUR_HEIGHT}px` }}
            >
              {/* Time Gutter */}
              <div className="w-12 shrink-0 border-r border-zinc-200/70 dark:border-zinc-800">
                {hours.map((h) => (
                  <div
                    key={h}
                    style={{ height: `${HOUR_HEIGHT}px` }}
                    className="pr-2 pt-0.5 text-right text-[10px] font-medium text-zinc-400"
                  >
                    {h === 12 ? "12PM" : h > 12 ? `${h - 12}PM` : `${h}AM`}
                  </div>
                ))}
              </div>

              {/* 7 Day Columns */}
              <div className="relative grid flex-1 grid-cols-7">
                {weekDays.map((d) => {
                  const key = format(d, "yyyy-MM-dd")
                  const dayEvents = events.filter((ev) => ev.date === key)
                  const positioned = layoutOverlapping(dayEvents)
                  const isToday = key === todayKey
                  const hasDraft = parsedDraft && parsedDraft.dateKey === key

                  return (
                    <div
                      key={key}
                      className="relative border-r border-zinc-200/70 last:border-r-0 dark:border-zinc-800"
                    >
                      {/* Hour Slots — click to prefill NLP command bar */}
                      {hours.map((h) => (
                        <div
                          key={h}
                          style={{ height: `${HOUR_HEIGHT}px` }}
                          onClick={() => {
                            const dayShort = format(d, "EEE")
                            const hLabel =
                              h === 12 ? "12pm" : h > 12 ? `${h - 12}pm` : `${h}am`
                            setNlpText(`Team sync ${dayShort} ${hLabel} 60m`)
                          }}
                          className="cursor-pointer border-b border-zinc-100 transition-colors hover:bg-zinc-50/70 dark:border-zinc-800/70 dark:hover:bg-zinc-900/40"
                        />
                      ))}

                      {/* Red Current Time Line on Today */}
                      {isToday && (
                        <div
                          style={{ top: `${nowLineTop}px` }}
                          className="pointer-events-none absolute inset-x-0 z-20 flex items-center"
                        >
                          <span className="-ml-1 size-2 rounded-full bg-red-500" />
                          <div className="h-[1.5px] flex-1 bg-red-500" />
                        </div>
                      )}

                      {/* Committed Events */}
                      {positioned.map(({ event: ev, col, totalCols }) => {
                        const style = NLP_COLOR_STYLES[ev.color]
                        const top = ((ev.startMin - START_HOUR * 60) / 60) * HOUR_HEIGHT
                        const height = Math.max(
                          20,
                          ((ev.endMin - ev.startMin) / 60) * HOUR_HEIGHT - 2
                        )
                        const widthPct = 100 / totalCols
                        const leftPct = col * widthPct
                        const isSel = ev.id === selectedEventId
                        const isShort = ev.endMin - ev.startMin <= 30

                        return (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setSelectedEventId(ev.id)
                            }}
                            style={{
                              top: `${top + 1}px`,
                              height: `${height}px`,
                              left: `calc(${leftPct}% + 2px)`,
                              width: `calc(${widthPct}% - 4px)`,
                            }}
                            className={cn(
                              "absolute z-10 overflow-hidden rounded-r-lg rounded-l-[3px] border-l-[3px] px-1.5 py-1 text-left transition-shadow",
                              style.block,
                              isSel &&
                                "z-20 ring-[1.5px] ring-zinc-700/75 dark:ring-zinc-200/80"
                            )}
                          >
                            <div className="truncate text-[11px] leading-tight font-semibold">
                              {ev.title}
                            </div>
                            {!isShort && (
                              <div className="mt-0.5 truncate text-[10px] leading-tight text-zinc-600 dark:text-zinc-300/80">
                                {formatShortTime(ev.startMin)} – {formatShortTime(ev.endMin)}
                              </div>
                            )}
                          </button>
                        )
                      })}

                      {/* Live Dashed Draft Preview Block */}
                      {hasDraft && parsedDraft && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            commitDraft()
                          }}
                          title="Click or press Enter to add event"
                          style={{
                            top: `${
                              ((parsedDraft.startMin - START_HOUR * 60) / 60) * HOUR_HEIGHT + 1
                            }px`,
                            height: `${Math.max(
                              34,
                              ((parsedDraft.endMin - parsedDraft.startMin) / 60) * HOUR_HEIGHT - 2
                            )}px`,
                          }}
                          className="absolute inset-x-1 z-20 flex flex-col justify-center overflow-hidden rounded-lg border-[1.5px] border-dashed border-zinc-800 bg-white/95 px-2 py-0.5 text-left shadow-sm transition-colors hover:bg-zinc-50 dark:border-zinc-200 dark:bg-zinc-900/95"
                        >
                          <div className="truncate text-[11px] leading-tight font-semibold text-zinc-900 dark:text-zinc-100">
                            {parsedDraft.title}
                          </div>
                          <div className="truncate text-[10px] leading-tight text-zinc-500 dark:text-zinc-400">
                            {formatShortTime(parsedDraft.startMin)} –{" "}
                            {formatShortTime(parsedDraft.endMin)}
                          </div>
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
