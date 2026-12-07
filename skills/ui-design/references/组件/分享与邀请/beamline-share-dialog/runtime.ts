import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type Ref,
  type RefObject,
} from "react"

export const PortalContainerContext = createContext<HTMLElement | null>(null)

export function usePortalContainer() {
  return useContext(PortalContainerContext)
}

export function useControllable<T, Next extends T = T>(
  value: T | undefined,
  initial: T | (() => T),
  onChange?: (next: Next) => void
) {
  const [own, setOwn] = useState<T>(initial)
  const current = value !== undefined ? value : own
  const latest = useRef(current)
  latest.current = current
  const set = useCallback(
    (next: Next | ((was: T) => Next)) => {
      const resolved =
        typeof next === "function"
          ? (next as (was: T) => Next)(latest.current)
          : next
      latest.current = resolved
      if (value === undefined) setOwn(resolved)
      onChange?.(resolved)
    },
    [value, onChange]
  )
  return [current, set] as const
}

export function useComposedRef<T>(
  internal: RefObject<T | null>,
  external?: Ref<T>
) {
  return useCallback(
    (node: T | null) => {
      internal.current = node
      if (typeof external === "function") {
        const cleanup = external(node)
        if (typeof cleanup === "function")
          return () => {
            internal.current = null
            cleanup()
          }
      } else if (external) external.current = node
    },
    [internal, external]
  )
}

export function useExpiring<T>(ms: number) {
  const [value, setValue] = useState<T | null>(null)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const set = useCallback(
    (next: T | null) => {
      window.clearTimeout(timer.current)
      setValue(next)
      if (next !== null) {
        timer.current = window.setTimeout(() => setValue(null), ms)
      }
    },
    [ms]
  )

  return [value, set] as const
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Fall through to textarea fallback
  }
  if (typeof document === "undefined") return false
  const area = document.createElement("textarea")
  const previous = document.activeElement as HTMLElement | null
  try {
    area.value = text
    area.setAttribute("readonly", "")
    area.style.cssText =
      "position:fixed;top:0;left:0;opacity:0;pointer-events:none"
    document.body.appendChild(area)
    area.select()
    return document.execCommand?.("copy") ?? false
  } catch {
    return false
  } finally {
    area.remove()
    previous?.focus({ preventScroll: true })
  }
}

export function formatList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? ""
  if (items.length === 2) return `${items[0]} and ${items[1]}`
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`
}

export function rankMatch(
  query: string,
  label: string,
  keywords?: string[],
  description?: string
): number {
  const q = query.trim().toLowerCase()
  if (!q) return 1
  const l = label.toLowerCase()
  const at = l.indexOf(q)
  if (at === 0) return 100 - l.length / 100
  if (at > 0 && /[\s\-/(_.]/.test(l[at - 1])) return 80
  if (at > 0) return 60
  if (keywords?.some((k) => k.toLowerCase().includes(q))) return 45
  const words = q.split(/\s+/)
  if (words.length > 1) {
    const hay = [
      l,
      ...(keywords ?? []).map((k) => k.toLowerCase()),
      description?.toLowerCase() ?? "",
    ]
    if (words.every((w) => hay.some((h) => h.includes(w))))
      return words.some((w) => l.startsWith(w)) ? 50 : 40
  }
  if (description?.toLowerCase().includes(q)) return 30
  let i = 0
  for (const ch of l) if (ch === q[i]) i++
  return i === q.length ? 15 : 0
}

export function filterRanked<T>(
  items: T[],
  query: string,
  get: (item: T) => { label: string; keywords?: string[]; description?: string }
): T[] {
  if (!query.trim()) return items
  return items
    .map((item, order) => {
      const g = get(item)
      return { item, order, s: rankMatch(query, g.label, g.keywords, g.description) }
    })
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s || a.order - b.order)
    .map((r) => r.item)
}

type Seen = { el: HTMLElement; x: number; y: number; w: number; h: number }

export function useFlip(
  container: RefObject<HTMLElement | null>,
  { ghost = true }: { ghost?: boolean } = {}
) {
  const last = useRef<Map<string, Seen> | null>(null)
  const lastWidth = useRef(0)

  useLayoutEffect(() => {
    const root = container.current
    if (!root) {
      last.current = null
      return
    }
    const box = root.getBoundingClientRect()
    const now = new Map<string, Seen>()
    for (const el of root.querySelectorAll<HTMLElement>("[data-flip]")) {
      const r = el.getBoundingClientRect()
      now.set(el.dataset.flip!, {
        el,
        x: r.left - box.left + root.scrollLeft,
        y: r.top - box.top + root.scrollTop,
        w: r.width,
        h: r.height,
      })
    }
    const reflowed = Math.abs(box.width - lastWidth.current) > 0.5
    lastWidth.current = box.width
    const before = reflowed ? null : last.current
    last.current = now
    if (!before) return
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    if (reduced) return

    for (const [key, at] of now) {
      const was = before.get(key)
      if (!was) {
        at.el.animate(
          [
            { opacity: 0, transform: "scale(0.92)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 200, easing: "cubic-bezier(0.2, 0, 0, 1)" }
        )
        continue
      }
      const dx = was.x - at.x
      const dy = was.y - at.y
      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
        at.el.animate(
          [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }],
          { duration: 200, easing: "cubic-bezier(0.2, 0, 0, 1)" }
        )
      }
    }

    if (!ghost) return
    for (const [key, was] of before) {
      if (now.has(key) || was.el.isConnected) continue
      const copy = was.el.cloneNode(true) as HTMLElement
      copy.removeAttribute("data-flip")
      copy.setAttribute("aria-hidden", "true")
      Object.assign(copy.style, {
        position: "absolute",
        left: `${was.x}px`,
        top: `${was.y}px`,
        width: `${was.w}px`,
        height: `${was.h}px`,
        margin: "0",
        pointerEvents: "none",
      })
      root.appendChild(copy)
      const fade = copy.animate(
        [
          { opacity: 1, transform: "none" },
          { opacity: 0, transform: "scale(0.92)" },
        ],
        { duration: 180, easing: "ease-out" }
      )
      const drop = () => copy.remove()
      fade.finished.then(drop, drop)
      window.setTimeout(drop, 260)
    }
  })
}

export function useHeightMorph(
  trayRef: RefObject<HTMLElement | null>,
  step: unknown
) {
  const prevHeight = useRef<number | null>(null)
  const prevStep = useRef(step)

  useLayoutEffect(() => {
    const el = trayRef.current
    if (!el) return
    const nextH = el.getBoundingClientRect().height
    const lastH = prevHeight.current
    const stepChanged = prevStep.current !== step
    prevHeight.current = nextH
    prevStep.current = step
    if (!stepChanged || lastH === null || Math.abs(nextH - lastH) < 1) return
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    if (reduced) return
    el.animate(
      [
        { height: `${lastH}px`, overflow: "hidden" },
        { height: `${nextH}px`, overflow: "hidden" },
      ],
      { duration: 220, easing: "cubic-bezier(0.2, 0, 0, 1)" }
    )
  }, [trayRef, step])
}
