// provenance: original
"use client"

import { useId, useMemo, useRef, useState } from "react"
import { motion, useInView, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { AxisTag } from "./chart-overlay"
import { LiveFigure } from "./live-figure"

const EASE = [0.16, 1, 0.3, 1] as const
const GREEN = "var(--chart-up)"
const RED = "var(--chart-down)"
const INK = "var(--foreground)"

const W = 560
const H = 220
const PAD = { r: 60, t: 10, b: 24 }
const DOT = 6
const DOT_R = 0.7
const FADE_TOP = 0.28
const DIM = 0.35

const DEFAULT_PRICES: number[] = (() => {
  let s = 29
  let v = 168
  const out: number[] = []
  for (let i = 0; i < 96; i++) {
    s = (s * 16807) % 2147483647
    v = Math.max(120, v + (s / 2147483647 - 0.45) * 5.6)
    out.push(v)
  }
  return out
})()

export interface DottedAreaChartProps {
  name?: string
  symbol?: string
  prices?: number[]
  start?: number
  interval?: number
  className?: string
}

const usd = (v: number) =>
  `$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const axisUsd = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`
const when = (t: number, span: number) =>
  span <= 2 * 86_400_000
    ? new Date(t).toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "UTC",
      })
    : new Date(t).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      })
const windowLabel = (span: number) => {
  const h = Math.round(span / 3_600_000)
  return h <= 48 ? `past ${h} hours` : `past ${Math.round(h / 24)} days`
}
const FOOT = 5

export function DottedAreaChart({
  name = "Bitcoin",
  symbol = "BTC",
  prices = DEFAULT_PRICES,
  start = Date.UTC(2026, 9, 1, 0, 0),
  interval = 15 * 60_000,
  className,
}: DottedAreaChartProps) {
  const reduced = useReducedMotion()
  const svgRef = useRef<SVGSVGElement>(null)
  const [hover, setHover] = useState<number | null>(null)
  const uid = useId().replace(/:/g, "")
  const rootRef = useRef<HTMLDivElement>(null)
  const seen = useInView(rootRef, { once: true, amount: 0.3 })
  const play = !!reduced || seen
  const morph = reduced ? { duration: 0 } : { duration: 0.35, ease: EASE }

  const { data, n, min, max, x, y, line, area } = useMemo(() => {
    const data = prices.length ? prices : [0]
    const n = data.length
    const lo = Math.min(...data)
    const hi = Math.max(...data)
    const pad = (hi - lo) * 0.08 || 1
    const min = lo - pad
    const max = hi + pad
    const x = (i: number) => (i / Math.max(1, n - 1)) * (W - PAD.r)
    const y = (v: number) =>
      PAD.t + (1 - (v - min) / (max - min || 1)) * (H - PAD.t - PAD.b)
    const line = data
      .map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`)
      .join(" ")
    const area = `${line} L${x(n - 1).toFixed(1)},${H - PAD.b} L0,${H - PAD.b} Z`
    return { data, n, min, max, x, y, line, area }
  }, [prices])

  const open = data[0]
  const last = data[n - 1]
  const at = hover == null ? last : data[hover]
  const change = at - open
  const pct = (change / (open || 1)) * 100
  const up = change >= 0
  const hue = up ? GREEN : RED
  const sign = up ? "+" : "−"

  const onMove = (e: React.PointerEvent) => {
    const r = svgRef.current?.getBoundingClientRect()
    if (!r) return
    const px = ((e.clientX - r.left) / r.width) * W
    setHover(
      Math.max(0, Math.min(n - 1, Math.round((px / (W - PAD.r)) * (n - 1))))
    )
  }

  const ticks = [0.15, 0.5, 0.85].map((f) => max - f * (max - min))
  const span = Math.max(1, n - 1) * interval
  const time = (i: number) => start + i * interval
  const foot = Array.from({ length: FOOT }, (_, k) =>
    Math.min(n - 1, Math.round((k * n) / (FOOT - 1)))
  )
  const [whole, cents] = usd(at).split(".")
  const tagY =
    hover == null
      ? 0
      : Math.max(PAD.t + 8, Math.min(H - PAD.b - 8, y(at)))
  const openY = y(open)
  const openHidden = hover != null && Math.abs(openY - tagY) < 13

  return (
    <div
      ref={rootRef}
      className={cn("w-[560px] max-w-full tabular-nums", className)}
    >
      <div className="mb-3 flex items-baseline justify-between text-[12px]">
        <span className="truncate text-foreground/45">{name}</span>
        <span className="shrink-0 pl-3 font-medium text-foreground/90">
          {symbol}
        </span>
      </div>
      <div role="status">
        <LiveFigure intent={hover == null ? null : "scrub"}>
          <p className="m-0 text-[26px] font-semibold leading-none tracking-[-0.02em] text-foreground/90">
            {whole}
            <span className="text-foreground/35">.{cents}</span>
          </p>
          <p
            className="mb-0 mt-2 flex items-baseline gap-[7px] text-[12px] font-medium"
            style={{ color: hue, transition: "color 160ms ease-out" }}
          >
            <span>
              {sign}
              {usd(Math.abs(change))} · {sign}
              {Math.abs(pct).toFixed(2)}%
            </span>
            <span className="font-normal text-foreground/45">
              {hover == null ? windowLabel(span) : when(time(hover), span)}
            </span>
          </p>
        </LiveFigure>
      </div>

      <svg
        ref={svgRef}
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        className="mt-4 block h-auto w-full cursor-crosshair touch-none"
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
        role="img"
        aria-label={`${name} (${symbol}) price over the ${windowLabel(span)}, last ${usd(last)}, ${last >= open ? "up" : "down"} ${Math.abs(((last - open) / (open || 1)) * 100).toFixed(2)} percent from the open`}
      >
        <defs>
          <pattern
            id={`dots-${uid}`}
            x="0"
            y="0"
            width={DOT}
            height={DOT}
            patternUnits="userSpaceOnUse"
          >
            <circle
              cx={DOT / 2}
              cy={DOT / 2}
              r={DOT_R}
              fill={INK}
              fillOpacity={0.9}
            />
          </pattern>
          <linearGradient id={`fade-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={INK} stopOpacity={FADE_TOP} />
            <stop offset="100%" stopColor={INK} stopOpacity="0" />
          </linearGradient>
          <mask id={`mask-${uid}`} style={{ maskType: "alpha" }}>
            <rect x="0" y="0" width={W} height={H} fill={`url(#fade-${uid})`} />
          </mask>
          <clipPath id={`past-${uid}`}>
            <rect
              x="0"
              y="0"
              width={hover == null ? W : x(hover)}
              height={H}
            />
          </clipPath>
          <clipPath id={`reveal-${uid}`}>
            <motion.rect
              x={-4}
              y={0}
              height={H}
              initial={reduced ? false : { width: 0 }}
              animate={{ width: play ? W - PAD.r + 8 : 0 }}
              transition={
                reduced ? { duration: 0 } : { duration: 0.9, ease: EASE }
              }
            />
          </clipPath>
        </defs>

        {ticks.map((v, i) => {
          const under =
            Math.abs(y(v) - openY) < 11 ||
            (hover != null && Math.abs(y(v) - tagY) < 12)
          return (
            <g key={i}>
              <motion.line
                x1={0}
                x2={W - PAD.r}
                stroke={INK}
                strokeOpacity={0.05}
                strokeWidth={1}
                initial={false}
                animate={{ y1: y(v), y2: y(v) }}
                transition={morph}
              />
              <motion.text
                x={W - 4}
                textAnchor="end"
                fontSize={9}
                fill={INK}
                fillOpacity={0.45}
                className="tabular-nums"
                initial={false}
                animate={{ attrY: y(v) + 3 }}
                transition={morph}
                style={{ opacity: under ? 0 : 1, transition: "opacity 150ms" }}
              >
                {axisUsd(v)}
              </motion.text>
            </g>
          )
        })}

        <line
          x1={0}
          x2={W - PAD.r}
          y1={openY}
          y2={openY}
          stroke={INK}
          strokeOpacity={0.3}
          strokeDasharray="2 4"
          strokeWidth={1}
        />
        <text
          x={W - 4}
          y={openY + 3}
          textAnchor="end"
          fontSize={9}
          fill={INK}
          pointerEvents="none"
          style={{ opacity: openHidden ? 0 : 1, transition: "opacity 150ms" }}
        >
          <tspan fontWeight={500} fillOpacity={0.9}>
            {axisUsd(open)}
          </tspan>
          <tspan fillOpacity={0.45}> Open</tspan>
        </text>

        {foot.map((i, k) => (
          <text
            key={`${i}-${k}`}
            x={k === 0 ? 0 : k === FOOT - 1 ? W - PAD.r : x(i)}
            y={H - 6}
            textAnchor={k === 0 ? "start" : k === FOOT - 1 ? "end" : "middle"}
            fontSize={9}
            fill={INK}
            fillOpacity={0.45}
          >
            {when(time(i), span)}
          </text>
        ))}

        <g
          clipPath={`url(#reveal-${uid})`}
          style={{
            opacity: hover == null ? 1 : DIM,
            transition: "opacity 160ms ease-out",
          }}
        >
          <motion.path
            fill={`url(#dots-${uid})`}
            mask={`url(#mask-${uid})`}
            initial={false}
            animate={{ d: area }}
            transition={morph}
          />
          <motion.path
            fill="none"
            stroke={INK}
            strokeOpacity={0.9}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={false}
            animate={{ d: line }}
            transition={morph}
          />
        </g>

        {hover != null && (
          <g clipPath={`url(#past-${uid})`} pointerEvents="none">
            <path
              d={area}
              fill={`url(#dots-${uid})`}
              mask={`url(#mask-${uid})`}
            />
            <path
              d={line}
              fill="none"
              stroke={INK}
              strokeOpacity={0.9}
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}

        {hover != null && (
          <g pointerEvents="none">
            <line
              x1={x(hover)}
              y1={PAD.t}
              x2={x(hover)}
              y2={H - PAD.b}
              stroke={INK}
              strokeOpacity={0.16}
              strokeWidth={1}
            />
            <circle cx={x(hover)} cy={y(at)} r={3} fill={INK} />
            <AxisTag x={W - PAD.r + 4} y={tagY} width={PAD.r - 6} color={hue}>
              {usd(at)}
            </AxisTag>
          </g>
        )}
      </svg>
    </div>
  )
}
