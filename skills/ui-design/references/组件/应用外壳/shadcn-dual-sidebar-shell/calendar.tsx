import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]

function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export function Calendar({
  className,
  selected: controlledSelected,
  onSelect,
}: {
  className?: string
  selected?: Date
  onSelect?: (date: Date) => void
}) {
  const today = React.useMemo(() => new Date(2025, 5, 12), [])
  const [internalSelected, setInternalSelected] = React.useState<Date>(today)
  const selected = controlledSelected ?? internalSelected
  const [month, setMonth] = React.useState<Date>(
    () => new Date(selected.getFullYear(), selected.getMonth(), 1)
  )

  const cells = React.useMemo(() => {
    const year = month.getFullYear()
    const m = month.getMonth()
    const firstWeekday = new Date(year, m, 1).getDay()
    const daysInMonth = new Date(year, m + 1, 0).getDate()
    const daysInPrev = new Date(year, m, 0).getDate()
    const list: { date: Date; outside: boolean }[] = []

    for (let i = firstWeekday - 1; i >= 0; i--) {
      list.push({ date: new Date(year, m - 1, daysInPrev - i), outside: true })
    }
    for (let d = 1; d <= daysInMonth; d++) {
      list.push({ date: new Date(year, m, d), outside: false })
    }
    while (list.length % 7 !== 0) {
      const nextDay = list.length - (firstWeekday + daysInMonth) + 1
      list.push({ date: new Date(year, m + 1, nextDay), outside: true })
    }
    return list
  }, [month])

  const handleSelect = (date: Date) => {
    setInternalSelected(date)
    onSelect?.(date)
    if (
      date.getMonth() !== month.getMonth() ||
      date.getFullYear() !== month.getFullYear()
    ) {
      setMonth(new Date(date.getFullYear(), date.getMonth(), 1))
    }
  }

  return (
    <div data-slot="calendar" className={cn("p-3 select-none", className)}>
      <div className="relative mb-3 flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          onClick={() =>
            setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))
          }
          className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <ChevronLeft className="size-4" />
        </button>
        <div className="text-sm font-medium">
          {MONTHS[month.getMonth()]} {month.getFullYear()}
        </div>
        <button
          type="button"
          aria-label="Next month"
          onClick={() =>
            setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))
          }
          className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 text-center">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="pb-1.5 text-[0.75rem] font-normal text-muted-foreground"
          >
            {day}
          </div>
        ))}
        {cells.map(({ date, outside }) => {
          const isSelected = sameDay(date, selected)
          const isToday = sameDay(date, today)
          return (
            <div
              key={date.toISOString()}
              role="gridcell"
              className={cn(
                "mx-auto flex size-8 items-center justify-center rounded-md text-xs",
                isSelected && "bg-accent"
              )}
            >
              <button
                type="button"
                onClick={() => handleSelect(date)}
                aria-pressed={isSelected}
                className={cn(
                  "inline-flex size-8 items-center justify-center rounded-md text-xs font-normal transition-colors",
                  isSelected
                    ? "bg-sidebar-primary font-medium text-sidebar-primary-foreground"
                    : outside
                      ? "text-muted-foreground/50 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                      : isToday
                        ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                        : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                {date.getDate()}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
