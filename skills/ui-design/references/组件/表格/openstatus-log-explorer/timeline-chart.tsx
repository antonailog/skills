import * as React from "react"
import { ZoomIn } from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts"

import { Button } from "@/ui/button"

import type { TimelineBucket } from "./data"

export function TimelineChart({
  buckets,
  onZoomRange,
}: {
  buckets: TimelineBucket[]
  onZoomRange: (range: [number, number]) => void
}) {
  const [dragStart, setDragStart] = React.useState<string | null>(null)
  const [dragEnd, setDragEnd] = React.useState<string | null>(null)
  const [isDragging, setIsDragging] = React.useState(false)

  const clearSelection = () => {
    setDragStart(null)
    setDragEnd(null)
    setIsDragging(false)
  }

  const orderedSelection = React.useMemo(() => {
    if (!dragStart || !dragEnd) return null
    const i1 = buckets.findIndex((b) => b.label === dragStart)
    const i2 = buckets.findIndex((b) => b.label === dragEnd)
    if (i1 === -1 || i2 === -1) return null
    const [a, b] = i1 <= i2 ? [i1, i2] : [i2, i1]
    const step =
      buckets.length >= 2
        ? Math.abs(buckets[1].timestamp - buckets[0].timestamp)
        : 60_000
    return {
      x1: buckets[a].label,
      x2: buckets[b].label,
      from: buckets[a].timestamp,
      to: buckets[b].timestamp + step,
    }
  }, [buckets, dragStart, dragEnd])

  React.useEffect(() => {
    if (!isDragging) return
    const handleUp = () => {
      setIsDragging(false)
      setDragEnd((prev) => prev ?? dragStart)
    }
    window.addEventListener("mouseup", handleUp)
    return () => window.removeEventListener("mouseup", handleUp)
  }, [isDragging, dragStart])

  const isPending = !isDragging && orderedSelection !== null

  if (buckets.length === 0) {
    return (
      <div className="flex h-[68px] items-center justify-center rounded-md border border-dashed text-xs text-muted-foreground">
        No timeline data in current filter range
      </div>
    )
  }

  return (
    <div className="relative h-[72px] w-full select-none">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={buckets}
          margin={{ top: 4, right: 4, left: 4, bottom: 0 }}
          onMouseDown={(state) => {
            if (state?.activeLabel) {
              setDragStart(String(state.activeLabel))
              setDragEnd(null)
              setIsDragging(true)
            }
          }}
          onMouseMove={(state) => {
            if (isDragging && state?.activeLabel) {
              setDragEnd(String(state.activeLabel))
            }
          }}
          style={{ cursor: "crosshair" }}
        >
          <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            minTickGap={40}
            tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
            height={16}
          />
          {!isDragging && !isPending && (
            <Tooltip
              cursor={{ fill: "var(--muted)", opacity: 0.45 }}
              contentStyle={{
                backgroundColor: "var(--popover)",
                border: "1px solid var(--border)",
                borderRadius: "6px",
                fontSize: "11px",
                padding: "6px 8px",
                color: "var(--popover-foreground)",
              }}
            />
          )}
          <Bar
            dataKey="success"
            stackId="a"
            fill="var(--os-success)"
            isAnimationActive={false}
            radius={[0, 0, 0, 0]}
          />
          <Bar
            dataKey="warning"
            stackId="a"
            fill="var(--os-warning)"
            isAnimationActive={false}
          />
          <Bar
            dataKey="error"
            stackId="a"
            fill="var(--os-error)"
            isAnimationActive={false}
            radius={[2, 2, 0, 0]}
          />
          {orderedSelection && (
            <ReferenceArea
              x1={orderedSelection.x1}
              x2={orderedSelection.x2}
              stroke="var(--foreground)"
              strokeOpacity={0.35}
              fill="var(--foreground)"
              fillOpacity={0.08}
            />
          )}
        </BarChart>
      </ResponsiveContainer>

      {isPending && orderedSelection && (
        <div
          className="absolute top-1 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-md border bg-background/95 px-2.5 py-1 text-xs shadow-md backdrop-blur-sm"
          onMouseDown={(e) => e.stopPropagation()}
        >
          <span className="font-mono text-[11px] font-medium">
            {orderedSelection.x1} → {orderedSelection.x2}
          </span>
          <Button
            variant="outline"
            size="xs"
            className="h-5 px-1.5 text-[10px]"
            onClick={clearSelection}
          >
            Cancel
          </Button>
          <Button
            size="xs"
            className="h-5 gap-1 px-1.5 text-[10px]"
            onClick={() => {
              onZoomRange([orderedSelection.from, orderedSelection.to])
              clearSelection()
            }}
          >
            <ZoomIn className="size-3" />
            Zoom
          </Button>
        </div>
      )}
    </div>
  )
}
