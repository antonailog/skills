// 来源：https://www.simple-ai.dev/blocks （Alwurts/simple-ai @simple-ai/chat-page，https://www.simple-ai.dev/r/chat-page.json），许可证 MIT
// 移植：保留原作完整三栏 Agent 工作区（左侧可折叠为图标条的 AppSidebar + 中间消息流/折叠 Worked 思考与工具轨迹/待审批工具卡/含 @ 提及与附件的底部输入 + 右侧可拖宽多标签 ChatSidePanel 文件树浏览器）；
// 适配：去掉 @ai-sdk/react、ai、streamdown、react-resizable-panels 耦合，内置本地 mock 审批与回复流程、手写拖拽分隔条和 react-markdown 渲染；用 mini-frame 收进 560px 迷你应用框。

import * as React from "react"
import {
  ArrowDownIcon,
  ArrowUpIcon,
  AtSignIcon,
  BotIcon,
  BrainIcon,
  CheckCircle2Icon,
  CheckIcon,
  ChevronRightIcon,
  CircleIcon,
  ClipboardCopyIcon,
  CopyIcon,
  GripVerticalIcon,
  HomeIcon,
  MessageCircleDashedIcon,
  MoreHorizontalIcon,
  PanelRightIcon,
  PaperclipIcon,
  SettingsIcon,
  SparklesIcon,
  SquareIcon,
  Trash2Icon,
  WrenchIcon,
  XCircleIcon,
  XIcon,
} from "lucide-react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

import { cn } from "@/lib/utils"
import { VariantTabs } from "@/lib/variant-tabs"
import { Button } from "@/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/ui/collapsible"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu"
import {
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
} from "@/ui/sidebar"

import {
  ChatSidePanel,
  type ChatSidePanelTab,
  type ChatSidePanelTool,
} from "./chat-side-panel"
import { MiniShell, MiniSidebar } from "./mini-frame"
import {
  APPROVED_FOLLOWUP_PARTS,
  INITIAL_MESSAGES,
  MOCK_MEMBERS,
  type ChatMessageRecord,
  type MessagePart,
} from "./mock-data"

const NAV_ITEMS = [
  { id: "home", label: "Home", icon: HomeIcon },
  { id: "chat", label: "Chat", icon: BotIcon },
  { id: "settings", label: "Settings", icon: SettingsIcon },
] as const

function AppSidebar({
  activeId,
  onSelect,
}: {
  activeId: (typeof NAV_ITEMS)[number]["id"]
  onSelect: (id: (typeof NAV_ITEMS)[number]["id"]) => void
}) {
  return (
    <MiniSidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem className="flex items-center gap-2">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <SparklesIcon className="size-4" />
            </div>
            <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
              <span className="block truncate text-sm font-semibold">Acme</span>
              <span className="block truncate text-xs text-muted-foreground">
                Workspace
              </span>
            </div>
            <SidebarTrigger className="size-7 shrink-0 group-data-[collapsible=icon]:hidden" />
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarMenu className="hidden group-data-[collapsible=icon]:flex">
          <SidebarMenuItem>
            <SidebarTrigger className="size-8" />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarMenu>
            {NAV_ITEMS.map((item) => (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton
                  isActive={item.id === activeId}
                  tooltip={item.label}
                  onClick={() => onSelect(item.id)}
                >
                  <item.icon />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </MiniSidebar>
  )
}

function ToolPartCard({
  part,
  onToolApproval,
}: {
  part: Extract<MessagePart, { type: "tool" }>
  onToolApproval?: (approvalId: string, approved: boolean) => void
}) {
  const isApproval = part.state === "approval-requested"
  const isDenied = part.state === "output-denied"
  const subtitle =
    typeof part.input.path === "string"
      ? part.input.path
      : typeof part.input.command === "string"
        ? part.input.command
        : typeof part.input.pattern === "string"
          ? part.input.pattern
          : ""

  return (
    <Collapsible
      defaultOpen={isApproval}
      className={cn(
        "rounded-lg border bg-card/60 text-xs",
        isApproval && "border-amber-500/50 bg-amber-500/5"
      )}
    >
      <CollapsibleTrigger className="group flex w-full items-center gap-2 px-2.5 py-2 text-left hover:bg-muted/40">
        <ChevronRightIcon className="size-3.5 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-90" />
        <WrenchIcon className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="font-mono font-medium text-foreground">
          {part.toolName}
        </span>
        {subtitle && (
          <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-muted-foreground">
            {subtitle}
          </span>
        )}
        {part.state === "output-available" && (
          <CheckCircle2Icon className="ml-auto size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
        )}
        {isApproval && (
          <span className="ml-auto shrink-0 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300">
            Approval required
          </span>
        )}
        {isDenied && (
          <XCircleIcon className="ml-auto size-3.5 shrink-0 text-destructive" />
        )}
      </CollapsibleTrigger>
      <CollapsibleContent className="space-y-2 border-t px-3 py-2">
        <div>
          <div className="mb-1 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
            Input
          </div>
          <pre className="max-h-32 overflow-auto rounded-md bg-muted/60 p-2 font-mono text-[11px] leading-relaxed">
            {JSON.stringify(part.input, null, 2)}
          </pre>
        </div>

        {isDenied ? (
          <p className="text-xs text-destructive">
            {part.deniedReason ?? "Denied by user"}
          </p>
        ) : part.output !== undefined ? (
          <div>
            <div className="mb-1 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
              Output
            </div>
            <pre className="max-h-32 overflow-auto rounded-md bg-muted/60 p-2 font-mono text-[11px] leading-relaxed">
              {typeof part.output === "string"
                ? part.output
                : JSON.stringify(part.output, null, 2)}
            </pre>
          </div>
        ) : null}

        {isApproval && part.approvalId && onToolApproval && (
          <div className="flex items-center gap-2 pt-1">
            <Button
              type="button"
              size="sm"
              className="h-7 px-3 text-xs"
              onClick={() => onToolApproval(part.approvalId!, true)}
            >
              Approve
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 px-3 text-xs"
              onClick={() => onToolApproval(part.approvalId!, false)}
            >
              Deny
            </Button>
          </div>
        )}
      </CollapsibleContent>
    </Collapsible>
  )
}

function WorkedFold({
  durationSec,
  parts,
  onToolApproval,
}: {
  durationSec?: number
  parts: MessagePart[]
  onToolApproval?: (approvalId: string, approved: boolean) => void
}) {
  const toolCount = parts.filter((p) => p.type === "tool").length
  return (
    <Collapsible className="my-1">
      <CollapsibleTrigger className="group inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground">
        <ChevronRightIcon className="size-3.5 transition-transform group-data-[state=open]:rotate-90" />
        <span>
          Worked{durationSec ? ` for ${durationSec}s` : ""} · {toolCount}{" "}
          {toolCount === 1 ? "tool" : "tools"}
        </span>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-1.5 space-y-2 border-l-2 border-border pl-3">
        {parts.map((part, idx) => {
          if (part.type === "reasoning") {
            return (
              <div
                key={`r-${idx}`}
                className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"
              >
                <BrainIcon className="mt-0.5 size-3.5 shrink-0" />
                <p>{part.text}</p>
              </div>
            )
          }
          if (part.type === "tool") {
            return (
              <ToolPartCard
                key={`t-${idx}`}
                part={part}
                onToolApproval={onToolApproval}
              />
            )
          }
          return null
        })}
      </CollapsibleContent>
    </Collapsible>
  )
}

function ChatMessageRow({
  message,
  onToolApproval,
}: {
  message: ChatMessageRecord
  onToolApproval: (approvalId: string, approved: boolean) => void
}) {
  const [copied, setCopied] = React.useState(false)

  if (message.role === "user") {
    const text = message.parts
      .filter((p): p is Extract<MessagePart, { type: "text" }> => p.type === "text")
      .map((p) => p.text)
      .join("\n")
    return (
      <div className="flex justify-end">
        <div className="max-w-[82%] rounded-2xl bg-secondary px-4 py-2.5 text-sm text-secondary-foreground">
          {text}
        </div>
      </div>
    )
  }

  // 把 reasoning + 已完成 tool 归入 Worked 折叠区，待审批工具、Plan、正文直接展示
  const workedParts: MessagePart[] = []
  const visibleParts: MessagePart[] = []
  for (const part of message.parts) {
    if (
      part.type === "reasoning" ||
      (part.type === "tool" && part.state === "output-available")
    ) {
      workedParts.push(part)
    } else {
      visibleParts.push(part)
    }
  }

  const copyText = message.parts
    .filter((p): p is Extract<MessagePart, { type: "text" }> => p.type === "text")
    .map((p) => p.text)
    .join("\n\n")

  return (
    <div className="flex flex-col items-start gap-2">
      {visibleParts.map((part, idx) => {
        if (part.type === "plan") {
          return (
            <div
              key={`plan-${idx}`}
              className="flex flex-col gap-1 rounded-lg border bg-muted/25 px-3 py-2 text-xs"
            >
              {part.entries.map((entry, eIdx) => {
                const done = entry.status === "completed"
                return (
                  <div
                    key={eIdx}
                    className="flex items-center gap-2 text-muted-foreground"
                  >
                    {done ? (
                      <CheckIcon className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <CircleIcon className="size-3 shrink-0" />
                    )}
                    <span className={cn(done && "line-through")}>
                      {entry.content}
                    </span>
                  </div>
                )
              })}
            </div>
          )
        }
        return null
      })}

      {workedParts.length > 0 && (
        <WorkedFold
          durationSec={message.durationSec}
          parts={workedParts}
          onToolApproval={onToolApproval}
        />
      )}

      {visibleParts.map((part, idx) => {
        if (part.type === "text") {
          return (
            <div
              key={`txt-${idx}`}
              className="w-full space-y-2 text-sm leading-relaxed text-foreground [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:bg-muted/60 [&_pre]:p-3 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_ul]:list-disc [&_ul]:pl-5"
            >
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {part.text}
              </ReactMarkdown>
            </div>
          )
        }
        if (part.type === "tool") {
          return (
            <div key={`act-tool-${idx}`} className="w-full">
              <ToolPartCard part={part} onToolApproval={onToolApproval} />
            </div>
          )
        }
        return null
      })}

      {copyText && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Copy response"
          className="size-7 text-muted-foreground"
          onClick={() => {
            if (typeof navigator !== "undefined" && navigator.clipboard) {
              navigator.clipboard.writeText(copyText).catch(() => {})
            }
            setCopied(true)
            setTimeout(() => setCopied(false), 1400)
          }}
        >
          {copied ? (
            <CheckIcon className="size-3.5 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <CopyIcon className="size-3.5" />
          )}
        </Button>
      )}
    </div>
  )
}

const MODES = [
  { key: "three-pane", label: "三栏工作区（含文件面板）" },
  { key: "two-pane", label: "双栏（收起右栏）" },
  { key: "empty", label: "空会话状态" },
] as const

type ModeKey = (typeof MODES)[number]["key"]

function SimpleAiWorkspace({ mode }: { mode: ModeKey }) {
  const [navId, setNavId] = React.useState<(typeof NAV_ITEMS)[number]["id"]>(
    "chat"
  )
  const [messages, setMessages] = React.useState<ChatMessageRecord[]>(() =>
    mode === "empty" ? [] : INITIAL_MESSAGES
  )
  const [input, setInput] = React.useState("")
  const [attachments, setAttachments] = React.useState<string[]>([])
  const [mentionOpen, setMentionOpen] = React.useState(false)
  const [isStreaming, setIsStreaming] = React.useState(false)
  const [panelOpen, setPanelOpen] = React.useState(mode === "three-pane")
  const [tabs, setTabs] = React.useState<ChatSidePanelTab[]>(() =>
    mode === "three-pane" ? [{ id: "tab-files", type: "files" }] : []
  )
  const [activeTabId, setActiveTabId] = React.useState<string | null>(() =>
    mode === "three-pane" ? "tab-files" : null
  )
  const [sideWidthPct, setSideWidthPct] = React.useState(38)
  const [atBottom, setAtBottom] = React.useState(true)

  const layoutRef = React.useRef<HTMLDivElement>(null)
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const scrollToBottom = React.useCallback((smooth = true) => {
    const el = scrollRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" })
  }, [])

  React.useEffect(() => {
    scrollToBottom(false)
  }, [messages.length, scrollToBottom])

  const openToolTab = (tool: ChatSidePanelTool) => {
    setPanelOpen(true)
    const existing = tabs.find((t) => t.type === tool)
    if (existing) {
      setActiveTabId(existing.id)
      return
    }
    const id = `tab-${tool}-${Date.now()}`
    setTabs((prev) => [...prev, { id, type: tool }])
    setActiveTabId(id)
  }

  const closeTab = (tabId: string) => {
    const idx = tabs.findIndex((t) => t.id === tabId)
    const next = tabs.filter((t) => t.id !== tabId)
    setTabs(next)
    if (activeTabId === tabId) {
      setActiveTabId((next[idx] ?? next[idx - 1])?.id ?? null)
    }
  }

  const togglePanel = () => {
    if (panelOpen) {
      setPanelOpen(false)
    } else {
      setPanelOpen(true)
      if (tabs.length === 0) {
        const id = "tab-files"
        setTabs([{ id, type: "files" }])
        setActiveTabId(id)
      }
    }
  }

  // 水平拖拽调整右侧面板宽度
  const startResize = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    const container = layoutRef.current
    if (!container) return
    const rect = container.getBoundingClientRect()

    const onMove = (ev: PointerEvent) => {
      const rightPx = rect.right - ev.clientX
      const pct = (rightPx / rect.width) * 100
      setSideWidthPct(Math.min(55, Math.max(24, pct)))
    }
    const onUp = () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
    }
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
  }

  const handleToolApproval = (approvalId: string, approved: boolean) => {
    setMessages((prev) =>
      prev.map((m) => ({
        ...m,
        parts: m.parts.map((p) => {
          if (p.type === "tool" && p.approvalId === approvalId) {
            return approved
              ? {
                  ...p,
                  state: "output-available" as const,
                  output: { path: "/workspace/src/lib/money.ts", ok: true },
                }
              : {
                  ...p,
                  state: "output-denied" as const,
                  deniedReason: "User rejected patch",
                }
          }
          if (approved && p.type === "plan") {
            return {
              ...p,
              entries: p.entries.map((entry) => ({
                ...entry,
                status: "completed" as const,
              })),
            }
          }
          return p
        }),
      }))
    )

    setIsStreaming(true)
    timerRef.current = setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        approved
          ? {
              id: `m-approved-${Date.now()}`,
              role: "assistant",
              durationSec: 5,
              parts: APPROVED_FOLLOWUP_PARTS,
            }
          : {
              id: `m-denied-${Date.now()}`,
              role: "assistant",
              parts: [
                {
                  type: "text",
                  text: "Left `money.ts` unchanged. Say if you want a different patch.",
                },
              ],
            },
      ])
      setIsStreaming(false)
    }, 600)
  }

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault()
    if (isStreaming) {
      if (timerRef.current) clearTimeout(timerRef.current)
      setIsStreaming(false)
      return
    }
    const trimmed = input.trim()
    if (!trimmed && attachments.length === 0) return

    const content = [
      trimmed,
      attachments.length > 0 ? `[Attached: ${attachments.join(", ")}]` : "",
    ]
      .filter(Boolean)
      .join("\n")

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", parts: [{ type: "text", text: content }] },
    ])
    setInput("")
    setAttachments([])
    setMentionOpen(false)
    setIsStreaming(true)

    timerRef.current = setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          durationSec: 4,
          parts: [
            {
              type: "reasoning",
              text: "Checking workspace files to ground the answer against src/lib/money.ts and open-invoices.csv.",
            },
            {
              type: "tool",
              toolName: "read",
              state: "output-available",
              input: { path: "/workspace/data/open-invoices.csv" },
              output:
                "INV-1042,Northside Distributors,7500000,2026-06-24\nINV-1038,Bayview Supply,1240000,2026-06-26",
            },
            {
              type: "text",
              text: `Checked the workspace for **"${trimmed || "your attachment"}"**.\n\n- Invoice \`INV-1042\` (Northside Distributors) formats cleanly to **$75,000.00** using \`formatMinor(7_500_000)\`.\n- You can inspect \`open-invoices.csv\` or \`money.ts\` directly in the right-hand **Files** panel.`,
            },
          ],
        },
      ])
      setIsStreaming(false)
    }, 800)
  }

  return (
    <MiniShell>
      <AppSidebar activeId={navId} onSelect={setNavId} />
      <SidebarInset className="min-h-0 overflow-hidden">
        <div
          ref={layoutRef}
          className="flex h-full min-h-0 w-full overflow-hidden bg-background"
        >
          {/* Main Chat Column */}
          <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
            <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b px-3">
              <div className="flex min-w-0 items-center gap-2">
                <SidebarTrigger className="-ml-1" />
                <BotIcon className="size-4 shrink-0 text-muted-foreground" />
                <span className="truncate text-sm font-medium">Assistant</span>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="size-7 shrink-0"
                      aria-label="More actions"
                    >
                      <MoreHorizontalIcon className="size-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-48">
                    <DropdownMenuItem
                      onSelect={() => {
                        const text = messages
                          .map((m) =>
                            m.parts
                              .filter(
                                (p): p is Extract<MessagePart, { type: "text" }> =>
                                  p.type === "text"
                              )
                              .map((p) => `${m.role}: ${p.text}`)
                              .join("\n")
                          )
                          .join("\n\n")
                        navigator.clipboard?.writeText(text).catch(() => {})
                      }}
                    >
                      <ClipboardCopyIcon className="size-3.5" />
                      Copy conversation
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      onSelect={() => setMessages([])}
                    >
                      <Trash2Icon className="size-3.5" />
                      Delete conversation
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {!panelOpen && (
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="size-7 shrink-0"
                  aria-label="Open side panel"
                  onClick={togglePanel}
                >
                  <PanelRightIcon className="size-4" />
                </Button>
              )}
            </header>

            {/* Message Scroller */}
            <div className="relative min-h-0 flex-1 overflow-hidden">
              <div
                ref={scrollRef}
                onScroll={() => {
                  const el = scrollRef.current
                  if (!el) return
                  setAtBottom(
                    el.scrollHeight - el.scrollTop - el.clientHeight < 48
                  )
                }}
                className="h-full overflow-y-auto"
              >
                {messages.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
                    <div className="flex size-10 items-center justify-center rounded-xl border bg-muted/50">
                      <MessageCircleDashedIcon className="size-5 text-muted-foreground" />
                    </div>
                    <h3 className="text-base font-medium">How can I help?</h3>
                    <p className="max-w-xs text-xs text-muted-foreground">
                      Ask a question to see tools, files, and mentions.
                    </p>
                  </div>
                ) : (
                  <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 p-4">
                    {messages.map((m) => (
                      <ChatMessageRow
                        key={m.id}
                        message={m}
                        onToolApproval={handleToolApproval}
                      />
                    ))}
                  </div>
                )}
              </div>

              {!atBottom && (
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  aria-label="Scroll to bottom"
                  onClick={() => scrollToBottom(true)}
                  className="absolute right-4 bottom-3 z-10 size-8 rounded-full bg-background shadow-sm"
                >
                  <ArrowDownIcon className="size-4" />
                </Button>
              )}
            </div>

            {/* Bottom Input */}
            <div className="shrink-0 bg-background px-3 pt-1 pb-3">
              <div className="relative mx-auto w-full max-w-3xl">
                {mentionOpen && (
                  <div className="absolute bottom-full left-0 z-20 mb-2 w-52 rounded-lg border bg-popover p-1 shadow-md">
                    <div className="px-2 py-1 text-[11px] font-medium text-muted-foreground">
                      Mention teammate
                    </div>
                    {MOCK_MEMBERS.map((member) => (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => {
                          setInput((prev) => `${prev}@${member.name} `)
                          setMentionOpen(false)
                        }}
                        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-accent"
                      >
                        <span className="flex size-5 items-center justify-center rounded-full bg-muted text-[10px] font-semibold">
                          {member.name[0]}
                        </span>
                        <span>{member.name}</span>
                      </button>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={handleSubmit}
                  className="rounded-2xl border border-input bg-background shadow-xs focus-within:border-ring"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) {
                        setAttachments((prev) => [
                          ...prev,
                          ...Array.from(e.target.files!).map((f) => f.name),
                        ])
                      }
                      e.target.value = ""
                    }}
                  />

                  {attachments.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 px-3 pt-2.5">
                      {attachments.map((name, i) => (
                        <span
                          key={`${name}-${i}`}
                          className="inline-flex items-center gap-1 rounded-md border bg-muted/60 px-2 py-0.5 text-xs"
                        >
                          <PaperclipIcon className="size-3 text-muted-foreground" />
                          <span className="max-w-32 truncate">{name}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setAttachments((prev) =>
                                prev.filter((_, idx) => idx !== i)
                              )
                            }
                            aria-label="Remove file"
                          >
                            <XIcon className="size-3 text-muted-foreground hover:text-destructive" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault()
                        handleSubmit()
                      }
                    }}
                    rows={1}
                    placeholder="Ask anything..."
                    className="min-h-10 max-h-24 w-full resize-none bg-transparent px-3.5 pt-2.5 pb-1 text-sm outline-none placeholder:text-muted-foreground"
                  />

                  <div className="flex items-center gap-1.5 px-2.5 pb-2">
                    <Button
                      type="button"
                      size="icon"
                      variant={mentionOpen ? "default" : "outline"}
                      className="size-7 rounded-lg"
                      aria-label="Mention member"
                      onClick={() => setMentionOpen((o) => !o)}
                    >
                      <AtSignIcon className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      className="size-7 rounded-lg"
                      aria-label="Add files"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <PaperclipIcon className="size-3.5" />
                    </Button>
                    <div className="ml-auto">
                      <Button
                        type="submit"
                        size="icon"
                        className="size-7 rounded-lg"
                        aria-label={isStreaming ? "Stop" : "Send"}
                        disabled={
                          !isStreaming &&
                          !input.trim() &&
                          attachments.length === 0
                        }
                      >
                        {isStreaming ? (
                          <SquareIcon className="size-3 fill-current" />
                        ) : (
                          <ArrowUpIcon className="size-3.5" />
                        )}
                      </Button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* Resizable Handle + Right Side Panel */}
          {panelOpen && (
            <>
              <div
                role="separator"
                aria-orientation="vertical"
                aria-label="Resize side panel"
                onPointerDown={startResize}
                className="group flex w-2 shrink-0 cursor-col-resize items-center justify-center bg-transparent transition-colors hover:bg-muted/80"
              >
                <GripVerticalIcon className="size-3 text-muted-foreground/50 group-hover:text-foreground" />
              </div>
              <div
                style={{ width: `${sideWidthPct}%` }}
                className="flex min-h-0 shrink-0 flex-col overflow-hidden rounded-l-xl border-l border-border bg-accent/5 shadow-xs"
              >
                <ChatSidePanel
                  tabs={tabs}
                  activeTabId={activeTabId}
                  onClosePanel={() => setPanelOpen(false)}
                  onOpenToolTab={openToolTab}
                  onCloseTab={closeTab}
                  onSelectTab={setActiveTabId}
                />
              </div>
            </>
          )}
        </div>
      </SidebarInset>
    </MiniShell>
  )
}

export default function Demo() {
  const [mode, setMode] = React.useState<ModeKey>("three-pane")

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={MODES} value={mode} onChange={setMode} />
      <SimpleAiWorkspace key={mode} mode={mode} />
    </div>
  )
}
