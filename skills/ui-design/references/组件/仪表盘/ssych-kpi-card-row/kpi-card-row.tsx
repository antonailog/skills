import { useEffect, useId, useRef, useState } from "react"
import type { KeyboardEvent } from "react"
import { createPortal } from "react-dom"
import { AnimatePresence, motion, useInView, useIsPresent, useReducedMotion } from "motion/react"
import { X } from "lucide-react"

import { cn } from "@/lib/utils"
import { ICON_BUTTON, SURFACE } from "./control-classes"
import { LiveFigure } from "./live-figure"
import { popupHost, scrimStyle } from "./popup-host"
import { ScrubLine } from "./scrub-line"

const EASE = [0.16, 1, 0.3, 1] as const
const GREEN = "var(--ssych-chart-up, #22c55e)"
const RED = "var(--ssych-chart-down, #ef4444)"

export type KpiItem = {
  label: string
  data: number[]
  format?: (v: number) => string
  delta?: string
  up?: boolean
  diff?: "percent" | "points"
}

export interface KpiCardRowProps {
  items?: KpiItem[]
  labels?: string[]
  expandable?: boolean
  className?: string
  cardClassName?: string
}

const DEFAULT_ITEMS: KpiItem[] = [
  {
    label: "Requests",
    format: (v) => `${v.toFixed(1)}M`,
    data: [1.6, 1.7, 1.75, 1.9, 2.0, 2.1, 2.15, 2.25, 2.35, 2.4],
  },
  {
    label: "Accuracy",
    format: (v) => `${v.toFixed(1)}%`,
    diff: "points",
    data: [96.4, 96.8, 96.6, 97.2, 97.5, 97.8, 98.0, 98.1, 98.3, 98.4],
  },
  {
    label: "Uptime",
    format: (v) => `${v.toFixed(2)}%`,
    diff: "points",
    data: [99.98, 99.97, 99.98, 99.96, 99.97, 99.95, 99.94, 99.95, 99.93, 99.92],
  },
]

const DEFAULT_LABELS = [
  "Feb 24",
  "Mar 3",
  "Mar 10",
  "Mar 17",
  "Mar 24",
  "Mar 31",
  "Apr 7",
  "Apr 14",
  "Apr 21",
  "Apr 28",
]

const W = 152
const H = 52
const TOP = 6
const BOT = 8

const fallbackFormat = (v: number) =>
  Math.abs(v) >= 100 ? Math.round(v).toString() : v.toFixed(1)

const OPEN = { duration: 0.35, ease: EASE } as const
const CLOSE = { duration: 0.22, ease: EASE } as const

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

function measure(item: KpiItem, labels: string[]) {
  const data = item.data.length ? item.data : [0]
  const format = item.format ?? fallbackFormat
  const last = data.length - 1
  const max = Math.max(...data)
  const min = Math.min(...data)
  const points = item.diff === "points"
  const worked = points
    ? data[last] - data[0]
    : data[0]
      ? (data[last] / data[0] - 1) * 100
      : 0
  const delta =
    item.delta ??
    `${worked >= 0 ? "+" : "−"}${Math.abs(worked).toFixed(points ? 2 : 1)}${points ? " pt" : "%"}`
  const hue = (item.delta ? item.up !== false : worked >= 0) ? GREEN : RED
  const since = labels[0] ?? ""
  return { data, format, last, max, min, delta, hue, since }
}

function Kpi({
  item,
  labels,
  index,
  expandable,
  open,
  shared,
  onOpen,
  triggerRef,
  cardClassName,
}: {
  item: KpiItem
  labels: string[]
  index: number
  expandable: boolean
  open: boolean
  shared: string | null
  onOpen: () => void
  triggerRef: (el: HTMLButtonElement | null) => void
  cardClassName?: string
}) {
  const reduced = useReducedMotion()
  const uid = useId().replace(/:/g, "")
  const boxRef = useRef<HTMLDivElement>(null)
  const [hi, setHi] = useState<number | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const seen = useInView(rootRef, { once: true, amount: 0.2 })
  const play = !!reduced || seen
  const morph = reduced ? { duration: 0 } : { duration: 0.35, ease: EASE }

  const { data, format, last, max, min, delta, hue, since } = measure(item, labels)
  const span = Math.max(1e-6, max - min)
  const x = (i: number) => (i / Math.max(1, last)) * W
  const y = (v: number) => TOP + (1 - (v - min) / span) * (H - TOP - BOT)
  const line = data
    .map((v, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(2)} ${y(v).toFixed(2)}`)
    .join(" ")
  const area = `${line} L ${W} ${H} L 0 ${H} Z`

  const onMove = (e: React.PointerEvent) => {
    const el = boxRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    setHi(Math.max(0, Math.min(last, Math.round(((e.clientX - r.left) / r.width) * last))))
  }

  const shown = hi ?? last
  const carry = shared ? true : undefined

  return (
    <motion.div
      ref={rootRef}
      layoutId={shared ? `${shared}-box` : undefined}
      transition={{ layout: CLOSE }}
      className={cn(
        "w-[152px] shrink-0 overflow-hidden rounded-[13.5px] p-3",
        SURFACE,
        expandable && "group/kpi relative",
        cardClassName,
      )}
      style={shared ? { borderRadius: 13.5 } : undefined}
    >
      {expandable && (
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={`${item.label}, ${format(data[last])}, ${delta}${since ? ` since ${since}` : ""}, open the large view`}
          onClick={onOpen}
          className="absolute inset-0 z-[1] cursor-pointer rounded-[inherit] outline-none transition-colors duration-150 group-hover/kpi:bg-foreground/[0.03] group-active/kpi:bg-foreground/[0.05] focus-visible:bg-foreground/[0.03] focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-foreground/20"
        />
      )}
      <motion.div
        layoutId={shared ? `${shared}-label` : undefined}
        transition={{ layout: CLOSE }}
        className={cn("text-[12px] text-foreground/45", shared && "w-fit max-w-full")}
      >
        {item.label}
      </motion.div>
      <div role="status" className="mt-2">
        <motion.div
          layoutId={shared ? `${shared}-value` : undefined}
          transition={{ layout: CLOSE }}
          className={cn(shared && "w-fit max-w-full")}
        >
          <LiveFigure
            intent={hi === null ? null : "scrub"}
            className="text-[22px] font-semibold leading-none tracking-[-0.02em] text-foreground/90"
          >
            {format(data[shown])}
          </LiveFigure>
        </motion.div>
        <motion.div layout={carry} transition={{ layout: CLOSE }}>
          <LiveFigure
            intent={hi === null ? null : "scrub"}
            className="mt-2 flex h-[15px] items-baseline gap-1.5 truncate text-[12px] leading-[15px]"
          >
            {hi === null ? (
              <>
                <span className="font-medium" style={{ color: hue }}>
                  {delta}
                </span>
                <span className="text-foreground/45">{since}</span>
              </>
            ) : (
              <span className="text-foreground/45">{labels[hi] ?? ""}</span>
            )}
          </LiveFigure>
        </motion.div>
      </div>

      <motion.div layout={carry} transition={{ layout: CLOSE }} className="-mx-3 -mb-3 mt-3">
        <div
          ref={boxRef}
          className={cn("relative", expandable && "z-[2] cursor-pointer")}
          onPointerMove={onMove}
          onPointerLeave={() => setHi(null)}
          onClick={expandable ? onOpen : undefined}
        >
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="block w-full overflow-visible"
            fill="none"
            role="img"
            aria-label={`${item.label}, ${format(data[last])} now, ${delta}${since ? ` since ${since}` : ""}`}
          >
            <defs>
              <linearGradient id={`ssych-kpi-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--foreground)" stopOpacity="0.1" />
                <stop offset="100%" stopColor="var(--foreground)" stopOpacity="0" />
              </linearGradient>
              <clipPath id={`ssych-kpi-reveal-${uid}`}>
                <motion.rect
                  x={-4}
                  y={-4}
                  height={H + 8}
                  initial={reduced ? false : { width: 0 }}
                  animate={{ width: play ? W + 8 : 0 }}
                  transition={
                    reduced ? { duration: 0 } : { duration: 0.8, ease: EASE, delay: index * 0.05 }
                  }
                />
              </clipPath>
            </defs>
            <g clipPath={`url(#ssych-kpi-reveal-${uid})`}>
              <motion.path
                fill={`url(#ssych-kpi-${uid})`}
                initial={false}
                animate={{ d: area }}
                transition={morph}
              />
              <motion.path
                stroke="var(--foreground)"
                strokeOpacity={0.9}
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={false}
                animate={{ d: line }}
                transition={morph}
              />
            </g>
            {hi !== null && (
              <g pointerEvents="none">
                <line
                  x1={x(hi)}
                  y1={0}
                  x2={x(hi)}
                  y2={H}
                  stroke="var(--foreground)"
                  strokeOpacity={0.28}
                  strokeWidth="1"
                />
                <circle cx={x(hi)} cy={y(data[hi])} r="2.5" fill="var(--foreground)" />
              </g>
            )}
          </svg>
        </div>
      </motion.div>
    </motion.div>
  )
}

function KpiView({
  item,
  labels,
  shared,
  host,
  onClose,
}: {
  item: KpiItem
  labels: string[]
  shared: string | null
  host: HTMLElement
  onClose: () => void
}) {
  const reduced = useReducedMotion()
  const titleId = useId()
  const present = useIsPresent()
  const closeRef = useRef<HTMLButtonElement>(null)
  const [hi, setHi] = useState<number | null>(null)
  const { data, format, last, max, min, delta, hue, since } = measure(item, labels)

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault()
      onClose()
    } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault()
      const step = e.key === "ArrowLeft" ? -1 : 1
      setHi((h) => clamp((h ?? last) + step, 0, last))
    }
  }

  const fade = reduced
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0, transition: { duration: 0.08 } },
        transition: { duration: 0.15 },
      }
    : {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0, transition: { duration: 0.08 } },
        transition: { opacity: { duration: 0.2, ease: EASE, delay: 0.08 }, layout: OPEN },
      }
  const carry = shared ? true : undefined

  return (
    <div
      className={cn("absolute inset-0 z-[30] tabular-nums", !present && "pointer-events-none")}
      style={scrimStyle(host)}
      onKeyDown={onKey}
    >
      <motion.div
        aria-hidden
        className="absolute inset-0 bg-[color-mix(in_srgb,var(--background)_76%,transparent)] backdrop-blur-[2px]"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.15 } }}
        transition={{ duration: 0.2, ease: EASE }}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        layoutId={shared ? `${shared}-box` : undefined}
        transition={{ layout: OPEN, opacity: { duration: 0.15 } }}
        initial={shared ? undefined : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={shared ? undefined : { opacity: 0, transition: { duration: 0.1 } }}
        className={cn(
          "absolute inset-0 m-auto flex h-fit max-h-[calc(100%-32px)] w-[min(660px,calc(100%-32px))] flex-col overflow-hidden p-6 text-foreground shadow-2xl",
          SURFACE,
        )}
        style={{ borderRadius: 18 }}
      >
        <div className="flex items-start justify-between gap-4">
          <motion.div
            id={titleId}
            layoutId={shared ? `${shared}-label` : undefined}
            transition={{ layout: OPEN }}
            className="w-fit min-w-0 truncate text-[13px] text-foreground/45"
          >
            {item.label}
          </motion.div>
          <motion.div layout={carry} {...fade} className="-mr-2 -mt-2">
            <button
              ref={closeRef}
              type="button"
              aria-label="Close"
              onClick={onClose}
              className={cn(ICON_BUTTON, "h-8 w-8 cursor-pointer")}
            >
              <X size={14} strokeWidth={2} aria-hidden />
            </button>
          </motion.div>
        </div>

        <div role="status" className="mt-2">
          <motion.div
            layoutId={shared ? `${shared}-value` : undefined}
            transition={{ layout: OPEN }}
            className="w-fit max-w-full"
          >
            <LiveFigure
              intent={hi === null ? null : "scrub"}
              className="text-[40px] font-semibold leading-none tracking-[-0.02em] text-foreground/90"
            >
              {format(data[hi ?? last])}
            </LiveFigure>
          </motion.div>
          <motion.div layout={carry} {...fade}>
            <LiveFigure
              intent={hi === null ? null : "scrub"}
              className="mt-3 flex h-[18px] items-baseline gap-1.5 text-[13px] leading-[18px]"
            >
              {hi === null ? (
                <>
                  <span className="font-medium" style={{ color: hue }}>
                    {delta}
                  </span>
                  {since && <span className="text-foreground/45">since {since}</span>}
                </>
              ) : (
                <span className="text-foreground/45">{labels[hi] ?? ""}</span>
              )}
            </LiveFigure>
          </motion.div>
        </div>

        <motion.div layout={carry} {...fade} className="mt-6">
          <ScrubLine
            data={data}
            format={format}
            hi={hi}
            onHi={setHi}
            fill
            height={180}
            levels={[
              { name: "High", value: max },
              { name: "Low", value: min },
            ]}
            axis={data.map((_, i) => labels[i] ?? null)}
            label={`${item.label} over ${data.length} points, from ${format(data[0])} to ${format(data[last])}, high ${format(max)}, low ${format(min)}`}
          />
        </motion.div>
      </motion.div>
    </div>
  )
}

export function KpiCardRow({
  items = DEFAULT_ITEMS,
  labels = DEFAULT_LABELS,
  expandable = false,
  className,
  cardClassName,
}: KpiCardRowProps) {
  const reduced = useReducedMotion()
  const uid = useId().replace(/:/g, "")
  const root = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState<number | null>(null)
  const [host, setHost] = useState<HTMLElement | null>(null)
  useEffect(() => setHost(expandable ? popupHost(root.current) : null), [expandable])
  const triggers = useRef<(HTMLButtonElement | null)[]>([])

  const close = () => {
    const i = open
    setOpen(null)
    if (i !== null) triggers.current[i]?.focus({ preventScroll: true })
  }
  const boxed = !!host && host.hasAttribute("data-popup-root")
  const sharedOf = (i: number) => (expandable && !reduced && !boxed ? `${uid}-${i}` : null)

  return (
    <div
      ref={root}
      className={cn("flex w-[468px] max-w-full flex-wrap items-start gap-1.5 tabular-nums", className)}
    >
      {items.map((item, i) => (
        <Kpi
          key={item.label}
          item={item}
          labels={labels}
          index={i}
          expandable={expandable}
          open={open === i}
          shared={sharedOf(i)}
          onOpen={() => setOpen(i)}
          triggerRef={(el) => {
            triggers.current[i] = el
          }}
          cardClassName={cardClassName}
        />
      ))}
      {expandable &&
        host &&
        createPortal(
          <AnimatePresence>
            {open !== null && items[open] && (
              <KpiView
                key={open}
                item={items[open]}
                labels={labels}
                shared={sharedOf(open)}
                host={host}
                onClose={close}
              />
            )}
          </AnimatePresence>,
          host,
        )}
    </div>
  )
}
