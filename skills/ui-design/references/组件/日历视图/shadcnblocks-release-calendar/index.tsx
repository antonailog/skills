// 自建仿制：参考 https://www.shadcnblocks.com/block/calendar22，不是原作代码
import { useMemo, useState } from "react"
import {
  addMonths,
  differenceInCalendarDays,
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
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Lock,
  Rocket,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  INITIAL_FREEZE_WINDOWS,
  INITIAL_MILESTONES,
  INITIAL_WORKSTREAMS,
  RELEASE_TODAY_KEY,
  TRACK_META,
  type FreezeWindow,
  type ReleaseMilestone,
  type ReleaseTrack,
  type ReleaseWorkstream,
} from "./data"

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const TRACK_KEYS: ReleaseTrack[] = ["web", "ios", "android", "marketing"]

const FREEZE_HATCH_STYLE: React.CSSProperties = {
  backgroundImage:
    "repeating-linear-gradient(-45deg, transparent, transparent 5px, rgba(244, 63, 94, 0.14) 5px, rgba(244, 63, 94, 0.14) 9.5px)",
}

interface PlacedBar {
  workstream: ReleaseWorkstream
  startCol: number
  endCol: number
  lane: number
  continuesFromPrev: boolean
  continuesToNext: boolean
}

type SelectedItem =
  | { kind: "workstream"; item: ReleaseWorkstream }
  | { kind: "milestone"; item: ReleaseMilestone }

function packWeekBars(
  weekStartKey: string,
  weekEndKey: string,
  workstreams: ReleaseWorkstream[]
): PlacedBar[] {
  const overlapping = workstreams.filter(
    (w) => w.start <= weekEndKey && w.end >= weekStartKey
  )

  const weekStart = parseISO(weekStartKey)
  const segments = overlapping
    .map((w) => {
      const clampedStart = w.start < weekStartKey ? weekStartKey : w.start
      const clampedEnd = w.end > weekEndKey ? weekEndKey : w.end
      const startCol = Math.max(
        0,
        Math.min(6, differenceInCalendarDays(parseISO(clampedStart), weekStart))
      )
      const endCol = Math.max(
        startCol,
        Math.min(6, differenceInCalendarDays(parseISO(clampedEnd), weekStart))
      )
      return {
        workstream: w,
        startCol,
        endCol,
        continuesFromPrev: w.start < weekStartKey,
        continuesToNext: w.end > weekEndKey,
      }
    })
    .sort((a, b) => {
      // Keep continuing bars at the top lanes, then earlier start, then longer span
      if (a.continuesFromPrev !== b.continuesFromPrev) {
        return a.continuesFromPrev ? -1 : 1
      }
      if (a.startCol !== b.startCol) return a.startCol - b.startCol
      return b.endCol - b.startCol - (a.endCol - a.startCol)
    })

  const laneEnds: number[] = []
  const placed: PlacedBar[] = []

  for (const seg of segments) {
    let lane = laneEnds.findIndex((lastCol) => lastCol < seg.startCol)
    if (lane === -1) {
      lane = laneEnds.length
      laneEnds.push(seg.endCol)
    } else {
      laneEnds[lane] = seg.endCol
    }
    placed.push({ ...seg, lane })
  }

  return placed
}

export default function ShadcnblocksReleaseCalendarDemo() {
  const [currentMonth, setCurrentMonth] = useState(() => new Date(2026, 9, 1)) // October 2026
  const [enabledTracks, setEnabledTracks] = useState<Record<ReleaseTrack, boolean>>({
    web: true,
    ios: true,
    android: true,
    marketing: true,
  })
  const [showFreeze, setShowFreeze] = useState(true)
  const [selected, setSelected] = useState<SelectedItem | null>(null)

  const weeks = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 1 })
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 1 })
    const days = eachDayOfInterval({ start, end })
    const rows: Date[][] = []
    for (let i = 0; i < days.length; i += 7) rows.push(days.slice(i, i + 7))
    return rows
  }, [currentMonth])

  const visibleWorkstreams = useMemo(
    () => INITIAL_WORKSTREAMS.filter((w) => enabledTracks[w.track]),
    [enabledTracks]
  )

  const visibleMilestones = useMemo(
    () => INITIAL_MILESTONES.filter((m) => enabledTracks[m.track]),
    [enabledTracks]
  )

  const toggleTrack = (track: ReleaseTrack) => {
    setEnabledTracks((prev) => ({ ...prev, [track]: !prev[track] }))
  }

  const getFreezeForDate = (dateKey: string): FreezeWindow | undefined => {
    if (!showFreeze) return undefined
    return INITIAL_FREEZE_WINDOWS.find((f) => dateKey >= f.start && dateKey <= f.end)
  }

  const getOverlappingFreezes = (w: ReleaseWorkstream): FreezeWindow[] =>
    INITIAL_FREEZE_WINDOWS.filter((f) => w.start <= f.end && w.end >= f.start)

  const isOct2026 =
    currentMonth.getFullYear() === 2026 && currentMonth.getMonth() === 9

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-white text-zinc-900 select-none dark:bg-zinc-950 dark:text-zinc-100">
      {/* Top Toolbar */}
      <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-zinc-200/80 px-4 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <Rocket className="size-4 text-zinc-700 dark:text-zinc-300" />
          <h2 className="text-[14.5px] font-semibold tracking-tight">
            Releases · {format(currentMonth, "MMMM yyyy")}
          </h2>
          <div className="ml-1 flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => setCurrentMonth((m) => subMonths(m, 1))}
              className="flex size-6 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
              aria-label="Previous month"
            >
              <ChevronLeft className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
              className="flex size-6 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
              aria-label="Next month"
            >
              <ChevronRight className="size-3.5" />
            </button>
          </div>
          {!isOct2026 && (
            <button
              type="button"
              onClick={() => setCurrentMonth(new Date(2026, 9, 1))}
              className="rounded-md border border-zinc-200 px-2 py-0.5 text-[11px] font-medium text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300"
            >
              Oct 2026
            </button>
          )}
        </div>

        {/* Track Filter Pills + Freeze Toggle */}
        <div className="flex flex-wrap items-center gap-1.5">
          {TRACK_KEYS.map((track) => {
            const meta = TRACK_META[track]
            const active = enabledTracks[track]
            return (
              <button
                key={track}
                type="button"
                onClick={() => toggleTrack(track)}
                className={cn(
                  "flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11.5px] font-medium transition-all",
                  active
                    ? "border-zinc-200 bg-white text-zinc-800 shadow-2xs hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                    : "border-transparent bg-zinc-100/70 text-zinc-400 line-through opacity-60 hover:opacity-85 dark:bg-zinc-900/50 dark:text-zinc-500"
                )}
              >
                <span className={cn("size-2 rounded-full", meta.dot)} />
                <span>{meta.label}</span>
              </button>
            )
          })}

          <button
            type="button"
            onClick={() => setShowFreeze((v) => !v)}
            className={cn(
              "ml-1 flex items-center gap-1.5 rounded-md px-2 py-1 text-[11.5px] font-medium transition-opacity",
              showFreeze
                ? "text-zinc-600 hover:bg-rose-50/70 dark:text-zinc-300 dark:hover:bg-rose-950/40"
                : "text-zinc-400 line-through opacity-55"
            )}
          >
            <span
              style={FREEZE_HATCH_STYLE}
              className="size-3.5 rounded-[3px] border border-rose-200 dark:border-rose-800"
            />
            <span>Freeze</span>
          </button>
        </div>
      </header>

      {/* Weekday Header */}
      <div className="grid shrink-0 grid-cols-7 border-b border-zinc-200/80 dark:border-zinc-800">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="px-2.5 py-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Month Release Rows */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {weeks.map((weekDays, weekIdx) => {
          const weekStartKey = format(weekDays[0], "yyyy-MM-dd")
          const weekEndKey = format(weekDays[6], "yyyy-MM-dd")
          const bars = packWeekBars(weekStartKey, weekEndKey, visibleWorkstreams)

          // Calculate max lane per column so milestones sit cleanly beneath spanning bars
          const maxLaneByCol = [0, 0, 0, 0, 0, 0, 0].map((_, col) => {
            let maxL = -1
            for (const b of bars) {
              if (col >= b.startCol && col <= b.endCol) {
                maxL = Math.max(maxL, b.lane)
              }
            }
            return maxL
          })

          // Dynamic min height so all 5 weeks fit cleanly inside 560px with zero clipping
          const maxRowsInWeek = Math.max(
            3,
            ...weekDays.map((d, col) => {
              const key = format(d, "yyyy-MM-dd")
              const msCount = visibleMilestones.filter((m) => m.date === key).length
              return maxLaneByCol[col] + 1 + msCount
            })
          )
          const rowMinHeight = Math.max(88, 26 + maxRowsInWeek * 19)

          return (
            <div
              key={weekIdx}
              style={{ minHeight: `${rowMinHeight}px` }}
              onClick={() => setSelected(null)}
              className="relative grid flex-1 grid-cols-7 border-b border-zinc-200/80 last:border-b-0 dark:border-zinc-800"
            >
              {/* Layer 1: Day Cells + Freeze Windows */}
              {weekDays.map((day) => {
                const key = format(day, "yyyy-MM-dd")
                const inMonth = isSameMonth(day, currentMonth)
                const isToday = key === RELEASE_TODAY_KEY
                const freeze = getFreezeForDate(key)
                const isFreezeStart = freeze && freeze.start === key

                return (
                  <div
                    key={key}
                    style={freeze ? FREEZE_HATCH_STYLE : undefined}
                    className={cn(
                      "relative border-r border-zinc-200/70 p-1.5 last:border-r-0 dark:border-zinc-800",
                      !inMonth && !freeze && "bg-zinc-50/50 dark:bg-zinc-900/25"
                    )}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={cn(
                          "inline-flex size-5 items-center justify-center rounded-full text-[11px] font-medium",
                          isToday
                            ? "bg-zinc-900 font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900"
                            : inMonth
                              ? "text-zinc-800 dark:text-zinc-200"
                              : "text-zinc-400 dark:text-zinc-600"
                        )}
                      >
                        {format(day, "d")}
                      </span>

                      {isFreezeStart && freeze && (
                        <span className="inline-flex items-center gap-1 rounded px-1 text-[10px] font-semibold text-rose-600 dark:text-rose-400">
                          <Lock className="size-2.5 shrink-0" />
                          <span className="truncate">{freeze.label}</span>
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}

              {/* Layer 2: Multi-day Spanning Workstream Bars */}
              {bars.map((bar) => {
                const meta = TRACK_META[bar.workstream.track]
                const leftPct = (bar.startCol / 7) * 100
                const widthPct = ((bar.endCol - bar.startCol + 1) / 7) * 100
                const isSelected =
                  selected?.kind === "workstream" &&
                  selected.item.id === bar.workstream.id

                return (
                  <button
                    key={`${bar.workstream.id}-${weekIdx}`}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelected({ kind: "workstream", item: bar.workstream })
                    }}
                    style={{
                      top: `${25 + bar.lane * 19}px`,
                      left: bar.continuesFromPrev ? `${leftPct}%` : `calc(${leftPct}% + 4px)`,
                      width:
                        bar.continuesFromPrev && bar.continuesToNext
                          ? `${widthPct}%`
                          : bar.continuesFromPrev || bar.continuesToNext
                            ? `calc(${widthPct}% - 4px)`
                            : `calc(${widthPct}% - 8px)`,
                    }}
                    className={cn(
                      "absolute z-10 flex h-[17px] items-center gap-1 border px-1.5 text-left text-[10.5px] leading-none font-medium transition-all",
                      meta.bar,
                      !bar.continuesFromPrev ? "rounded-l-[5px]" : "border-l-0",
                      !bar.continuesToNext ? "rounded-r-[5px]" : "border-r-0",
                      isSelected &&
                        "z-20 ring-[1.5px] ring-zinc-900 dark:ring-zinc-100"
                    )}
                  >
                    {bar.continuesFromPrev && (
                      <ChevronLeft className="size-2.5 shrink-0 opacity-65" />
                    )}
                    <span className="truncate">{bar.workstream.title}</span>
                  </button>
                )
              })}

              {/* Layer 3: Single-day Milestone Diamonds */}
              {weekDays.map((day, col) => {
                const key = format(day, "yyyy-MM-dd")
                const dayMilestones = visibleMilestones.filter((m) => m.date === key)
                if (!dayMilestones.length) return null
                const baseLane = maxLaneByCol[col] + 1

                return dayMilestones.map((ms, idx) => {
                  const meta = TRACK_META[ms.track]
                  const isSelected =
                    selected?.kind === "milestone" && selected.item.id === ms.id
                  const leftPct = (col / 7) * 100
                  const widthPct = 100 / 7

                  return (
                    <button
                      key={ms.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelected({ kind: "milestone", item: ms })
                      }}
                      style={{
                        top: `${25 + (baseLane + idx) * 19}px`,
                        left: `calc(${leftPct}% + 6px)`,
                        width: `calc(${widthPct}% - 12px)`,
                      }}
                      className={cn(
                        "absolute z-10 flex h-[17px] items-center gap-1.5 rounded px-1 text-left text-[10.5px] leading-none font-semibold text-zinc-900 transition-colors hover:bg-zinc-100/90 dark:text-zinc-100 dark:hover:bg-zinc-800/80",
                        isSelected &&
                          "z-20 bg-zinc-100 ring-1 ring-zinc-900 dark:bg-zinc-800 dark:ring-zinc-200"
                      )}
                    >
                      <span
                        className={cn(
                          "size-2 shrink-0 rotate-45 rounded-[1px]",
                          meta.diamond
                        )}
                      />
                      <span className="truncate">{ms.title}</span>
                    </button>
                  )
                })
              })}
            </div>
          )
        })}
      </div>

      {/* Floating Compact Inspector Card when a Bar or Milestone is Clicked (in-frame) */}
      {selected && (
        <div className="absolute right-4 bottom-4 z-30 w-80 rounded-xl border border-zinc-200/90 bg-white/95 p-3.5 shadow-xl backdrop-blur-xs dark:border-zinc-800 dark:bg-zinc-900/95">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold",
                    TRACK_META[selected.item.track].badge
                  )}
                >
                  <span
                    className={cn(
                      selected.kind === "milestone"
                        ? "size-1.5 rotate-45"
                        : "size-1.5 rounded-full",
                      TRACK_META[selected.item.track].dot
                    )}
                  />
                  {TRACK_META[selected.item.track].label} ·{" "}
                  {selected.kind === "milestone" ? "Milestone" : "Workstream"}
                </span>
                <span className="text-[10.5px] text-zinc-400">
                  {selected.item.owner}
                </span>
              </div>
              <h3 className="mt-1 truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                {selected.item.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              aria-label="Close details"
            >
              <X className="size-3.5" />
            </button>
          </div>

          <div className="mt-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            {selected.kind === "workstream" ? (
              <>
                {format(parseISO(selected.item.start), "MMM d")} –{" "}
                {format(parseISO(selected.item.end), "MMM d, yyyy")} (
                {differenceInCalendarDays(
                  parseISO(selected.item.end),
                  parseISO(selected.item.start)
                ) + 1}{" "}
                days)
              </>
            ) : (
              format(parseISO(selected.item.date), "EEEE, MMMM d, yyyy")
            )}
          </div>

          <p className="mt-1.5 text-[11.5px] leading-relaxed text-zinc-700 dark:text-zinc-300">
            {selected.item.summary}
          </p>

          {selected.kind === "workstream" &&
            getOverlappingFreezes(selected.item).length > 0 && (
              <div className="mt-2 flex items-center gap-1.5 rounded-lg bg-rose-50 px-2 py-1.5 text-[10.5px] font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                <AlertTriangle className="size-3.5 shrink-0" />
                <span>
                  Overlaps{" "}
                  {getOverlappingFreezes(selected.item)
                    .map((f) => f.label)
                    .join(", ")}
                </span>
              </div>
            )}
        </div>
      )}
    </div>
  )
}
