import * as React from "react"
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import type { SortingState } from "@tanstack/react-table"
import { Slider as SliderPrimitive } from "radix-ui"
import {
  ArrowDownUp,
  Calendar as CalendarIcon,
  Check,
  GripVertical,
  ListFilter,
  PlusCircle,
  Trash2,
  X,
  XCircle,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/ui/badge"
import { Button } from "@/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/ui/command"
import { Input } from "@/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select"
import { Separator } from "@/ui/separator"
import { Skeleton } from "@/ui/skeleton"

import type { DiceTask } from "./data"
import {
  getDefaultOperator,
  isValuelessOperator,
  OPERATORS_BY_VARIANT,
  type AdvancedFilterRule,
  type FilterFieldMeta,
  type FilterOperator,
  type JoinOperator,
} from "./filter-engine"

/** 原版 DataTableSkeleton */
export function DataTableSkeleton({
  columnCount,
  rowCount = 8,
  filterCount = 3,
  cellWidths = ["40px", "105px", "320px", "120px", "110px", "90px", "115px", "48px"],
  withViewOptions = true,
  withPagination = true,
  className,
}: {
  columnCount: number
  rowCount?: number
  filterCount?: number
  cellWidths?: string[]
  withViewOptions?: boolean
  withPagination?: boolean
  className?: string
}) {
  const widths = Array.from(
    { length: columnCount },
    (_, i) => cellWidths[i % cellWidths.length] ?? "auto"
  )

  return (
    <div
      role="status"
      className={cn("flex h-full w-full flex-col gap-3", className)}
    >
      <span className="sr-only">Loading table…</span>
      <div className="flex w-full items-center justify-between gap-2 p-1">
        <div className="flex flex-1 items-center gap-2">
          <Skeleton className="h-8 w-44 rounded-md" />
          {Array.from({ length: filterCount }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-22 rounded-md" />
          ))}
        </div>
        {withViewOptions && <Skeleton className="h-8 w-18 rounded-md" />}
      </div>
      <div className="min-h-0 flex-1 overflow-hidden rounded-md border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b">
              {widths.map((w, j) => (
                <th key={j} className="h-10 px-2.5" style={{ width: w }}>
                  <Skeleton className="h-5 w-full" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rowCount }).map((_, i) => (
              <tr key={i} className="border-b last:border-b-0">
                {widths.map((w, j) => (
                  <td key={j} className="p-2.5" style={{ width: w }}>
                    <Skeleton className="h-5 w-full" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {withPagination && (
        <div className="flex w-full items-center justify-between gap-4 p-1">
          <Skeleton className="h-7 w-36 rounded-md" />
          <div className="flex items-center gap-4">
            <Skeleton className="h-7 w-28 rounded-md" />
            <Skeleton className="h-7 w-20 rounded-md" />
            <div className="flex items-center gap-1.5">
              <Skeleton className="size-8 rounded-md" />
              <Skeleton className="size-8 rounded-md" />
              <Skeleton className="size-8 rounded-md" />
              <Skeleton className="size-8 rounded-md" />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/** DiceUI Faceted Filter Popover */
export function FacetedFilter({
  title,
  options,
  selected,
  counts,
  onChange,
}: {
  title: string
  options: {
    label: string
    value: string
    icon?: React.ComponentType<{ className?: string }>
  }[]
  selected: string[]
  counts: Map<string, number>
  onChange: (next: string[]) => void
}) {
  const selectedSet = new Set(selected)
  const hasSelection = selected.length > 0

  return (
    <Popover modal={false}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 gap-1.5 border-dashed">
          {hasSelection ? (
            <span
              role="button"
              tabIndex={-1}
              aria-label={`Clear ${title}`}
              className="rounded-sm opacity-70 transition-opacity hover:opacity-100"
              onClick={(e) => {
                e.stopPropagation()
                onChange([])
              }}
            >
              <XCircle className="size-3.5" />
            </span>
          ) : (
            <PlusCircle className="size-3.5" />
          )}
          <span>{title}</span>
          {hasSelection && (
            <>
              <Separator orientation="vertical" className="mx-0.5 h-4" />
              <div className="flex items-center gap-1">
                {selected.length > 2 ? (
                  <Badge variant="secondary" className="rounded-sm px-1.5 font-normal">
                    {selected.length} selected
                  </Badge>
                ) : (
                  options
                    .filter((o) => selectedSet.has(o.value))
                    .map((o) => (
                      <Badge
                        key={o.value}
                        variant="secondary"
                        className="rounded-sm px-1.5 font-normal"
                      >
                        {o.label}
                      </Badge>
                    ))
                )}
              </div>
            </>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[210px] p-0">
        <Command>
          <CommandInput placeholder={`Search ${title.toLowerCase()}...`} />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup>
              {options.map((option) => {
                const isSelected = selectedSet.has(option.value)
                const Icon = option.icon
                return (
                  <CommandItem
                    key={option.value}
                    onSelect={() => {
                      if (isSelected) {
                        onChange(selected.filter((v) => v !== option.value))
                      } else {
                        onChange([...selected, option.value])
                      }
                    }}
                  >
                    <div
                      className={cn(
                        "flex size-4 items-center justify-center rounded-[4px] border",
                        isSelected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-input [&_svg]:invisible"
                      )}
                    >
                      <Check className="size-3" />
                    </div>
                    {Icon && <Icon className="size-3.5 text-muted-foreground" />}
                    <span className="flex-1 truncate">{option.label}</span>
                    <span className="ml-auto font-mono text-xs text-muted-foreground">
                      {counts.get(option.value) ?? 0}
                    </span>
                  </CommandItem>
                )
              })}
            </CommandGroup>
            {hasSelection && (
              <>
                <CommandSeparator />
                <CommandGroup>
                  <CommandItem
                    onSelect={() => onChange([])}
                    className="justify-center text-center"
                  >
                    Clear filters
                  </CommandItem>
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

/** DiceUI Slider Range Filter */
export function SliderRangeFilter({
  title,
  unit,
  min,
  max,
  value,
  onChange,
}: {
  title: string
  unit?: string
  min: number
  max: number
  value: [number, number] | undefined
  onChange: (next: [number, number] | undefined) => void
}) {
  const range: [number, number] = value ?? [min, max]
  const hasValue = value !== undefined

  return (
    <Popover modal={false}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 gap-1.5 border-dashed">
          {hasValue ? (
            <span
              role="button"
              tabIndex={-1}
              aria-label={`Clear ${title}`}
              className="rounded-sm opacity-70 transition-opacity hover:opacity-100"
              onClick={(e) => {
                e.stopPropagation()
                onChange(undefined)
              }}
            >
              <XCircle className="size-3.5" />
            </span>
          ) : (
            <PlusCircle className="size-3.5" />
          )}
          <span>{title}</span>
          {hasValue && (
            <>
              <Separator orientation="vertical" className="mx-0.5 h-4" />
              <span className="font-mono text-xs">
                {range[0]} – {range[1]}
                {unit ? ` ${unit}` : ""}
              </span>
            </>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="flex w-64 flex-col gap-3.5 p-3.5">
        <p className="text-sm font-medium leading-none">
          {title}
          {unit ? ` (${unit})` : ""}
        </p>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min={min}
            max={range[1]}
            value={range[0]}
            onChange={(e) => {
              const n = Math.max(min, Math.min(Number(e.target.value) || min, range[1]))
              onChange(n <= min && range[1] >= max ? undefined : [n, range[1]])
            }}
            className="h-8 font-mono text-xs"
            aria-label="Min"
          />
          <span className="text-xs text-muted-foreground">–</span>
          <Input
            type="number"
            min={range[0]}
            max={max}
            value={range[1]}
            onChange={(e) => {
              const n = Math.min(max, Math.max(Number(e.target.value) || max, range[0]))
              onChange(range[0] <= min && n >= max ? undefined : [range[0], n])
            }}
            className="h-8 font-mono text-xs"
            aria-label="Max"
          />
        </div>
        <SliderPrimitive.Root
          min={min}
          max={max}
          step={1}
          value={range}
          onValueChange={(vals) => {
            if (vals.length === 2) {
              onChange(
                vals[0] <= min && vals[1] >= max
                  ? undefined
                  : [vals[0], vals[1]]
              )
            }
          }}
          className="relative flex w-full touch-none items-center py-1 select-none"
        >
          <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-secondary">
            <SliderPrimitive.Range className="absolute h-full bg-primary" />
          </SliderPrimitive.Track>
          <SliderPrimitive.Thumb className="block size-4 rounded-full border-2 border-primary bg-background shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          <SliderPrimitive.Thumb className="block size-4 rounded-full border-2 border-primary bg-background shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        </SliderPrimitive.Root>
        <Button
          variant="outline"
          size="sm"
          className="h-7 w-full text-xs"
          onClick={() => onChange(undefined)}
        >
          Clear
        </Button>
      </PopoverContent>
    </Popover>
  )
}

/** Date Range Filter Popover */
const DATE_PRESETS = [
  { label: "Oct 2026", from: "2026-10-01", to: "2026-10-31" },
  { label: "Nov 2026", from: "2026-11-01", to: "2026-11-30" },
  { label: "Last 2 weeks", from: "2026-11-05", to: "2026-11-20" },
]

export function DateRangeFilter({
  title,
  value,
  onChange,
}: {
  title: string
  value: [string, string] | undefined
  onChange: (next: [string, string] | undefined) => void
}) {
  const hasValue = Boolean(value && (value[0] || value[1]))

  return (
    <Popover modal={false}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 gap-1.5 border-dashed">
          {hasValue ? (
            <span
              role="button"
              tabIndex={-1}
              aria-label={`Clear ${title}`}
              className="rounded-sm opacity-70 transition-opacity hover:opacity-100"
              onClick={(e) => {
                e.stopPropagation()
                onChange(undefined)
              }}
            >
              <XCircle className="size-3.5" />
            </span>
          ) : (
            <CalendarIcon className="size-3.5" />
          )}
          <span>{title}</span>
          {hasValue && value && (
            <>
              <Separator orientation="vertical" className="mx-0.5 h-4" />
              <span className="font-mono text-xs">
                {value[0] || "…"} → {value[1] || "…"}
              </span>
            </>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="flex w-72 flex-col gap-3 p-3.5">
        <p className="text-sm font-medium leading-none">{title}</p>
        <div className="flex flex-wrap gap-1.5">
          {DATE_PRESETS.map((p) => (
            <Button
              key={p.label}
              variant="secondary"
              size="xs"
              onClick={() => onChange([p.from, p.to])}
            >
              {p.label}
            </Button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <span className="text-[11px] text-muted-foreground">From</span>
            <Input
              type="date"
              value={value?.[0] ?? ""}
              onChange={(e) =>
                onChange(
                  !e.target.value && !value?.[1]
                    ? undefined
                    : [e.target.value, value?.[1] ?? ""]
                )
              }
              className="h-8 text-xs"
            />
          </div>
          <div className="space-y-1">
            <span className="text-[11px] text-muted-foreground">To</span>
            <Input
              type="date"
              value={value?.[1] ?? ""}
              onChange={(e) =>
                onChange(
                  !value?.[0] && !e.target.value
                    ? undefined
                    : [value?.[0] ?? "", e.target.value]
                )
              }
              className="h-8 text-xs"
            />
          </div>
        </div>
        {hasValue && (
          <Button
            variant="outline"
            size="sm"
            className="h-7 w-full text-xs"
            onClick={() => onChange(undefined)}
          >
            Clear
          </Button>
        )}
      </PopoverContent>
    </Popover>
  )
}

/** DiceUI Visual Filter List Builder */
export function DataTableFilterList({
  fields,
  rules,
  joinOperator,
  onRulesChange,
  onJoinOperatorChange,
}: {
  fields: FilterFieldMeta[]
  rules: AdvancedFilterRule[]
  joinOperator: JoinOperator
  onRulesChange: (rules: AdvancedFilterRule[]) => void
  onJoinOperatorChange: (op: JoinOperator) => void
}) {
  const [open, setOpen] = React.useState(false)

  const addRule = () => {
    const first = fields[0]
    onRulesChange([
      ...rules,
      {
        filterId: `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        id: first.id,
        variant: first.variant,
        operator: getDefaultOperator(first.variant),
        value: first.variant === "select" ? [] : "",
      },
    ])
  }

  const updateRule = (
    filterId: string,
    patch: Partial<AdvancedFilterRule>
  ) => {
    onRulesChange(
      rules.map((r) => (r.filterId === filterId ? { ...r, ...patch } : r))
    )
  }

  const removeRule = (filterId: string) => {
    onRulesChange(rules.filter((r) => r.filterId !== filterId))
  }

  return (
    <Popover modal={false} open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 gap-1.5">
          <ListFilter className="size-3.5" />
          <span>Filter</span>
          {rules.length > 0 && (
            <Badge
              variant="secondary"
              className="h-4.5 rounded-sm px-1.5 font-mono text-[11px]"
            >
              {rules.length}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[540px] max-w-[90vw] p-3.5">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium">
              {rules.length > 0 ? "Filters" : "No filters applied"}
            </h4>
            {rules.length > 0 && (
              <Button
                variant="ghost"
                size="xs"
                onClick={() => onRulesChange([])}
              >
                Reset filters
              </Button>
            )}
          </div>

          {rules.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Add filter conditions to narrow down rows with AND / OR logic.
            </p>
          ) : (
            <div className="flex max-h-64 flex-col gap-2 overflow-y-auto pr-0.5">
              {rules.map((rule, index) => {
                const fieldMeta =
                  fields.find((f) => f.id === rule.id) ?? fields[0]
                const ops = OPERATORS_BY_VARIANT[fieldMeta.variant]
                const valueless = isValuelessOperator(rule.operator)

                return (
                  <div
                    key={rule.filterId}
                    className="flex items-center gap-1.5"
                  >
                    {/* Join column */}
                    <div className="w-15 shrink-0 text-right text-xs text-muted-foreground">
                      {index === 0 ? (
                        <span className="pr-1">Where</span>
                      ) : index === 1 ? (
                        <Select
                          value={joinOperator}
                          onValueChange={(v) =>
                            onJoinOperatorChange(v as JoinOperator)
                          }
                        >
                          <SelectTrigger className="h-8 w-15 px-2 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="and">and</SelectItem>
                            <SelectItem value="or">or</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : (
                        <span className="pr-2">{joinOperator}</span>
                      )}
                    </div>

                    {/* Field selector */}
                    <Select
                      value={String(rule.id)}
                      onValueChange={(nextId) => {
                        const meta =
                          fields.find((f) => f.id === nextId) ?? fields[0]
                        updateRule(rule.filterId, {
                          id: meta.id,
                          variant: meta.variant,
                          operator: getDefaultOperator(meta.variant),
                          value:
                            meta.variant === "select"
                              ? []
                              : meta.variant === "boolean"
                                ? "true"
                                : "",
                        })
                      }}
                    >
                      <SelectTrigger className="h-8 w-28 shrink-0 px-2 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {fields.map((f) => (
                          <SelectItem key={String(f.id)} value={String(f.id)}>
                            {f.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {/* Operator selector */}
                    <Select
                      value={rule.operator}
                      onValueChange={(op) => {
                        const nextOp = op as FilterOperator
                        updateRule(rule.filterId, {
                          operator: nextOp,
                          value:
                            nextOp === "isBetween"
                              ? ["", ""]
                              : nextOp === "inArray" || nextOp === "notInArray"
                                ? Array.isArray(rule.value)
                                  ? rule.value
                                  : rule.value
                                    ? [rule.value]
                                    : []
                                : Array.isArray(rule.value)
                                  ? (rule.value[0] ?? "")
                                  : rule.value,
                        })
                      }}
                    >
                      <SelectTrigger className="h-8 w-32 shrink-0 px-2 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ops.map((o) => (
                          <SelectItem key={o.value} value={o.value}>
                            {o.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {/* Value input */}
                    <div className="min-w-0 flex-1">
                      {valueless ? (
                        <div className="flex h-8 items-center rounded-md border border-dashed px-2 text-xs text-muted-foreground">
                          No value
                        </div>
                      ) : fieldMeta.variant === "select" && fieldMeta.options ? (
                        rule.operator === "inArray" ||
                        rule.operator === "notInArray" ? (
                          <div className="flex flex-wrap gap-1 rounded-md border px-1.5 py-1">
                            {fieldMeta.options.map((opt) => {
                              const arr = Array.isArray(rule.value)
                                ? rule.value
                                : []
                              const active = arr.includes(opt.value)
                              return (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() =>
                                    updateRule(rule.filterId, {
                                      value: active
                                        ? arr.filter((v) => v !== opt.value)
                                        : [...arr, opt.value],
                                    })
                                  }
                                  className={cn(
                                    "cursor-pointer rounded px-1.5 py-0.5 text-[11px] transition-colors",
                                    active
                                      ? "bg-primary text-primary-foreground"
                                      : "bg-muted text-muted-foreground hover:text-foreground"
                                  )}
                                >
                                  {opt.label}
                                </button>
                              )
                            })}
                          </div>
                        ) : (
                          <Select
                            value={
                              typeof rule.value === "string" ? rule.value : ""
                            }
                            onValueChange={(v) =>
                              updateRule(rule.filterId, { value: v })
                            }
                          >
                            <SelectTrigger className="h-8 w-full px-2 text-xs">
                              <SelectValue placeholder="Select..." />
                            </SelectTrigger>
                            <SelectContent>
                              {fieldMeta.options.map((opt) => (
                                <SelectItem key={opt.value} value={opt.value}>
                                  {opt.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )
                      ) : fieldMeta.variant === "boolean" ? (
                        <Select
                          value={
                            typeof rule.value === "string" ? rule.value : "true"
                          }
                          onValueChange={(v) =>
                            updateRule(rule.filterId, { value: v })
                          }
                        >
                          <SelectTrigger className="h-8 w-full px-2 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="true">True</SelectItem>
                            <SelectItem value="false">False</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : rule.operator === "isBetween" ? (
                        <div className="flex items-center gap-1">
                          <Input
                            type={fieldMeta.variant === "date" ? "date" : "number"}
                            placeholder="From"
                            value={Array.isArray(rule.value) ? (rule.value[0] ?? "") : ""}
                            onChange={(e) => {
                              const cur = Array.isArray(rule.value)
                                ? rule.value
                                : ["", ""]
                              updateRule(rule.filterId, {
                                value: [e.target.value, cur[1] ?? ""],
                              })
                            }}
                            className="h-8 px-2 text-xs"
                          />
                          <Input
                            type={fieldMeta.variant === "date" ? "date" : "number"}
                            placeholder="To"
                            value={Array.isArray(rule.value) ? (rule.value[1] ?? "") : ""}
                            onChange={(e) => {
                              const cur = Array.isArray(rule.value)
                                ? rule.value
                                : ["", ""]
                              updateRule(rule.filterId, {
                                value: [cur[0] ?? "", e.target.value],
                              })
                            }}
                            className="h-8 px-2 text-xs"
                          />
                        </div>
                      ) : (
                        <Input
                          type={
                            fieldMeta.variant === "number"
                              ? "number"
                              : fieldMeta.variant === "date"
                                ? "date"
                                : "text"
                          }
                          placeholder="Enter value..."
                          value={typeof rule.value === "string" ? rule.value : ""}
                          onChange={(e) =>
                            updateRule(rule.filterId, { value: e.target.value })
                          }
                          className="h-8 px-2 text-xs"
                        />
                      )}
                    </div>

                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => removeRule(rule.filterId)}
                      aria-label="Remove filter"
                      className="size-8 shrink-0 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                )
              })}
            </div>
          )}

          <div className="flex items-center gap-2 border-t pt-2.5">
            <Button size="sm" className="h-7 text-xs" onClick={addRule}>
              Add filter
            </Button>
            {rules.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-xs"
                onClick={() => onRulesChange([])}
              >
                Clear all
              </Button>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

/** Sortable Row inside Multi-Column Sort List */
function SortableSortRow({
  item,
  sortableFields,
  usedIds,
  onChangeField,
  onChangeDir,
  onRemove,
}: {
  item: { id: string; desc: boolean }
  sortableFields: { id: string; label: string }[]
  usedIds: Set<string>
  onChangeField: (nextId: string) => void
  onChangeDir: (desc: boolean) => void
  onRemove: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id })

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={cn(
        "flex items-center gap-2 rounded-md bg-background",
        isDragging && "z-10 opacity-70 shadow-md"
      )}
    >
      <Select value={item.id} onValueChange={onChangeField}>
        <SelectTrigger className="h-8 flex-1 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {sortableFields.map((f) => (
            <SelectItem
              key={f.id}
              value={f.id}
              disabled={f.id !== item.id && usedIds.has(f.id)}
            >
              {f.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={item.desc ? "desc" : "asc"}
        onValueChange={(v) => onChangeDir(v === "desc")}
      >
        <SelectTrigger className="h-8 w-24 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="asc">Asc</SelectItem>
          <SelectItem value="desc">Desc</SelectItem>
        </SelectContent>
      </Select>
      <Button
        variant="outline"
        size="icon-sm"
        className="size-8 shrink-0"
        onClick={onRemove}
        aria-label="Remove sort"
      >
        <Trash2 className="size-3.5" />
      </Button>
      <Button
        variant="outline"
        size="icon-sm"
        className="size-8 shrink-0 cursor-grab active:cursor-grabbing"
        aria-label="Drag to reorder sort priority"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-3.5 text-muted-foreground" />
      </Button>
    </div>
  )
}

/** DiceUI Draggable Multi-Column Sort List */
export function DataTableSortList({
  sorting,
  onSortingChange,
  sortableFields,
}: {
  sorting: SortingState
  onSortingChange: (next: SortingState) => void
  sortableFields: { id: string; label: string }[]
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor)
  )
  const usedIds = new Set(sorting.map((s) => s.id))
  const available = sortableFields.filter((f) => !usedIds.has(f.id))

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIdx = sorting.findIndex((s) => s.id === active.id)
    const newIdx = sorting.findIndex((s) => s.id === over.id)
    if (oldIdx !== -1 && newIdx !== -1) {
      onSortingChange(arrayMove(sorting, oldIdx, newIdx))
    }
  }

  return (
    <Popover modal={false}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 gap-1.5">
          <ArrowDownUp className="size-3.5" />
          <span>Sort</span>
          {sorting.length > 0 && (
            <Badge
              variant="secondary"
              className="h-4.5 rounded-sm px-1.5 font-mono text-[11px]"
            >
              {sorting.length}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[360px] p-3.5">
        <div className="flex flex-col gap-3">
          <div>
            <h4 className="text-sm font-medium">
              {sorting.length > 0 ? "Sort by" : "No sorting applied"}
            </h4>
            <p className="text-xs text-muted-foreground">
              {sorting.length > 0
                ? "Drag handles to change multi-column sort priority."
                : "Add sorting to organize rows across multiple columns."}
            </p>
          </div>

          {sorting.length > 0 && (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={sorting.map((s) => s.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="flex flex-col gap-2">
                  {sorting.map((item) => (
                    <SortableSortRow
                      key={item.id}
                      item={item}
                      sortableFields={sortableFields}
                      usedIds={usedIds}
                      onChangeField={(nextId) =>
                        onSortingChange(
                          sorting.map((s) =>
                            s.id === item.id ? { ...s, id: nextId } : s
                          )
                        )
                      }
                      onChangeDir={(desc) =>
                        onSortingChange(
                          sorting.map((s) =>
                            s.id === item.id ? { ...s, desc } : s
                          )
                        )
                      }
                      onRemove={() =>
                        onSortingChange(sorting.filter((s) => s.id !== item.id))
                      }
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}

          <div className="flex items-center gap-2 border-t pt-2.5">
            <Button
              size="sm"
              className="h-7 text-xs"
              disabled={available.length === 0}
              onClick={() => {
                if (available[0]) {
                  onSortingChange([
                    ...sorting,
                    { id: available[0].id, desc: false },
                  ])
                }
              }}
            >
              Add sort
            </Button>
            {sorting.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-xs"
                onClick={() => onSortingChange([])}
              >
                Reset sorting
              </Button>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

/** Floating Bulk Action Bar (contained inside the 560px mini app box) */
export function FloatingActionBar({
  selectedCount,
  onClear,
  onBulkStatus,
  onBulkPriority,
  onBulkDelete,
  onExport,
  exportedNotice,
}: {
  selectedCount: number
  onClear: () => void
  onBulkStatus: (status: DiceTask["status"]) => void
  onBulkPriority: (priority: DiceTask["priority"]) => void
  onBulkDelete: () => void
  onExport: () => void
  exportedNotice: boolean
}) {
  if (selectedCount === 0) return null

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-12 z-30 flex justify-center px-4">
      <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-lg border bg-background/95 px-3 py-2 text-xs shadow-lg backdrop-blur-sm">
        <div className="flex items-center gap-1.5 rounded-md border bg-muted/50 px-2 py-1 font-medium">
          <span>{selectedCount} selected</span>
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear selection"
            className="cursor-pointer rounded-sm text-muted-foreground hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        </div>

        <Separator orientation="vertical" className="h-5" />

        <Select
          onValueChange={(v) => onBulkStatus(v as DiceTask["status"])}
        >
          <SelectTrigger className="h-7 w-28 px-2 text-xs">
            <SelectValue placeholder="Set status" />
          </SelectTrigger>
          <SelectContent side="top">
            <SelectItem value="todo">Todo</SelectItem>
            <SelectItem value="in-progress">In Progress</SelectItem>
            <SelectItem value="done">Done</SelectItem>
            <SelectItem value="canceled">Canceled</SelectItem>
          </SelectContent>
        </Select>

        <Select
          onValueChange={(v) => onBulkPriority(v as DiceTask["priority"])}
        >
          <SelectTrigger className="h-7 w-28 px-2 text-xs">
            <SelectValue placeholder="Set priority" />
          </SelectTrigger>
          <SelectContent side="top">
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="high">High</SelectItem>
          </SelectContent>
        </Select>

        <Button variant="outline" size="xs" className="h-7" onClick={onExport}>
          {exportedNotice ? "Copied CSV ✓" : "Export"}
        </Button>

        <Button
          variant="destructive"
          size="xs"
          className="h-7"
          onClick={onBulkDelete}
        >
          <Trash2 className="size-3" />
          Delete
        </Button>
      </div>
    </div>
  )
}
