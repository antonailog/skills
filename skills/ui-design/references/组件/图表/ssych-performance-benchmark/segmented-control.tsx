// provenance: original
"use client"

import { useId, useState } from "react"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { GLIDE, SEGMENT_OFF, THUMB, TRACK } from "./control-classes"

export interface SegmentedControlProps {
  options: string[]
  value?: string
  onChange?: (v: string) => void
  className?: string
  label?: string
}

export function SegmentedControl({
  options,
  value,
  onChange,
  className,
  label,
}: SegmentedControlProps) {
  const reduced = useReducedMotion()
  const uid = useId()
  const [inner, setInner] = useState(value ?? options[0])
  const current = value ?? inner

  return (
    <div
      role="group"
      aria-label={label}
      className={cn("isolate inline-flex items-center gap-0.5 tabular-nums", TRACK, className)}
    >
      {options.map((o) => {
        const on = o === current
        return (
          <button
            key={o}
            type="button"
            aria-pressed={on}
            onClick={() => {
              setInner(o)
              onChange?.(o)
            }}
            className={cn(
              "group relative inline-flex h-7 cursor-pointer items-center rounded-[10.5px] px-3 text-[11.5px] outline-none transition-colors duration-200 focus-visible:text-foreground/90",
              on ? "text-foreground/90" : SEGMENT_OFF
            )}
          >
            {on && (
              <motion.span
                layoutId={`${uid}-thumb`}
                className={cn("absolute inset-0 -z-10 rounded-[inherit]", THUMB)}
                transition={reduced ? { duration: 0 } : GLIDE}
              />
            )}
            <span className="relative inline-block transition-transform duration-150 group-active:scale-[0.97] motion-reduce:transition-none motion-reduce:group-active:scale-100">
              {o}
            </span>
          </button>
        )
      })}
    </div>
  )
}
