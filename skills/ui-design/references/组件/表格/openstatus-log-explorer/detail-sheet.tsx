import * as React from "react"
import { format } from "date-fns"
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Filter,
  X,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/ui/badge"
import { Button } from "@/ui/button"
import { Separator } from "@/ui/separator"

import { formatLatency, type LogRecord } from "./data"

const TIMING_SEGMENTS: {
  key: keyof LogRecord["timing"]
  label: string
  color: string
}[] = [
  { key: "dns", label: "DNS", color: "bg-emerald-500" },
  { key: "connection", label: "Conn", color: "bg-cyan-500" },
  { key: "tls", label: "TLS", color: "bg-blue-500" },
  { key: "ttfb", label: "TTFB", color: "bg-violet-500" },
  { key: "transfer", label: "Transfer", color: "bg-amber-500" },
]

export function DetailSheet({
  row,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  onClose,
  onIncludeFilter,
}: {
  row: LogRecord | null
  hasPrev: boolean
  hasNext: boolean
  onPrev: () => void
  onNext: () => void
  onClose: () => void
  onIncludeFilter: (field: "level" | "status" | "region" | "method" | "host", value: string | number) => void
}) {
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null)

  if (!row) return null

  const copyValue = (key: string, value: string) => {
    try {
      void navigator.clipboard?.writeText(value)
    } catch {
      // clipboard unavailable in insecure context
    }
    setCopiedKey(key)
    window.setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 1100)
  }

  const totalTiming = Math.max(
    1,
    row.timing.dns +
      row.timing.connection +
      row.timing.tls +
      row.timing.ttfb +
      row.timing.transfer
  )

  return (
    <div className="absolute inset-0 z-40 flex justify-end">
      <div
        aria-hidden
        onClick={onClose}
        className="absolute inset-0 bg-background/40 backdrop-blur-[1px]"
      />
      <aside
        role="dialog"
        aria-label={`Log details ${row.pathname}`}
        className="relative z-10 flex h-full w-[380px] max-w-[92%] flex-col border-l bg-background shadow-xl"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b px-4 py-3">
          <div className="min-w-0">
            <p className="truncate font-mono text-sm font-semibold">
              {row.pathname}
            </p>
            <p className="font-mono text-[11px] text-muted-foreground">
              {row.uuid}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button
              size="icon-xs"
              variant="ghost"
              className="size-7"
              disabled={!hasPrev}
              onClick={onPrev}
              aria-label="Previous row"
            >
              <ChevronUp className="size-4" />
            </Button>
            <Button
              size="icon-xs"
              variant="ghost"
              className="size-7"
              disabled={!hasNext}
              onClick={onNext}
              aria-label="Next row"
            >
              <ChevronDown className="size-4" />
            </Button>
            <Separator orientation="vertical" className="mx-0.5 h-4" />
            <Button
              size="icon-xs"
              variant="ghost"
              className="size-7"
              onClick={onClose}
              aria-label="Close detail panel"
            >
              <X className="size-4" />
            </Button>
          </div>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 text-xs">
          {row.message && (
            <div className="rounded-md border border-destructive/30 bg-destructive/5 p-2.5 font-mono text-xs text-destructive">
              {row.message}
            </div>
          )}

          {/* Timing Breakdown */}
          <div className="space-y-2 rounded-lg border bg-muted/30 p-3">
            <div className="flex items-center justify-between">
              <span className="font-medium text-foreground">
                Timing Breakdown
              </span>
              <span className="font-mono font-semibold">
                {formatLatency(row.latency)}
              </span>
            </div>
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
              {TIMING_SEGMENTS.map((seg) => (
                <div
                  key={seg.key}
                  className={seg.color}
                  style={{
                    width: `${(row.timing[seg.key] / totalTiming) * 100}%`,
                  }}
                />
              ))}
            </div>
            <div className="grid grid-cols-5 gap-1 pt-1">
              {TIMING_SEGMENTS.map((seg) => (
                <div key={seg.key} className="flex flex-col">
                  <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <span className={cn("size-1.5 shrink-0 rounded-full", seg.color)} />
                    {seg.label}
                  </span>
                  <span className="font-mono text-[11px] font-medium">
                    {row.timing[seg.key]}ms
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Field list with filter & copy actions */}
          <dl className="divide-y">
            {(
              [
                {
                  label: "Date",
                  value: format(row.date, "LLL dd, y HH:mm:ss"),
                  filterKey: null,
                },
                {
                  label: "Level",
                  value: row.level,
                  filterKey: "level" as const,
                },
                {
                  label: "Status",
                  value: row.status,
                  filterKey: "status" as const,
                },
                {
                  label: "Method",
                  value: row.method,
                  filterKey: "method" as const,
                },
                {
                  label: "Host",
                  value: row.host,
                  filterKey: "host" as const,
                },
                {
                  label: "Regions",
                  value: row.regions[0],
                  display: row.regions.join(", "),
                  filterKey: "region" as const,
                },
              ] as const
            ).map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-2 py-2"
              >
                <dt className="text-muted-foreground">{item.label}</dt>
                <dd className="flex items-center gap-1.5 font-mono text-foreground">
                  {"display" in item ? (
                    <span className="uppercase">{item.display}</span>
                  ) : item.label === "Level" ? (
                    <Badge variant="outline" className="capitalize">
                      {String(item.value)}
                    </Badge>
                  ) : (
                    <span>{String(item.value)}</span>
                  )}
                  {item.filterKey && (
                    <button
                      type="button"
                      title={`Include ${item.label} in filter`}
                      onClick={() =>
                        onIncludeFilter(item.filterKey, item.value)
                      }
                      className="cursor-pointer rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
                    >
                      <Filter className="size-3" />
                    </button>
                  )}
                  <button
                    type="button"
                    title="Copy value"
                    onClick={() => copyValue(item.label, String(item.value))}
                    className="cursor-pointer rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
                  >
                    {copiedKey === item.label ? (
                      <Check className="size-3 text-emerald-500" />
                    ) : (
                      <Copy className="size-3" />
                    )}
                  </button>
                </dd>
              </div>
            ))}
          </dl>

          {/* Headers */}
          <div className="space-y-1.5">
            <p className="font-medium text-muted-foreground">Request Headers</p>
            <pre className="overflow-x-auto rounded-md border bg-muted/40 p-2.5 font-mono text-[11px] leading-relaxed text-foreground">
              {JSON.stringify(row.headers, null, 2)}
            </pre>
          </div>
        </div>
      </aside>
    </div>
  )
}
