import { ChevronLeft, ChevronRight } from "lucide-react"
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react"
import { cn } from "@/lib/utils"

function RollingValue({
  value,
  direction,
}: {
  value: string
  direction: "up" | "down" | "none"
}) {
  const [frame, setFrame] = useState({ value, prior: value })
  if (frame.value !== value) setFrame({ value, prior: frame.value })
  const prior = frame.prior
  const glyphs = [...value]

  return (
    <span className="inline-flex items-center font-medium tabular-nums" aria-hidden="true">
      {glyphs.map((glyph, index) => {
        const changed = prior.length !== glyphs.length || prior[index] !== glyph
        return (
          <span key={`${index}-${glyph}`} className="inline-block h-[1.2em] overflow-hidden">
            <span
              data-slot="number-digit"
              data-direction={changed ? direction : "none"}
              className="block"
            >
              {glyph === " " ? "\u00A0" : glyph}
            </span>
          </span>
        )
      })}
    </span>
  )
}

export type SegmentedOption = { value: string; label: string; icon?: ReactNode }

export function SegmentedControl({
  label,
  value,
  onValueChange,
  options,
  className,
}: {
  label: string
  value: string
  onValueChange: (value: string) => void
  options: readonly SegmentedOption[]
  className?: string
}) {
  const group = useRef<HTMLDivElement>(null)
  const [initialValue] = useState(value)
  const [indicator, setIndicator] = useState<{
    left: number
    top: number
    width: number
    height: number
  } | null>(null)

  useLayoutEffect(() => {
    const element = group.current
    if (!element) return
    const measure = () => {
      const active = element.querySelector<HTMLElement>('[aria-checked="true"]')
      setIndicator(
        active
          ? {
              left: active.offsetLeft,
              top: active.offsetTop,
              width: active.offsetWidth,
              height: active.offsetHeight,
            }
          : null
      )
    }
    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(element)
    element.querySelectorAll('[role="radio"]').forEach((item) => resize.observe(item))
    return () => resize.disconnect()
  }, [value, options])

  function move(event: KeyboardEvent<HTMLDivElement>) {
    const index = options.findIndex((item) => item.value === value)
    const next =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? (index + 1) % options.length
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? (index - 1 + options.length) % options.length
          : -1
    if (next < 0) return
    event.preventDefault()
    onValueChange(options[next].value)
    group.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus()
  }

  return (
    <div
      ref={group}
      role="radiogroup"
      aria-label={label}
      data-slot="segmented"
      onKeyDown={move}
      className={cn(className)}
    >
      {indicator && (
        <span
          aria-hidden="true"
          data-slot="segmented-indicator"
          style={{
            width: indicator.width,
            height: indicator.height,
            transform: `translate(${indicator.left}px, ${indicator.top}px)`,
          }}
        >
          <span
            key={value}
            data-slot="segmented-plate"
            data-moved={value !== initialValue}
          />
        </span>
      )}
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onValueChange(option.value)}
            className="relative z-10 inline-flex h-[26px] min-w-10 shrink-0 items-center justify-center rounded-[6px] px-2.5 text-xs font-medium text-muted-foreground transition-colors outline-none hover:text-foreground aria-checked:text-foreground"
          >
            {option.icon ?? option.label}
          </button>
        )
      })}
    </div>
  )
}

const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]

function isoDate(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
}

function parseISODate(value: string) {
  const [year, month, day] = value.split("-").map(Number)
  return { year, month: month - 1, day }
}

function shiftMonth(year: number, month: number, amount: number) {
  const date = new Date(year, month + amount, 1)
  return { year: date.getFullYear(), month: date.getMonth() }
}

function monthName(year: number, month: number) {
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(
    new Date(year, month, 1)
  )
}

function buildDays(year: number, month: number) {
  const first = new Date(year, month, 1).getDay()
  const count = new Date(year, month + 1, 0).getDate()
  const cells: { iso: string; day: number; outside: boolean }[] = []
  for (let index = 0; index < first; index += 1) {
    const date = new Date(year, month, index - first + 1)
    cells.push({
      iso: isoDate(date.getFullYear(), date.getMonth(), date.getDate()),
      day: date.getDate(),
      outside: true,
    })
  }
  for (let day = 1; day <= count; day += 1)
    cells.push({ iso: isoDate(year, month, day), day, outside: false })
  while (cells.length % 7 !== 0) {
    const date = new Date(year, month + 1, cells.length - (first + count) + 1)
    cells.push({
      iso: isoDate(date.getFullYear(), date.getMonth(), date.getDate()),
      day: date.getDate(),
      outside: true,
    })
  }
  return cells
}

export function MiniCalendar({
  label,
  year,
  month,
  onMonthChange,
  selected,
  onSelect,
  marks,
  showToday = false,
  className,
}: {
  label?: string
  year?: number
  month?: number
  onMonthChange?: (year: number, month: number) => void
  selected?: string | null
  onSelect?: (iso: string) => void
  marks?: (iso: string) => string | undefined
  showToday?: boolean
  className?: string
}) {
  const now = new Date()
  const initial = selected
    ? parseISODate(selected)
    : { year: now.getFullYear(), month: now.getMonth() }
  const [localYear, setLocalYear] = useState(initial.year)
  const [localMonth, setLocalMonth] = useState(initial.month)
  const [motion, setMotion] = useState<"next" | "prev">("next")
  const [selectionMarks, setSelectionMarks] = useState<
    Array<{ key: string; x: number; y: number; w: number; h: number }>
  >([])
  const days = useRef<HTMLDivElement>(null)
  const viewYear = year ?? localYear
  const viewMonth = month ?? localMonth
  const cells = buildDays(viewYear, viewMonth)
  const today = isoDate(now.getFullYear(), now.getMonth(), now.getDate())

  function setMonth(nextYear: number, nextMonth: number) {
    const forward = nextYear > viewYear || (nextYear === viewYear && nextMonth > viewMonth)
    setMotion(forward ? "next" : "prev")
    if (onMonthChange) onMonthChange(nextYear, nextMonth)
    else {
      setLocalYear(nextYear)
      setLocalMonth(nextMonth)
    }
  }

  useLayoutEffect(() => {
    const root = days.current
    if (!root) return
    if (!selected) {
      setSelectionMarks([])
      return
    }
    const node = root.querySelector<HTMLElement>(`[data-date="${selected}"]`)
    if (!node) {
      setSelectionMarks([])
      return
    }
    setSelectionMarks([
      { key: selected, x: node.offsetLeft, y: node.offsetTop, w: node.offsetWidth, h: node.offsetHeight },
    ])
  }, [selected, viewYear, viewMonth, cells.length])

  useEffect(() => {
    if (year !== undefined && month !== undefined) {
      setLocalYear(year)
      setLocalMonth(month)
    }
  }, [year, month])

  return (
    <div data-slot="calendar" className={cn("w-full", className)}>
      <div className="mb-1.5 flex items-center justify-between gap-1">
        <button
          type="button"
          aria-label="Previous month"
          className="grid size-7 place-items-center rounded-md outline-none hover:bg-muted"
          onClick={() => {
            const next = shiftMonth(viewYear, viewMonth, -1)
            setMonth(next.year, next.month)
          }}
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
        </button>
        <p className="text-xs font-semibold">
          <RollingValue
            value={monthName(viewYear, viewMonth)}
            direction={motion === "next" ? "up" : "down"}
          />
        </p>
        <button
          type="button"
          aria-label="Next month"
          className="grid size-7 place-items-center rounded-md outline-none hover:bg-muted"
          onClick={() => {
            const next = shiftMonth(viewYear, viewMonth, 1)
            setMonth(next.year, next.month)
          }}
        >
          <ChevronRight aria-hidden="true" className="size-4" />
        </button>
      </div>
      <div
        key={`${viewYear}-${viewMonth}`}
        role="grid"
        aria-label={label ?? monthName(viewYear, viewMonth)}
        data-slot="calendar-grid"
        data-motion={motion}
      >
        <div className="grid grid-cols-7" aria-hidden="true">
          {weekdays.map((day) => (
            <span
              key={day}
              className="grid h-7 place-items-center text-[11px] font-medium text-muted-foreground"
            >
              {day}
            </span>
          ))}
        </div>
        <div ref={days} className="relative grid grid-cols-7">
          {selectionMarks.map((mark) => (
            <span
              key={mark.key}
              aria-hidden="true"
              data-slot="calendar-selection"
              style={{
                width: mark.w,
                height: mark.h,
                transform: `translate(${mark.x}px, ${mark.y}px)`,
              }}
            />
          ))}
          {cells.map((cell) => {
            const isSelected = cell.iso === selected
            const mark = marks?.(cell.iso)
            return (
              <button
                key={cell.iso}
                type="button"
                role="gridcell"
                data-date={cell.iso}
                data-slot="calendar-day"
                data-selected={isSelected || undefined}
                data-outside={cell.outside}
                aria-selected={isSelected}
                aria-current={cell.iso === today ? "date" : undefined}
                data-mark={mark ? true : undefined}
                className="relative z-10 grid h-8 w-full place-items-center rounded-md text-xs outline-none hover:bg-muted/60"
                onClick={() => onSelect?.(cell.iso)}
              >
                {cell.day}
              </button>
            )
          })}
        </div>
      </div>
      {showToday && (
        <button
          type="button"
          className="mt-1.5 h-7 w-full rounded-md border border-border/70 text-xs font-medium outline-none hover:bg-muted"
          onClick={() => {
            const t = new Date()
            const iso = isoDate(t.getFullYear(), t.getMonth(), t.getDate())
            setMonth(t.getFullYear(), t.getMonth())
            onSelect?.(iso)
          }}
        >
          Today
        </button>
      )}
    </div>
  )
}
