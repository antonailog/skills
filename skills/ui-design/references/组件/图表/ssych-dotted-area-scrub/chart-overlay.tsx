// provenance: original
"use client"

import { type ReactNode } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

const EASE = [0.16, 1, 0.3, 1] as const
const GLIDE = { type: "spring", stiffness: 520, damping: 40 } as const

export function AxisTag({
  x,
  y,
  width,
  color = "var(--foreground)",
  strong = true,
  hidden = false,
  children,
}: {
  x: number
  y: number
  width: number
  color?: string
  strong?: boolean
  hidden?: boolean
  children: ReactNode
}) {
  return (
    <g
      transform={`translate(${x}, ${y - 8})`}
      pointerEvents="none"
      style={{ opacity: hidden ? 0 : 1, transition: "opacity 150ms" }}
    >
      <rect
        width={width}
        height={16}
        rx={8}
        fill="var(--background)"
        stroke={color}
        strokeOpacity={strong ? 0.6 : 0.2}
      />
      <text
        x={width / 2}
        y={11}
        textAnchor="middle"
        fontSize={8.5}
        fontWeight={strong ? 600 : 500}
        fill={color}
        fillOpacity={strong ? 1 : 0.65}
      >
        {children}
      </text>
    </g>
  )
}

export interface ChartCardRow {
  label: string
  value: ReactNode
  color?: string
}

export function ChartCard({
  open,
  x,
  y = 4,
  flip = false,
  width = 148,
  heading,
  rows,
  footer,
}: {
  open: boolean
  x: number | string
  y?: number
  flip?: boolean
  width?: number
  heading: ReactNode
  rows: ChartCardRow[]
  footer?: ReactNode
}) {
  const reduced = useReducedMotion()
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="chart-card"
          role="status"
          className="pointer-events-none absolute z-10"
          initial={{ left: x, top: y, opacity: 0 }}
          animate={{ left: x, top: y, opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          transition={
            reduced
              ? { duration: 0 }
              : { left: GLIDE, top: GLIDE, opacity: { duration: 0.15 } }
          }
        >
          <motion.div
            className="rounded-[9px] border border-foreground/[0.08] px-3 py-2.5"
            style={{
              width,
              translate: flip ? "calc(-100% - 12px) 0" : "12px 0",
              transition: reduced
                ? undefined
                : "translate 200ms cubic-bezier(0.16, 1, 0.3, 1)",
              background:
                "var(--tip-fill, color-mix(in srgb, var(--foreground) 6%, var(--background)))",
              boxShadow:
                "0 8px 24px var(--card-shadow, rgba(0,0,0,calc(0.35 * var(--shadow-k, 1))))",
            }}
            initial={reduced ? false : { scale: 0.97 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.15, ease: EASE }}
          >
            <div className="text-[10px] text-foreground/60">{heading}</div>
            <div className="mt-1.5 flex flex-col gap-1">
              {rows.map((r) => (
                <div
                  key={r.label}
                  className="flex items-center justify-between gap-3"
                >
                  <span className="text-[10px] text-foreground/60">
                    {r.label}
                  </span>
                  <span
                    className="text-[11px] text-foreground/90"
                    style={r.color ? { color: r.color } : undefined}
                  >
                    {r.value}
                  </span>
                </div>
              ))}
            </div>
            {footer && <div className="mt-1.5 text-[10px]">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
