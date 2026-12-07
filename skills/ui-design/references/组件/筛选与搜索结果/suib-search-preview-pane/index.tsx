// 自建仿制：参考 https://www.shadcn-ui-blocks.com/blocks/application-pro/filters-and-search/search-preview-pane，不是原作代码

import * as React from "react"
import { Check, ExternalLink, Search, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface SearchDocument {
  id: string
  title: string
  snippet: string
  path: string
  updated: string
  paragraphs: string[]
}

const DOCUMENTS: SearchDocument[] = [
  {
    id: "doc-retry-policy",
    title: "Payment retry policy",
    snippet:
      "Failed payments enter the retry queue and follow the backoff schedule defined below.",
    path: "Docs / Billing",
    updated: "Updated Jul 2",
    paragraphs: [
      "When a payment fails with a retriable decline code, the charge enters the retry queue. The first retry runs after 6 hours, then at 24 hours, 72 hours, and 7 days.",
      "Payments that fail with a hard decline are not retried. The subscription moves straight to the dunning sequence and the customer is asked to update their card.",
      "After the final retry fails, the invoice is marked uncollectible and the account is downgraded to the free plan at the end of the billing period.",
    ],
  },
  {
    id: "doc-backoff-task",
    title: "Tune retry backoff for declined payments",
    snippet:
      "The current retry schedule recovers 61 percent of failed payments. Test a longer tail.",
    path: "Tasks / Payments",
    updated: "Updated Jun 30",
    paragraphs: [
      "The current retry schedule recovers 61 percent of failed payments within 7 days. Data from June suggests a fifth retry at day 14 could recover another 4 percent.",
      "Ship the extra retry behind the billing flag, then compare recovery rates for the July cohort before rolling it out to all accounts.",
    ],
  },
  {
    id: "doc-dunning-sequence",
    title: "Dunning email sequence",
    snippet:
      "Emails sent while a payment is retrying, from the first soft notice to the final warning.",
    path: "Docs / Billing",
    updated: "Updated Jun 18",
    paragraphs: [
      "The dunning sequence runs alongside the payment retries. The first email goes out after the second failed attempt and links to the update card page.",
      "The final warning is sent 3 days before the last retry and states the exact date the account will be downgraded if the charge does not succeed.",
    ],
  },
  {
    id: "doc-stuck-runbook",
    title: "Runbook: stuck payment retries",
    snippet:
      "What to do when the retry worker falls behind and the queue depth alert fires.",
    path: "Docs / On call",
    updated: "Updated Jun 26",
    paragraphs: [
      "If the retry queue depth alert fires, first check the worker dashboard. A stuck worker usually shows a payment job older than 15 minutes at the head of the queue.",
      "Requeue the stuck job, then scale the retry workers to 4 replicas until the queue drains. Do not cancel pending retries, they are safe to run late.",
      "Escalate to the payments on call if the provider is returning errors, since retries against a degraded provider only extend the backlog.",
    ],
  },
]

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

// Stem-aware term patterns so "payment" also highlights "payments" and "retry" highlights "retries" / "retry" inside "retrying"
function buildHighlightRegex(query: string): RegExp | null {
  const rawTerms = query
    .trim()
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2)

  if (rawTerms.length === 0) return null

  const patterns = rawTerms.map((term) => {
    const lower = term.toLowerCase()
    if (lower.endsWith("y") && lower.length > 2) {
      const stem = escapeRegex(term.slice(0, -1))
      return `${stem}(?:ies|y)`
    }
    if (lower.endsWith("s") && lower.length > 3) {
      return `${escapeRegex(term.slice(0, -1))}s?`
    }
    return `${escapeRegex(term)}s?`
  })

  return new RegExp(`(${patterns.join("|")})`, "gi")
}

function countMatches(text: string, regex: RegExp | null): number {
  if (!regex) return 0
  const clone = new RegExp(regex.source, regex.flags)
  const matches = text.match(clone)
  return matches ? matches.length : 0
}

function HighlightedText({
  text,
  regex,
}: {
  text: string
  regex: RegExp | null
}) {
  if (!regex) return <>{text}</>
  const parts = text.split(regex)
  const testRegex = new RegExp(`^(?:${regex.source})$`, "i")

  return (
    <>
      {parts.map((part, idx) =>
        part && testRegex.test(part) ? (
          <mark
            key={idx}
            className="rounded-[4px] bg-foreground/[0.09] px-1 py-0.5 font-medium text-foreground dark:bg-foreground/20"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </>
  )
}

export default function SuibSearchPreviewPaneDemo() {
  const [query, setQuery] = React.useState("payment retry")
  const [selectedId, setSelectedId] = React.useState<string>(DOCUMENTS[0].id)
  const [openedId, setOpenedId] = React.useState<string | null>(null)

  const highlightRegex = React.useMemo(() => buildHighlightRegex(query), [query])

  const results = React.useMemo(() => {
    const trimmed = query.trim()
    return DOCUMENTS.map((doc) => {
      const fullText = [doc.title, ...doc.paragraphs].join(" ")
      const matchCount = highlightRegex
        ? countMatches(fullText, highlightRegex)
        : 0
      const simpleHit =
        !trimmed ||
        fullText.toLowerCase().includes(trimmed.toLowerCase()) ||
        matchCount > 0
      return { doc, matchCount, hit: simpleHit }
    }).filter((entry) => entry.hit)
  }, [query, highlightRegex])

  const activeEntry =
    results.find((r) => r.doc.id === selectedId) ?? results[0] ?? null

  React.useEffect(() => {
    if (activeEntry && activeEntry.doc.id !== selectedId) {
      setSelectedId(activeEntry.doc.id)
    }
  }, [activeEntry, selectedId])

  const handleOpen = (docId: string) => {
    setOpenedId(docId)
    window.setTimeout(() => {
      setOpenedId((prev) => (prev === docId ? null : prev))
    }, 1800)
  }

  const handleListKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (results.length === 0) return
    const currentIdx = results.findIndex(
      (r) => r.doc.id === activeEntry?.doc.id
    )
    if (e.key === "ArrowDown") {
      e.preventDefault()
      const next = results[(currentIdx + 1) % results.length]
      setSelectedId(next.doc.id)
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      const prev = results[(currentIdx - 1 + results.length) % results.length]
      setSelectedId(prev.doc.id)
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-3 text-foreground">
      {/* Header */}
      <div>
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          Search
        </h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Preview any result in place before opening it.
        </p>
      </div>

      {/* Master-Detail Search Card */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        {/* Search Input Header */}
        <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search docs and runbooks..."
            aria-label="Search documents"
            className="min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search query"
              className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
          <span
            className="shrink-0 text-xs text-muted-foreground tabular-nums"
            aria-live="polite"
          >
            {results.length} {results.length === 1 ? "result" : "results"}
          </span>
        </div>

        {/* Split Body */}
        {results.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <p className="text-sm font-medium text-foreground">
              No matching documents for &ldquo;{query.trim()}&rdquo;
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Try a broader term or restore the default search query.
            </p>
            <button
              type="button"
              onClick={() => setQuery("payment retry")}
              className="mt-3 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
            >
              Reset to &ldquo;payment retry&rdquo;
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-[minmax(215px,40%)_1fr]">
            {/* Left Results List */}
            <div
              role="listbox"
              aria-label="Search results"
              tabIndex={0}
              onKeyDown={handleListKeyDown}
              className="divide-y divide-border/70 border-b border-border focus:outline-none sm:border-r sm:border-b-0"
            >
              {results.map(({ doc, matchCount }) => {
                const isSelected = activeEntry?.doc.id === doc.id
                return (
                  <button
                    key={doc.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => setSelectedId(doc.id)}
                    className={cn(
                      "block w-full px-4 py-3.5 text-left transition-colors",
                      isSelected
                        ? "bg-muted/70"
                        : "bg-transparent hover:bg-muted/35"
                    )}
                  >
                    <div className="text-[13px] font-semibold leading-snug text-foreground">
                      <HighlightedText
                        text={doc.title}
                        regex={highlightRegex}
                      />
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      <HighlightedText
                        text={doc.snippet}
                        regex={highlightRegex}
                      />
                    </p>
                    <div className="mt-2 text-[11px] text-muted-foreground/80 tabular-nums">
                      {doc.path}
                      {highlightRegex
                        ? ` · ${matchCount} ${
                            matchCount === 1 ? "match" : "matches"
                          }`
                        : ""}
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Right Document Preview Pane */}
            {activeEntry && (
              <div className="flex min-w-0 flex-col bg-card">
                <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold leading-snug text-foreground">
                      <HighlightedText
                        text={activeEntry.doc.title}
                        regex={highlightRegex}
                      />
                    </h3>
                    <div className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                      {activeEntry.doc.path} · {activeEntry.doc.updated}
                      {highlightRegex
                        ? ` · ${activeEntry.matchCount} ${
                            activeEntry.matchCount === 1 ? "match" : "matches"
                          }`
                        : ""}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpen(activeEntry.doc.id)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
                  >
                    {openedId === activeEntry.doc.id ? (
                      <>
                        <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>Opened</span>
                      </>
                    ) : (
                      <>
                        <ExternalLink className="size-3.5 text-muted-foreground" />
                        <span>Open</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-3.5 px-5 py-4 text-[13px] leading-relaxed text-muted-foreground">
                  {activeEntry.doc.paragraphs.map((paragraph, idx) => (
                    <p key={idx}>
                      <HighlightedText
                        text={paragraph}
                        regex={highlightRegex}
                      />
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Note */}
      <p className="text-xs text-muted-foreground">
        Matches are highlighted in the preview so you can confirm relevance
        before opening the full page.
      </p>
    </div>
  )
}
