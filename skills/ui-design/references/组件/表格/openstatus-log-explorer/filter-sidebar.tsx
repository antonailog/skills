import * as React from "react"
import { Accordion as AccordionPrimitive, Slider as SliderPrimitive } from "radix-ui"
import { ChevronDown, Search, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/ui/button"
import { Checkbox } from "@/ui/checkbox"
import { Input } from "@/ui/input"
import { Kbd } from "@/ui/kbd"

import {
  ALL_LEVELS,
  ALL_METHODS,
  ALL_REGIONS,
  ALL_STATUSES,
  TIME_RANGE_PRESETS,
  type HttpMethod,
  type LogFilters,
  type LogLevel,
  type LogRecord,
} from "./data"

const LEVEL_DOT: Record<LogLevel, string> = {
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  error: "bg-red-500",
}

function SectionBadge({
  count,
  onClear,
}: {
  count: number
  onClear: () => void
}) {
  if (count === 0) return null
  return (
    <span
      role="button"
      tabIndex={0}
      onClick={(e) => {
        e.stopPropagation()
        onClear()
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.stopPropagation()
          e.preventDefault()
          onClear()
        }
      }}
      className="inline-flex h-5 items-center gap-1 rounded border bg-background px-1.5 font-mono text-[10px] text-foreground hover:bg-muted"
    >
      {count}
      <X className="size-2.5 text-muted-foreground" />
    </span>
  )
}

function CheckboxFacetList<T extends string | number>({
  options,
  selected,
  counts,
  onChange,
  searchable,
  renderLabel,
}: {
  options: readonly T[]
  selected: T[]
  counts: Map<T, number>
  onChange: (next: T[]) => void
  searchable?: boolean
  renderLabel?: (val: T) => React.ReactNode
}) {
  const [q, setQ] = React.useState("")
  const filtered = options.filter((o) =>
    q === "" ? true : String(o).toLowerCase().includes(q.toLowerCase())
  )

  return (
    <div className="grid gap-2">
      {searchable && (
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search"
            className="h-7 pl-7 text-xs shadow-none"
          />
        </div>
      )}
      <div className="max-h-36 overflow-y-auto rounded-md border bg-background">
        {filtered.map((opt, idx) => {
          const checked = selected.includes(opt)
          return (
            <div
              key={String(opt)}
              className={cn(
                "group relative flex items-center gap-2 px-2 py-1.5 hover:bg-accent/50",
                idx !== filtered.length - 1 && "border-b"
              )}
            >
              <Checkbox
                id={`os-facet-${String(opt)}`}
                checked={checked}
                onCheckedChange={(v) => {
                  onChange(
                    v
                      ? [...selected, opt]
                      : selected.filter((item) => item !== opt)
                  )
                }}
              />
              <label
                htmlFor={`os-facet-${String(opt)}`}
                className="flex flex-1 cursor-pointer items-center justify-between gap-1 text-xs"
              >
                <span className="flex items-center gap-1.5 truncate">
                  {renderLabel ? renderLabel(opt) : String(opt)}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {counts.get(opt) ?? 0}
                </span>
              </label>
              <button
                type="button"
                onClick={() => onChange([opt])}
                className="absolute inset-y-0 right-0 hidden cursor-pointer rounded-r-md bg-background/90 px-2 text-[11px] text-muted-foreground backdrop-blur-xs hover:text-foreground group-hover:block"
              >
                only
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function FilterSidebar({
  open,
  allLogs,
  filters,
  onChange,
  onResetAll,
  hasFilters,
}: {
  open: boolean
  allLogs: LogRecord[]
  filters: LogFilters
  onChange: (next: LogFilters) => void
  onResetAll: () => void
  hasFilters: boolean
}) {
  const counts = React.useMemo(() => {
    const levels = new Map<LogLevel, number>()
    const statuses = new Map<number, number>()
    const regions = new Map<string, number>()
    const methods = new Map<HttpMethod, number>()

    for (const row of allLogs) {
      levels.set(row.level, (levels.get(row.level) ?? 0) + 1)
      statuses.set(row.status, (statuses.get(row.status) ?? 0) + 1)
      methods.set(row.method, (methods.get(row.method) ?? 0) + 1)
      for (const r of row.regions) {
        regions.set(r, (regions.get(r) ?? 0) + 1)
      }
    }
    return { levels, statuses, regions, methods }
  }, [allLogs])

  const latencyVal: [number, number] = filters.latency ?? [0, 2500]

  return (
    <div
      className={cn(
        "h-full shrink-0 overflow-hidden bg-background transition-[width] duration-200 ease-linear",
        open ? "w-[236px] border-r" : "w-0"
      )}
    >
      <div className="flex h-full w-[236px] flex-col">
        <div className="flex h-12 shrink-0 items-center justify-between border-b px-3">
          <p className="text-sm font-medium text-foreground">Filters</p>
          {hasFilters && (
            <Button
              variant="ghost"
              size="xs"
              onClick={onResetAll}
              className="h-6 gap-1 px-1.5 text-xs"
            >
              <X className="size-3" />
              Reset
            </Button>
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
          <AccordionPrimitive.Root
            type="multiple"
            defaultValue={["level", "latency", "regions"]}
          >
            {/* Level */}
            <AccordionPrimitive.Item value="level" className="border-b">
              <AccordionPrimitive.Header className="flex">
                <AccordionPrimitive.Trigger className="flex flex-1 cursor-pointer items-center justify-between py-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground data-[state=open]:text-foreground [&[data-state=open]>svg]:rotate-180">
                  <span className="flex items-center gap-2">
                    <span>Level</span>
                    <SectionBadge
                      count={filters.levels.length}
                      onClear={() => onChange({ ...filters, levels: [] })}
                    />
                  </span>
                  <ChevronDown className="size-3.5 transition-transform duration-200" />
                </AccordionPrimitive.Trigger>
              </AccordionPrimitive.Header>
              <AccordionPrimitive.Content className="openstatus-log-explorer-accordion-content overflow-hidden">
                <div className="pb-3">
                  <CheckboxFacetList
                    options={ALL_LEVELS}
                    selected={filters.levels}
                    counts={counts.levels}
                    onChange={(levels) => onChange({ ...filters, levels })}
                    renderLabel={(lvl) => (
                      <>
                        <span className={cn("size-2 rounded-full", LEVEL_DOT[lvl])} />
                        <span className="capitalize">{lvl}</span>
                      </>
                    )}
                  />
                </div>
              </AccordionPrimitive.Content>
            </AccordionPrimitive.Item>

            {/* Latency slider */}
            <AccordionPrimitive.Item value="latency" className="border-b">
              <AccordionPrimitive.Header className="flex">
                <AccordionPrimitive.Trigger className="flex flex-1 cursor-pointer items-center justify-between py-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground data-[state=open]:text-foreground [&[data-state=open]>svg]:rotate-180">
                  <span className="flex items-center gap-2">
                    <span>Latency</span>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      ms
                    </span>
                    <SectionBadge
                      count={filters.latency ? 1 : 0}
                      onClear={() => onChange({ ...filters, latency: null })}
                    />
                  </span>
                  <ChevronDown className="size-3.5 transition-transform duration-200" />
                </AccordionPrimitive.Trigger>
              </AccordionPrimitive.Header>
              <AccordionPrimitive.Content className="openstatus-log-explorer-accordion-content overflow-hidden">
                <div className="space-y-3 pb-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <span className="text-[10px] text-muted-foreground">Min</span>
                      <Input
                        type="number"
                        min={0}
                        max={latencyVal[1]}
                        value={latencyVal[0]}
                        onChange={(e) => {
                          const v = Math.max(0, Math.min(Number(e.target.value) || 0, latencyVal[1]))
                          onChange({
                            ...filters,
                            latency: v === 0 && latencyVal[1] === 2500 ? null : [v, latencyVal[1]],
                          })
                        }}
                        className="h-7 px-2 font-mono text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-muted-foreground">Max</span>
                      <Input
                        type="number"
                        min={latencyVal[0]}
                        max={2500}
                        value={latencyVal[1]}
                        onChange={(e) => {
                          const v = Math.min(2500, Math.max(Number(e.target.value) || 2500, latencyVal[0]))
                          onChange({
                            ...filters,
                            latency: latencyVal[0] === 0 && v === 2500 ? null : [latencyVal[0], v],
                          })
                        }}
                        className="h-7 px-2 font-mono text-xs"
                      />
                    </div>
                  </div>
                  <SliderPrimitive.Root
                    min={0}
                    max={2500}
                    step={25}
                    value={latencyVal}
                    onValueChange={(vals) => {
                      if (vals.length === 2) {
                        onChange({
                          ...filters,
                          latency:
                            vals[0] === 0 && vals[1] === 2500
                              ? null
                              : [vals[0], vals[1]],
                        })
                      }
                    }}
                    className="relative flex w-full touch-none items-center py-1 select-none"
                  >
                    <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-secondary">
                      <SliderPrimitive.Range className="absolute h-full bg-primary" />
                    </SliderPrimitive.Track>
                    <SliderPrimitive.Thumb className="block size-3.5 rounded-full border-2 border-primary bg-background shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                    <SliderPrimitive.Thumb className="block size-3.5 rounded-full border-2 border-primary bg-background shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                  </SliderPrimitive.Root>
                </div>
              </AccordionPrimitive.Content>
            </AccordionPrimitive.Item>

            {/* Regions */}
            <AccordionPrimitive.Item value="regions" className="border-b">
              <AccordionPrimitive.Header className="flex">
                <AccordionPrimitive.Trigger className="flex flex-1 cursor-pointer items-center justify-between py-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground data-[state=open]:text-foreground [&[data-state=open]>svg]:rotate-180">
                  <span className="flex items-center gap-2">
                    <span>Regions</span>
                    <SectionBadge
                      count={filters.regions.length}
                      onClear={() => onChange({ ...filters, regions: [] })}
                    />
                  </span>
                  <ChevronDown className="size-3.5 transition-transform duration-200" />
                </AccordionPrimitive.Trigger>
              </AccordionPrimitive.Header>
              <AccordionPrimitive.Content className="openstatus-log-explorer-accordion-content overflow-hidden">
                <div className="pb-3">
                  <CheckboxFacetList
                    options={ALL_REGIONS}
                    selected={filters.regions}
                    counts={counts.regions}
                    searchable
                    onChange={(regions) => onChange({ ...filters, regions })}
                    renderLabel={(r) => (
                      <span className="font-mono uppercase">{r}</span>
                    )}
                  />
                </div>
              </AccordionPrimitive.Content>
            </AccordionPrimitive.Item>

            {/* Status */}
            <AccordionPrimitive.Item value="status" className="border-b">
              <AccordionPrimitive.Header className="flex">
                <AccordionPrimitive.Trigger className="flex flex-1 cursor-pointer items-center justify-between py-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground data-[state=open]:text-foreground [&[data-state=open]>svg]:rotate-180">
                  <span className="flex items-center gap-2">
                    <span>Status Code</span>
                    <SectionBadge
                      count={filters.statuses.length}
                      onClear={() => onChange({ ...filters, statuses: [] })}
                    />
                  </span>
                  <ChevronDown className="size-3.5 transition-transform duration-200" />
                </AccordionPrimitive.Trigger>
              </AccordionPrimitive.Header>
              <AccordionPrimitive.Content className="openstatus-log-explorer-accordion-content overflow-hidden">
                <div className="pb-3">
                  <CheckboxFacetList
                    options={ALL_STATUSES}
                    selected={filters.statuses}
                    counts={counts.statuses}
                    searchable
                    onChange={(statuses) => onChange({ ...filters, statuses })}
                    renderLabel={(code) => (
                      <span
                        className={cn(
                          "font-mono font-medium",
                          code >= 500
                            ? "text-red-600 dark:text-red-400"
                            : code >= 400
                              ? "text-amber-600 dark:text-amber-400"
                              : "text-emerald-600 dark:text-emerald-400"
                        )}
                      >
                        {code}
                      </span>
                    )}
                  />
                </div>
              </AccordionPrimitive.Content>
            </AccordionPrimitive.Item>

            {/* Method */}
            <AccordionPrimitive.Item value="method" className="border-b">
              <AccordionPrimitive.Header className="flex">
                <AccordionPrimitive.Trigger className="flex flex-1 cursor-pointer items-center justify-between py-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground data-[state=open]:text-foreground [&[data-state=open]>svg]:rotate-180">
                  <span className="flex items-center gap-2">
                    <span>Method</span>
                    <SectionBadge
                      count={filters.methods.length}
                      onClear={() => onChange({ ...filters, methods: [] })}
                    />
                  </span>
                  <ChevronDown className="size-3.5 transition-transform duration-200" />
                </AccordionPrimitive.Trigger>
              </AccordionPrimitive.Header>
              <AccordionPrimitive.Content className="openstatus-log-explorer-accordion-content overflow-hidden">
                <div className="pb-3">
                  <CheckboxFacetList
                    options={ALL_METHODS}
                    selected={filters.methods}
                    counts={counts.methods}
                    onChange={(methods) => onChange({ ...filters, methods })}
                    renderLabel={(m) => <span className="font-mono">{m}</span>}
                  />
                </div>
              </AccordionPrimitive.Content>
            </AccordionPrimitive.Item>

            {/* Host / Path */}
            <AccordionPrimitive.Item value="host" className="border-b">
              <AccordionPrimitive.Header className="flex">
                <AccordionPrimitive.Trigger className="flex flex-1 cursor-pointer items-center justify-between py-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground data-[state=open]:text-foreground [&[data-state=open]>svg]:rotate-180">
                  <span className="flex items-center gap-2">
                    <span>Host / Path</span>
                    <SectionBadge
                      count={filters.host ? 1 : 0}
                      onClear={() => onChange({ ...filters, host: "" })}
                    />
                  </span>
                  <ChevronDown className="size-3.5 transition-transform duration-200" />
                </AccordionPrimitive.Trigger>
              </AccordionPrimitive.Header>
              <AccordionPrimitive.Content className="openstatus-log-explorer-accordion-content overflow-hidden">
                <div className="pb-3">
                  <Input
                    placeholder="e.g. api.openstatus.dev"
                    value={filters.host}
                    onChange={(e) =>
                      onChange({ ...filters, host: e.target.value })
                    }
                    className="h-7 text-xs"
                  />
                </div>
              </AccordionPrimitive.Content>
            </AccordionPrimitive.Item>

            {/* Date Range */}
            <AccordionPrimitive.Item value="timerange">
              <AccordionPrimitive.Header className="flex">
                <AccordionPrimitive.Trigger className="flex flex-1 cursor-pointer items-center justify-between py-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground data-[state=open]:text-foreground [&[data-state=open]>svg]:rotate-180">
                  <span className="flex items-center gap-2">
                    <span>Time Range</span>
                    <SectionBadge
                      count={filters.timeRange ? 1 : 0}
                      onClear={() => onChange({ ...filters, timeRange: null })}
                    />
                  </span>
                  <ChevronDown className="size-3.5 transition-transform duration-200" />
                </AccordionPrimitive.Trigger>
              </AccordionPrimitive.Header>
              <AccordionPrimitive.Content className="openstatus-log-explorer-accordion-content overflow-hidden">
                <div className="grid gap-1 pb-2">
                  {TIME_RANGE_PRESETS.map((preset) => {
                    const active =
                      preset.range === null
                        ? filters.timeRange === null
                        : filters.timeRange?.[0] === preset.range[0] &&
                          filters.timeRange?.[1] === preset.range[1]
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          onChange({ ...filters, timeRange: preset.range })
                        }
                        className={cn(
                          "flex cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-xs transition-colors",
                          active
                            ? "border bg-accent font-medium text-accent-foreground"
                            : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                        )}
                      >
                        <span>{preset.label}</span>
                        <Kbd className="text-[10px] uppercase">
                          {preset.shortcut}
                        </Kbd>
                      </button>
                    )
                  })}
                </div>
              </AccordionPrimitive.Content>
            </AccordionPrimitive.Item>
          </AccordionPrimitive.Root>
        </div>
      </div>
    </div>
  )
}
