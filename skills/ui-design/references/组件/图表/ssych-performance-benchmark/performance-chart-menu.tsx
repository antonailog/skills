// provenance: original
"use client"

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Check, ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"
import { RAISED } from "./control-classes"

export interface ChartMenuOption {
  value: string
  label: string
  icon?: ReactNode
  hint?: string
  disabled?: boolean
}

const EASE = [0.16, 1, 0.3, 1] as const

export function ChartMenu({
  label,
  options,
  value,
  onPick,
  children,
  align = "left",
  disabled = false,
  chevron = true,
  className,
  triggerClassName,
}: {
  label: string
  options: ChartMenuOption[]
  value?: string
  onPick: (value: string) => void
  children: ReactNode
  align?: "left" | "right"
  disabled?: boolean
  chevron?: boolean
  className?: string
  triggerClassName?: string
}) {
  const reduced = useReducedMotion()
  const uid = useId()
  const [open, setOpen] = useState(false)
  const [hi, setHi] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const doc = root.current?.ownerDocument ?? document
    const away = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    doc.addEventListener("pointerdown", away)
    return () => doc.removeEventListener("pointerdown", away)
  }, [open])

  const firstFree = (from: number, step: number) => {
    for (
      let k = 0, i = from;
      k < options.length;
      k++, i = (i + step + options.length) % options.length
    ) {
      if (!options[i]?.disabled) return i
    }
    return from
  }
  const show = () => {
    const at = options.findIndex((o) => o.value === value)
    setHi(firstFree(at >= 0 ? at : 0, 1))
    setOpen(true)
  }
  const pick = (v: string) => {
    onPick(v)
    setOpen(false)
    btn.current?.focus({ preventScroll: true })
  }
  const onKey = (e: KeyboardEvent) => {
    if (disabled) return
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault()
        show()
      }
      return
    }
    if (e.key === "Escape") {
      e.preventDefault()
      e.stopPropagation()
      setOpen(false)
      btn.current?.focus({ preventScroll: true })
    } else if (e.key === "ArrowDown") {
      e.preventDefault()
      setHi((h) => firstFree((h + 1) % options.length, 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setHi((h) => firstFree((h - 1 + options.length) % options.length, -1))
    } else if (
      (e.key === "Enter" || e.key === " ") &&
      options[hi] &&
      !options[hi].disabled
    ) {
      e.preventDefault()
      pick(options[hi].value)
    } else if (e.key === "Tab") setOpen(false)
  }

  return (
    <div ref={root} className={cn("relative", className)} onKeyDown={onKey}>
      <button
        ref={btn}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${uid}-list` : undefined}
        aria-label={label}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1 outline-none",
          triggerClassName
        )}
      >
        {children}
        {chevron && (
          <ChevronDown
            aria-hidden
            className={cn(
              "size-3 shrink-0 text-foreground/60 transition-transform duration-200 motion-reduce:transition-none",
              open && "rotate-180"
            )}
            strokeWidth={2}
          />
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id={`${uid}-list`}
            role="listbox"
            aria-label={label}
            className={cn(
              "absolute top-full z-20 mt-1.5 min-w-[184px] rounded-[13.5px] border border-foreground/[0.08] p-1.5 text-foreground",
              RAISED,
              align === "right"
                ? "right-0 origin-top-right"
                : "left-0 origin-top-left"
            )}
            style={{
              boxShadow:
                "0 8px 24px var(--card-shadow, rgba(0,0,0,calc(0.35 * var(--shadow-k, 1))))",
            }}
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -2 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.15, ease: EASE }}
          >
            {options.map((o, i) => (
              <button
                key={o.value}
                type="button"
                role="option"
                aria-selected={o.value === value}
                aria-disabled={o.disabled || undefined}
                tabIndex={-1}
                disabled={o.disabled}
                onClick={() => pick(o.value)}
                onPointerEnter={() => setHi(i)}
                className={cn(
                  "flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-[9px] px-2.5 text-left text-[12.5px] outline-none transition-colors duration-150 disabled:opacity-40",
                  i === hi && !o.disabled && "bg-foreground/[0.06]"
                )}
              >
                {o.icon}
                <span className="min-w-0 flex-1 truncate text-foreground/90">
                  {o.label}
                </span>
                {o.hint && (
                  <span className="shrink-0 tabular-nums text-foreground/60">
                    {o.hint}
                  </span>
                )}
                {value !== undefined && (
                  <span className="grid w-4 shrink-0 place-items-center">
                    {o.value === value && (
                      <Check
                        aria-hidden
                        className="size-3.5 text-foreground/70"
                      />
                    )}
                  </span>
                )}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
