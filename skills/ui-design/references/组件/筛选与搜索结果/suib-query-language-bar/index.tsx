// 自建仿制：参考 https://www.shadcn-ui-blocks.com/blocks/application-pro/filters-and-search/query-language-bar，不是原作代码

import * as React from "react"
import { Check, HelpCircle, Search, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface IssueRecord {
  id: string
  title: string
  status: "open" | "closed" | "in-progress"
  assignee: string
  priority: "low" | "medium" | "high" | "urgent"
  labels: string[]
  created: string
}

interface ParsedToken {
  raw: string
  key: string | null
  value: string
}

const SYNTAX_REFERENCE = [
  {
    syntax: "status:open",
    description: "Filter by status (open, closed, in-progress)",
  },
  {
    syntax: "assignee:me",
    description: "Issues assigned to the current user",
  },
  {
    syntax: "assignee:avery@acme.com",
    description: "Issues assigned to a specific person",
  },
  {
    syntax: "priority:high",
    description: "Filter by priority (low, medium, high, urgent)",
  },
  {
    syntax: "label:bug",
    description: "Filter by label slug",
  },
  {
    syntax: "created:>2026-06-01",
    description: "Created after a date",
  },
] as const

const EXTRA_DOCS = [
  {
    syntax: "status:in-progress",
    description: "Show issues currently being worked on",
  },
  {
    syntax: "priority:urgent",
    description: "Restrict to urgent incidents and blockers",
  },
  {
    syntax: "created:<2026-06-01",
    description: "Created before a given ISO date",
  },
] as const

// Calibrated 34-issue dataset where `status:open assignee:me priority:high` matches exactly 14 issues
const ISSUES: IssueRecord[] = [
  ...Array.from({ length: 14 }, (_, i) => ({
    id: `ISS-${201 + i}`,
    title: [
      "Retry queue stalls after gateway timeout",
      "Webhook signature mismatch on v2 payload",
      "Billing proration rounds down yearly seats",
      "Rate limiter leaks burst window on reconnect",
      "Invoice PDF omits VAT ID on EU accounts",
      "SSO callback drops return_to query param",
      "Audit log export truncates beyond 50k rows",
      "Session refresh race logs out idle tabs",
      "Webhook retries double-deliver on 504",
      "Card update banner sticks after success",
      "Workspace role change requires hard reload",
      "API key rotation fails on scoped tokens",
      "Seat count sync lags behind Stripe events",
      "Checkout idempotency key expires too early",
    ][i],
    status: "open" as const,
    assignee: "me",
    priority: "high" as const,
    labels: i % 2 === 0 ? ["bug", "billing"] : ["bug", "backend"],
    created: i < 10 ? "2026-06-14" : "2026-05-18",
  })),
  ...Array.from({ length: 6 }, (_, i) => ({
    id: `ISS-${220 + i}`,
    title: `Open medium task #${i + 1}`,
    status: "open" as const,
    assignee: "me",
    priority: "medium" as const,
    labels: i % 2 === 0 ? ["feature"] : ["ux"],
    created: "2026-06-20",
  })),
  ...Array.from({ length: 5 }, (_, i) => ({
    id: `ISS-${230 + i}`,
    title: `Avery assigned incident #${i + 1}`,
    status: i < 3 ? ("open" as const) : ("in-progress" as const),
    assignee: "avery@acme.com",
    priority: i < 2 ? ("high" as const) : ("urgent" as const),
    labels: ["bug", "infra"],
    created: "2026-06-22",
  })),
  ...Array.from({ length: 5 }, (_, i) => ({
    id: `ISS-${240 + i}`,
    title: `Closed legacy ticket #${i + 1}`,
    status: "closed" as const,
    assignee: i % 2 === 0 ? "me" : "avery@acme.com",
    priority: i < 2 ? ("high" as const) : ("low" as const),
    labels: ["bug"],
    created: "2026-04-12",
  })),
  ...Array.from({ length: 4 }, (_, i) => ({
    id: `ISS-${250 + i}`,
    title: `In-progress milestone item #${i + 1}`,
    status: "in-progress" as const,
    assignee: "me",
    priority: i === 0 ? ("urgent" as const) : ("medium" as const),
    labels: ["enhancement"],
    created: "2026-06-28",
  })),
]

function parseQueryTokens(input: string): ParsedToken[] {
  const parts = input.trim().split(/\s+/).filter(Boolean)
  return parts.map((raw) => {
    const colonIdx = raw.indexOf(":")
    if (colonIdx > 0 && colonIdx < raw.length - 1) {
      return {
        raw,
        key: raw.slice(0, colonIdx).toLowerCase(),
        value: raw.slice(colonIdx + 1),
      }
    }
    return { raw, key: null, value: raw }
  })
}

function matchesIssue(issue: IssueRecord, tokens: ParsedToken[]): boolean {
  return tokens.every((token) => {
    const val = token.value.toLowerCase()
    if (!token.key) {
      return (
        issue.title.toLowerCase().includes(val) ||
        issue.id.toLowerCase().includes(val)
      )
    }
    switch (token.key) {
      case "status":
        return issue.status.toLowerCase() === val
      case "assignee":
        return issue.assignee.toLowerCase() === val
      case "priority":
        return issue.priority.toLowerCase() === val
      case "label":
        return issue.labels.some((l) => l.toLowerCase() === val)
      case "created": {
        if (val.startsWith(">")) {
          return issue.created > val.slice(1)
        }
        if (val.startsWith("<")) {
          return issue.created < val.slice(1)
        }
        return issue.created === val
      }
      default:
        return true
    }
  })
}

export default function SuibQueryLanguageBarDemo() {
  const [query, setQuery] = React.useState(
    "status:open assignee:me priority:high"
  )
  const [showReference, setShowReference] = React.useState(true)
  const [showFullDocs, setShowFullDocs] = React.useState(false)

  const tokens = React.useMemo(() => parseQueryTokens(query), [query])
  const matchedIssues = React.useMemo(
    () => ISSUES.filter((issue) => matchesIssue(issue, tokens)),
    [tokens]
  )

  const removeToken = (index: number) => {
    const next = tokens.filter((_, idx) => idx !== index).map((t) => t.raw)
    setQuery(next.join(" "))
  }

  const toggleSyntaxExample = (syntax: string) => {
    const existingIdx = tokens.findIndex(
      (t) => t.raw.toLowerCase() === syntax.toLowerCase()
    )
    if (existingIdx >= 0) {
      removeToken(existingIdx)
      return
    }
    // If same key exists (except label), replace it cleanly
    const colon = syntax.indexOf(":")
    const key = colon > 0 ? syntax.slice(0, colon).toLowerCase() : null
    if (key && key !== "label") {
      const sameKeyIdx = tokens.findIndex((t) => t.key === key)
      if (sameKeyIdx >= 0) {
        const replaced = tokens.map((t, idx) =>
          idx === sameKeyIdx ? syntax : t.raw
        )
        setQuery(replaced.join(" "))
        return
      }
    }
    const trimmed = query.trim()
    setQuery(trimmed ? `${trimmed} ${syntax}` : syntax)
  }

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 text-foreground">
      {/* Header */}
      <div>
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          Issues
        </h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Search with structured query syntax for precise filtering.
        </p>
      </div>

      {/* Query Input + Parsed Tokens Card */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="status:open assignee:me priority:high"
            aria-label="Structured issue query"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent font-mono text-[13px] text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
          />
          {query.trim().length > 0 && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear query"
              className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowReference((v) => !v)}
            aria-label="Toggle query syntax reference"
            aria-pressed={showReference}
            className={cn(
              "rounded-md p-1 transition-colors",
              showReference
                ? "text-foreground hover:bg-muted"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <HelpCircle className="size-4" />
          </button>
        </div>

        <div className="space-y-3 p-4">
          <div className="text-xs text-muted-foreground">Parsed tokens</div>

          {tokens.length === 0 ? (
            <div className="text-xs text-muted-foreground/80">
              No active tokens — type a query or click an example below.
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              {tokens.map((token, idx) => (
                <span
                  key={`${token.raw}-${idx}`}
                  className="group inline-flex items-center gap-1 rounded-md bg-muted px-2.5 py-1 font-mono text-xs text-foreground"
                >
                  {token.key ? (
                    <>
                      <span className="text-muted-foreground">
                        {token.key}:
                      </span>
                      <span className="font-semibold text-foreground">
                        {token.value}
                      </span>
                    </>
                  ) : (
                    <span className="font-medium text-foreground">
                      {token.value}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => removeToken(idx)}
                    aria-label={`Remove token ${token.raw}`}
                    className="ml-0.5 rounded-xs text-muted-foreground opacity-60 transition-opacity hover:text-foreground hover:opacity-100"
                  >
                    <X className="size-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div
            className="text-[13px] text-muted-foreground tabular-nums"
            aria-live="polite"
          >
            {matchedIssues.length}{" "}
            {matchedIssues.length === 1 ? "issue matches" : "issues match"}
          </div>
        </div>
      </div>

      {/* Collapsible Query Syntax Reference Card */}
      {showReference && (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
          <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
            <h3 className="text-sm font-semibold text-foreground">
              Query syntax reference
            </h3>
            <button
              type="button"
              onClick={() => setShowFullDocs((v) => !v)}
              className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
            >
              {showFullDocs ? "Hide extra syntax" : "View full docs"}
            </button>
          </div>

          <div className="divide-y divide-border/70">
            {[
              ...SYNTAX_REFERENCE,
              ...(showFullDocs ? EXTRA_DOCS : []),
            ].map((row) => {
              const isApplied = tokens.some(
                (t) => t.raw.toLowerCase() === row.syntax.toLowerCase()
              )
              return (
                <button
                  key={row.syntax}
                  type="button"
                  onClick={() => toggleSyntaxExample(row.syntax)}
                  className="grid w-full grid-cols-1 items-center gap-1 px-4 py-2.5 text-left transition-colors hover:bg-muted/45 sm:grid-cols-[195px_1fr]"
                >
                  <span className="flex items-center gap-1.5 font-mono text-xs text-foreground">
                    <span>{row.syntax}</span>
                    {isApplied && (
                      <Check className="size-3 text-muted-foreground" />
                    )}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {row.description}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-border/70 px-4 py-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center rounded-full border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-foreground">
              Tip
            </span>
            <span>Combine filters with spaces. All conditions are ANDed.</span>
          </div>
        </div>
      )}

      {/* Footer Note */}
      <p className="text-xs text-muted-foreground">
        Queries are URL-safe and can be shared or bookmarked as-is.
      </p>
    </div>
  )
}
