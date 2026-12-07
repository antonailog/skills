"use client"

export type DotVariant = "default" | "solid" | "outline" | "glow"

export function ChartDot({
  cx,
  cy,
  type = "default",
  dataKey,
  chartId,
  fillOpacity = 1,
  maskId,
}: {
  cx?: number
  cy?: number
  type?: DotVariant
  dataKey: string
  chartId: string
  fillOpacity?: number
  maskId?: string
}) {
  if (typeof cx !== "number" || typeof cy !== "number") return null
  const paint = `url(#${chartId}-colors-${dataKey})`

  return (
    <circle
      cx={cx}
      cy={cy}
      r={type === "glow" ? 4.5 : 3.5}
      fill={type === "outline" ? "var(--background)" : paint}
      stroke={paint}
      strokeWidth={type === "outline" ? 1.5 : 0}
      fillOpacity={fillOpacity}
      mask={maskId ? `url(#${maskId})` : undefined}
    />
  )
}
