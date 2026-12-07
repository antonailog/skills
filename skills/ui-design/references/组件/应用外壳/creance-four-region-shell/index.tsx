// 来源：https://creance.pages.dev/#components（amitshrivastavaa/creance），许可证 MIT
// 移植：保留 Creance AppShell 原生四区架构（sidebar + header + main + optional aside）、Skip-to-content 链接与 CSS container-type: inline-size 容器查询重排（<=900px 侧栏退化为抽屉、aside 下沉到主区下方）。
// 样式变量与类名均按候选页规范加 creance-four-region-shell 前缀并隔离，窄容器抽屉由 Radix Dialog portal 改为框内 absolute 玻璃 Sheet，新增容器宽度切换与侧栏折叠/右栏开关。
import * as React from "react"
import {
  Activity,
  Bot,
  CheckCircle2,
  Clock,
  FileCode2,
  FolderGit2,
  Inbox,
  Menu,
  PanelLeft,
  PanelRight,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react"

import { VariantTabs } from "@/lib/variant-tabs"
import { cn } from "@/lib/utils"

import "./app-shell.css"

const WIDTH_MODES = [
  { key: "wide", label: "宽容器 (100%)" },
  { key: "narrow", label: "窄容器 (760px · 触发 @container)" },
  { key: "compact", label: "手机宽 (400px)" },
] as const

const NAV_ITEMS = [
  { id: "runs", label: "Agent Runs", icon: Activity, badge: "3" },
  { id: "approvals", label: "Approvals", icon: ShieldCheck, badge: "2" },
  { id: "workspaces", label: "Workspaces", icon: FolderGit2 },
  { id: "prompts", label: "Prompts", icon: Sparkles },
  { id: "logs", label: "Audit Logs", icon: Inbox },
  { id: "settings", label: "Settings", icon: Settings },
] as const

interface RunItem {
  id: string
  title: string
  agent: string
  status: "Running" | "Waiting Approval" | "Done"
  duration: string
  branch: string
  filesChanged: number
  summary: string
  tokens: string
  cost: string
  steps: { label: string; state: "done" | "active" | "pending" }[]
}

const RUNS: RunItem[] = [
  {
    id: "run-408",
    title: "Migrate OAuth callback to PKCE flow",
    agent: "security-engineer",
    status: "Waiting Approval",
    duration: "2m 14s",
    branch: "feat/oauth-pkce",
    filesChanged: 6,
    summary:
      "Replaced implicit token exchange with S256 PKCE verifier, updated callback route tests, and staged migration notes for review.",
    tokens: "18.4k",
    cost: "$0.14",
    steps: [
      { label: "Inspect auth middleware & session store", state: "done" },
      { label: "Implement PKCE challenge & verifier", state: "done" },
      { label: "Run integration test suite (42/42 pass)", state: "done" },
      { label: "Await human sign-off before push", state: "active" },
    ],
  },
  {
    id: "run-407",
    title: "Reduce cold-start bundle size on worker edge",
    agent: "perf-optimizer",
    status: "Running",
    duration: "48s",
    branch: "perf/edge-treeshake",
    filesChanged: 4,
    summary:
      "Auditing dynamic imports and replacing heavy date utilities with native Intl formatters to shave 118KB off initial edge payload.",
    tokens: "9.2k",
    cost: "$0.07",
    steps: [
      { label: "Analyze esbuild metafile graph", state: "done" },
      { label: "Replace moment locale imports", state: "active" },
      { label: "Verify cold start < 35ms p95", state: "pending" },
    ],
  },
  {
    id: "run-406",
    title: "Generate API changelog for v2.8 release",
    agent: "release-scribe",
    status: "Done",
    duration: "1m 05s",
    branch: "chore/changelog-2.8",
    filesChanged: 2,
    summary:
      "Synthesized 27 merged PRs into grouped breaking changes, deprecations, and migration snippets with verified commit links.",
    tokens: "11.6k",
    cost: "$0.09",
    steps: [
      { label: "Collect merged commits since v2.7.4", state: "done" },
      { label: "Categorize schema & endpoint diffs", state: "done" },
      { label: "Write CHANGELOG.md draft", state: "done" },
    ],
  },
]

interface AppShellProps {
  sidebar?: React.ReactNode
  sidebarCollapsed?: boolean
  header?: React.ReactNode
  aside?: React.ReactNode
  children: React.ReactNode
  sidebarLabel?: string
  menuLabel?: string
  asideLabel?: string
  skipLabel?: string
  sheetOpen: boolean
  onSheetOpenChange: (open: boolean) => void
}

function AppShell({
  sidebar,
  sidebarCollapsed = false,
  header,
  aside,
  children,
  sidebarLabel = "Navigation",
  menuLabel = "Open navigation",
  asideLabel = "Context inspector",
  skipLabel = "Skip to content",
  sheetOpen,
  onSheetOpenChange,
}: AppShellProps) {
  const mainId = React.useId()

  return (
    <div className="creance-four-region-shell">
      <div className="creance-four-region-shell__frame">
        <a className="creance-four-region-shell__skip" href={`#${mainId}`}>
          {skipLabel}
        </a>
        {sidebar && (
          <div
            className="creance-four-region-shell__sidebar"
            data-collapsed={sidebarCollapsed ? "true" : "false"}
          >
            {sidebar}
          </div>
        )}
        <div className="creance-four-region-shell__column">
          {(header || sidebar) && (
            <header className="creance-four-region-shell__header">
              {sidebar && (
                <span className="creance-four-region-shell__menu">
                  <button
                    type="button"
                    aria-label={menuLabel}
                    className="creance-four-region-shell__icon-btn"
                    onClick={() => onSheetOpenChange(true)}
                  >
                    <Menu className="size-4" />
                  </button>
                </span>
              )}
              {header && (
                <div className="creance-four-region-shell__header-slot">
                  {header}
                </div>
              )}
            </header>
          )}
          <div className="creance-four-region-shell__content">
            <main
              id={mainId}
              tabIndex={-1}
              className="creance-four-region-shell__main"
            >
              {children}
            </main>
            {aside && (
              <aside
                className="creance-four-region-shell__aside"
                aria-label={asideLabel}
              >
                {aside}
              </aside>
            )}
          </div>
        </div>
      </div>

      {sidebar && sheetOpen && (
        <>
          <div
            aria-hidden
            className="creance-four-region-shell__sheet-overlay"
            onClick={() => onSheetOpenChange(false)}
          />
          <div
            role="dialog"
            aria-label={sidebarLabel}
            className="creance-four-region-shell__sheet"
          >
            <div className="creance-four-region-shell__sheet-head">
              <h2 className="creance-four-region-shell__sheet-title">
                {sidebarLabel}
              </h2>
              <button
                type="button"
                aria-label="Close navigation"
                className="creance-four-region-shell__icon-btn"
                onClick={() => onSheetOpenChange(false)}
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="creance-four-region-shell__sheet-body">
              {sidebar}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default function Demo() {
  const [widthMode, setWidthMode] = React.useState<string>("wide")
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false)
  const [asideOpen, setAsideOpen] = React.useState(true)
  const [sheetOpen, setSheetOpen] = React.useState(false)
  const [activeNav, setActiveNav] = React.useState<string>("runs")
  const [selectedRunId, setSelectedRunId] = React.useState<string>(RUNS[0].id)
  const [approvedIds, setApprovedIds] = React.useState<Set<string>>(new Set())
  const [query, setQuery] = React.useState("")

  const selectedRun =
    RUNS.find((r) => r.id === selectedRunId) ?? RUNS[0]

  const filteredRuns = RUNS.filter(
    (r) =>
      r.title.toLowerCase().includes(query.toLowerCase()) ||
      r.agent.toLowerCase().includes(query.toLowerCase())
  )

  const renderSidebar = (inSheet: boolean) => {
    const collapsed = !inSheet && sidebarCollapsed
    return (
      <nav
        aria-label="Workspace navigation"
        className="flex h-full w-full flex-col gap-3 p-3"
      >
        <div
          className={cn(
            "flex items-center gap-2.5 px-1.5 py-1",
            collapsed && "justify-center px-0"
          )}
        >
          <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[var(--cr-color-ink-bg)] text-xs font-bold text-[var(--cr-color-ink-fg)]">
            C
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="truncate text-[14px] font-semibold leading-tight">
                Creance
              </div>
              <div className="truncate text-[11px] text-[var(--cr-color-text-muted)]">
                Agent Control
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = activeNav === item.id
            return (
              <button
                key={item.id}
                type="button"
                title={collapsed ? item.label : undefined}
                onClick={() => {
                  setActiveNav(item.id)
                  if (inSheet) setSheetOpen(false)
                }}
                className={cn(
                  "flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors",
                  collapsed && "justify-center px-0",
                  active
                    ? "bg-[var(--cr-color-accent-subtle)] text-[var(--cr-color-accent-bg)]"
                    : "text-[var(--cr-color-text-secondary)] hover:bg-[var(--cr-color-bg-subtle)] hover:text-[var(--cr-color-text-default)]"
                )}
              >
                <Icon className="size-4 shrink-0" />
                {!collapsed && (
                  <>
                    <span className="truncate">{item.label}</span>
                    {"badge" in item && item.badge && (
                      <span className="ml-auto rounded-full bg-[var(--cr-color-bg-subtle)] px-1.5 py-0.5 text-[11px] tabular-nums">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </button>
            )
          })}
        </div>

        {!collapsed && (
          <div className="creance-four-region-shell__surface mt-auto p-3 text-xs">
            <div className="font-medium">Container Query Active</div>
            <p className="mt-1 leading-relaxed text-[var(--cr-color-text-muted)]">
              Responds to shell inline-size (&le;900px), not browser viewport.
            </p>
          </div>
        )}
      </nav>
    )
  }

  const headerContent = (
    <>
      <button
        type="button"
        aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        title={sidebarCollapsed ? "展开左侧栏" : "折叠左侧栏"}
        data-active={!sidebarCollapsed}
        onClick={() => setSidebarCollapsed((c) => !c)}
        className="creance-four-region-shell__icon-btn creance-four-region-shell__desktop-collapse"
      >
        <PanelLeft className="size-4" />
      </button>

      <div className="min-w-0">
        <div className="truncate text-[14px] font-semibold">
          {NAV_ITEMS.find((n) => n.id === activeNav)?.label ?? "Agent Runs"}
        </div>
      </div>

      <div className="relative ml-auto hidden w-52 sm:block">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-[var(--cr-color-text-muted)]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter runs..."
          aria-label="Filter runs"
          className="h-8 w-full rounded-lg border border-[var(--cr-color-border-default)] bg-[var(--cr-color-glass-tile)] pr-2.5 pl-8 text-[13px] outline-none placeholder:text-[var(--cr-color-text-muted)] focus:border-[var(--cr-color-accent-bg)]"
        />
      </div>

      <button
        type="button"
        aria-label={asideOpen ? "Hide inspector aside" : "Show inspector aside"}
        title={asideOpen ? "收起右侧辅助栏" : "展开右侧辅助栏"}
        data-active={asideOpen}
        onClick={() => setAsideOpen((o) => !o)}
        className="creance-four-region-shell__icon-btn"
      >
        <PanelRight className="size-4" />
      </button>
    </>
  )

  const isApproved = approvedIds.has(selectedRun.id)

  const asideContent = (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-[11px] font-medium tracking-wide text-[var(--cr-color-text-muted)] uppercase">
            Inspector · {selectedRun.id}
          </div>
          <h3 className="mt-1 text-[15px] font-semibold leading-snug">
            {selectedRun.title}
          </h3>
        </div>
        <button
          type="button"
          aria-label="Close aside"
          onClick={() => setAsideOpen(false)}
          className="creance-four-region-shell__icon-btn shrink-0"
        >
          <X className="size-3.5" />
        </button>
      </div>

      <p className="text-[13px] leading-relaxed text-[var(--cr-color-text-secondary)]">
        {selectedRun.summary}
      </p>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="creance-four-region-shell__surface p-2.5">
          <div className="text-[var(--cr-color-text-muted)]">Tokens</div>
          <div className="mt-0.5 font-mono text-sm font-semibold">
            {selectedRun.tokens}
          </div>
        </div>
        <div className="creance-four-region-shell__surface p-2.5">
          <div className="text-[var(--cr-color-text-muted)]">Est. Cost</div>
          <div className="mt-0.5 font-mono text-sm font-semibold">
            {selectedRun.cost}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="text-xs font-medium text-[var(--cr-color-text-muted)]">
          Execution Trace
        </div>
        <div className="flex flex-col gap-2">
          {selectedRun.steps.map((s) => (
            <div
              key={s.label}
              className="flex items-start gap-2 text-[12.5px] leading-snug"
            >
              <span
                className={cn(
                  "mt-1 size-2 shrink-0 rounded-full",
                  s.state === "done" && "bg-emerald-500",
                  s.state === "active" && "bg-[var(--cr-color-accent-bg)]",
                  s.state === "pending" && "bg-[var(--cr-color-border-strong)]"
                )}
              />
              <span
                className={cn(
                  s.state === "pending" && "text-[var(--cr-color-text-muted)]"
                )}
              >
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {selectedRun.status === "Waiting Approval" && (
        <button
          type="button"
          onClick={() =>
            setApprovedIds((prev) => {
              const next = new Set(prev)
              if (next.has(selectedRun.id)) next.delete(selectedRun.id)
              else next.add(selectedRun.id)
              return next
            })
          }
          className={cn(
            "mt-1 w-full cursor-pointer rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
            isApproved
              ? "bg-emerald-600 text-white"
              : "bg-[var(--cr-color-accent-bg)] text-white hover:opacity-90"
          )}
        >
          {isApproved ? "Approved · Ready to Push" : "Approve & Continue"}
        </button>
      )}
    </div>
  )

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <VariantTabs
          items={WIDTH_MODES}
          value={widthMode}
          onChange={(v) => {
            setWidthMode(v)
            setSheetOpen(false)
          }}
        />
      </div>

      <div className="creance-four-region-shell-root relative isolate h-[560px] w-full overflow-hidden rounded-xl border bg-muted/40">
        <div
          className={cn(
            "mx-auto h-full transition-[width] duration-300 ease-out",
            widthMode === "wide" && "w-full",
            widthMode === "narrow" && "w-[760px] max-w-full border-x shadow-sm",
            widthMode === "compact" && "w-[400px] max-w-full border-x shadow-sm"
          )}
        >
          <AppShell
            sidebar={renderSidebar(false)}
            sidebarCollapsed={sidebarCollapsed}
            header={headerContent}
            aside={asideOpen ? asideContent : undefined}
            sheetOpen={sheetOpen}
            onSheetOpenChange={setSheetOpen}
          >
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h1 className="text-[20px] font-bold tracking-[-0.02em]">
                    Active Agent Sessions
                  </h1>
                  <p className="mt-0.5 text-[13px] text-[var(--cr-color-text-muted)]">
                    Click a session to inspect its trace in the right aside.
                  </p>
                </div>
                <span className="rounded-full bg-[var(--cr-color-bg-subtle)] px-2.5 py-1 font-mono text-[11px] text-[var(--cr-color-text-secondary)]">
                  {widthMode === "wide"
                    ? "container > 900px · 4-region"
                    : "container <= 900px · sheet + stacked aside"}
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {filteredRuns.map((run) => {
                  const selected = run.id === selectedRun.id
                  const runApproved = approvedIds.has(run.id)
                  return (
                    <button
                      key={run.id}
                      type="button"
                      onClick={() => {
                        setSelectedRunId(run.id)
                        setAsideOpen(true)
                      }}
                      className={cn(
                        "creance-four-region-shell__surface flex w-full cursor-pointer flex-col gap-2 p-4 text-left transition-all",
                        selected &&
                          "ring-2 ring-[var(--cr-color-accent-bg)] ring-offset-0"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-[14px] font-semibold">
                          <Bot className="size-4 shrink-0 text-[var(--cr-color-accent-bg)]" />
                          <span>{run.title}</span>
                        </div>
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium",
                            run.status === "Done" || runApproved
                              ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                              : run.status === "Waiting Approval"
                                ? "bg-[var(--cr-color-ink-bg)] text-[var(--cr-color-ink-fg)]"
                                : "bg-[var(--cr-color-accent-subtle)] text-[var(--cr-color-accent-bg)]"
                          )}
                        >
                          {runApproved ? "Approved" : run.status}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-[12px] text-[var(--cr-color-text-muted)]">
                        <span className="font-mono">{run.agent}</span>
                        <span className="inline-flex items-center gap-1">
                          <FileCode2 className="size-3.5" />
                          {run.filesChanged} files · {run.branch}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          {run.status === "Done" ? (
                            <CheckCircle2 className="size-3.5" />
                          ) : (
                            <Clock className="size-3.5" />
                          )}
                          {run.duration}
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </AppShell>
        </div>
      </div>
    </div>
  )
}
