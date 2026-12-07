import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type RefObject,
} from "react"
import "./styles.css"

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)"
const ERROR = "var(--nsui-error, #ea001d)"

const LEADER_DRAW_MS = 300
const LEADER_HOLD_MS = 1500
const LEADER_FADE_MS = 300
const RESOLVE_HOLD_MS = 700
const ROW_COLLAPSE_MS = 240
const PANEL_COLLAPSE_MS = 320
const DISMISS_DELAY_MS = 260

export interface PunchListField {
  id: string
  label: string
  type?: "text" | "email" | "tel" | "textarea"
  placeholder?: string
  defaultValue?: string
  validate: (value: string) => string | null
}

export interface PunchListProps {
  fields: PunchListField[]
  title?: string
  submitLabel?: string
  onSubmit?: (values: Record<string, string>) => void
  className?: string
  scrollContainerRef?: RefObject<HTMLDivElement | null>
}

type Rect = { x1: number; y1: number; x2: number; y2: number }
type Leader = Rect & { id: string; drawn: boolean; fading: boolean }

function useReducedMotion() {
  const ref = useRef(false)
  useEffect(() => {
    ref.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  }, [])
  return ref
}

export function PunchList({
  fields,
  title = "Punch list",
  submitLabel = "Submit",
  onSubmit,
  className = "",
  scrollContainerRef,
}: PunchListProps) {
  const domPrefix = useId()

  const fieldsById = useMemo(() => {
    const m = new Map<string, PunchListField>()
    for (const f of fields) m.set(f.id, f)
    return m
  }, [fields])

  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((f) => [f.id, f.defaultValue ?? ""]))
  )
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [numberMap, setNumberMap] = useState<Record<string, number>>({})
  const [resolving, setResolving] = useState<Set<string>>(new Set())
  const [collapsing, setCollapsing] = useState<Set<string>>(new Set())
  const [attempted, setAttempted] = useState(false)
  const [dismissed, setDismissed] = useState(true)
  const [statusText, setStatusText] = useState("Nothing submitted yet.")
  const [liveMessage, setLiveMessage] = useState("")
  const [leader, setLeader] = useState<Leader | null>(null)
  const [pulseId, setPulseId] = useState<string | null>(null)

  const reducedRef = useReducedMotion()

  const containerRef = useRef<HTMLDivElement | null>(null)
  const summaryRef = useRef<HTMLDivElement | null>(null)
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({})
  const fieldWrapRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const inputRefs = useRef<
    Record<string, HTMLInputElement | HTMLTextAreaElement | null>
  >({})

  const leaderTimers = useRef<{
    fallback?: ReturnType<typeof setTimeout>
    fade?: ReturnType<typeof setTimeout>
    remove?: ReturnType<typeof setTimeout>
    onEnd?: () => void
    scrollTarget?: EventTarget | null
  }>({})
  const resolveTimers = useRef<
    Record<string, ReturnType<typeof setTimeout>[]>
  >({})

  useEffect(() => {
    return () => {
      const lt = leaderTimers.current
      clearTimeout(lt.fallback)
      clearTimeout(lt.fade)
      clearTimeout(lt.remove)
      if (lt.onEnd && lt.scrollTarget) {
        lt.scrollTarget.removeEventListener("scrollend", lt.onEnd)
      }
      Object.values(resolveTimers.current).forEach((arr) =>
        arr.forEach((t) => clearTimeout(t))
      )
    }
  }, [])

  // Self-dismiss once every open defect has drained and finished animating
  useEffect(() => {
    if (!attempted || dismissed) return
    if (Object.keys(errors).length === 0 && resolving.size === 0) {
      const t = setTimeout(
        () => {
          setDismissed(true)
          setStatusText("All clear — nothing left to fix.")
        },
        reducedRef.current ? 0 : DISMISS_DELAY_MS
      )
      return () => clearTimeout(t)
    }
  }, [attempted, dismissed, errors, resolving, reducedRef])

  const orderedIds = useMemo(
    () =>
      fields
        .map((f) => f.id)
        .filter((id) => id in errors || resolving.has(id))
        .sort((a, b) => (numberMap[a] ?? 0) - (numberMap[b] ?? 0)),
    [fields, errors, resolving, numberMap]
  )

  const remaining = Object.keys(errors).length

  function clearLeaderTimers() {
    const lt = leaderTimers.current
    clearTimeout(lt.fallback)
    clearTimeout(lt.fade)
    clearTimeout(lt.remove)
    if (lt.onEnd && lt.scrollTarget) {
      lt.scrollTarget.removeEventListener("scrollend", lt.onEnd)
    }
    leaderTimers.current = {}
  }

  function pulseField(id: string) {
    if (reducedRef.current) return
    setPulseId(null)
    requestAnimationFrame(() => setPulseId(id))
  }

  function drawLeader(id: string) {
    const container = containerRef.current
    const item = itemRefs.current[id]
    const fieldWrap = fieldWrapRefs.current[id]
    if (!container || !item || !fieldWrap) return
    const cRect = container.getBoundingClientRect()
    const iRect = item.getBoundingClientRect()
    const fRect = fieldWrap.getBoundingClientRect()
    const next: Leader = {
      id,
      x1: iRect.right - cRect.left,
      y1: iRect.top + iRect.height / 2 - cRect.top,
      x2: fRect.left - cRect.left,
      y2: fRect.top + fRect.height / 2 - cRect.top,
      drawn: false,
      fading: false,
    }
    setLeader(next)
    pulseField(id)
    if (reducedRef.current) {
      setLeader({ ...next, drawn: true })
      return
    }
    requestAnimationFrame(() =>
      setLeader((cur) => (cur ? { ...cur, drawn: true } : cur))
    )
    leaderTimers.current.fade = setTimeout(() => {
      setLeader((cur) => (cur ? { ...cur, fading: true } : cur))
    }, LEADER_DRAW_MS + LEADER_HOLD_MS)
    leaderTimers.current.remove = setTimeout(() => {
      setLeader(null)
    }, LEADER_DRAW_MS + LEADER_HOLD_MS + LEADER_FADE_MS)
  }

  function selectItem(id: string) {
    const input = inputRefs.current[id]
    const fieldWrap = fieldWrapRefs.current[id]
    if (!input || !fieldWrap) return
    clearLeaderTimers()
    input.focus({ preventScroll: true })

    const scrollEl = scrollContainerRef?.current
    if (scrollEl) {
      const sRect = scrollEl.getBoundingClientRect()
      const fRect = fieldWrap.getBoundingClientRect()
      const alreadyVisible =
        fRect.top >= sRect.top + 8 && fRect.bottom <= sRect.bottom - 8

      if (alreadyVisible) {
        drawLeader(id)
        return
      }

      const currentTop = scrollEl.scrollTop
      const desiredTop =
        fRect.bottom > sRect.bottom - 8
          ? currentTop + (fRect.bottom - sRect.bottom) + 28
          : currentTop + (fRect.top - sRect.top) - 28
      const clampedTop = Math.max(
        0,
        Math.min(desiredTop, scrollEl.scrollHeight - scrollEl.clientHeight)
      )
      const needsScroll = Math.abs(clampedTop - currentTop) > 4

      if (!needsScroll || reducedRef.current) {
        if (needsScroll) scrollEl.scrollTop = clampedTop
        drawLeader(id)
        return
      }

      scrollEl.scrollTo({ top: clampedTop, behavior: "smooth" })
      let done = false
      const onEnd = () => {
        if (done) return
        done = true
        scrollEl.removeEventListener("scrollend", onEnd)
        drawLeader(id)
      }
      leaderTimers.current.onEnd = onEnd
      leaderTimers.current.scrollTarget = scrollEl
      scrollEl.addEventListener("scrollend", onEnd, { once: true })
      leaderTimers.current.fallback = setTimeout(onEnd, 350)
      return
    }

    drawLeader(id)
  }

  function resolveField(id: string) {
    const field = fieldsById.get(id)
    if (!field) return
    const nextRemaining = Object.keys(errors).length - 1
    setErrors((prev) => {
      const n = { ...prev }
      delete n[id]
      return n
    })
    setResolving((prev) => new Set(prev).add(id))
    setLiveMessage(`${field.label} resolved, ${nextRemaining} remaining.`)
    ;(resolveTimers.current[id] ??= []).forEach((t) => clearTimeout(t))
    resolveTimers.current[id] = []

    const finish = () => {
      setResolving((prev) => {
        const n = new Set(prev)
        n.delete(id)
        return n
      })
      setCollapsing((prev) => {
        const n = new Set(prev)
        n.delete(id)
        return n
      })
    }

    if (reducedRef.current) {
      finish()
      return
    }

    const t1 = setTimeout(() => {
      setCollapsing((prev) => new Set(prev).add(id))
      const t2 = setTimeout(finish, ROW_COLLAPSE_MS)
      resolveTimers.current[id].push(t2)
    }, RESOLVE_HOLD_MS)
    resolveTimers.current[id].push(t1)
  }

  function handleChange(id: string, val: string) {
    setValues((prev) => ({ ...prev, [id]: val }))
    if (!(id in errors)) return
    const field = fieldsById.get(id)
    if (!field) return
    const msg = field.validate(val)
    if (msg) {
      setErrors((prev) => ({ ...prev, [id]: msg }))
      return
    }
    resolveField(id)
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const nextErrors: Record<string, string> = {}
    for (const f of fields) {
      const msg = f.validate(values[f.id] ?? "")
      if (msg) nextErrors[f.id] = msg
    }

    if (Object.keys(nextErrors).length === 0) {
      onSubmit?.(values)
      setErrors({})
      setAttempted(false)
      setDismissed(true)
      setStatusText("Submitted — no open issues.")
      setLiveMessage("Form submitted.")
      return
    }

    const nm: Record<string, number> = {}
    let n = 0
    for (const f of fields) if (nextErrors[f.id]) nm[f.id] = ++n

    setErrors(nextErrors)
    setNumberMap(nm)
    setResolving(new Set())
    setCollapsing(new Set())
    setAttempted(true)
    setDismissed(false)
    setStatusText("")
    setLiveMessage("")
    requestAnimationFrame(() => summaryRef.current?.focus({ preventScroll: true }))
  }

  const showPanel = attempted && !dismissed

  return (
    <div
      ref={containerRef}
      className={`relative w-full rounded-md border border-border bg-(--nsui-surface) p-5 ${className}`}
    >
      <div aria-live="polite" className="sr-only">
        {liveMessage}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateRows: showPanel ? "1fr" : "0fr",
          transition: reducedRef.current
            ? "none"
            : `grid-template-rows ${PANEL_COLLAPSE_MS}ms ${EASE}`,
        }}
      >
        <div className="overflow-hidden">
          <div
            ref={summaryRef}
            role="alert"
            tabIndex={-1}
            data-punch-summary
            className="sticky top-2 z-10 mb-4 rounded-md border border-border bg-background p-3 font-mono outline-none focus-visible:ring-2 focus-visible:ring-(--nsui-accent) focus-visible:ring-offset-2 focus-visible:ring-offset-(--nsui-surface)"
          >
            <div className="mb-2 flex items-center justify-between gap-3">
              <h2 className="text-[11px] uppercase tracking-wide text-foreground">
                {title} — {orderedIds.length ? "unresolved" : "clear"}
              </h2>
              <span className="relative inline-flex h-4 min-w-[2ch] items-center justify-end overflow-hidden text-[11px] tabular-nums text-(--nsui-muted)">
                <span
                  key={remaining}
                  className={
                    reducedRef.current
                      ? ""
                      : "nsui-validation-error-summary-settle"
                  }
                >
                  {remaining} open
                </span>
              </span>
            </div>
            <ol className="flex flex-col gap-0.5">
              {orderedIds.map((id) => {
                const field = fieldsById.get(id)!
                const isResolving = resolving.has(id)
                const isCollapsing = collapsing.has(id)
                return (
                  <li
                    key={id}
                    style={{
                      display: "grid",
                      gridTemplateRows: isCollapsing ? "0fr" : "1fr",
                      opacity: isCollapsing ? 0 : 1,
                      transition: reducedRef.current
                        ? "none"
                        : `grid-template-rows ${ROW_COLLAPSE_MS}ms ${EASE}, opacity ${ROW_COLLAPSE_MS}ms ease`,
                    }}
                  >
                    <div className="overflow-hidden">
                      <a
                        ref={(el) => {
                          itemRefs.current[id] = el
                        }}
                        href={`#${domPrefix}-${id}`}
                        data-punch-item
                        onClick={(e) => {
                          e.preventDefault()
                          selectItem(id)
                        }}
                        className="flex items-baseline gap-2 rounded-sm px-2 py-1.5 text-sm text-foreground outline-none transition-colors hover:bg-border/40 focus-visible:ring-2 focus-visible:ring-(--nsui-accent) focus-visible:ring-offset-1 focus-visible:ring-offset-background"
                      >
                        <span className="shrink-0 text-(--nsui-muted) tabular-nums">
                          {numberMap[id]}.
                        </span>
                        <span className="relative inline-block">
                          {field.label}
                          <span
                            aria-hidden
                            data-on={isResolving}
                            className="nsui-validation-error-summary-strike"
                          />
                        </span>
                      </a>
                    </div>
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {fields.map((field) => {
          const domId = `${domPrefix}-${field.id}`
          const errId = `${domId}-error`
          const hasError = field.id in errors
          const inputClassName =
            "w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-(--nsui-muted) focus-visible:ring-2 focus-visible:ring-(--nsui-accent) focus-visible:ring-offset-2 focus-visible:ring-offset-(--nsui-surface)"
          const inputStyle = hasError ? { borderColor: ERROR } : undefined
          return (
            <div key={field.id} className="flex flex-col gap-1.5">
              <label
                htmlFor={domId}
                className="font-mono text-[11px] uppercase tracking-wide text-(--nsui-muted)"
              >
                {field.label}
              </label>
              <div
                ref={(el) => {
                  fieldWrapRefs.current[field.id] = el
                }}
                className={`rounded-sm ${pulseId === field.id ? "nsui-validation-error-summary-pulse" : ""}`}
                onAnimationEnd={() =>
                  setPulseId((cur) => (cur === field.id ? null : cur))
                }
              >
                {field.type === "textarea" ? (
                  <textarea
                    id={domId}
                    ref={(el) => {
                      inputRefs.current[field.id] = el
                    }}
                    rows={2}
                    value={values[field.id] ?? ""}
                    placeholder={field.placeholder}
                    onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                      handleChange(field.id, e.target.value)
                    }
                    aria-invalid={hasError || undefined}
                    aria-describedby={hasError ? errId : undefined}
                    className={inputClassName}
                    style={inputStyle}
                  />
                ) : (
                  <input
                    id={domId}
                    ref={(el) => {
                      inputRefs.current[field.id] = el
                    }}
                    type={field.type ?? "text"}
                    value={values[field.id] ?? ""}
                    placeholder={field.placeholder}
                    onChange={(e: ChangeEvent<HTMLInputElement>) =>
                      handleChange(field.id, e.target.value)
                    }
                    aria-invalid={hasError || undefined}
                    aria-describedby={hasError ? errId : undefined}
                    className={inputClassName}
                    style={inputStyle}
                  />
                )}
              </div>
              {hasError ? (
                <p id={errId} className="text-xs" style={{ color: ERROR }}>
                  {errors[field.id]}
                </p>
              ) : null}
            </div>
          )
        })}

        <div className="mt-1 flex items-center gap-3">
          <button
            type="submit"
            data-punch-submit
            className="inline-flex cursor-pointer items-center justify-center rounded-md bg-(--nsui-accent) px-4 py-2 text-sm font-medium text-white outline-none transition-colors hover:bg-(--nsui-accent-hover) focus-visible:ring-2 focus-visible:ring-(--nsui-accent) focus-visible:ring-offset-2 focus-visible:ring-offset-(--nsui-surface)"
          >
            {submitLabel}
          </button>
          {!showPanel && statusText ? (
            <span className="font-mono text-[11px] text-(--nsui-muted)">
              {statusText}
            </span>
          ) : null}
        </div>
      </form>

      <svg
        aria-hidden
        focusable="false"
        className="pointer-events-none absolute inset-0 z-20 overflow-visible"
        width="100%"
        height="100%"
      >
        {leader ? (
          <path
            d={`M ${leader.x1} ${leader.y1} L ${leader.x2} ${leader.y2}`}
            pathLength={1}
            fill="none"
            stroke="var(--foreground)"
            strokeWidth={1.25}
            strokeDasharray={1}
            style={{
              strokeDashoffset: leader.drawn ? 0 : 1,
              opacity: leader.fading ? 0 : 0.85,
              transition: reducedRef.current
                ? "none"
                : `stroke-dashoffset ${LEADER_DRAW_MS}ms ${EASE}, opacity ${LEADER_FADE_MS}ms ease`,
            }}
          />
        ) : null}
      </svg>
    </div>
  )
}
