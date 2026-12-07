// Source: https://design.helpmarq.com/components/validation-error-summary | License: MIT (nikolas-sapa/ns-ui)
// Port notes: Extracted ns-ui CSS tokens (--nsui-surface, --nsui-muted, --nsui-accent, --nsui-error) and prefixed keyframes into scoped styles.css with dark mode support; scrolled the internal mini-app scroll container instead of window.scrollIntoView so clicking punch-list items never scrolls the host page while keeping the SVG hairline leader line, border pulse, live strike-through, and auto-collapse intact.

import { RotateCcw } from "lucide-react"
import { useRef, useState } from "react"
import { PunchList, type PunchListField } from "./component"

const FIELDS: PunchListField[] = [
  {
    id: "full-name",
    label: "Full name",
    placeholder: "Ada Lovelace",
    defaultValue: "",
    validate: (v) =>
      v.trim().length >= 2 ? null : "Enter your full name (at least 2 characters).",
  },
  {
    id: "work-email",
    label: "Work email",
    type: "email",
    placeholder: "ada@studio.dev",
    defaultValue: "ada@",
    validate: (v) =>
      /^\S+@\S+\.\S+$/.test(v.trim())
        ? null
        : "Enter a valid email address with domain.",
  },
  {
    id: "phone",
    label: "Site phone",
    type: "tel",
    placeholder: "+1 (415) 555-0148",
    defaultValue: "555",
    validate: (v) =>
      v.replace(/\D/g, "").length >= 7
        ? null
        : "Include at least 7 digits for dispatch contact.",
  },
  {
    id: "project-code",
    label: "Project code",
    placeholder: "PRJ-204",
    defaultValue: "PRJ-204",
    validate: (v) =>
      /^[A-Z]{2,4}-\d{3}$/.test(v.trim())
        ? null
        : "Format must match ABC-123 (e.g. PRJ-204).",
  },
  {
    id: "scope",
    label: "Inspection scope",
    type: "textarea",
    placeholder: "Describe electrical, framing, or finish checks required…",
    defaultValue: "",
    validate: (v) =>
      v.trim().length >= 12
        ? null
        : "Provide at least 12 characters of inspection scope.",
  },
]

export default function NsuiValidationErrorSummaryDemo() {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [resetKey, setResetKey] = useState(0)

  return (
    <div className="nsui-validation-error-summary-scope relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <div className="flex h-full flex-col">
        <header className="flex shrink-0 items-center justify-between border-b bg-background px-5 py-2.5">
          <div className="flex items-center gap-2 font-mono text-xs text-(--nsui-muted)">
            <span className="font-medium text-foreground">
              Site Inspection Request
            </span>
            <span>·</span>
            <span>
              Submit to pin punch list → click an item for SVG leader line → fix to strike through
            </span>
          </div>
          <button
            type="button"
            onClick={() => setResetKey((k) => k + 1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <RotateCcw className="size-3" />
            Reset
          </button>
        </header>

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-4">
          <div className="mx-auto w-full max-w-lg">
            <PunchList
              key={resetKey}
              fields={FIELDS}
              title="Punch list"
              submitLabel="Submit inspection"
              scrollContainerRef={scrollRef}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
