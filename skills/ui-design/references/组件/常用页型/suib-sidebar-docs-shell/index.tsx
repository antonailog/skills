// 自建仿制：参考 https://www.shadcn-ui-blocks.com/blocks/modern-saas/docs-pages/sidebar-docs-shell，不是原作代码
// 布局类迷你应用框（1500×560）：现代 SaaS 三栏文档壳（左 ⌘K 搜索框 + 5 组等宽标签树、中面包屑/终端可复制块/Callout/上下篇、右吸顶目录与反馈），附桌面 / 窄屏抽屉切换。
import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import { Check, Info, Menu, Search, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { VariantTabs } from "@/lib/variant-tabs"

interface DocSection {
  id: string
  heading: string
  body: string
  code?: { label?: string; content: string }
  callout?: string
  afterText?: string
  links?: { label: string; targetId: string }[]
}

interface DocPage {
  id: string
  group: string
  breadcrumbGroup: string
  title: string
  lead: string
  updated: string
  readTime: string
  sections: DocSection[]
}

const DOC_GROUPS = [
  {
    label: "GETTING STARTED",
    items: ["quickstart", "installation", "invite-team", "connect-tools"],
  },
  {
    label: "PLANNING",
    items: ["roadmaps", "cycles", "specs"],
  },
  {
    label: "RELEASES",
    items: ["cut-release", "rollouts", "rollbacks"],
  },
  {
    label: "MONITORS",
    items: ["health-signals", "error-budgets", "alert-routing"],
  },
  {
    label: "API",
    items: ["authentication", "webhooks", "events"],
  },
] as const

const DOC_PAGES: Record<string, DocPage> = {
  quickstart: {
    id: "quickstart",
    group: "GETTING STARTED",
    breadcrumbGroup: "Getting started",
    title: "Quickstart",
    lead: "Get Keel running against your first repository in about five minutes. You will install the CLI, connect a repo, and cut your first release with health signals attached.",
    updated: "UPDATED JUL 18, 2026",
    readTime: "5 MIN READ",
    sections: [
      {
        id: "install-cli",
        heading: "Install the CLI",
        body: "The CLI is the fastest way to wire Keel into an existing project. It works on macOS, Linux, and Windows, and it never needs root.",
        code: {
          label: "TERMINAL",
          content: "curl -fsSL https://keel.app/install.sh | sh\nkeel login",
        },
        callout:
          "The CLI stores its token in your system keychain, never in a file on disk. Rotating the token from the workspace settings signs out every device at once.",
      },
      {
        id: "connect-repository",
        heading: "Connect a repository",
        body: "Run init inside the repo you ship most often. Keel reads your default branch, finds your deploy workflow, and proposes a release setup you can edit before anything goes live.",
        code: {
          label: "TERMINAL",
          content: "keel init\nkeel connect github\nkeel release cut v0.1.0",
        },
        afterText:
          "That is the whole loop. The release appears in your workspace with its own health signals, and every teammate can watch the rollout from the Releases view.",
      },
      {
        id: "cut-first-release",
        heading: "Cut your first release",
        body: "Each release bundles commits, linked specs, and live error-budget checks into a single verifiable timeline. Promote to production only after canary monitors stay green.",
        code: {
          label: "TERMINAL",
          content: "keel release promote v0.1.0 --stage production --verify",
        },
      },
      {
        id: "next-steps",
        heading: "Next steps",
        body: "Now that your first repository is wired up, explore deeper rollout controls and live telemetry rules.",
        links: [
          { label: "Installation options & Homebrew", targetId: "installation" },
          { label: "Configure Health signals", targetId: "health-signals" },
          { label: "Set up Webhook events", targetId: "webhooks" },
        ],
      },
    ],
  },
  installation: {
    id: "installation",
    group: "GETTING STARTED",
    breadcrumbGroup: "Getting started",
    title: "Installation",
    lead: "Install the Keel CLI via Homebrew, npm, or a standalone binary for CI runners and container images.",
    updated: "UPDATED JUL 15, 2026",
    readTime: "4 MIN READ",
    sections: [
      {
        id: "homebrew",
        heading: "Install with Homebrew",
        body: "On macOS and Linux, Homebrew keeps the CLI updated alongside your other developer tools.",
        code: { label: "TERMINAL", content: "brew install keel-hq/tap/keel\nkeel --version" },
      },
      {
        id: "ci-runner",
        heading: "CI & ephemeral runners",
        body: "Pass a scoped workspace token through KEEL_TOKEN so GitHub Actions or Buildkite can cut releases headlessly.",
        code: {
          label: "TERMINAL",
          content: "export KEEL_TOKEN=\"$SECRETS_KEEL_TOKEN\"\nkeel release cut --ci",
        },
        callout:
          "CI tokens are restricted to release creation and status checks. They cannot alter workspace billing or invite members.",
      },
    ],
  },
  "invite-team": {
    id: "invite-team",
    group: "GETTING STARTED",
    breadcrumbGroup: "Getting started",
    title: "Invite your team",
    lead: "Add engineers, release managers, and on-call reviewers with role-based permissions and SSO enforcement.",
    updated: "UPDATED JUL 12, 2026",
    readTime: "3 MIN READ",
    sections: [
      {
        id: "workspace-roles",
        heading: "Workspace roles",
        body: "Keel ships with three built-in roles: Owner, Maintainer, and Observer. Maintainers can promote releases and pause rollouts without managing billing.",
      },
      {
        id: "cli-invite",
        heading: "Invite from the CLI",
        body: "Send batch invitations directly from your terminal or sync groups automatically with SAML SCIM.",
        code: {
          label: "TERMINAL",
          content: "keel members invite maya@acme.dev sam@acme.dev --role maintainer",
        },
      },
    ],
  },
  "connect-tools": {
    id: "connect-tools",
    group: "GETTING STARTED",
    breadcrumbGroup: "Getting started",
    title: "Connect tools",
    lead: "Link GitHub, Linear, Slack, and Datadog so every release timeline captures commits, specs, and live latency automatically.",
    updated: "UPDATED JUL 10, 2026",
    readTime: "4 MIN READ",
    sections: [
      {
        id: "github-app",
        heading: "GitHub integration",
        body: "Install the Keel GitHub App on selected repositories to sync PR metadata, commit SHAs, and deployment statuses.",
        code: { label: "TERMINAL", content: "keel connect github --repo acme/web-app" },
      },
      {
        id: "slack-digest",
        heading: "Slack notifications",
        body: "Route rollout milestones and rollback alerts to a dedicated #releases channel with interactive approve buttons.",
        callout:
          "Slack threads update in place as a release moves from canary to 100%, keeping channel noise low.",
      },
    ],
  },
  roadmaps: {
    id: "roadmaps",
    group: "PLANNING",
    breadcrumbGroup: "Planning",
    title: "Roadmaps",
    lead: "Map quarterly milestones directly to live release trains so leadership always sees real delivery progress.",
    updated: "UPDATED JUL 08, 2026",
    readTime: "4 MIN READ",
    sections: [
      {
        id: "milestone-linking",
        heading: "Link milestones to releases",
        body: "Attach specs and target dates to roadmap tracks. As releases ship, milestone completion recalculates from merged work automatically.",
      },
      {
        id: "export-view",
        heading: "Share read-only snapshots",
        body: "Generate a clean milestone summary link for stakeholders without requiring a workspace seat.",
        code: { label: "TERMINAL", content: "keel roadmap share q3-core --expires 14d" },
      },
    ],
  },
  cycles: {
    id: "cycles",
    group: "PLANNING",
    breadcrumbGroup: "Planning",
    title: "Cycles",
    lead: "Run focused one- or two-week shipping cycles with automatic rollover tracking and scope creep indicators.",
    updated: "UPDATED JUL 06, 2026",
    readTime: "3 MIN READ",
    sections: [
      {
        id: "cadence",
        heading: "Configure cycle cadence",
        body: "Set a recurring schedule per team. Unfinished specs roll forward automatically while completed items link to the release tag that shipped them.",
      },
    ],
  },
  specs: {
    id: "specs",
    group: "PLANNING",
    breadcrumbGroup: "Planning",
    title: "Specs",
    lead: "Keep lightweight technical specs next to the pull requests and rollout gates that implement them.",
    updated: "UPDATED JUL 04, 2026",
    readTime: "4 MIN READ",
    sections: [
      {
        id: "spec-frontmatter",
        heading: "Track specs in Git",
        body: "Commit Markdown specs inside docs/specs/ and Keel indexes their status, owner, and linked releases automatically.",
        code: { label: "TERMINAL", content: "keel spec new \"Zero-downtime queue migration\"" },
      },
    ],
  },
  "cut-release": {
    id: "cut-release",
    group: "RELEASES",
    breadcrumbGroup: "Releases",
    title: "Cut a release",
    lead: "Create reproducible release candidates with auto-generated changelogs and pre-flight verification checks.",
    updated: "UPDATED JUL 17, 2026",
    readTime: "5 MIN READ",
    sections: [
      {
        id: "create-tag",
        heading: "Generate a candidate",
        body: "Keel computes the diff since your last production tag and drafts categorized release notes.",
        code: { label: "TERMINAL", content: "keel release cut v1.4.0 --notes auto" },
      },
      {
        id: "preflight",
        heading: "Pre-flight gates",
        body: "Require green CI checks, clean schema migrations, and zero open P0 incidents before a release can advance.",
        callout:
          "Emergency hotfixes can pass --bypass-gate with an audit reason that is logged permanently to the release timeline.",
      },
    ],
  },
  rollouts: {
    id: "rollouts",
    group: "RELEASES",
    breadcrumbGroup: "Releases",
    title: "Rollouts",
    lead: "Ramp traffic progressively from 5% canary to 100% while watching latency and error rates in real time.",
    updated: "UPDATED JUL 16, 2026",
    readTime: "4 MIN READ",
    sections: [
      {
        id: "stages",
        heading: "Progressive stages",
        body: "Define stage percentages and soak durations in keel.yaml so promotions pause automatically if a health signal degrades.",
        code: { label: "TERMINAL", content: "keel rollout watch v1.4.0" },
      },
    ],
  },
  rollbacks: {
    id: "rollbacks",
    group: "RELEASES",
    breadcrumbGroup: "Releases",
    title: "Rollbacks",
    lead: "Revert a degraded deployment to the last known-good build in under ten seconds, manually or via monitor rules.",
    updated: "UPDATED JUL 14, 2026",
    readTime: "3 MIN READ",
    sections: [
      {
        id: "instant-revert",
        heading: "One-command rollback",
        body: "Trigger an immediate traffic shift back to the previous verified artifact without re-running CI.",
        code: { label: "TERMINAL", content: "keel release rollback v1.4.0 --reason \"p99 spike\"" },
      },
    ],
  },
  "health-signals": {
    id: "health-signals",
    group: "MONITORS",
    breadcrumbGroup: "Monitors",
    title: "Health signals",
    lead: "Attach p95 latency, 5xx rate, and saturation metrics directly to every release card.",
    updated: "UPDATED JUL 15, 2026",
    readTime: "4 MIN READ",
    sections: [
      {
        id: "define-signals",
        heading: "Define signal thresholds",
        body: "Connect Prometheus, Datadog, or OpenTelemetry queries as first-class release checks.",
        code: { label: "TERMINAL", content: "keel monitor add --metric http_5xx_rate --max 0.5%" },
      },
    ],
  },
  "error-budgets": {
    id: "error-budgets",
    group: "MONITORS",
    breadcrumbGroup: "Monitors",
    title: "Error budgets",
    lead: "Track 28-day SLO burn rates and automatically tighten rollout gates when reliability headroom runs low.",
    updated: "UPDATED JUL 11, 2026",
    readTime: "4 MIN READ",
    sections: [
      {
        id: "burn-policy",
        heading: "Burn-rate policies",
        body: "When remaining budget falls below 20%, Keel switches rollouts from auto-promote to manual sign-off.",
      },
    ],
  },
  "alert-routing": {
    id: "alert-routing",
    group: "MONITORS",
    breadcrumbGroup: "Monitors",
    title: "Alert routing",
    lead: "Route regression alerts directly to the author of the active rollout before paging the broader rotation.",
    updated: "UPDATED JUL 09, 2026",
    readTime: "3 MIN READ",
    sections: [
      {
        id: "owner-first",
        heading: "Author-first escalation",
        body: "Keel notifies the release captain first for five minutes, then escalates to PagerDuty or Opsgenie if unacknowledged.",
      },
    ],
  },
  authentication: {
    id: "authentication",
    group: "API",
    breadcrumbGroup: "API",
    title: "Authentication",
    lead: "Authenticate REST and GraphQL requests with workspace bearer tokens scoped to minimum permissions.",
    updated: "UPDATED JUL 18, 2026",
    readTime: "3 MIN READ",
    sections: [
      {
        id: "bearer-header",
        heading: "Bearer token header",
        body: "Send your token in the Authorization header over HTTPS. Tokens support automatic expiry and instant revocation.",
        code: {
          label: "TERMINAL",
          content: "curl -H \"Authorization: Bearer $KEEL_TOKEN\" \\\n  https://api.keel.app/v1/releases",
        },
      },
    ],
  },
  webhooks: {
    id: "webhooks",
    group: "API",
    breadcrumbGroup: "API",
    title: "Webhooks",
    lead: "Subscribe external services to signed release lifecycle events with exponential retry delivery.",
    updated: "UPDATED JUL 16, 2026",
    readTime: "4 MIN READ",
    sections: [
      {
        id: "verify-signature",
        heading: "Verify HMAC signatures",
        body: "Every payload includes an X-Keel-Signature-256 header computed with your endpoint signing secret.",
        code: {
          label: "TERMINAL",
          content: "keel webhooks listen --forward-to http://localhost:4000/keel",
        },
      },
    ],
  },
  events: {
    id: "events",
    group: "API",
    breadcrumbGroup: "API",
    title: "Events",
    lead: "Inspect the structured event schema emitted for releases, rollouts, monitor transitions, and audit logs.",
    updated: "UPDATED JUL 13, 2026",
    readTime: "3 MIN READ",
    sections: [
      {
        id: "event-types",
        heading: "Core event types",
        body: "Common topics include release.created, rollout.stage_promoted, monitor.degraded, and release.rolled_back.",
      },
    ],
  },
}

const ORDERED_IDS: string[] = DOC_GROUPS.flatMap((g) => [...g.items])

const VIEWPORT_TABS = [
  { key: "desktop", label: "桌面三栏" },
  { key: "mobile", label: "窄屏抽屉" },
] as const

function TerminalBlock({
  label = "TERMINAL",
  content,
}: {
  label?: string
  content: string
}) {
  const [copied, setCopied] = React.useState(false)

  const handleCopy = () => {
    navigator.clipboard?.writeText(content).catch(() => {})
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-border/80 bg-background">
      <div className="flex items-center justify-between border-b border-border/70 px-4 py-2">
        <span className="font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">
          {label}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[12px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          {copied ? (
            <>
              <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
              <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
            </>
          ) : (
            <span>Copy</span>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-relaxed text-foreground">
        <code>{content}</code>
      </pre>
    </div>
  )
}

export default function SuibSidebarDocsShellDemo() {
  const [viewport, setViewport] = React.useState<"desktop" | "mobile">("desktop")
  const [activeDocId, setActiveDocId] = React.useState<string>("quickstart")
  const [activeHeadingId, setActiveHeadingId] = React.useState<string>("install-cli")
  const [searchOpen, setSearchOpen] = React.useState(false)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [mobileDrawerOpen, setMobileDrawerOpen] = React.useState(false)
  const [helpfulByDoc, setHelpfulByDoc] = React.useState<Record<string, "yes" | "no">>({})
  const articleScrollRef = React.useRef<HTMLDivElement>(null)
  const headingRefs = React.useRef<Record<string, HTMLElement | null>>({})

  const currentDoc = DOC_PAGES[activeDocId] ?? DOC_PAGES.quickstart
  const currentIdx = ORDERED_IDS.indexOf(currentDoc.id)
  const prevDoc = currentIdx > 0 ? DOC_PAGES[ORDERED_IDS[currentIdx - 1]] : null
  const nextDoc =
    currentIdx >= 0 && currentIdx < ORDERED_IDS.length - 1
      ? DOC_PAGES[ORDERED_IDS[currentIdx + 1]]
      : null

  const selectDoc = (docId: string, headingId?: string) => {
    setActiveDocId(docId)
    setMobileDrawerOpen(false)
    setSearchOpen(false)
    setSearchQuery("")
    const targetDoc = DOC_PAGES[docId]
    const firstHeading = headingId ?? targetDoc?.sections[0]?.id ?? ""
    setActiveHeadingId(firstHeading)
    window.requestAnimationFrame(() => {
      if (headingId && headingRefs.current[headingId]) {
        headingRefs.current[headingId]?.scrollIntoView({ behavior: "smooth", block: "start" })
      } else {
        articleScrollRef.current?.scrollTo({ top: 0 })
      }
    })
  }

  const handleArticleScroll = () => {
    const container = articleScrollRef.current
    if (!container) return
    const containerTop = container.getBoundingClientRect().top
    let current = currentDoc.sections[0]?.id ?? ""
    for (const sec of currentDoc.sections) {
      const el = headingRefs.current[sec.id]
      if (el) {
        const offset = el.getBoundingClientRect().top - containerTop
        if (offset <= 88) {
          current = sec.id
        }
      }
    }
    setActiveHeadingId(current)
  }

  const searchResults = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const all = ORDERED_IDS.map((id) => DOC_PAGES[id])
    if (!q) return all.slice(0, 7)
    return all.filter(
      (doc) =>
        doc.title.toLowerCase().includes(q) ||
        doc.lead.toLowerCase().includes(q) ||
        doc.breadcrumbGroup.toLowerCase().includes(q) ||
        doc.sections.some(
          (s) => s.heading.toLowerCase().includes(q) || s.body.toLowerCase().includes(q)
        )
    )
  }, [searchQuery])

  const renderSidebarNav = () => (
    <div className="flex h-full flex-col">
      {/* Search docs trigger */}
      <button
        type="button"
        onClick={() => setSearchOpen(true)}
        className="flex h-[36px] w-full cursor-pointer items-center justify-between rounded-lg border border-border/90 bg-background px-3 text-[13px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
      >
        <span className="flex items-center gap-2">
          <Search className="size-3.5" />
          <span>Search docs</span>
        </span>
        <kbd className="rounded border border-border bg-muted/60 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
          ⌘K
        </kbd>
      </button>

      {/* Monospace grouped navigation */}
      <nav className="mt-6 flex-1 space-y-6 overflow-y-auto pr-1" aria-label="Documentation">
        {DOC_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="mb-2 px-3 font-mono text-[10.5px] tracking-[0.08em] text-muted-foreground/85 uppercase">
              {group.label}
            </div>
            <ul className="space-y-0.5">
              {group.items.map((docId) => {
                const doc = DOC_PAGES[docId]
                const isActive = docId === currentDoc.id
                return (
                  <li key={docId}>
                    <button
                      type="button"
                      onClick={() => selectDoc(docId)}
                      className={cn(
                        "w-full cursor-pointer rounded-lg px-3 py-1.5 text-left text-[13.5px] transition-colors",
                        isActive
                          ? "border border-border/80 bg-muted/55 font-medium text-foreground"
                          : "border border-transparent text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                      )}
                    >
                      {doc.title}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  )

  const helpfulVote = helpfulByDoc[currentDoc.id]

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <VariantTabs
          items={VIEWPORT_TABS}
          value={viewport}
          onChange={(k) => {
            setViewport(k as "desktop" | "mobile")
            setMobileDrawerOpen(false)
          }}
        />
        <span className="text-xs text-muted-foreground">
          支持左侧目录切换、Search docs 检索、终端 Copy、右侧滚动定位与页尾反馈
        </span>
      </div>

      <div
        className={cn(
          "relative mx-auto flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground transition-[max-width] duration-200",
          viewport === "mobile" ? "max-w-[430px]" : "max-w-full"
        )}
      >
        {/* Mobile top bar */}
        {viewport === "mobile" && (
          <div className="flex h-12 shrink-0 items-center justify-between border-b border-border/80 px-4">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-[13px] font-medium text-foreground hover:bg-muted"
            >
              <Menu className="size-4" />
              <span>Menu</span>
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search docs"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-[12px] text-muted-foreground hover:text-foreground"
            >
              <Search className="size-3.5" />
              <span>Search</span>
            </button>
          </div>
        )}

        <div className="mx-auto flex min-h-0 w-full max-w-[1260px] flex-1">
          {/* Left Sidebar (Desktop) */}
          {viewport === "desktop" && (
            <aside className="h-full w-[256px] shrink-0 px-6 py-7">
              {renderSidebarNav()}
            </aside>
          )}

          {/* Center Article Reader */}
          <main
            ref={articleScrollRef}
            onScroll={handleArticleScroll}
            className={cn(
              "min-w-0 flex-1 overflow-y-auto py-7",
              viewport === "mobile" ? "px-5" : "px-8 lg:px-14"
            )}
          >
            <article className="mx-auto max-w-[660px] pb-10">
              {/* Breadcrumb */}
              <div className="flex items-center gap-2 text-[13px]">
                <span className="text-muted-foreground">Docs</span>
                <span className="text-muted-foreground/60">/</span>
                <span className="font-medium text-foreground">{currentDoc.breadcrumbGroup}</span>
              </div>

              {/* Title & lead */}
              <h1 className="mt-3 text-[34px] font-bold tracking-tight text-foreground leading-[1.15]">
                {currentDoc.title}
              </h1>
              <p className="mt-3 text-[15.5px] leading-[1.65] text-muted-foreground">
                {currentDoc.lead}
              </p>

              {/* Monospace metadata */}
              <div className="mt-4 font-mono text-[11px] tracking-[0.06em] text-muted-foreground/85 uppercase">
                {currentDoc.updated} · {currentDoc.readTime}
              </div>

              {/* Sections */}
              <div className="mt-9 space-y-10">
                {currentDoc.sections.map((sec) => (
                  <section
                    key={sec.id}
                    ref={(el) => {
                      headingRefs.current[sec.id] = el
                    }}
                    className="scroll-mt-6"
                  >
                    <h2 className="text-[20px] font-semibold tracking-tight text-foreground">
                      {sec.heading}
                    </h2>
                    <p className="mt-2.5 text-[14.5px] leading-[1.7] text-muted-foreground">
                      {sec.body}
                    </p>

                    {sec.code && (
                      <TerminalBlock label={sec.code.label} content={sec.code.content} />
                    )}

                    {sec.callout && (
                      <div className="mt-4 flex items-start gap-3 rounded-xl border border-border/80 bg-background px-4.5 py-4 text-[13.5px] leading-relaxed text-muted-foreground">
                        <Info className="mt-0.5 size-4 shrink-0 text-foreground/75" />
                        <p>{sec.callout}</p>
                      </div>
                    )}

                    {sec.afterText && (
                      <p className="mt-4 text-[14.5px] leading-[1.7] text-muted-foreground">
                        {sec.afterText}
                      </p>
                    )}

                    {sec.links && (
                      <ul className="mt-3 space-y-1.5">
                        {sec.links.map((lk) => (
                          <li key={lk.targetId}>
                            <button
                              type="button"
                              onClick={() => selectDoc(lk.targetId)}
                              className="cursor-pointer text-[14px] font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
                            >
                              {lk.label} →
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
              </div>

              {/* Previous / Next cards */}
              <div className="mt-12 grid grid-cols-2 gap-3 border-t border-border/70 pt-6">
                {prevDoc ? (
                  <button
                    type="button"
                    onClick={() => selectDoc(prevDoc.id)}
                    className="cursor-pointer rounded-xl border border-border/80 px-4 py-3 text-left transition-colors hover:bg-muted/40"
                  >
                    <div className="font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">
                      Previous
                    </div>
                    <div className="mt-1 text-[13.5px] font-medium text-foreground">
                      {prevDoc.title}
                    </div>
                  </button>
                ) : (
                  <div className="rounded-xl border border-border/50 px-4 py-3 text-left opacity-65">
                    <div className="font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">
                      Previous
                    </div>
                    <div className="mt-1 text-[13.5px] font-medium text-foreground">
                      Welcome to Keel
                    </div>
                  </div>
                )}

                {nextDoc ? (
                  <button
                    type="button"
                    onClick={() => selectDoc(nextDoc.id)}
                    className="cursor-pointer rounded-xl border border-border/80 px-4 py-3 text-right transition-colors hover:bg-muted/40"
                  >
                    <div className="font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">
                      Next
                    </div>
                    <div className="mt-1 text-[13.5px] font-medium text-foreground">
                      {nextDoc.title}
                    </div>
                  </button>
                ) : (
                  <div />
                )}
              </div>
            </article>
          </main>

          {/* Right On-This-Page TOC Sidebar (Desktop) */}
          {viewport === "desktop" && (
            <aside className="hidden h-full w-[224px] shrink-0 px-6 py-7 lg:block">
              <div className="font-mono text-[10.5px] tracking-[0.08em] text-muted-foreground/85 uppercase">
                ON THIS PAGE
              </div>
              <ul className="mt-3 border-l border-border/75">
                {currentDoc.sections.map((sec) => {
                  const isActive = activeHeadingId === sec.id
                  return (
                    <li key={sec.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveHeadingId(sec.id)
                          headingRefs.current[sec.id]?.scrollIntoView({
                            behavior: "smooth",
                            block: "start",
                          })
                        }}
                        className={cn(
                          "-ml-[1px] block w-full cursor-pointer border-l-2 py-1.5 pl-3.5 text-left text-[13px] transition-colors",
                          isActive
                            ? "border-foreground font-medium text-foreground"
                            : "border-transparent text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {sec.heading}
                      </button>
                    </li>
                  )
                })}
              </ul>

              <div className="my-6 border-t border-border/75" />

              <div className="text-[12.5px] text-muted-foreground">Was this page helpful?</div>
              <div className="mt-2.5 flex items-center gap-2">
                {(["yes", "no"] as const).map((choice) => {
                  const selected = helpfulVote === choice
                  return (
                    <button
                      key={choice}
                      type="button"
                      onClick={() =>
                        setHelpfulByDoc((prev) => ({ ...prev, [currentDoc.id]: choice }))
                      }
                      className={cn(
                        "cursor-pointer rounded-full border px-3.5 py-1 text-[12.5px] capitalize transition-colors",
                        selected
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-background text-foreground hover:bg-muted/60"
                      )}
                    >
                      {choice}
                    </button>
                  )
                })}
              </div>
              {helpfulVote && (
                <p className="mt-2 text-[11.5px] text-muted-foreground">
                  Thanks for the feedback.
                </p>
              )}
            </aside>
          )}
        </div>

        {/* Mobile Slide-Over Drawer (in-frame absolute) */}
        <AnimatePresence>
          {viewport === "mobile" && mobileDrawerOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileDrawerOpen(false)}
                className="absolute inset-0 z-30 bg-black/25 backdrop-blur-[1px]"
              />
              <motion.aside
                initial={{ x: -272 }}
                animate={{ x: 0 }}
                exit={{ x: -272 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-y-0 left-0 z-40 flex w-[264px] flex-col border-r border-border bg-background px-5 py-5 shadow-xl"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-mono text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                    Keel Docs
                  </span>
                  <button
                    type="button"
                    aria-label="Close navigation"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="cursor-pointer rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <X className="size-4" />
                  </button>
                </div>
                <div className="min-h-0 flex-1">{renderSidebarNav()}</div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* In-Frame Command Search Palette (absolute, never steals global focus/Esc) */}
        <AnimatePresence>
          {searchOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSearchOpen(false)}
                className="absolute inset-0 z-40 bg-black/20 backdrop-blur-[1px]"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.97, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: -6 }}
                transition={{ duration: 0.15 }}
                className="absolute left-1/2 top-14 z-50 w-[92%] max-w-[480px] -translate-x-1/2 overflow-hidden rounded-xl border border-border bg-background shadow-2xl"
              >
                <div className="flex items-center gap-2.5 border-b border-border px-3.5 py-2.5">
                  <Search className="size-4 shrink-0 text-muted-foreground" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        e.stopPropagation()
                        setSearchOpen(false)
                      } else if (e.key === "Enter" && searchResults[0]) {
                        selectDoc(searchResults[0].id)
                      }
                    }}
                    placeholder="Search documentation..."
                    aria-label="Search documentation"
                    className="w-full bg-transparent text-[13.5px] text-foreground placeholder:text-muted-foreground focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Close search"
                    onClick={() => setSearchOpen(false)}
                    className="cursor-pointer rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>

                <div className="max-h-[300px] overflow-y-auto p-1.5">
                  {searchResults.length === 0 ? (
                    <div className="py-8 text-center text-[13px] text-muted-foreground">
                      No pages found for &ldquo;{searchQuery}&rdquo;
                    </div>
                  ) : (
                    searchResults.map((doc) => (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => selectDoc(doc.id)}
                        className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left transition-colors hover:bg-muted/70"
                      >
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium text-foreground">
                            {doc.title}
                          </div>
                          <div className="truncate text-[12px] text-muted-foreground">
                            {doc.lead}
                          </div>
                        </div>
                        <span className="ml-3 shrink-0 font-mono text-[10px] tracking-[0.06em] text-muted-foreground uppercase">
                          {doc.breadcrumbGroup}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
