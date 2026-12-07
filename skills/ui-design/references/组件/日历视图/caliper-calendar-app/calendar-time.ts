import { useEffect, useRef } from "react"

export const pad = (n: number) => String(n).padStart(2, "0")

export function parseLocal(value: string) {
  const [date, time = "00:00"] = value.split("T")
  const [y, m, d] = date!.split("-").map(Number)
  const [h, mi] = time.split(":").map(Number)
  return new Date(y!, m! - 1, d!, h!, mi!)
}

export const formatLocal = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
export const dayKey = (date: Date) => formatLocal(date).slice(0, 10)
export const hm = (date: Date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`
export const minutesOf = (date: Date) => date.getHours() * 60 + date.getMinutes()

export function startOfWeek(date: Date, weekStart: 0 | 1 = 1) {
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  day.setDate(day.getDate() - ((day.getDay() - weekStart + 7) % 7))
  return day
}

export function addMinutes(date: Date, minutes: number, days = 0) {
  const next = new Date(date)
  next.setMinutes(next.getMinutes() + minutes)
  next.setDate(next.getDate() + days)
  return next
}

export function layoutColumns<T extends { s: number; f: number }>(list: readonly T[]) {
  const sorted = [...list].sort((a, b) => a.s - b.s || b.f - a.f)
  const out: (T & { col: number; cols: number })[] = []
  let group: (T & { col: number; cols: number })[] = []
  let end = -1
  const flush = () => {
    const n = Math.max(0, ...group.map((g) => g.col)) + 1
    group.forEach((g) => (g.cols = n))
    out.push(...group)
    group = []
  }
  for (const item of sorted) {
    if (item.s >= end && group.length) {
      flush()
      end = -1
    }
    const used = new Set(group.filter((g) => g.f > item.s).map((g) => g.col))
    let col = 0
    while (used.has(col)) col++
    group.push({ ...item, col, cols: 1 })
    end = Math.max(end, item.f)
  }
  flush()
  return out
}

export function useSlideOnChange<T extends HTMLElement = HTMLDivElement>(key: string) {
  const ref = useRef<T>(null)
  const direction = useRef(0)
  const shown = useRef(key)
  useEffect(() => {
    if (shown.current === key) return
    shown.current = key
    const from = direction.current
    direction.current = 0
    if (!ref.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    ref.current.animate(
      [
        { opacity: 0.35, transform: `translateX(${from * 14}px)` },
        { opacity: 1, transform: "none" },
      ],
      { duration: 240, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    )
  }, [key])
  return {
    ref,
    toward: (step: number) => {
      direction.current = Math.sign(step)
    },
  }
}
