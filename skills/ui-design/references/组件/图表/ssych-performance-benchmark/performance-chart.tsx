// provenance: original
"use client"

import { useId, useMemo, useRef, useState } from "react"
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "motion/react"

import { cn } from "@/lib/utils"
import { AxisTag, ChartCard } from "./chart-overlay"
import { SegmentedControl } from "./segmented-control"
import { ChartMenu } from "./performance-chart-menu"

const EASE = [0.16, 1, 0.3, 1] as const
const GREEN = "var(--chart-up)"
const RED = "var(--chart-down)"
const BENCH = "var(--chart-1)"
const SESSIONS = 260
const STEEP = 20000

export interface PerformanceWalk {
  seed: number
  drift: number
  vol: number
}

export interface PerformanceBenchmark extends PerformanceWalk {
  key: string
  label: string
}

export interface PerformanceTimeframe {
  key: string
  days: number
}

export interface PerformanceChartProps {
  title?: string
  you?: PerformanceWalk
  benchmarks?: PerformanceBenchmark[]
  timeframes?: PerformanceTimeframe[]
  defaultBenchmark?: number
  defaultTimeframe?: number
  className?: string
}

const DEFAULT_YOU: PerformanceWalk = { seed: 3, drift: 0.055, vol: 0.9 }

const DEFAULT_BENCHMARKS: PerformanceBenchmark[] = [
  { key: "spx", label: "S&P 500", seed: 7, drift: 0.045, vol: 0.75 },
  { key: "ndx", label: "Nasdaq 100", seed: 21, drift: 0.06, vol: 1.05 },
]

const DEFAULT_TIMEFRAMES: PerformanceTimeframe[] = [
  { key: "1M", days: 22 },
  { key: "3M", days: 66 },
  { key: "6M", days: 126 },
  { key: "YTD", days: 138 },
  { key: "1Y", days: 260 },
]

function walk({ seed, drift, vol }: PerformanceWalk, n = SESSIONS): number[] {
  let s = seed >>> 0
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 2 ** 32 - 0.5
  }
  const out = [0]
  for (let i = 1; i < n; i++)
    out.push(out[i - 1] + drift + rnd() * vol + Math.sin(i / 9) * 0.12)
  return out
}

const W = 500
const H = 200
const PAD = { t: 10, r: 48, b: 8, l: 2 }
const WINDOW_WORDS: Record<string, string> = {
  "1M": "past month",
  "3M": "past 3 months",
  "6M": "past 6 months",
  YTD: "year to date",
  "1Y": "past year",
}

const signed = (v: number) => `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(2)}`

function trace(
  vals: number[],
  m: number,
  px: (i: number) => number,
  py: (v: number) => number
) {
  const n = vals.length
  let d = ""
  for (let k = 0; k < m; k++) {
    const i = m > 1 && n > 1 ? Math.round((k * (n - 1)) / (m - 1)) : 0
    d += `${k ? " L" : "M"}${px(i).toFixed(1)} ${py(vals[i]).toFixed(1)}`
  }
  return d
}

const ink = (c: string) => `oklch(from ${c} min(l, var(--ink-l, 1)) c h)`

export function PerformanceChart({
  title = "Performance",
  you: yours = DEFAULT_YOU,
  benchmarks = DEFAULT_BENCHMARKS,
  timeframes = DEFAULT_TIMEFRAMES,
  defaultBenchmark = 0,
  defaultTimeframe = 2,
  className,
}: PerformanceChartProps) {
  const reduced = useReducedMotion()
  const uid = useId().replace(/:/g, "")
  const boxRef = useRef<HTMLDivElement>(null)
  const play = useInView(boxRef, { once: true, amount: 0.3 }) || !!reduced
  const tween = reduced ? { duration: 0 } : { duration: 0.4, ease: EASE }
  const [bench, setBench] = useState(defaultBenchmark)
  const [tf, setTf] = useState(defaultTimeframe)
  const [hi, setHi] = useState<number | null>(null)

  const b = benchmarks[bench] ?? benchmarks[0]
  const frame = timeframes[tf] ?? timeframes[0]
  const days = Math.max(2, Math.min(SESSIONS, frame.days))

  const { series, you } = useMemo(() => {
    const cut = (full: number[]) => {
      const win = full.slice(full.length - days)
      return win.map((v) => v - win[0])
    }
    return { series: cut(walk(b)), you: cut(walk(yours)) }
  }, [b, yours, days])

  const last = days - 1
  const min = Math.min(...series, ...you)
  const max = Math.max(...series, ...you)
  const x = (i: number) => PAD.l + (i / last) * (W - PAD.l - PAD.r)
  const y = (v: number) =>
    PAD.t + (1 - (v - min) / (max - min || 1)) * (H - PAD.t - PAD.b)
  const benchD = trace(series, SESSIONS, x, y)
  const youD = trace(you, SESSIONS, x, y)

  const gaps = you.map((v, i) => v - series[i])
  gaps[0] = (gaps.find((g) => g !== 0) ?? 0) >= 0 ? 0.01 : -0.01
  const gy = (g: number) => H / 2 - g * STEEP
  const edge = trace(gaps, SESSIONS, x, gy).slice(1)
  const lim = (H + STEEP * Math.max(...gaps.map(Math.abs)) + 10).toFixed(0)
  const ga = gy(gaps[0]).toFixed(1)
  const gz = gy(gaps[last]).toFixed(1)
  const leadD = `M-10 ${ga} L${edge} L${W + 10} ${gz} L${W + 10} ${lim} L-10 ${lim} Z`
  const trailD = `M-10 ${ga} L${edge} L${W + 10} ${gz} L${W + 10} -${lim} L-10 -${lim} Z`

  const at = hi ?? last
  const gap = you[at] - series[at]
  const tone = gap >= 0 ? GREEN : RED
  const restGap = you[last] - series[last]
  const split = hi === null ? W : x(hi)
  const ticks = [0.1, 0.5, 0.9].map((f) => min + (max - min) * f)
  const tagY =
    hi === null
      ? 0
      : Math.max(PAD.t + 8, Math.min(H - PAD.b - 8, y(you[hi])))
  const [retWhole, retDec] = signed(you[last]).split(".")
  const ago = last - at

  const onMove = (e: React.PointerEvent) => {
    const r = boxRef.current?.getBoundingClientRect()
    if (!r) return
    const px = ((e.clientX - r.left) / r.width) * W
    setHi(
      Math.max(
        0,
        Math.min(last, Math.round(((px - PAD.l) / (W - PAD.l - PAD.r)) * last))
      )
    )
  }

  const lines = (
    <>
      <motion.path
        initial={false}
        animate={{ d: benchD }}
        transition={tween}
        stroke={BENCH}
        strokeOpacity={0.85}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="0.1 5"
      />
      <g clipPath={`url(#${uid}-lead)`}>
        <motion.path
          initial={false}
          animate={{ d: youD }}
          transition={tween}
          stroke={GREEN}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <g clipPath={`url(#${uid}-trail)`}>
        <motion.path
          initial={false}
          animate={{ d: youD }}
          transition={tween}
          stroke={RED}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </>
  )

  return (
    <div
      className={cn(
        "w-[500px] max-w-full tabular-nums [--ink-l:0.5] dark:[--ink-l:1]",
        className
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3 text-[11px]">
          <span className="flex items-center gap-1.5 text-foreground/60">
            <span
              aria-hidden
              className="h-[2px] w-2.5 shrink-0 rounded-[1px]"
              style={{
                background: `linear-gradient(90deg, ${GREEN} 50%, ${RED} 50%)`,
              }}
            />
            You
          </span>
          <span className="flex min-w-0 items-center gap-1.5">
            <span aria-hidden className="flex w-2.5 shrink-0 justify-between">
              <span
                className="h-[2px] w-[2px] rounded-full"
                style={{ background: BENCH }}
              />
              <span
                className="h-[2px] w-[2px] rounded-full"
                style={{ background: BENCH }}
              />
              <span
                className="h-[2px] w-[2px] rounded-full"
                style={{ background: BENCH }}
              />
            </span>
            <ChartMenu
              label={`Benchmark, ${b.label}`}
              options={benchmarks.map((m) => ({ value: m.key, label: m.label }))}
              value={b.key}
              onPick={(k) => {
                setBench(Math.max(0, benchmarks.findIndex((m) => m.key === k)))
                setHi(null)
              }}
              triggerClassName="-mx-1.5 h-7 rounded-[10.5px] px-1.5 text-foreground/60 transition-colors duration-150 hover:bg-foreground/[0.06] hover:text-foreground/90 focus-visible:bg-foreground/[0.06]"
            >
              <span className="truncate">{b.label}</span>
            </ChartMenu>
          </span>
        </div>
        <SegmentedControl
          options={timeframes.map((t) => t.key)}
          value={frame.key}
          onChange={(k) => {
            setTf(Math.max(0, timeframes.findIndex((t) => t.key === k)))
            setHi(null)
          }}
          label="Window"
          className="shrink-0"
        />
      </div>

      <motion.div
        role="status"
        key={`${b.key}-${frame.key}`}
        initial={
          reduced ? { opacity: 0 } : { opacity: 0, y: 4, filter: "blur(2px)" }
        }
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.15, ease: EASE }}
      >
        <p className="m-0 text-[26px] font-semibold leading-none tracking-[-0.02em] text-foreground/90">
          {retWhole}
          <span className="text-foreground/35">.{retDec}%</span>
        </p>
        <p
          className="mb-0 mt-2 flex items-baseline gap-[7px] text-[12px] font-medium"
          style={{ color: ink(restGap >= 0 ? GREEN : RED) }}
        >
          <span>
            {signed(restGap)} pts vs {b.label}
          </span>
          <span className="font-normal text-foreground/45">
            {WINDOW_WORDS[frame.key] ?? frame.key}
          </span>
        </p>
      </motion.div>

      <div className="relative mt-4">
        <div
          ref={boxRef}
          className="cursor-crosshair touch-none outline-none"
          tabIndex={0}
          onPointerMove={onMove}
          onPointerLeave={() => setHi(null)}
          onBlur={() => setHi(null)}
          onKeyDown={(e) => {
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
            e.preventDefault()
            setHi(
              Math.max(
                0,
                Math.min(last, (hi ?? last) + (e.key === "ArrowLeft" ? -1 : 1))
              )
            )
          }}
        >
          <svg
            width={W}
            height={H}
            viewBox={`0 0 ${W} ${H}`}
            className="block h-auto w-full"
            fill="none"
            role="img"
            aria-label={`${title}: your return ${signed(you[last])}% against ${b.label} ${signed(series[last])}% over ${frame.key}, ${signed(you[last] - series[last])} points ${you[last] - series[last] >= 0 ? "ahead" : "behind"}`}
          >
            <defs>
              <clipPath id={`${uid}-lead`}>
                <motion.path
                  initial={false}
                  animate={{ d: leadD }}
                  transition={tween}
                />
              </clipPath>
              <clipPath id={`${uid}-trail`}>
                <motion.path
                  initial={false}
                  animate={{ d: trailD }}
                  transition={tween}
                />
              </clipPath>
              <clipPath id={`${uid}-draw`}>
                <motion.rect
                  x={0}
                  y={0}
                  height={H}
                  initial={reduced ? false : { width: 0 }}
                  animate={{ width: play ? W : 0 }}
                  transition={
                    reduced ? { duration: 0 } : { duration: 0.9, ease: EASE }
                  }
                />
              </clipPath>
              <clipPath id={`${uid}-past`}>
                <rect x={0} y={0} width={split} height={H} />
              </clipPath>
              <clipPath id={`${uid}-ahead`}>
                <rect
                  x={split}
                  y={0}
                  width={Math.max(0, W - split)}
                  height={H}
                />
              </clipPath>
            </defs>

            {ticks.map((v, i) => {
              const t = `${signed(v).replace(/\.\d+$/, (m) => m.slice(0, 2))}%`
              return (
                <g key={i}>
                  <line
                    x1={PAD.l}
                    x2={W - PAD.r}
                    y1={y(v)}
                    y2={y(v)}
                    stroke="var(--foreground)"
                    strokeOpacity={0.05}
                    strokeWidth="1"
                  />
                  <AnimatePresence initial={false}>
                    <motion.text
                      key={t}
                      x={W - PAD.r + 6}
                      y={y(v) + 3}
                      fontSize={9}
                      fill="var(--foreground)"
                      initial={{ fillOpacity: 0 }}
                      animate={{ fillOpacity: 0.45 }}
                      style={{
                        opacity:
                          hi !== null && Math.abs(y(v) - tagY) < 12 ? 0 : 1,
                        transition: reduced ? "none" : "opacity 150ms",
                      }}
                      exit={{ fillOpacity: 0 }}
                      transition={tween}
                    >
                      {t}
                    </motion.text>
                  </AnimatePresence>
                </g>
              )
            })}
            <AnimatePresence initial={false}>
              {min < 0 && max > 0 && (
                <motion.g
                  key="zero"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={tween}
                >
                  <line
                    x1={PAD.l}
                    x2={W - PAD.r}
                    y1={0}
                    y2={0}
                    stroke="var(--foreground)"
                    strokeOpacity={0.1}
                    strokeWidth="1"
                    style={{
                      transform: `translateY(${y(0).toFixed(1)}px)`,
                      transition: reduced
                        ? "none"
                        : "transform 400ms cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                  />
                </motion.g>
              )}
            </AnimatePresence>

            <g clipPath={`url(#${uid}-draw)`}>
              <g clipPath={`url(#${uid}-past)`}>{lines}</g>
              <g clipPath={`url(#${uid}-ahead)`} opacity={0.35}>
                {lines}
              </g>
            </g>

            {hi !== null && (
              <g pointerEvents="none">
                <line
                  x1={x(hi)}
                  y1={PAD.t}
                  x2={x(hi)}
                  y2={H - PAD.b}
                  stroke="var(--foreground)"
                  strokeOpacity={0.18}
                  strokeWidth="1"
                />
                <circle cx={x(hi)} cy={y(series[hi])} r="2.4" fill={BENCH} />
                <circle
                  cx={x(hi)}
                  cy={y(you[hi])}
                  r="3"
                  fill={tone}
                  stroke="var(--background)"
                  strokeWidth={1.5}
                />
                <AxisTag
                  x={W - PAD.r + 2}
                  y={tagY}
                  width={PAD.r - 2}
                  color={tone}
                >
                  {signed(you[hi])}%
                </AxisTag>
              </g>
            )}
          </svg>
        </div>

        <ChartCard
          open={hi !== null}
          x={`${(split / W) * 100}%`}
          flip={hi !== null && x(hi) > (W - PAD.r) * 0.6}
          heading={
            ago === 0
              ? "Last session"
              : ago === 1
                ? "1 session ago"
                : `${ago} sessions ago`
          }
          rows={[
            { label: "You", value: `${signed(you[at])}%` },
            { label: b.label, value: `${signed(series[at])}%` },
            { label: "Gap", value: `${signed(gap)} pts`, color: ink(tone) },
          ]}
          width={168}
        />
      </div>
    </div>
  )
}
