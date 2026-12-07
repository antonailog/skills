import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { Popover as BasePopover } from "@base-ui/react/popover"
import { Menu as BaseMenu } from "@base-ui/react/menu"
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip"
import type { VariantProps } from "class-variance-authority"
import {
  addDays,
  addMonths,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isWithinInterval,
  startOfMonth,
  startOfWeek,
  type Locale,
} from "date-fns"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/ui/button"

// ---- Base UI compatible Button (supports `render` prop) ----
export type ReuiButtonProps = useRender.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants>

export function Button({
  className,
  variant = "default",
  size = "default",
  render,
  ...props
}: ReuiButtonProps) {
  return useRender({
    defaultTagName: "button",
    render,
    props: mergeProps<"button">(
      {
        type: render ? undefined : "button",
        className: cn(buttonVariants({ variant, size, className })),
      },
      props
    ),
  })
}

// ---- Card ----
export function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn("rounded-xl border bg-card text-card-foreground", className)}
      {...props}
    />
  )
}

export function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("p-4", className)} {...props} />
}

// ---- Base UI Popover ----
export const Popover = BasePopover.Root
export const PopoverTrigger = BasePopover.Trigger

export function PopoverContent({
  className,
  align = "center",
  side = "bottom",
  sideOffset = 6,
  children,
  ...props
}: React.ComponentProps<typeof BasePopover.Popup> & {
  align?: "start" | "center" | "end"
  side?: "top" | "bottom" | "left" | "right"
  sideOffset?: number
}) {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner align={align} side={side} sideOffset={sideOffset} className="z-50">
        <BasePopover.Popup
          className={cn(
            "z-50 rounded-lg border bg-popover p-3 text-popover-foreground shadow-md outline-none",
            className
          )}
          {...props}
        >
          {children}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  )
}

// ---- Base UI DropdownMenu (Menu) ----
export const DropdownMenu = BaseMenu.Root
export const DropdownMenuTrigger = BaseMenu.Trigger
export const DropdownMenuGroup = BaseMenu.Group

export function DropdownMenuContent({
  className,
  align = "start",
  side = "bottom",
  sideOffset = 4,
  children,
  ...props
}: React.ComponentProps<typeof BaseMenu.Popup> & {
  align?: "start" | "center" | "end"
  side?: "top" | "bottom" | "left" | "right"
  sideOffset?: number
}) {
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner align={align} side={side} sideOffset={sideOffset} className="z-50">
        <BaseMenu.Popup
          className={cn(
            "z-50 min-w-36 rounded-lg border bg-popover p-1 text-popover-foreground shadow-md outline-none",
            className
          )}
          {...props}
        >
          {children}
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  )
}

export function DropdownMenuLabel({
  className,
  ...props
}: React.ComponentProps<typeof BaseMenu.GroupLabel>) {
  return (
    <BaseMenu.GroupLabel
      className={cn("px-2 py-1 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  )
}

export function DropdownMenuItem({
  className,
  ...props
}: React.ComponentProps<typeof BaseMenu.Item>) {
  return (
    <BaseMenu.Item
      className={cn(
        "relative flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-xs outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-[active]:bg-accent/70 data-[active]:font-medium",
        className
      )}
      {...props}
    />
  )
}

// ---- Base UI Tooltip ----
export const TooltipProvider = BaseTooltip.Provider
export const Tooltip = BaseTooltip.Root
export const TooltipTrigger = BaseTooltip.Trigger

export function TooltipContent({
  className,
  side = "top",
  sideOffset = 6,
  children,
  ...props
}: React.ComponentProps<typeof BaseTooltip.Popup> & {
  side?: "top" | "bottom" | "left" | "right"
  sideOffset?: number
}) {
  return (
    <BaseTooltip.Portal>
      <BaseTooltip.Positioner side={side} sideOffset={sideOffset} className="z-50">
        <BaseTooltip.Popup
          className={cn(
            "z-50 rounded-md bg-primary px-2.5 py-1 text-xs text-primary-foreground shadow-sm",
            className
          )}
          {...props}
        >
          {children}
        </BaseTooltip.Popup>
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  )
}

// ---- Mini Calendar for Nav Date Picker ----
type RangeValue = { from?: Date; to?: Date }

export function Calendar({
  mode = "single",
  selected,
  defaultMonth,
  onSelect,
  onDayClick,
  weekStartsOn = 0,
  locale,
  className,
}: {
  mode?: "single" | "range"
  selected?: Date | RangeValue
  defaultMonth?: Date
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onSelect?: (value: any) => void
  onDayClick?: (day: Date) => void
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  locale?: Locale
  showOutsideDays?: boolean
  className?: string
}) {
  const initialDate =
    defaultMonth ??
    (selected instanceof Date ? selected : (selected as RangeValue | undefined)?.from) ??
    new Date()
  const [month, setMonth] = React.useState(() => startOfMonth(initialDate))

  const gridDays = React.useMemo(() => {
    const start = startOfWeek(startOfMonth(month), { weekStartsOn })
    const end = endOfWeek(endOfMonth(month), { weekStartsOn })
    const out: Date[] = []
    let cur = start
    while (cur <= end) {
      out.push(cur)
      cur = addDays(cur, 1)
    }
    return out
  }, [month, weekStartsOn])

  const weekdays = React.useMemo(() => {
    const start = startOfWeek(new Date(), { weekStartsOn })
    return Array.from({ length: 7 }, (_, i) => format(addDays(start, i), "EEEEE", { locale }))
  }, [weekStartsOn, locale])

  const isSelected = (day: Date) => {
    if (!selected) return false
    if (selected instanceof Date) return isSameDay(day, selected)
    if (selected.from && selected.to) {
      return isWithinInterval(day, { start: selected.from, end: selected.to })
    }
    if (selected.from) return isSameDay(day, selected.from)
    return false
  }

  return (
    <div className={cn("w-60 p-2.5 select-none", className)}>
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setMonth((m) => addMonths(m, -1))}
          className="grid size-7 place-items-center rounded-md hover:bg-muted"
          aria-label="Previous month"
        >
          <ChevronLeft className="size-4" />
        </button>
        <span className="text-xs font-semibold">
          {format(month, "MMMM yyyy", { locale })}
        </span>
        <button
          type="button"
          onClick={() => setMonth((m) => addMonths(m, 1))}
          className="grid size-7 place-items-center rounded-md hover:bg-muted"
          aria-label="Next month"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
      <div className="mb-1 grid grid-cols-7 text-center text-[11px] text-muted-foreground">
        {weekdays.map((w, i) => (
          <span key={i} className="py-1 font-medium">
            {w}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-0.5">
        {gridDays.map((day) => {
          const inMonth = isSameMonth(day, month)
          const active = isSelected(day)
          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => {
                onDayClick?.(day)
                if (mode === "single") onSelect?.(day)
                else onSelect?.({ from: day, to: day })
              }}
              className={cn(
                "grid h-7 w-full place-items-center rounded-md text-xs tabular-nums transition-colors",
                !inMonth && "text-muted-foreground/50",
                active
                  ? "bg-primary font-medium text-primary-foreground"
                  : "hover:bg-accent hover:text-accent-foreground"
              )}
            >
              {day.getDate()}
            </button>
          )
        })}
      </div>
    </div>
  )
}
