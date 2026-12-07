import * as React from "react"
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/ui/button"

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]

export interface CalendarProps {
  selected?: Date
  onSelect?: (date: Date | undefined) => void
  disabled?: (date: Date) => boolean
  className?: string
}

/** 轻量日期网格替代 react-day-picker（未装），外观与 shadcn new-york Calendar 一致 */
export function Calendar({
  selected,
  onSelect,
  disabled,
  className,
}: CalendarProps) {
  const [month, setMonth] = React.useState<Date>(
    () => selected ?? new Date()
  )

  const monthStart = startOfMonth(month)
  const monthEnd = endOfMonth(month)
  const calendarStart = startOfWeek(monthStart)
  const calendarEnd = endOfWeek(monthEnd)
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd })

  return (
    <div className={cn("p-3 select-none", className)}>
      <div className="relative flex items-center justify-between pt-1 pb-3">
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => setMonth((m) => subMonths(m, 1))}
          className={cn(
            buttonVariants({ variant: "outline", size: "icon" }),
            "size-7 bg-transparent p-0 opacity-60 hover:opacity-100"
          )}
        >
          <ChevronLeft className="size-4" />
        </button>
        <div className="text-sm font-medium">{format(month, "MMMM yyyy")}</div>
        <button
          type="button"
          aria-label="Next month"
          onClick={() => setMonth((m) => addMonths(m, 1))}
          className={cn(
            buttonVariants({ variant: "outline", size: "icon" }),
            "size-7 bg-transparent p-0 opacity-60 hover:opacity-100"
          )}
        >
          <ChevronRight className="size-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-0.5 text-center">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="flex size-8 items-center justify-center text-[0.8rem] font-normal text-muted-foreground"
          >
            {day}
          </div>
        ))}
        {days.map((day) => {
          const isOutside = !isSameMonth(day, month)
          const isSelected = selected ? isSameDay(day, selected) : false
          const isDisabled = disabled ? disabled(day) : false
          const today = isToday(day)

          return (
            <button
              key={day.toISOString()}
              type="button"
              disabled={isDisabled}
              onClick={() => {
                if (isDisabled) return
                onSelect?.(day)
              }}
              className={cn(
                "inline-flex size-8 items-center justify-center rounded-md text-sm font-normal transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                isSelected
                  ? "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
                  : today
                    ? "bg-accent text-accent-foreground hover:bg-accent"
                    : "hover:bg-accent hover:text-accent-foreground",
                isOutside && !isSelected && "text-muted-foreground opacity-50",
                isDisabled && "pointer-events-none text-muted-foreground opacity-35"
              )}
            >
              {format(day, "d")}
            </button>
          )
        })}
      </div>
    </div>
  )
}
