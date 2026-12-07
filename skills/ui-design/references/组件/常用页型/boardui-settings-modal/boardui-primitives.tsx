import * as React from "react"
import { CalendarDate, getDayOfWeek } from "@internationalized/date"
import {
  RiArrowDownSLine,
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiCheckLine,
  RiExpandUpDownLine,
  RiSubtractLine,
  RiUploadCloud2Line,
} from "@remixicon/react"

import { cn } from "@/lib/utils"

export type IconComponent = React.ComponentType<{
  className?: string
  "aria-hidden"?: boolean | "true" | "false"
}>

/* --------------------------------- Icons ---------------------------------- */

export function ChevronSortDown({ className }: { className?: string }) {
  return <RiArrowDownSLine className={cn("size-4", className)} aria-hidden />
}

export function ChevronUpDownSmall({ className }: { className?: string }) {
  return <RiExpandUpDownLine className={cn("size-3.5", className)} aria-hidden />
}

/* --------------------------------- Button --------------------------------- */

export function Button({
  variant = "secondary",
  size = "small",
  leadingIcon: LeadingIcon,
  className,
  children,
  type = "button",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary"
  size?: "small" | "medium"
  leadingIcon?: IconComponent
}) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 font-medium whitespace-nowrap transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-(--bui-focus-ring) disabled:pointer-events-none disabled:opacity-45",
        size === "small" ? "h-8 rounded-[10px] px-2.5 text-[13px]" : "h-9 rounded-[10px] px-3.5 text-sm",
        variant === "secondary"
          ? "border border-(--bui-border-button) bg-(--bui-bg-primary) text-(--bui-text-primary) shadow-2xs hover:border-(--bui-border-button-hover) hover:bg-(--bui-bg-primary-hover) active:bg-(--bui-bg-primary-active)"
          : "bg-(--bui-text-primary) text-(--bui-bg-primary) hover:opacity-90",
        className
      )}
      {...props}
    >
      {LeadingIcon && (
        <LeadingIcon className="size-4 shrink-0 text-(--bui-icon-secondary)" aria-hidden />
      )}
      {children}
    </button>
  )
}

export function IconButton({
  icon: Icon,
  size = "small",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: IconComponent
  size?: "small"
}) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-(--bui-border-button) bg-(--bui-bg-primary) text-(--bui-icon-primary) shadow-2xs transition-colors duration-150 outline-none hover:border-(--bui-border-button-hover) hover:bg-(--bui-bg-primary-hover) focus-visible:ring-2 focus-visible:ring-(--bui-focus-ring)",
        size === "small" ? "size-8" : "size-9",
        className
      )}
      {...props}
    >
      <Icon className="size-4 shrink-0" aria-hidden />
    </button>
  )
}

/* --------------------------------- Switch --------------------------------- */

export function Switch({
  isSelected,
  onChange,
  "aria-label": ariaLabel,
}: {
  isSelected: boolean
  onChange: (value: boolean) => void
  "aria-label"?: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isSelected}
      aria-label={ariaLabel}
      onClick={() => onChange(!isSelected)}
      className={cn(
        "relative inline-flex h-[22px] w-[38px] shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-(--bui-focus-ring)",
        isSelected ? "bg-[#3392ff]" : "bg-(--bui-bg-quaternary)"
      )}
    >
      <span
        className={cn(
          "block size-[18px] rounded-full bg-white shadow-xs transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)]",
          isSelected ? "translate-x-4" : "translate-x-0"
        )}
      />
    </button>
  )
}

/* -------------------------------- Checkbox -------------------------------- */

export function Checkbox({
  isSelected = false,
  isIndeterminate = false,
  onChange,
  "aria-label": ariaLabel,
}: {
  isSelected?: boolean
  isIndeterminate?: boolean
  onChange?: (checked: boolean) => void
  "aria-label"?: string
}) {
  const checked = isSelected || isIndeterminate
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={isIndeterminate ? "mixed" : isSelected}
      aria-label={ariaLabel}
      onClick={() => onChange?.(!isSelected)}
      className={cn(
        "inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[5px] border transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-(--bui-focus-ring)",
        checked
          ? "border-[#3392ff] bg-[#3392ff] text-white"
          : "border-(--bui-border-checkbox) bg-(--bui-bg-primary) hover:border-(--bui-border-button-hover)"
      )}
    >
      {isIndeterminate ? (
        <RiSubtractLine className="size-3" aria-hidden />
      ) : isSelected ? (
        <RiCheckLine className="size-3" aria-hidden />
      ) : null}
    </button>
  )
}

/* ---------------------------------- Chip ---------------------------------- */

export function Chip({
  variant = "subtle",
  color = "gray",
  className,
  children,
}: {
  variant?: "subtle" | "caption"
  color?: "gray" | "soft"
  className?: string
  children: React.ReactNode
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md font-medium whitespace-nowrap",
        variant === "caption" ? "px-1.5 py-0.5 text-[11px]" : "px-2 py-0.5 text-xs",
        color === "soft"
          ? "bg-(--bui-bg-tertiary) text-(--bui-text-secondary)"
          : "border border-(--bui-border-button) bg-(--bui-bg-primary) text-(--bui-text-secondary)",
        className
      )}
    >
      {children}
    </span>
  )
}

/* -------------------------------- PillTab --------------------------------- */

export function PillTabList({
  className,
  children,
  "aria-label": ariaLabel,
}: {
  className?: string
  children: React.ReactNode
  "aria-label"?: string
}) {
  return (
    <div role="tablist" aria-label={ariaLabel} className={cn("flex items-center gap-1.5", className)}>
      {children}
    </div>
  )
}

export function PillTab({
  isSelected,
  onSelect,
  children,
}: {
  variant?: "gray"
  isSelected: boolean
  onSelect: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isSelected}
      onClick={onSelect}
      className={cn(
        "shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-(--bui-focus-ring)",
        isSelected
          ? "bg-(--bui-text-primary) text-(--bui-bg-primary)"
          : "bg-(--bui-bg-secondary) text-(--bui-text-secondary) hover:bg-(--bui-bg-secondary-hover) hover:text-(--bui-text-primary)"
      )}
    >
      {children}
    </button>
  )
}

/* ---------------------------------- Input --------------------------------- */

export function Input({
  leadingIcon: LeadingIcon,
  value,
  onChange,
  size = "small",
  className,
  ...props
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "size"> & {
  leadingIcon?: IconComponent
  value?: string
  onChange?: (value: string) => void
  size?: "small" | "medium"
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-1.5 rounded-[10px] border border-(--bui-border-button) bg-(--bui-bg-primary) px-2 shadow-2xs transition-colors focus-within:border-(--bui-focus-ring) focus-within:ring-2 focus-within:ring-(--bui-focus-ring)/25",
        size === "small" ? "h-8" : "h-9",
        className
      )}
    >
      {LeadingIcon && (
        <LeadingIcon className="size-4 shrink-0 text-(--bui-icon-secondary)" aria-hidden />
      )}
      <input
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        className="w-full min-w-0 bg-transparent text-[13px] text-(--bui-text-primary) outline-none placeholder:text-(--bui-text-tertiary)"
        {...props}
      />
    </div>
  )
}

export function InputBase({
  leadingIcon: LeadingIcon,
  fieldClassName,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  leadingIcon?: IconComponent
  fieldClassName?: string
}) {
  return (
    <div
      className={cn(
        "flex h-8 items-center gap-1.5 rounded-[10px] border border-(--bui-border-button) bg-(--bui-bg-primary) px-2.5 transition-colors focus-within:border-(--bui-focus-ring) focus-within:ring-2 focus-within:ring-(--bui-focus-ring)/25",
        fieldClassName
      )}
    >
      {LeadingIcon && (
        <LeadingIcon className="size-4 shrink-0 text-(--bui-icon-tertiary)" aria-hidden />
      )}
      <input
        className={cn(
          "w-full min-w-0 bg-transparent text-[13px] text-(--bui-text-primary) outline-none placeholder:text-(--bui-text-tertiary)",
          className
        )}
        {...props}
      />
    </div>
  )
}

/* --------------------------------- Select --------------------------------- */

export interface SelectItemProps {
  id: string
  textValue?: string
  children: React.ReactNode
}

export function SelectItem(_props: SelectItemProps) {
  return null
}

function collectSelectItems(children: React.ReactNode): SelectItemProps[] {
  const result: SelectItemProps[] = []
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return
    if (child.type === SelectItem) {
      result.push(child.props as SelectItemProps)
    } else if (child.type === React.Fragment) {
      result.push(
        ...collectSelectItems(
          (child.props as { children?: React.ReactNode }).children
        )
      )
    }
  })
  return result
}

export function Select({
  "aria-label": ariaLabel,
  selectedKey,
  defaultSelectedKey,
  onSelectionChange,
  className,
  triggerClassName,
  children,
}: {
  "aria-label"?: string
  selectedKey?: string
  defaultSelectedKey?: string
  onSelectionChange?: (key: string) => void
  className?: string
  triggerClassName?: string
  children: React.ReactNode
}) {
  const items = collectSelectItems(children)
  const [uncontrolledKey, setUncontrolledKey] = React.useState(
    defaultSelectedKey ?? items[0]?.id ?? ""
  )
  const currentKey = selectedKey ?? uncontrolledKey
  const [open, setOpen] = React.useState(false)
  const rootRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!open) return
    const handlePointerDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handlePointerDown)
    return () => document.removeEventListener("mousedown", handlePointerDown)
  }, [open])

  const selectedItem = items.find((i) => i.id === currentKey) ?? items[0]

  return (
    <div ref={rootRef} className={cn("relative inline-block", className)}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "inline-flex h-8 cursor-pointer items-center justify-between gap-1.5 rounded-[10px] border border-(--bui-border-button) bg-(--bui-bg-primary) px-2.5 text-[13px] font-medium whitespace-nowrap text-(--bui-text-primary) shadow-2xs transition-colors hover:border-(--bui-border-button-hover) hover:bg-(--bui-bg-primary-hover) outline-none focus-visible:ring-2 focus-visible:ring-(--bui-focus-ring)",
          triggerClassName
        )}
      >
        <span>{selectedItem?.children}</span>
        <RiArrowDownSLine
          className={cn(
            "size-4 shrink-0 text-(--bui-icon-secondary) transition-transform duration-150",
            open && "rotate-180"
          )}
          aria-hidden
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute right-0 z-40 mt-1.5 min-w-[150px] rounded-xl border border-(--bui-border-button) bg-(--bui-bg-primary) p-1 [box-shadow:var(--bui-shadow-dropdown)]"
        >
          {items.map((item) => {
            const active = item.id === currentKey
            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  if (selectedKey === undefined) setUncontrolledKey(item.id)
                  onSelectionChange?.(item.id)
                  setOpen(false)
                }}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13px] transition-colors",
                  active
                    ? "bg-(--bui-bg-secondary-hover) font-medium text-(--bui-text-primary)"
                    : "text-(--bui-text-primary) hover:bg-(--bui-bg-secondary)"
                )}
              >
                <span className="truncate">{item.children}</span>
                {active && <RiCheckLine className="size-3.5 shrink-0 text-[#3392ff]" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

/* -------------------------------- Dropdown -------------------------------- */

const DropdownContext = React.createContext<{
  isOpen: boolean
  setOpen: (v: boolean) => void
}>({ isOpen: false, setOpen: () => {} })

export function Dropdown({
  isOpen,
  onOpenChange,
  children,
}: {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
}) {
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!isOpen) return
    const onPointerDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) onOpenChange(false)
    }
    document.addEventListener("mousedown", onPointerDown)
    return () => document.removeEventListener("mousedown", onPointerDown)
  }, [isOpen, onOpenChange])

  return (
    <DropdownContext.Provider value={{ isOpen, setOpen: onOpenChange }}>
      <div ref={ref} className="relative inline-flex">
        {children}
      </div>
    </DropdownContext.Provider>
  )
}

export function DropdownTrigger({
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { isOpen, setOpen } = React.useContext(DropdownContext)
  return (
    <button
      type="button"
      aria-expanded={isOpen}
      onClick={() => setOpen(!isOpen)}
      className={className}
      {...props}
    >
      {children}
    </button>
  )
}

export function DropdownPopover({
  className,
  children,
  "aria-label": ariaLabel,
}: {
  className?: string
  placement?: string
  "aria-label"?: string
  children: React.ReactNode
}) {
  const { isOpen } = React.useContext(DropdownContext)
  if (!isOpen) return null
  return (
    <div
      role="menu"
      aria-label={ariaLabel}
      className={cn(
        "absolute top-full right-0 z-40 mt-1.5 rounded-xl border border-(--bui-border-button) bg-(--bui-bg-primary) [box-shadow:var(--bui-shadow-dropdown)]",
        className
      )}
    >
      {children}
    </div>
  )
}

export function DropdownGroup({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col gap-0.5">{children}</div>
}

export function DropdownItem({
  onSelect,
  className,
  children,
}: {
  onSelect?: () => void
  className?: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onSelect}
      className={cn(
        "flex w-full cursor-pointer items-center gap-2 rounded-lg text-left transition-colors hover:bg-(--bui-bg-secondary)",
        className
      )}
    >
      {children}
    </button>
  )
}

/* --------------------------------- Tooltip -------------------------------- */

export function TooltipTrigger({ children }: { delay?: number; children: React.ReactNode }) {
  return <span className="group/bui-tip relative inline-flex">{children}</span>
}

export function Tooltip({ children }: { size?: "md"; children: React.ReactNode }) {
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-1.5 -translate-x-1/2 rounded-md bg-neutral-900 px-2 py-1 text-[11px] font-medium whitespace-nowrap text-white opacity-0 shadow-md transition-opacity duration-150 group-hover/bui-tip:opacity-100 dark:bg-neutral-100 dark:text-neutral-900"
    >
      {children}
    </span>
  )
}

/* ------------------------------- DatePicker ------------------------------- */

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]
const DOW = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]

export function DatePicker({
  isOpen,
  onOpenChange,
  value,
  onChange,
}: {
  "aria-label"?: string
  triggerRef?: React.RefObject<HTMLButtonElement | null>
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  value: CalendarDate
  onChange: (date: CalendarDate) => void
}) {
  const [viewYear, setViewYear] = React.useState(value.year)
  const [viewMonth, setViewMonth] = React.useState(value.month)
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (isOpen) {
      setViewYear(value.year)
      setViewMonth(value.month)
    }
  }, [isOpen, value.year, value.month])

  React.useEffect(() => {
    if (!isOpen) return
    const handleOutside = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) onOpenChange(false)
    }
    document.addEventListener("mousedown", handleOutside)
    return () => document.removeEventListener("mousedown", handleOutside)
  }, [isOpen, onOpenChange])

  if (!isOpen) return null

  const firstOfMonth = new CalendarDate(viewYear, viewMonth, 1)
  const startOffset = getDayOfWeek(firstOfMonth, "en-US")
  const daysInMonth = firstOfMonth.calendar.getDaysInMonth(firstOfMonth)
  const cells: Array<number | null> = [
    ...Array.from({ length: startOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  const prevMonth = () => {
    if (viewMonth === 1) {
      setViewMonth(12)
      setViewYear((y) => y - 1)
    } else {
      setViewMonth((m) => m - 1)
    }
  }
  const nextMonth = () => {
    if (viewMonth === 12) {
      setViewMonth(1)
      setViewYear((y) => y + 1)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  return (
    <div
      ref={ref}
      className="absolute top-full right-0 z-40 mt-1.5 w-[252px] rounded-2xl border border-(--bui-border-button) bg-(--bui-bg-primary) p-3 [box-shadow:var(--bui-shadow-dropdown)]"
    >
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          onClick={prevMonth}
          className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-(--bui-icon-secondary) hover:bg-(--bui-bg-secondary)"
        >
          <RiArrowLeftSLine className="size-4" />
        </button>
        <span className="text-[13px] font-medium text-(--bui-text-primary)">
          {MONTH_NAMES[viewMonth - 1]} {viewYear}
        </span>
        <button
          type="button"
          aria-label="Next month"
          onClick={nextMonth}
          className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-(--bui-icon-secondary) hover:bg-(--bui-bg-secondary)"
        >
          <RiArrowRightSLine className="size-4" />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-0.5 text-center">
        {DOW.map((d) => (
          <span key={d} className="py-1 text-[11px] font-medium text-(--bui-text-tertiary)">
            {d}
          </span>
        ))}
        {cells.map((day, idx) =>
          day === null ? (
            <span key={`empty-${idx}`} />
          ) : (
            <button
              key={day}
              type="button"
              onClick={() => {
                onChange(new CalendarDate(viewYear, viewMonth, day))
                onOpenChange(false)
              }}
              className={cn(
                "flex size-8 cursor-pointer items-center justify-center rounded-lg text-xs transition-colors",
                value.year === viewYear &&
                  value.month === viewMonth &&
                  value.day === day
                  ? "bg-[#3392ff] font-semibold text-white"
                  : "text-(--bui-text-primary) hover:bg-(--bui-bg-secondary)"
              )}
            >
              {day}
            </button>
          )
        )}
      </div>
    </div>
  )
}

/* ------------------------------- FileUpload ------------------------------- */

export function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    const mb = bytes / (1024 * 1024)
    return `${mb >= 10 ? Math.round(mb) : Number(mb.toFixed(1))} MB`
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

const SAMPLE_UPLOADS = [
  { name: "Q4 Design Spec.pdf", size: 2.4 * 1024 * 1024 },
  { name: "Budget Forecast 2026.xlsx", size: 780 * 1024 },
  { name: "Product Walkthrough.mp4", size: 6.2 * 1024 * 1024 },
]

export function FileUpload({
  renderFileIcon,
  onUploadComplete,
}: {
  renderFileIcon: (file: { name: string; size: number }) => React.ReactNode
  onUploadComplete: (file: { name: string; size: number }) => void
}) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [phase, setPhase] = React.useState<"idle" | "uploading" | "complete">("idle")
  const [progress, setProgress] = React.useState(0)
  const [currentFile, setCurrentFile] = React.useState<{ name: string; size: number } | null>(null)
  const [isDragging, setIsDragging] = React.useState(false)
  const sampleIdx = React.useRef(0)
  const timerRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current)
    }
  }, [])

  const startUpload = (file: { name: string; size: number }) => {
    if (phase !== "idle") return
    setCurrentFile(file)
    setPhase("uploading")
    setProgress(4)

    let pct = 4
    timerRef.current = window.setInterval(() => {
      pct = Math.min(100, pct + Math.floor(10 + Math.random() * 14))
      setProgress(pct)
      if (pct >= 100) {
        if (timerRef.current) window.clearInterval(timerRef.current)
        setPhase("complete")
        window.setTimeout(() => {
          onUploadComplete(file)
          setPhase("idle")
          setProgress(0)
          setCurrentFile(null)
        }, 750)
      }
    }, 110)
  }

  const triggerSample = (e: React.MouseEvent) => {
    e.stopPropagation()
    const sample = SAMPLE_UPLOADS[sampleIdx.current % SAMPLE_UPLOADS.length]
    sampleIdx.current += 1
    startUpload(sample)
  }

  const isActive = phase !== "idle"

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setIsDragging(true)
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setIsDragging(false)
        const file = e.dataTransfer.files?.[0]
        if (file) startUpload({ name: file.name, size: file.size })
      }}
      onClick={() => {
        if (phase === "idle") inputRef.current?.click()
      }}
      className={cn(
        "relative flex h-[156px] w-full flex-col items-center justify-center rounded-2xl transition-colors duration-200 select-none",
        isActive
          ? "bg-(--bui-bg-primary)"
          : "cursor-pointer border-2 border-dashed border-(--bui-border-checkbox) bg-(--bui-bg-secondary) hover:bg-(--bui-bg-secondary-hover)/60",
        isDragging && !isActive && "border-[#3392ff] bg-[#3392ff]/5"
      )}
    >
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept=".pdf,.jpg,.jpeg,.png,.xlsx,.mp4"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) startUpload({ name: file.name, size: file.size })
          e.target.value = ""
        }}
      />

      {/* Animated perimeter progress ring when uploading / complete */}
      {isActive && (
        <>
          <svg
            aria-hidden
            className="pointer-events-none absolute inset-0 size-full overflow-visible"
            viewBox="0 0 533 156"
            preserveAspectRatio="none"
          >
            <rect
              x="1"
              y="1"
              width="531"
              height="154"
              rx="15"
              fill="none"
              stroke="var(--bui-border-button)"
              strokeWidth="2"
            />
            <rect
              x="1"
              y="1"
              width="531"
              height="154"
              rx="15"
              fill="none"
              stroke="#3392ff"
              strokeWidth="2"
              pathLength={100}
              strokeDasharray={100}
              strokeDashoffset={100 - progress}
              className="transition-[stroke-dashoffset] duration-150 ease-out"
            />
          </svg>
          <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-md bg-[#3392ff] px-2 py-0.5 text-[11px] font-medium text-white shadow-xs">
            {progress}%
          </span>
        </>
      )}

      {!isActive ? (
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="flex size-10 items-center justify-center rounded-full bg-(--bui-bg-quaternary) text-white">
            <RiUploadCloud2Line className="size-5" aria-hidden />
          </span>
          <div className="flex flex-col gap-0.5">
            <p className="text-[14px] font-medium text-(--bui-text-primary)">
              Drag and drop to upload or{" "}
              <span className="text-(--bui-blue-500)">select</span>
            </p>
            <p className="text-[12px] text-(--bui-text-tertiary)">
              PDF, JPG, PNG or XLSX (max 8 MB)
            </p>
          </div>
          <button
            type="button"
            onClick={triggerSample}
            className="mt-0.5 cursor-pointer rounded-md border border-(--bui-border-button) bg-(--bui-bg-primary) px-2.5 py-1 text-[11px] font-medium text-(--bui-text-secondary) transition-colors hover:bg-(--bui-bg-primary-hover) hover:text-(--bui-text-primary)"
          >
            Simulate sample upload
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="flex size-10 items-center justify-center rounded-full border border-(--bui-border-button) bg-(--bui-bg-primary) shadow-2xs">
            {currentFile && renderFileIcon(currentFile)}
          </span>
          <div className="flex flex-col gap-0.5">
            <p className="text-[14px] font-medium text-(--bui-text-primary)">
              {currentFile?.name}
            </p>
            <p className="text-[12px] text-(--bui-text-secondary)">
              {phase === "complete"
                ? "Uploaded successfully!"
                : `Uploading ${currentFile ? formatFileSize(currentFile.size) : ""}…`}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

/* ------------------------------- Pagination ------------------------------- */

export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number
  totalPages: number
  onChange: (page: number) => void
}) {
  const pages = React.useMemo(() => {
    const out: Array<number | "ellipsis"> = []
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) out.push(i)
      return out
    }
    out.push(1)
    if (page > 3) out.push("ellipsis")
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) {
      out.push(i)
    }
    if (page < totalPages - 2) out.push("ellipsis")
    out.push(totalPages)
    return out
  }, [page, totalPages])

  return (
    <div className="flex items-center justify-between gap-2">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onChange(Math.max(1, page - 1))}
        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[10px] border border-(--bui-border-button) bg-(--bui-bg-primary) px-2.5 text-[13px] font-medium text-(--bui-text-primary) transition-colors hover:bg-(--bui-bg-primary-hover) disabled:pointer-events-none disabled:opacity-40"
      >
        <RiArrowLeftSLine className="size-4" />
        Prev
      </button>
      <div className="flex items-center gap-1">
        {pages.map((p, i) =>
          p === "ellipsis" ? (
            <span
              key={`e-${i}`}
              className="px-1.5 text-xs text-(--bui-text-tertiary)"
            >
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onChange(p)}
              className={cn(
                "flex size-8 cursor-pointer items-center justify-center rounded-lg text-[13px] font-medium transition-colors",
                p === page
                  ? "bg-(--bui-bg-secondary-hover) text-(--bui-text-primary)"
                  : "text-(--bui-text-secondary) hover:bg-(--bui-bg-secondary)"
              )}
            >
              {p}
            </button>
          )
        )}
      </div>
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onChange(Math.min(totalPages, page + 1))}
        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[10px] border border-(--bui-border-button) bg-(--bui-bg-primary) px-2.5 text-[13px] font-medium text-(--bui-text-primary) transition-colors hover:bg-(--bui-bg-primary-hover) disabled:pointer-events-none disabled:opacity-40"
      >
        Next
        <RiArrowRightSLine className="size-4" />
      </button>
    </div>
  )
}
