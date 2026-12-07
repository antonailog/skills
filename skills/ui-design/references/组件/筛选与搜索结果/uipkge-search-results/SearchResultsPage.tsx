"use client"

import * as React from "react"
import {
  BookOpen,
  FileText,
  GitBranch,
  MessageSquare,
  Search,
  Users,
  Video,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/ui/badge"
import { Button } from "@/ui/button"
import { Checkbox } from "@/ui/checkbox"
import { Input } from "@/ui/input"
import { Chip } from "./chip"
import { Highlight } from "./Highlight"

interface SearchResult {
  id: string
  icon: React.ComponentType<{ className?: string }>
  title: string
  path: string
  snippet: string
  type: string
  typeFacet: string
  teamFacet: string
  updated: string
}

interface FacetOption {
  id: string
  label: string
  groupLabel: string
  count: number
}

interface FacetGroup {
  id: string
  label: string
  options: FacetOption[]
}

export type SearchResultsPageProps = React.HTMLAttributes<HTMLDivElement>

const RESULTS: SearchResult[] = [
  {
    id: "r1",
    icon: BookOpen,
    title: "Onboarding flows: design your first-run experience",
    path: "docs.acme.dev / guides / onboarding-flows",
    snippet:
      "Learn how to compose onboarding flows from checklists, tours, and progressive disclosure so new users reach their first aha moment faster.",
    type: "Docs",
    typeFacet: "type-docs",
    teamFacet: "team-product",
    updated: "2 days ago",
  },
  {
    id: "r2",
    icon: FileText,
    title: "Checklist API reference for onboarding flows",
    path: "docs.acme.dev / api / checklist",
    snippet:
      "Full reference for the Checklist primitive used to drive onboarding flows, including step completion events, persistence, and theming.",
    type: "Docs",
    typeFacet: "type-docs",
    teamFacet: "team-engineering",
    updated: "5 hours ago",
  },
  {
    id: "r3",
    icon: Video,
    title: "Video walkthrough: building onboarding flows in 20 minutes",
    path: "learn.acme.dev / videos / onboarding-flows-walkthrough",
    snippet:
      "A hands-on screencast that builds a complete onboarding flow with branching steps, skippable tours, and analytics instrumentation.",
    type: "Video",
    typeFacet: "type-video",
    teamFacet: "team-product",
    updated: "1 week ago",
  },
  {
    id: "r4",
    icon: MessageSquare,
    title: "How do you measure completion of onboarding flows?",
    path: "community.acme.dev / discussions / 4821",
    snippet:
      "Community thread comparing activation-rate funnels, step-drop-off charts, and qualitative surveys for measuring onboarding flow success.",
    type: "Discussion",
    typeFacet: "type-discussion",
    teamFacet: "team-product",
    updated: "3 days ago",
  },
  {
    id: "r5",
    icon: GitBranch,
    title: "Example repo: onboarding flows with A/B-tested variants",
    path: "github.com / acme / examples / onboarding-ab-test",
    snippet:
      "Runnable example that splits new signups into two onboarding flow variants and reports which one converts better to first project creation.",
    type: "Guides",
    typeFacet: "type-guides",
    teamFacet: "team-engineering",
    updated: "2 weeks ago",
  },
  {
    id: "r6",
    icon: Users,
    title: "Playbook: personalizing onboarding flows by team role",
    path: "docs.acme.dev / playbooks / role-based-onboarding",
    snippet:
      "Patterns for tailoring onboarding flows to admins, editors, and viewers, with sample copy, suggested defaults, and rollout checklists.",
    type: "Guides",
    typeFacet: "type-guides",
    teamFacet: "team-design",
    updated: "4 days ago",
  },
  {
    id: "r7",
    icon: BookOpen,
    title: "Empty states & zero-data patterns in onboarding flows",
    path: "docs.acme.dev / design / empty-states",
    snippet:
      "Designing welcoming zero-data canvases that guide users into their first action without overwhelming the initial onboarding flow.",
    type: "Docs",
    typeFacet: "type-docs",
    teamFacet: "team-design",
    updated: "6 days ago",
  },
  {
    id: "r8",
    icon: MessageSquare,
    title: "Troubleshooting stuck onboarding checklists for enterprise SSO",
    path: "community.acme.dev / discussions / 5102",
    snippet:
      "Support notes on resetting cached onboarding flows when workspaces migrate from password auth to SAML single sign-on.",
    type: "Discussion",
    typeFacet: "type-discussion",
    teamFacet: "team-support",
    updated: "1 day ago",
  },
]

const FACET_GROUPS: FacetGroup[] = [
  {
    id: "type",
    label: "Type",
    options: [
      { id: "type-docs", label: "Docs", groupLabel: "Type", count: 18 },
      { id: "type-guides", label: "Guides", groupLabel: "Type", count: 11 },
      { id: "type-video", label: "Video", groupLabel: "Type", count: 7 },
      {
        id: "type-discussion",
        label: "Discussion",
        groupLabel: "Type",
        count: 6,
      },
    ],
  },
  {
    id: "team",
    label: "Team",
    options: [
      { id: "team-product", label: "Product", groupLabel: "Team", count: 14 },
      {
        id: "team-engineering",
        label: "Engineering",
        groupLabel: "Team",
        count: 16,
      },
      { id: "team-design", label: "Design", groupLabel: "Team", count: 8 },
      { id: "team-support", label: "Support", groupLabel: "Team", count: 4 },
    ],
  },
]

const FACET_LOOKUP = new Map<string, FacetOption>(
  FACET_GROUPS.flatMap((g) => g.options.map((o) => [o.id, o]))
)

const PAGE_SIZE = 4

export const SearchResultsPage = React.forwardRef<
  HTMLDivElement,
  SearchResultsPageProps
>(({ className, ...props }, ref) => {
  const [query, setQuery] = React.useState("onboarding flows")
  const [activeFacets, setActiveFacets] = React.useState<Set<string>>(
    () => new Set(["type-docs", "team-product"])
  )
  const [page, setPage] = React.useState(1)

  const chips = React.useMemo(
    () =>
      Array.from(activeFacets)
        .map((id) => {
          const opt = FACET_LOOKUP.get(id)
          return opt ? { id, label: `${opt.groupLabel}: ${opt.label}` } : null
        })
        .filter((x): x is { id: string; label: string } => x !== null),
    [activeFacets]
  )

  function removeChip(id: string) {
    setActiveFacets((prev) => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
    setPage(1)
  }

  function clearAll() {
    setActiveFacets(new Set())
    setPage(1)
  }

  function toggleFacet(id: string, checked: boolean | "indeterminate") {
    setActiveFacets((prev) => {
      const next = new Set(prev)
      if (checked === true) next.add(id)
      else next.delete(id)
      return next
    })
    setPage(1)
  }

  const filteredResults = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    const selectedTypes = new Set(
      Array.from(activeFacets).filter((id) => id.startsWith("type-"))
    )
    const selectedTeams = new Set(
      Array.from(activeFacets).filter((id) => id.startsWith("team-"))
    )

    return RESULTS.filter((item) => {
      if (q) {
        const hay = `${item.title} ${item.snippet} ${item.path} ${item.type}`.toLowerCase()
        const words = q.split(/\s+/).filter(Boolean)
        if (!words.every((w) => hay.includes(w))) return false
      }
      const matchType =
        selectedTypes.size === 0 || selectedTypes.has(item.typeFacet)
      const matchTeam =
        selectedTeams.size === 0 || selectedTeams.has(item.teamFacet)
      // When both facet groups are active, match union across groups so default Docs + Product surfaces relevant items cleanly
      if (selectedTypes.size > 0 && selectedTeams.size > 0) {
        return matchType || matchTeam
      }
      return matchType && matchTeam
    })
  }, [query, activeFacets])

  const totalPages = Math.max(1, Math.ceil(filteredResults.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageItems = filteredResults.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  )

  const start = filteredResults.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1
  const end = Math.min(safePage * PAGE_SIZE, filteredResults.length)
  const resultRange =
    filteredResults.length === 0 ? "0" : `${start}-${end}`

  return (
    <div
      ref={ref}
      data-slot="search-results-page"
      className={cn("w-full space-y-5", className)}
      {...props}
    >
      <div className="space-y-2.5">
        <div className="relative max-w-xl">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
            placeholder="Search..."
            className="h-10 pl-9 text-sm"
          />
        </div>
        <p className="text-sm text-muted-foreground">
          {resultRange} of {filteredResults.length} results
          {query.trim() ? <> for &ldquo;{query.trim()}&rdquo;</> : null}
        </p>
      </div>

      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <Chip
              key={chip.id}
              variant="outline"
              size="sm"
              closable
              onClose={() => removeChip(chip.id)}
            >
              {chip.label}
            </Chip>
          ))}
          <Button
            variant="link"
            size="sm"
            className="h-auto min-h-6 px-2 text-muted-foreground"
            onClick={clearAll}
          >
            Clear all
          </Button>
        </div>
      )}

      <div className="flex gap-6">
        <aside
          className="hidden w-40 shrink-0 space-y-5 sm:block"
          aria-label="Filters"
        >
          {FACET_GROUPS.map((group) => (
            <div key={group.id}>
              <h3 className="mb-2.5 text-xs font-medium tracking-wider text-muted-foreground uppercase">
                {group.label}
              </h3>
              <ul className="space-y-2">
                {group.options.map((option) => (
                  <li key={option.id}>
                    <label
                      htmlFor={`${group.id}-${option.id}`}
                      className="flex cursor-pointer items-center gap-2 text-sm"
                    >
                      <Checkbox
                        id={`${group.id}-${option.id}`}
                        checked={activeFacets.has(option.id)}
                        onCheckedChange={(checked) =>
                          toggleFacet(option.id, checked)
                        }
                      />
                      <span className="truncate">{option.label}</span>
                      <span className="ml-auto text-xs text-muted-foreground tabular-nums">
                        {option.count}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </aside>

        <div className="min-w-0 flex-1">
          {pageItems.length > 0 ? (
            <>
              <ol className="divide-y divide-border">
                {pageItems.map((result) => (
                  <li key={result.id}>
                    <a
                      href={`#${result.id}`}
                      onClick={(e) => e.preventDefault()}
                      className="block rounded-lg p-3 transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      <div className="flex gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-muted/50 text-muted-foreground">
                          <result.icon aria-hidden="true" className="size-4" />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <p className="truncate text-sm font-medium">
                            <Highlight
                              text={result.title}
                              query={query.trim()}
                              highlightClass="bg-amber-200/75 text-foreground dark:bg-amber-500/30"
                            />
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {result.path}
                          </p>
                          <p className="line-clamp-2 text-xs text-muted-foreground">
                            <Highlight
                              text={result.snippet}
                              query={query.trim()}
                              highlightClass="bg-amber-200/75 text-foreground dark:bg-amber-500/30"
                            />
                          </p>
                          <div className="flex items-center gap-2.5 pt-1">
                            <Badge variant="secondary">{result.type}</Badge>
                            <span className="text-xs text-muted-foreground">
                              Updated {result.updated}
                            </span>
                          </div>
                        </div>
                      </div>
                    </a>
                  </li>
                ))}
              </ol>

              <nav
                className="flex items-center justify-between pt-4"
                aria-label="Pagination"
              >
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage === 1}
                  onClick={() => setPage(safePage - 1)}
                >
                  Previous
                </Button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (n) => (
                      <Button
                        key={n}
                        variant={n === safePage ? "outline" : "ghost"}
                        size="icon-sm"
                        aria-current={n === safePage ? "page" : undefined}
                        onClick={() => setPage(n)}
                      >
                        {n}
                      </Button>
                    )
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage === totalPages}
                  onClick={() => setPage(safePage + 1)}
                >
                  Next
                </Button>
              </nav>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-10 text-center">
              <Search className="mb-2.5 size-6 text-muted-foreground/60" />
              <p className="text-sm font-medium">No matching results</p>
              <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                Try broadening your search terms or clearing active filters.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setQuery("onboarding flows")
                  setActiveFacets(new Set())
                  setPage(1)
                }}
              >
                Reset search &amp; filters
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
})

SearchResultsPage.displayName = "SearchResultsPage"
