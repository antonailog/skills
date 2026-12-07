// 来源：https://beui.dev/components/agents/chat-app （https://registry.directory/starc007/ui-components/chat-app.md ，starc007/ui-components），许可证 MIT
// 移植：保留原作高密度 Linear 风格 Agent 工作区整页骨架与 motion 弹簧编排（可折叠项目/目录树侧栏、多会话切换、AgentActivity 折叠轨迹、TodoList 计划卡、ToolResult 工具输出、FileDiff 代码对比、ApprovalCard 审批门禁、GeneratedMedia 媒体预览、Citations 引用与底部 PromptInput 多控输入条）；
// 适配：外层改为 560px 迷你应用框并支持「桌面 / 窄屏」自动折叠抽屉演示；合并 60 个内部碎片文件为 3 个自包含模块，保留 EASE_OUT / SPRING_LAYOUT / SPRING_SWAP 物理参数，不引入全量 shiki。

import * as React from "react"
import {
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  Clock3,
  FileText,
  Folder,
  FolderOpen,
  GitPullRequest,
  LoaderCircle,
  PanelLeft,
  PanelLeftClose,
  Plus,
  Sparkles,
  Square,
  SquarePen,
  Terminal,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

import { cn } from "@/lib/utils"
import { VariantTabs } from "@/lib/variant-tabs"
import { Button } from "@/ui/button"

import {
  AgentActivityCard,
  ApprovalCardView,
  CitationsCard,
  FileDiffCard,
  GeneratedMediaCard,
  TodoListCard,
  ToolResultCard,
  type ActivityItem,
  type ApprovalStatus,
  type DiffLine,
  type PlanTask,
} from "./agent-cards"
import { EASE_DRAWER, SPRING_LAYOUT, SPRING_SWAP } from "./ease"

interface WorkspaceThread {
  id: string
  projectId: string
  title: string
  status: "active" | "done" | "needs-approval"
  updated: string
  userPrompt: string
  activity: { summary: string; durationSec: number; items: ActivityItem[] }
  plan?: PlanTask[]
  tool?: { tool: string; title: string; kind: "terminal" | "request"; meta: string; output: string }
  diff?: { file: string; lines: DiffLine[] }
  media?: { prompt: string; aspect: string }
  approval?: {
    title: string
    description: string
    options: { value: string; label: string; hint: string }[]
    status: ApprovalStatus
    selectedOption: string
  }
  assistantSummary?: string
  citations?: { id: string; title: string; domain: string; url: string }[]
  extraMessages?: { id: string; role: "user" | "assistant"; text: string }[]
}

const PROJECTS = [
  { id: "platform", label: "Platform" },
  { id: "agent-ws", label: "Agent workspace" },
]

const INITIAL_THREADS: WorkspaceThread[] = [
  {
    id: "webhook-refactor",
    projectId: "platform",
    title: "Refactor checkout webhooks",
    status: "needs-approval",
    updated: "2m",
    userPrompt:
      "Audit the Stripe webhook handler for replay edge cases, patch signature verification, and prepare a staging deploy.",
    activity: {
      summary: "Worked through 3 steps",
      durationSec: 6,
      items: [
        {
          id: "a1",
          kind: "search",
          label: "Located webhook routes and signing middleware",
          detail: "src/webhooks/stripe.ts · src/webhooks/verify.ts",
        },
        {
          id: "a2",
          kind: "thinking",
          label: "Detected missing idempotency window check on retried events",
        },
        {
          id: "a3",
          kind: "tool",
          label: "Patched signature tolerance and ran unit tests",
          detail: "pnpm test webhook-verify.test.ts (14 passed)",
        },
      ],
    },
    plan: [
      {
        id: "p1",
        title: "Verify raw body signature with strict 300s tolerance",
        status: "completed",
      },
      {
        id: "p2",
        title: "Add idempotency key guard before enqueueing ledger jobs",
        status: "completed",
      },
      {
        id: "p3",
        title: "Deploy patched handler to staging cluster",
        status: "in-progress",
        detail: "Waiting for operator approval below",
      },
      {
        id: "p4",
        title: "Replay 3 synthetic Stripe events and verify 200 OK",
        status: "pending",
      },
    ],
    tool: {
      tool: "bash",
      title: "pnpm test src/webhooks/stripe.test.ts",
      kind: "terminal",
      meta: "420ms",
      output:
        "PASS  src/webhooks/stripe.test.ts\n  ✓ rejects tampered signature header (4ms)\n  ✓ ignores duplicate event_id within 24h TTL (7ms)\n  ✓ enforces 300s timestamp tolerance (3ms)\n\nTest Files  1 passed (1) · 14 passed",
    },
    diff: {
      file: "src/webhooks/stripe.ts",
      lines: [
        {
          type: "context",
          oldLine: 18,
          newLine: 18,
          content: "export async function handleStripeWebhook(req: Request) {",
        },
        {
          type: "removed",
          oldLine: 19,
          content: "  const event = stripe.webhooks.constructEvent(body, sig, secret);",
        },
        {
          type: "added",
          newLine: 19,
          content:
            "  const event = stripe.webhooks.constructEvent(body, sig, secret, 300);",
        },
        {
          type: "added",
          newLine: 20,
          content:
            "  if (await idempotency.has(event.id)) return Response.json({ skipped: true });",
        },
        {
          type: "added",
          newLine: 21,
          content: "  await idempotency.mark(event.id, { ttlSeconds: 86_400 });",
        },
        {
          type: "context",
          oldLine: 20,
          newLine: 22,
          content: "  await queue.publish('billing.events', event);",
        },
      ],
    },
    approval: {
      title: "Deploy webhook handler to staging",
      description:
        "Choose rollout strategy before applying migration and restarting workers.",
      options: [
        {
          value: "canary",
          label: "Canary rollout (10% traffic)",
          hint: "Safest — auto-rolls back if 5xx exceeds 0.5%",
        },
        {
          value: "immediate",
          label: "Immediate staging swap",
          hint: "Faster feedback loop for webhook replay suite",
        },
      ],
      status: "pending",
      selectedOption: "canary",
    },
    citations: [
      {
        id: "c1",
        title: "Stripe Webhook Signature Verification",
        domain: "docs.stripe.com",
        url: "https://docs.stripe.com/webhooks/signatures",
      },
      {
        id: "c2",
        title: "Idempotent Event Processing Patterns",
        domain: "beui.dev",
        url: "https://beui.dev/components/agents/chat-app",
      },
    ],
    extraMessages: [],
  },
  {
    id: "launch-visual",
    projectId: "agent-ws",
    title: "Generate launch hero visual",
    status: "done",
    updated: "18m",
    userPrompt:
      "Generate a dark architectural hero card for the v2 release notes and include a clean Framer Motion transition snippet.",
    activity: {
      summary: "Generated visual & checked tokens",
      durationSec: 4,
      items: [
        {
          id: "m1",
          kind: "tool",
          label: "Rendered 16:9 gradient light-field composition",
        },
        {
          id: "m2",
          kind: "thinking",
          label: "Matched spring physics to SPRING_LAYOUT (stiffness 360)",
        },
      ],
    },
    media: {
      prompt:
        "Minimalist dark architectural monolith with subtle indigo rim light, ultra-clean Linear aesthetic, 16:9",
      aspect: "16:9",
    },
    assistantSummary:
      "Here is the generated hero surface. Click **Variation** on the preview card to cycle alternate colorways without leaving the thread.",
    citations: [
      {
        id: "m-c1",
        title: "beUI Motion Spring Presets",
        domain: "beui.dev",
        url: "https://beui.dev/components/agents/chat-app",
      },
    ],
    extraMessages: [],
  },
  {
    id: "token-audit",
    projectId: "agent-ws",
    title: "Audit token drift across packages",
    status: "active",
    updated: "1h",
    userPrompt:
      "Check whether any sidebar or popover component hardcodes border opacity instead of using `--border`.",
    activity: {
      summary: "Scanned 18 component files",
      durationSec: 3,
      items: [
        {
          id: "t1",
          kind: "search",
          label: "Grep for hardcoded zinc/neutral border classes",
          detail: "2 matches in legacy-drawer.tsx",
        },
      ],
    },
    tool: {
      tool: "json",
      title: "GET /internal/design-tokens/diff",
      kind: "request",
      meta: "200 OK",
      output:
        '{\n  "scanned": 18,\n  "driftCount": 2,\n  "files": ["legacy-drawer.tsx"],\n  "recommendedToken": "border-border"\n}',
    },
    assistantSummary:
      "Only `legacy-drawer.tsx` still uses hardcoded border hex values. Everything under `agents/` is aligned with semantic `--border` tokens.",
    extraMessages: [],
  },
]

const MODELS = [
  { id: "sonnet-4-6", label: "Claude Sonnet 4.6" },
  { id: "gpt-5", label: "GPT-5" },
  { id: "gemini-2-5", label: "Gemini 2.5 Pro" },
]

const PROMPT_ACTIONS = [
  { value: "files", label: "Attach workspace file", hint: "Include diff context" },
  { value: "tests", label: "Run test suite", hint: "Execute vitest before reply" },
  { value: "pr", label: "Draft PR summary", hint: "Summarize staged changes" },
]

const VIEWS = [
  { key: "desktop", label: "桌面工作区" },
  { key: "narrow", label: "窄屏（自动折叠抽屉）" },
] as const

type ViewKey = (typeof VIEWS)[number]["key"]

function BeuiChatWorkspace({ narrow }: { narrow: boolean }) {
  const reduce = useReducedMotion() ?? false
  const [threads, setThreads] = React.useState<WorkspaceThread[]>(INITIAL_THREADS)
  const [activeId, setActiveId] = React.useState<string>(INITIAL_THREADS[0].id)
  const [sidebarOpen, setSidebarOpen] = React.useState(!narrow)
  const [expandedProjects, setExpandedProjects] = React.useState<
    Record<string, boolean>
  >({ platform: true, "agent-ws": true })
  const [model, setModel] = React.useState(MODELS[0].id)
  const [modelOpen, setModelOpen] = React.useState(false)
  const [actionsOpen, setActionsOpen] = React.useState(false)
  const [draft, setDraft] = React.useState("")
  const [isStreaming, setIsStreaming] = React.useState(false)

  const scrollRef = React.useRef<HTMLDivElement>(null)
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const activeThread =
    threads.find((t) => t.id === activeId) ?? threads[0]

  const patchThread = (
    id: string,
    updater: (t: WorkspaceThread) => WorkspaceThread
  ) => {
    setThreads((prev) => prev.map((t) => (t.id === id ? updater(t) : t)))
  }

  const handleApproval = (approved: boolean) => {
    const id = activeThread.id
    patchThread(id, (t) => ({
      ...t,
      status: approved ? "done" : "active",
      approval: t.approval
        ? { ...t.approval, status: approved ? "approved" : "rejected" }
        : undefined,
      plan: approved
        ? t.plan?.map((step) => ({
            ...step,
            status: "completed" as const,
            detail: undefined,
          }))
        : t.plan,
      assistantSummary: approved
        ? `Staging canary rollout completed (${t.approval?.selectedOption ?? "canary"}). Replayed 3 synthetic Stripe events — all returned \`200 OK\` with zero duplicate ledger writes.`
        : "Deployment paused per your rejection. The patch remains staged locally in `src/webhooks/stripe.ts`.",
    }))
    requestAnimationFrame(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight
      }
    })
  }

  const handleNewTask = () => {
    const id = `task-${Date.now()}`
    const next: WorkspaceThread = {
      id,
      projectId: "agent-ws",
      title: "Untitled agent run",
      status: "active",
      updated: "now",
      userPrompt:
        "Inspect workspace health and summarize pending agent tasks.",
      activity: {
        summary: "Scanned workspace",
        durationSec: 2,
        items: [
          { id: "n1", kind: "search", label: "Checked active branches & CI status" },
        ],
      },
      assistantSummary:
        "Workspace is clean. Ask me to refactor code, inspect diffs, or run targeted test suites.",
      extraMessages: [],
    }
    setThreads((prev) => [next, ...prev])
    setActiveId(id)
    if (narrow) setSidebarOpen(false)
  }

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault()
    if (isStreaming) {
      if (timerRef.current) clearTimeout(timerRef.current)
      setIsStreaming(false)
      return
    }
    const text = draft.trim()
    if (!text) return

    const id = activeThread.id
    setDraft("")
    setActionsOpen(false)
    setModelOpen(false)
    patchThread(id, (t) => ({
      ...t,
      extraMessages: [
        ...(t.extraMessages ?? []),
        { id: `u-${Date.now()}`, role: "user", text },
      ],
    }))
    setIsStreaming(true)

    requestAnimationFrame(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight
      }
    })

    timerRef.current = setTimeout(() => {
      const modelLabel =
        MODELS.find((m) => m.id === model)?.label ?? "Claude Sonnet 4.6"
      patchThread(id, (t) => ({
        ...t,
        extraMessages: [
          ...(t.extraMessages ?? []),
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            text: `[${modelLabel}] Processed "${text}". Diffs and tool traces are synced with the current branch.`,
          },
        ],
      }))
      setIsStreaming(false)
      requestAnimationFrame(() => {
        if (scrollRef.current) {
          scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
      })
    }, 900)
  }

  const sidebarContent = (
    <div className="flex h-full w-[16.5rem] flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-sidebar-border px-3">
        <div className="flex items-center gap-2">
          <div className="flex size-6 items-center justify-center rounded-md bg-foreground text-background">
            <Sparkles className="size-3.5" />
          </div>
          <span className="text-xs font-semibold tracking-tight">
            beUI Agent
          </span>
        </div>
        <div className="flex items-center gap-0.5">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="size-7"
            aria-label="New workspace task"
            onClick={handleNewTask}
          >
            <SquarePen className="size-3.5" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="size-7"
            aria-label="Collapse sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <PanelLeftClose className="size-3.5" />
          </Button>
        </div>
      </div>

      <div className="space-y-0.5 border-b border-sidebar-border/70 p-2 text-xs">
        <button
          type="button"
          onClick={handleNewTask}
          className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <SquarePen className="size-3.5" />
          <span>New agent task</span>
        </button>
        <div className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-muted-foreground">
          <GitPullRequest className="size-3.5" />
          <span>Pull requests</span>
          <span className="ml-auto rounded bg-muted px-1.5 py-0.5 font-mono text-[10px]">
            3
          </span>
        </div>
        <div className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-muted-foreground">
          <Clock3 className="size-3.5" />
          <span>Scheduled runs</span>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        <div className="px-2 pb-1 text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
          Workspaces
        </div>
        <div className="space-y-1">
          {PROJECTS.map((project) => {
            const expanded = expandedProjects[project.id] ?? true
            const items = threads.filter((t) => t.projectId === project.id)
            return (
              <div key={project.id}>
                <button
                  type="button"
                  onClick={() =>
                    setExpandedProjects((prev) => ({
                      ...prev,
                      [project.id]: !expanded,
                    }))
                  }
                  className="flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-left text-xs font-medium text-sidebar-foreground/85 hover:bg-sidebar-accent"
                >
                  {expanded ? (
                    <ChevronDown className="size-3 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="size-3 text-muted-foreground" />
                  )}
                  {expanded ? (
                    <FolderOpen className="size-3.5 text-muted-foreground" />
                  ) : (
                    <Folder className="size-3.5 text-muted-foreground" />
                  )}
                  <span className="truncate">{project.label}</span>
                  <span className="ml-auto text-[10px] text-muted-foreground tabular-nums">
                    {items.length}
                  </span>
                </button>

                {expanded && (
                  <div className="mt-0.5 ml-3 space-y-0.5 border-l border-sidebar-border pl-2">
                    {items.map((thread) => {
                      const active = thread.id === activeThread.id
                      return (
                        <button
                          key={thread.id}
                          type="button"
                          onClick={() => {
                            setActiveId(thread.id)
                            if (narrow) setSidebarOpen(false)
                          }}
                          className={cn(
                            "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors",
                            active
                              ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                              : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                          )}
                        >
                          <FileText className="size-3 shrink-0" />
                          <span className="min-w-0 flex-1 truncate">
                            {thread.title}
                          </span>
                          {thread.status === "needs-approval" && (
                            <span
                              title="Approval required"
                              className="size-1.5 shrink-0 rounded-full bg-amber-500"
                            />
                          )}
                          {thread.status === "done" && (
                            <span
                              title="Completed"
                              className="size-1.5 shrink-0 rounded-full bg-emerald-500"
                            />
                          )}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-sidebar-border px-3 py-2 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Terminal className="size-3" />
          main · clean
        </span>
        <span className="tabular-nums">v2.4</span>
      </div>
    </div>
  )

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <div className={cn("h-full", narrow && "bg-muted/40")}>
        <div
          className={cn(
            "relative flex h-full w-full overflow-hidden bg-background text-foreground",
            narrow && "mx-auto w-[430px] max-w-full border-x"
          )}
        >
          {/* Desktop spring sidebar */}
          {!narrow && (
            <motion.aside
              initial={false}
              animate={{ width: sidebarOpen ? 264 : 0 }}
              transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
              className="h-full shrink-0 overflow-hidden border-r border-border"
            >
              {sidebarContent}
            </motion.aside>
          )}

          {/* Narrow off-canvas drawer */}
          {narrow && (
            <AnimatePresence>
              {sidebarOpen && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    onClick={() => setSidebarOpen(false)}
                    className="absolute inset-0 z-30 bg-black/50"
                  />
                  <motion.div
                    initial={{ x: "-100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "-100%" }}
                    transition={{ duration: 0.25, ease: EASE_DRAWER }}
                    className="absolute inset-y-0 left-0 z-40 h-full border-r border-border shadow-xl"
                  >
                    {sidebarContent}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          )}

          {/* Main Conversation Pane */}
          <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
            <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border px-3.5">
              <div className="flex min-w-0 items-center gap-2">
                {(!sidebarOpen || narrow) && (
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="size-7 shrink-0"
                    aria-label="Open sidebar"
                    onClick={() => setSidebarOpen(true)}
                  >
                    <PanelLeft className="size-4" />
                  </Button>
                )}
                <h2 className="truncate text-xs font-semibold text-foreground">
                  {activeThread.title}
                </h2>
                <span className="shrink-0 rounded-md border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                  {activeThread.status === "needs-approval"
                    ? "awaiting approval"
                    : activeThread.status}
                </span>
              </div>
              <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
                Updated {activeThread.updated} ago
              </span>
            </header>

            <div
              ref={scrollRef}
              className="min-h-0 flex-1 overflow-y-auto px-4 py-4"
            >
              <div className="mx-auto flex max-w-2xl flex-col gap-3.5">
                {/* User Message */}
                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-secondary px-3.5 py-2 text-xs leading-relaxed text-secondary-foreground">
                    {activeThread.userPrompt}
                  </div>
                </div>

                {/* Agent Activity */}
                <AgentActivityCard
                  summary={activeThread.activity.summary}
                  durationSec={activeThread.activity.durationSec}
                  items={activeThread.activity.items}
                />

                {/* Plan / TodoList */}
                {activeThread.plan && (
                  <TodoListCard items={activeThread.plan} />
                )}

                {/* Tool Result */}
                {activeThread.tool && (
                  <ToolResultCard
                    tool={activeThread.tool.tool}
                    title={activeThread.tool.title}
                    kind={activeThread.tool.kind}
                    meta={activeThread.tool.meta}
                    output={activeThread.tool.output}
                  />
                )}

                {/* File Diff */}
                {activeThread.diff && (
                  <FileDiffCard
                    file={activeThread.diff.file}
                    lines={activeThread.diff.lines}
                  />
                )}

                {/* Generated Media */}
                {activeThread.media && (
                  <GeneratedMediaCard
                    prompt={activeThread.media.prompt}
                    aspect={activeThread.media.aspect}
                  />
                )}

                {/* Approval Gate */}
                {activeThread.approval && (
                  <ApprovalCardView
                    title={activeThread.approval.title}
                    description={activeThread.approval.description}
                    options={activeThread.approval.options}
                    status={activeThread.approval.status}
                    selectedOption={activeThread.approval.selectedOption}
                    onSelectOption={(v) =>
                      patchThread(activeThread.id, (t) => ({
                        ...t,
                        approval: t.approval
                          ? { ...t.approval, selectedOption: v }
                          : undefined,
                      }))
                    }
                    onApprove={() => handleApproval(true)}
                    onReject={() => handleApproval(false)}
                  />
                )}

                {/* Assistant Summary */}
                {activeThread.assistantSummary && (
                  <div className="space-y-1.5 text-xs leading-relaxed text-foreground [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[11px]">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {activeThread.assistantSummary}
                    </ReactMarkdown>
                  </div>
                )}

                {/* Citations */}
                {activeThread.citations && activeThread.citations.length > 0 && (
                  <CitationsCard items={activeThread.citations} />
                )}

                {/* Follow-up messages */}
                {activeThread.extraMessages?.map((m) =>
                  m.role === "user" ? (
                    <div key={m.id} className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-secondary px-3.5 py-2 text-xs leading-relaxed text-secondary-foreground">
                        {m.text}
                      </div>
                    </div>
                  ) : (
                    <div
                      key={m.id}
                      className="rounded-xl border border-border/70 bg-muted/20 px-3.5 py-2.5 text-xs leading-relaxed text-foreground"
                    >
                      {m.text}
                    </div>
                  )
                )}

                {isStreaming && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <LoaderCircle className="size-3.5 animate-spin text-blue-600 dark:text-blue-400" />
                    <span>Agent is running tools…</span>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Prompt Input */}
            <div className="shrink-0 border-t border-border/70 bg-background px-4 py-2.5">
              <div className="relative mx-auto max-w-2xl">
                {actionsOpen && (
                  <div className="absolute bottom-full left-0 z-20 mb-2 w-60 rounded-xl border border-border bg-popover p-1 shadow-lg">
                    {PROMPT_ACTIONS.map((act) => (
                      <button
                        key={act.value}
                        type="button"
                        onClick={() => {
                          setDraft((prev) =>
                            prev ? `${prev} [${act.label}]` : `${act.label}: `
                          )
                          setActionsOpen(false)
                        }}
                        className="flex w-full flex-col rounded-lg px-2.5 py-1.5 text-left transition-colors hover:bg-accent"
                      >
                        <span className="text-xs font-medium text-foreground">
                          {act.label}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {act.hint}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {modelOpen && (
                  <div className="absolute bottom-full left-10 z-20 mb-2 w-48 rounded-xl border border-border bg-popover p-1 shadow-lg">
                    {MODELS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setModel(m.id)
                          setModelOpen(false)
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-accent"
                      >
                        <span>{m.label}</span>
                        {model === m.id && <Check className="size-3.5" />}
                      </button>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={handleSend}
                  className="rounded-2xl border border-border bg-card shadow-xs transition-colors focus-within:border-ring"
                >
                  <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault()
                        handleSend()
                      }
                    }}
                    rows={1}
                    placeholder="Ask the agent to do something…"
                    className="min-h-10 max-h-24 w-full resize-none bg-transparent px-3.5 pt-2.5 pb-1 text-xs leading-relaxed outline-none placeholder:text-muted-foreground"
                  />

                  <div className="flex items-center justify-between gap-2 px-2 pb-2">
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        size="icon"
                        variant={actionsOpen ? "secondary" : "ghost"}
                        className="size-7 rounded-lg"
                        aria-label="Add to prompt"
                        onClick={() => {
                          setActionsOpen((o) => !o)
                          setModelOpen(false)
                        }}
                      >
                        <Plus className="size-3.5" />
                      </Button>

                      <button
                        type="button"
                        onClick={() => {
                          setModelOpen((o) => !o)
                          setActionsOpen(false)
                        }}
                        className="inline-flex h-7 items-center gap-1.5 rounded-lg px-2 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        <span>
                          {MODELS.find((m) => m.id === model)?.label}
                        </span>
                        <ChevronDown className="size-3" />
                      </button>
                    </div>

                    <motion.button
                      type="submit"
                      whileTap={reduce ? undefined : { scale: 0.94 }}
                      transition={SPRING_SWAP}
                      disabled={!isStreaming && !draft.trim()}
                      aria-label={isStreaming ? "Stop generating" : "Send prompt"}
                      className={cn(
                        "flex size-7 items-center justify-center rounded-lg transition-colors",
                        isStreaming || draft.trim()
                          ? "bg-primary text-primary-foreground"
                          : "cursor-not-allowed bg-muted text-muted-foreground"
                      )}
                    >
                      {isStreaming ? (
                        <Square className="size-3 fill-current" />
                      ) : (
                        <ArrowUp className="size-3.5" />
                      )}
                    </motion.button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Demo() {
  const [view, setView] = React.useState<ViewKey>("desktop")

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VIEWS} value={view} onChange={setView} />
      <BeuiChatWorkspace key={view} narrow={view === "narrow"} />
    </div>
  )
}
