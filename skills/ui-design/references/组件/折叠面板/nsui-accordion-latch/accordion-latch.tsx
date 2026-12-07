// https://design.helpmarq.com/components/accordion-latch | MIT
import {
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react"
import "./accordion-latch.css"

export interface HaspFoldItem {
  id: string
  title: ReactNode
  content: ReactNode
}

export interface HaspFoldProps {
  /** the accordion sections, in order */
  items: HaspFoldItem[]
  /** Allow more than one section open at once. Default false (single-open). */
  multiple?: boolean
  /** Initially open item ids. */
  defaultOpen?: string[]
  /** extra classes merged onto the rendered root element */
  className?: string
}

function HaspIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="16"
      height="28"
      viewBox="0 0 16 28"
      aria-hidden="true"
      focusable="false"
      className="nsui-accordion-latch-icon"
    >
      <path
        d="M4.5 17.5 v3.6 a3 3 0 0 0 6 0 v-3.6"
        fill="none"
        stroke="var(--nsui-accordion-latch-muted)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <g
        className="nsui-accordion-latch-hasp"
        data-state={open ? "open" : "closed"}
      >
        <circle
          cx="8"
          cy="4.5"
          r="1.5"
          fill="var(--nsui-accordion-latch-muted)"
        />
        <line
          x1="8"
          y1="4.5"
          x2="8"
          y2="19.5"
          stroke="var(--foreground)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <rect
          x="4.6"
          y="16.5"
          width="6.8"
          height="6"
          rx="2.4"
          fill="none"
          stroke="var(--foreground)"
          strokeWidth="1.5"
        />
      </g>
    </svg>
  )
}

export function HaspFold({
  items,
  multiple = false,
  defaultOpen = [],
  className = "",
}: HaspFoldProps) {
  const [openIds, setOpenIds] = useState<Set<string>>(
    () => new Set(defaultOpen),
  )
  const [activeIndex, setActiveIndex] = useState(0)
  const headerRefs = useRef<Array<HTMLButtonElement | null>>([])
  const baseId = useId().replace(/:/g, "")

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        if (!multiple) next.clear()
        next.add(id)
      }
      return next
    })
  }

  const onHeaderKeyDown = (
    e: ReactKeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const count = items.length
    let next = -1
    if (e.key === "ArrowDown") next = (index + 1) % count
    else if (e.key === "ArrowUp") next = (index - 1 + count) % count
    else if (e.key === "Home") next = 0
    else if (e.key === "End") next = count - 1
    if (next >= 0) {
      e.preventDefault()
      setActiveIndex(next)
      headerRefs.current[next]?.focus()
    }
  }

  return (
    <div className={`nsui-accordion-latch-root ${className}`}>
      {items.map((item, i) => {
        const isOpen = openIds.has(item.id)
        const headerId = `${baseId}-h-${item.id}`
        const panelId = `${baseId}-p-${item.id}`
        const state = isOpen ? "open" : "closed"
        return (
          <div
            key={item.id}
            className="nsui-accordion-latch-section"
            data-state={state}
          >
            <h3 className="nsui-accordion-latch-h3">
              <button
                ref={(el) => {
                  headerRefs.current[i] = el
                }}
                type="button"
                id={headerId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="nsui-accordion-latch-header"
                data-state={state}
                tabIndex={i === activeIndex ? 0 : -1}
                onClick={() => {
                  setActiveIndex(i)
                  toggle(item.id)
                }}
                onFocus={() => setActiveIndex(i)}
                onKeyDown={(e) => onHeaderKeyDown(e, i)}
              >
                <span className="nsui-accordion-latch-title">{item.title}</span>
                <HaspIcon open={isOpen} />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={headerId}
              className="nsui-accordion-latch-rows"
              data-state={state}
            >
              <div className="nsui-accordion-latch-rows-inner">
                <div className="nsui-accordion-latch-content" data-state={state}>
                  {item.content}
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
