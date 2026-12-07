// Source: https://uipolish.com/docs/inline-edit | License: MIT (cortez/uipolish)
// Port notes: Scoped UI Polish --ui-* tokens to .uipolish-inline-edit-scope with html.dark support; replaced CSS Modules `composes` across @layer with inline properties so Vite singlefile builds cleanly; prefixed @property and keyframes with uipolish-inline-edit-; assembled multiple InlineEdit controls into a 560px document/settings panel demonstrating zero-shift caret placement, validation errors, async shimmer save, and simulated server error recovery.

import { useId, useState } from "react"
import { Switch } from "@/ui/switch"
import { Icon } from "./icons"
import { InlineEdit } from "./inline-edit"
import "./tokens.css"

const INITIAL = {
  title: "Q4 Design System Audit",
  summary:
    "Click anywhere in this heading or paragraph to place the caret on that exact letter without shifting a single pixel.",
  slug: "design-system-q4",
  owner: "Linus Rivera",
  releaseNote: "",
}

export default function UiPolishInlineEditDemo() {
  const errSwitchId = useId()
  const [doc, setDoc] = useState(INITIAL)
  const [simulateError, setSimulateError] = useState(false)
  const [lastSaved, setLastSaved] = useState("Click any text to edit · Enter saves, Esc restores")
  const [resetKey, setResetKey] = useState(0)

  const handleAsyncCommit =
    (field: keyof typeof INITIAL, fieldLabel: string) =>
    async (next: string) => {
      await new Promise((resolve) => setTimeout(resolve, 950))
      if (simulateError) {
        throw new Error(`Couldn’t save ${fieldLabel.toLowerCase()}. Server returned 503.`)
      }
      setDoc((prev) => ({ ...prev, [field]: next }))
      setLastSaved(`Saved ${fieldLabel}: “${next}”`)
    }

  const handleInstantCommit =
    (field: keyof typeof INITIAL, fieldLabel: string) => (next: string) => {
      setDoc((prev) => ({ ...prev, [field]: next }))
      setLastSaved(`Updated ${fieldLabel}`)
    }

  const handleReset = () => {
    setDoc(INITIAL)
    setResetKey((k) => k + 1)
    setLastSaved("Reset to defaults")
  }

  return (
    <div className="uipolish-inline-edit-scope relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <div className="flex h-full flex-col">
        {/* Top bar */}
        <header
          className="flex shrink-0 flex-wrap items-center justify-between gap-3 px-6 py-3"
          style={{
            background: "var(--ui-surface)",
            boxShadow: "inset 0 -1px 0 var(--ui-border)",
          }}
        >
          <div className="flex items-center gap-2 text-sm" style={{ color: "var(--ui-muted)" }}>
            <Icon name="file" />
            <span>Documents</span>
            <span>/</span>
            <span style={{ color: "var(--ui-foreground)", fontWeight: 500 }}>{doc.slug}</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs select-none" style={{ color: "var(--ui-muted)" }}>
              <Switch
                id={errSwitchId}
                checked={simulateError}
                onCheckedChange={setSimulateError}
                aria-label="Simulate save failure"
              />
              <label htmlFor={errSwitchId} className="cursor-pointer">
                Simulate async error
              </label>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs transition-colors"
              style={{
                background: "var(--ui-fill)",
                color: "var(--ui-foreground)",
                boxShadow: "inset 0 0 0 1px var(--ui-border-strong)",
              }}
            >
              <Icon name="retry" style={{ width: 12, height: 12 }} />
              Reset
            </button>
          </div>
        </header>

        {/* Scrollable document & metadata canvas */}
        <div className="flex-1 overflow-y-auto px-6 py-7">
          <div
            key={resetKey}
            className="mx-auto flex w-full max-w-2xl flex-col gap-6 rounded-2xl p-7"
            style={{
              background: "var(--ui-surface)",
              boxShadow: "var(--ui-shadow-resting)",
            }}
          >
            {/* Zero-shift Heading & Description */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-xs" style={{ color: "var(--ui-muted)" }}>
                <Icon name="pencil" style={{ width: 13, height: 13 }} />
                <span>Heading &amp; Description (instant zero-shift)</span>
              </div>
              <InlineEdit
                as="h1"
                label="Project title"
                value={doc.title}
                onCommit={handleInstantCommit("title", "Title")}
                maxLength={80}
                className="text-[22px] font-medium leading-[30px] tracking-[-0.015em]"
              />
              <InlineEdit
                as="p"
                label="Project summary"
                value={doc.summary}
                onCommit={handleInstantCommit("summary", "Summary")}
                className="text-[14px] leading-[22px]"
              />
            </div>

            <div style={{ height: 1, background: "var(--ui-border)" }} />

            {/* Structured metadata rows */}
            <dl className="grid grid-cols-1 gap-y-5 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-baseline sm:gap-x-6">
              <dt className="text-[13px]" style={{ color: "var(--ui-muted)" }}>
                URL Slug
                <span className="block text-[11px]" style={{ color: "var(--ui-subtle)" }}>
                  Lowercase &amp; hyphens only
                </span>
              </dt>
              <dd className="text-[14px] leading-[20px]" style={{ fontFamily: "var(--ui-font-mono)" }}>
                <InlineEdit
                  label="URL slug"
                  value={doc.slug}
                  validate={(v) => {
                    if (!v) return "Slug cannot be empty."
                    if (v.length < 3) return "Use at least 3 characters."
                    if (!/^[a-z0-9-]+$/.test(v))
                      return "Only lowercase letters, numbers, and hyphens."
                    return null
                  }}
                  onCommit={handleInstantCommit("slug", "URL slug")}
                />
              </dd>

              <dt className="text-[13px]" style={{ color: "var(--ui-muted)" }}>
                Project Owner
                <span className="block text-[11px]" style={{ color: "var(--ui-subtle)" }}>
                  950ms async shimmer save
                </span>
              </dt>
              <dd className="text-[14px] leading-[20px]">
                <InlineEdit
                  label="Project owner"
                  value={doc.owner}
                  onCommit={handleAsyncCommit("owner", "Owner")}
                />
              </dd>

              <dt className="text-[13px]" style={{ color: "var(--ui-muted)" }}>
                Release Note
                <span className="block text-[11px]" style={{ color: "var(--ui-subtle)" }}>
                  Empty placeholder state
                </span>
              </dt>
              <dd className="text-[14px] leading-[20px]">
                <InlineEdit
                  label="Release note"
                  value={doc.releaseNote}
                  placeholder="Add a short release note…"
                  onCommit={handleAsyncCommit("releaseNote", "Release note")}
                />
              </dd>

              <dt className="text-[13px]" style={{ color: "var(--ui-muted)" }}>
                Workspace ID
                <span className="block text-[11px]" style={{ color: "var(--ui-subtle)" }}>
                  Read-only (disabled)
                </span>
              </dt>
              <dd className="text-[13px] leading-[20px]" style={{ fontFamily: "var(--ui-font-mono)", color: "var(--ui-subtle)" }}>
                <InlineEdit
                  label="Workspace ID"
                  value="ws_9f82c10e"
                  disabled
                />
              </dd>
            </dl>
          </div>
        </div>

        {/* Status bar */}
        <footer
          className="flex shrink-0 items-center justify-between px-6 py-2.5 text-xs"
          style={{
            background: "var(--ui-surface)",
            boxShadow: "inset 0 1px 0 var(--ui-border)",
            color: "var(--ui-muted)",
          }}
        >
          <span className="flex items-center gap-2">
            <Icon name="check-circle" style={{ width: 14, height: 14, color: "var(--ui-success-text)" }} />
            <span>{lastSaved}</span>
          </span>
          <span style={{ color: "var(--ui-subtle)" }}>Enter to save · Esc to cancel · Blur commits</span>
        </footer>
      </div>
    </div>
  )
}
