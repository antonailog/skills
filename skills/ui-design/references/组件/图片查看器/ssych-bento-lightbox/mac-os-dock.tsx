// provenance: original
"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import {
  AnimatePresence,
  motion,
  useAnimationControls,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"
import { RAISED } from "./control-classes"

const EASE = [0.16, 1, 0.3, 1] as const
const FAR = 99999
const REST = 40
const PEAK = 54
const RADIUS = 110
const PLATE = "82%"
const ICON_SHADOW =
  "drop-shadow(0 1px 2px rgba(0,0,0,calc(0.16 * var(--shadow-k, 1))))"

export type DockApp = {
  id: string
  label: string
  /** any node — an <img>, an svg, or the built-in gradient tiles */
  icon: ReactNode
}

const MENU_ITEM =
  "flex w-full cursor-pointer items-center justify-between rounded-[6px] px-2.5 py-1.5 text-left text-[12px] text-foreground/80 outline-none transition-colors duration-150 hover:bg-foreground/[0.05] hover:text-foreground focus-visible:bg-foreground/[0.05]"

const POPOVER_BG =
  "var(--tip-fill, color-mix(in srgb, var(--foreground) 6%, var(--background)))"

function DockItem({
  mouseX,
  reduce,
  label,
  hovered,
  active = false,
  onEnter,
  onClick,
  children,
}: {
  mouseX: MotionValue<number>
  reduce: boolean
  label: string
  hovered: boolean
  active?: boolean
  onEnter: () => void
  onClick?: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLButtonElement>(null)
  const dist = useTransform(mouseX, (x: number) => {
    const r = ref.current?.getBoundingClientRect()
    return r ? x - (r.x + r.width / 2) : FAR
  })
  // authentic macOS magnification: a raised-cosine bell over the influence
  // window, not a linear tent — neighbors ease in/out of the peak
  const raw = useTransform(dist, (d: number) => {
    const t = Math.min(1, Math.abs(d) / RADIUS)
    return REST + (PEAK - REST) * ((1 + Math.cos(Math.PI * t)) / 2)
  })
  const size = useSpring(raw, { mass: 0.1, stiffness: 240, damping: 18 })
  // macOS click bounce — the icon hops off the tray floor and settles back
  const bounce = useAnimationControls()
  const click = () => {
    if (!reduce) {
      void bounce.start({
        y: [0, -10, 0],
        transition: { duration: 0.4, ease: EASE },
      })
    }
    onClick?.()
  }

  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      onPointerEnter={onEnter}
      onFocus={onEnter}
      onClick={click}
      className="relative flex cursor-pointer flex-col items-center outline-none"
    >
      <motion.span
        animate={bounce}
        style={{
          width: reduce ? REST : size,
          height: reduce ? REST : size,
          filter: ICON_SHADOW,
        }}
        className="relative z-10 block overflow-hidden rounded-[7.5px]"
      >
        {children}
      </motion.span>
      <AnimatePresence initial={false}>
        {active && (
          <motion.span
            aria-hidden
            initial={
              reduce
                ? { opacity: 0, x: "-50%" }
                : { opacity: 0, scale: 0.5, x: "-50%" }
            }
            animate={{ opacity: 1, scale: 1, x: "-50%" }}
            exit={
              reduce
                ? { opacity: 0, x: "-50%", transition: { duration: 0.15 } }
                : {
                    opacity: 0,
                    scale: 0.5,
                    x: "-50%",
                    transition: { duration: 0.15, ease: EASE },
                  }
            }
            transition={{ duration: reduce ? 0.15 : 0.25, ease: EASE }}
            className="absolute -bottom-[4px] left-1/2 z-10 h-[3px] w-[3px] rounded-full bg-foreground/80 shadow-[0_0_4px_var(--card-shadow,rgba(0,0,0,calc(0.3*var(--shadow-k,1))))]"
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {hovered && (
          <motion.span
            initial={
              reduce
                ? { opacity: 0, x: "-50%" }
                : { opacity: 0, y: 10, scaleY: 0.5, x: "-50%" }
            }
            animate={{ opacity: 1, y: 0, scaleY: 1, x: "-50%" }}
            exit={
              reduce
                ? { opacity: 0, x: "-50%", transition: { duration: 0.15 } }
                : {
                    opacity: 0,
                    y: 10,
                    scaleY: 0.5,
                    x: "-50%",
                    transition: { duration: 0.15, ease: EASE },
                  }
            }
            transition={{ duration: reduce ? 0.15 : 0.22, ease: EASE }}
            style={{ transformOrigin: "bottom center", background: POPOVER_BG }}
            className="pointer-events-none absolute -top-9 left-1/2 z-20 whitespace-nowrap rounded-[9px] border border-foreground/[0.08] px-2.5 py-1 text-[11px] text-foreground/90"
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  )
}

export function MacOsDock({
  items = [],
  activeIds = [],
  onSelect,
  onCommand,
  className,
}: {
  items?: DockApp[]
  /** tools marked with the macOS running-app dot */
  activeIds?: string[]
  onSelect?: (item: DockApp) => void
  /** the ⌘K slot was pressed (the menu opens or shuts) */
  onCommand?: () => void
  className?: string
}) {
  const reduce = !!useReducedMotion()
  const mouseX = useMotionValue(FAR)
  const [hovered, setHovered] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const slotRef = useRef<HTMLDivElement>(null)
  const copyTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(copyTimer.current), [])

  const close = (refocus = false) => {
    setMenuOpen(false)
    if (refocus) slotRef.current?.querySelector("button")?.focus()
  }
  const run = (it: DockApp) => {
    onSelect?.(it)
    close(true)
  }
  const copyLink = () => {
    const done = () => {
      setCopied(true)
      window.clearTimeout(copyTimer.current)
      copyTimer.current = window.setTimeout(() => {
        setCopied(false)
        close(true)
      }, 700)
    }
    const href = typeof location !== "undefined" ? location.href : ""
    navigator.clipboard?.writeText(href).then(done, done) ?? done()
  }

  useEffect(() => {
    if (!menuOpen) return
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation()
        close(true)
      }
      const n = Number(e.key)
      if (Number.isInteger(n) && n >= 1 && n <= Math.min(9, items.length)) {
        run(items[n - 1])
      }
    }
    const down = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close()
    }
    window.addEventListener("keydown", key)
    window.addEventListener("pointerdown", down)
    return () => {
      window.removeEventListener("keydown", key)
      window.removeEventListener("pointerdown", down)
    }
  })

  return (
    <div
      ref={rootRef}
      onPointerMove={(e) => {
        if (!reduce && e.pointerType !== "touch") mouseX.set(e.clientX)
      }}
      onPointerLeave={() => {
        mouseX.set(FAR)
        setHovered(null)
      }}
      className={cn(
        "relative flex items-end gap-2 rounded-[16.5px] p-2.5",
        className
      )}
      style={{
        background:
          "color-mix(in srgb, var(--foreground) 7%, var(--background))",
        boxShadow: [
          "0 0 0 1px var(--light-outline, color-mix(in srgb, var(--foreground) 8%, transparent))",
          "0 4px 14px -4px rgba(0,0,0,calc(0.28 * var(--shadow-k, 1)))",
        ].join(", "),
      }}
    >
      {items.map((it) => (
        <DockItem
          key={it.id}
          mouseX={mouseX}
          reduce={reduce}
          label={it.label}
          hovered={hovered === it.id}
          active={activeIds.includes(it.id)}
          onEnter={() => setHovered(it.id)}
          onClick={() => onSelect?.(it)}
        >
          {it.icon}
        </DockItem>
      ))}

      <div className="mx-0.5 h-7 w-px self-center bg-foreground/[0.08]" />

      <div ref={slotRef} className="contents">
        <DockItem
          mouseX={mouseX}
          reduce={reduce}
          label="Command menu"
          hovered={hovered === "⌘K" && !menuOpen}
          onEnter={() => setHovered("⌘K")}
          onClick={() => {
            setMenuOpen((o) => !o)
            onCommand?.()
          }}
        >
          <span className="flex h-full w-full items-center justify-center">
            <span
              className={cn(
                "flex items-center justify-center rounded-[22%] text-[11px] font-medium text-foreground/75",
                RAISED
              )}
              style={{ width: PLATE, height: PLATE }}
            >
              ⌘K
            </span>
          </span>
        </DockItem>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            role="menu"
            aria-label="Commands"
            initial={
              reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduce
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    y: 8,
                    scale: 0.97,
                    transition: { duration: 0.15, ease: EASE },
                  }
            }
            transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
            style={{
              transformOrigin: "bottom right",
              background: POPOVER_BG,
              boxShadow: "0 8px 24px var(--card-shadow, rgba(0,0,0,0.35))",
            }}
            className="absolute right-0 bottom-full z-30 mb-3 w-[190px] rounded-[9px] border border-foreground/[0.08] p-1"
          >
            {items.map((it, i) => (
              <button
                key={it.id}
                type="button"
                role="menuitem"
                onClick={() => run(it)}
                className={MENU_ITEM}
              >
                <span className="truncate">{it.label}</span>
                {i < 9 && (
                  <span className="text-[10.5px] text-foreground/45 tabular-nums">
                    {i + 1}
                  </span>
                )}
              </button>
            ))}
            <div className="mx-2.5 my-1 h-px bg-foreground/[0.05]" />
            <button
              type="button"
              role="menuitem"
              onClick={copyLink}
              className={MENU_ITEM}
            >
              {copied ? "Copied" : "Copy link"}
              {copied && (
                <Check
                  className="h-3 w-3 text-foreground/90"
                  strokeWidth={2.2}
                  aria-hidden
                />
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
