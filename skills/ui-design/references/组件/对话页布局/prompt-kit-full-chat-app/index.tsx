// 来源：https://www.prompt-kit.com/blocks （ibelick/prompt-kit full-chat-app.tsx、chat-container.tsx），许可证 MIT
// 移植：保留原作 zola.chat 左侧按时间分组 Sidebar（New Chat + 搜索筛选 + 历史切换）、顶部 56px 标题栏、居中 768px 对话流（直接用 use-stick-to-bottom 驱动自动贴底与 ScrollButton 回底浮钮）和底部圆角胶囊输入区；
// 适配：使用本地 mini-frame 把 @/ui/sidebar 收进 560px 迷你应用框并支持「桌面 / 窄屏」抽屉切换；Markdown 渲染改用 react-markdown + remark-gfm。

import * as React from "react"
import {
  ArrowUp,
  Check,
  Copy,
  Globe,
  Mic,
  MoreHorizontal,
  Pencil,
  Plus,
  PlusIcon,
  Search,
  ThumbsDown,
  ThumbsUp,
  Trash,
} from "lucide-react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

import { cn } from "@/lib/utils"
import { VariantTabs } from "@/lib/variant-tabs"
import { Button } from "@/ui/button"
import { Input } from "@/ui/input"
import {
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarTrigger,
} from "@/ui/sidebar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip"

import {
  ChatContainerContent,
  ChatContainerRoot,
  ScrollButton,
} from "./chat-container"
import { MiniApp, MiniSidebar, useMiniSidebar } from "./mini-frame"

interface ChatMessageItem {
  id: string
  role: "user" | "assistant"
  content: string
}

interface ConversationItem {
  id: string
  title: string
  period: "Today" | "Yesterday" | "Last 7 days" | "Last month"
  messages: ChatMessageItem[]
}

const INITIAL_CONVERSATIONS: ConversationItem[] = [
  {
    id: "t1",
    period: "Today",
    title: "Project roadmap discussion",
    messages: [
      {
        id: "1",
        role: "user",
        content: "Hello! Can you help me with a coding question?",
      },
      {
        id: "2",
        role: "assistant",
        content:
          "Of course! I'd be happy to help with your coding question. What would you like to know?",
      },
      {
        id: "3",
        role: "user",
        content: "How do I create a responsive layout with CSS Grid?",
      },
      {
        id: "4",
        role: "assistant",
        content:
          "Creating a responsive layout with CSS Grid is straightforward. Here's a basic example:\n\n```css\n.container {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));\n  gap: 1rem;\n}\n```\n\nThis creates a grid where:\n- Columns automatically fit as many as possible\n- Each column is at least 250px wide\n- Columns expand to fill available space\n- There's a 1rem gap between items\n\nWould you like me to explain more about how this works?",
      },
    ],
  },
  {
    id: "t2",
    period: "Today",
    title: "API Documentation Review",
    messages: [
      {
        id: "t2-1",
        role: "user",
        content: "Can you review our rate limiting docs for `/v1/completions`?",
      },
      {
        id: "t2-2",
        role: "assistant",
        content:
          "The endpoint descriptions need more detail about rate limiting:\n\n- Document `X-RateLimit-Remaining` and `Retry-After` headers.\n- Clarify burst vs. sustained token-per-minute windows.\n- Include a short exponential backoff snippet in TypeScript.",
      },
    ],
  },
  {
    id: "t3",
    period: "Today",
    title: "Frontend Bug Analysis",
    messages: [
      {
        id: "t3-1",
        role: "user",
        content: "Why does the user profile card crash on first paint?",
      },
      {
        id: "t3-2",
        role: "assistant",
        content:
          "I found the issue — we need to handle the `null` state in the user profile component before reading `user.avatarUrl`.",
      },
    ],
  },
  {
    id: "y1",
    period: "Yesterday",
    title: "Database Schema Design",
    messages: [
      {
        id: "y1-1",
        role: "user",
        content: "How should we index the messages table for cursor pagination?",
      },
      {
        id: "y1-2",
        role: "assistant",
        content:
          "Add a composite index on `(thread_id, created_at DESC, id DESC)` so keyset pagination avoids full table scans.",
      },
    ],
  },
  {
    id: "y2",
    period: "Yesterday",
    title: "Performance Optimization",
    messages: [
      {
        id: "y2-1",
        role: "user",
        content: "Summarize the bundle impact after lazy-loading syntax themes.",
      },
      {
        id: "y2-2",
        role: "assistant",
        content:
          "The lazy loading implementation reduced initial load time by 40% and shaved 180 KB gzipped off the main chunk.",
      },
    ],
  },
  {
    id: "w1",
    period: "Last 7 days",
    title: "Authentication Flow",
    messages: [
      {
        id: "w1-1",
        role: "user",
        content: "Outline the OAuth2 PKCE flow with rotating refresh tokens.",
      },
      {
        id: "w1-2",
        role: "assistant",
        content:
          "We should implement the OAuth2 PKCE flow with short-lived access tokens (15m) and HttpOnly rotating refresh tokens.",
      },
    ],
  },
  {
    id: "w2",
    period: "Last 7 days",
    title: "Component Library",
    messages: [
      {
        id: "w2-1",
        role: "user",
        content: "Check the new PromptInput spacing tokens against our guidelines.",
      },
      {
        id: "w2-2",
        role: "assistant",
        content:
          "These new UI components follow the design system guidelines cleanly—consistent `rounded-3xl` radii and 12px inner padding.",
      },
    ],
  },
  {
    id: "w3",
    period: "Last 7 days",
    title: "UI/UX Feedback",
    messages: [
      {
        id: "w3-1",
        role: "user",
        content: "What did testers say about the collapsible sidebar?",
      },
      {
        id: "w3-2",
        role: "assistant",
        content:
          "The navigation redesign received positive feedback from the test group, especially the quiet header and generous breathing room.",
      },
    ],
  },
  {
    id: "m1",
    period: "Last month",
    title: "Initial Project Setup",
    messages: [
      {
        id: "m1-1",
        role: "user",
        content: "Verify our Vite + Tailwind v4 starter checklist.",
      },
      {
        id: "m1-2",
        role: "assistant",
        content:
          "All development environments are now configured consistently with strict TypeScript and Tailwind v4 theme variables.",
      },
    ],
  },
]

const PERIODS: ConversationItem["period"][] = [
  "Today",
  "Yesterday",
  "Last 7 days",
  "Last month",
]

function ActionTooltip({
  tooltip,
  children,
}: {
  tooltip: string
  children: React.ReactNode
}) {
  return (
    <Tooltip delayDuration={100}>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="top" className="text-xs">
        {tooltip}
      </TooltipContent>
    </Tooltip>
  )
}

function ChatSidebar({
  conversations,
  activeId,
  onSelect,
  onNewChat,
}: {
  conversations: ConversationItem[]
  activeId: string
  onSelect: (id: string) => void
  onNewChat: () => void
}) {
  const { closeMobileDrawer } = useMiniSidebar()
  const [searchOpen, setSearchOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return conversations
    return conversations.filter((c) => c.title.toLowerCase().includes(q))
  }, [conversations, query])

  return (
    <MiniSidebar>
      <SidebarHeader className="flex flex-col gap-2 px-2 py-3">
        <div className="flex flex-row items-center justify-between gap-2">
          <div className="flex flex-row items-center gap-2 px-2">
            <div className="size-7 rounded-md bg-primary/10" />
            <div className="text-sm font-medium tracking-tight text-primary">
              zola.chat
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label="Search conversations"
            onClick={() => setSearchOpen((o) => !o)}
          >
            <Search className="size-4" />
          </Button>
        </div>
        {searchOpen && (
          <div className="px-2">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search chats..."
              className="h-8 text-xs"
            />
          </div>
        )}
      </SidebarHeader>
      <SidebarContent className="pt-2">
        <div className="px-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onNewChat()
              closeMobileDrawer()
            }}
            className="mb-3 flex w-full items-center gap-2"
          >
            <PlusIcon className="size-4" />
            <span>New Chat</span>
          </Button>
        </div>
        {PERIODS.map((period) => {
          const items = filtered.filter((c) => c.period === period)
          if (items.length === 0) return null
          return (
            <SidebarGroup key={period}>
              <SidebarGroupLabel>{period}</SidebarGroupLabel>
              <SidebarMenu>
                {items.map((conversation) => (
                  <SidebarMenuButton
                    key={conversation.id}
                    isActive={conversation.id === activeId}
                    onClick={() => {
                      onSelect(conversation.id)
                      closeMobileDrawer()
                    }}
                  >
                    <span className="truncate">{conversation.title}</span>
                  </SidebarMenuButton>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          )
        })}
      </SidebarContent>
    </MiniSidebar>
  )
}

function ChatContent({
  conversation,
  onUpdateMessages,
  onUpdateTitle,
}: {
  conversation: ConversationItem
  onUpdateMessages: (updater: (prev: ChatMessageItem[]) => ChatMessageItem[]) => void
  onUpdateTitle: (title: string) => void
}) {
  const [prompt, setPrompt] = React.useState("")
  const [isLoading, setIsLoading] = React.useState(false)
  const [searchEnabled, setSearchEnabled] = React.useState(false)
  const [voiceActive, setVoiceActive] = React.useState(false)
  const [copiedId, setCopiedId] = React.useState<string | null>(null)
  const [votes, setVotes] = React.useState<Record<string, "up" | "down">>({})

  const timersRef = React.useRef<ReturnType<typeof setTimeout>[]>([])

  const clearTimers = React.useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t))
    timersRef.current = []
  }, [])

  React.useEffect(() => clearTimers, [clearTimers])

  const stopGeneration = () => {
    clearTimers()
    setIsLoading(false)
  }

  const handleSubmit = () => {
    if (isLoading) {
      stopGeneration()
      return
    }
    const trimmed = prompt.trim()
    if (!trimmed) return

    setPrompt("")
    setIsLoading(true)

    if (conversation.messages.length === 0) {
      onUpdateTitle(
        trimmed.length > 36 ? `${trimmed.slice(0, 36)}…` : trimmed
      )
    }

    const userMsg: ChatMessageItem = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    }
    onUpdateMessages((prev) => [...prev, userMsg])

    const assistantId = `a-${Date.now()}`
    const fullText = `This is a simulated response to: **"${trimmed}"**.\n\nThe layout uses a sticky 56px header, a centered \`max-w-3xl\` stick-to-bottom conversation stream, and a pill-shaped bottom composer.`
    const words = fullText.split(" ")

    const startTimer = setTimeout(() => {
      onUpdateMessages((prev) => [
        ...prev,
        { id: assistantId, role: "assistant", content: "" },
      ])
      words.forEach((_, idx) => {
        const t = setTimeout(() => {
          const partial = words.slice(0, idx + 1).join(" ")
          onUpdateMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: partial } : m
            )
          )
          if (idx === words.length - 1) {
            setIsLoading(false)
          }
        }, idx * 35)
        timersRef.current.push(t)
      })
    }, 550)

    timersRef.current.push(startTimer)
  }

  const handleCopy = (id: string, content: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(content).catch(() => {})
    }
    setCopiedId(id)
    setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1400)
  }

  const handleDeleteMessage = (id: string) => {
    onUpdateMessages((prev) => prev.filter((m) => m.id !== id))
  }

  return (
    <main className="flex h-full min-h-0 flex-col overflow-hidden bg-background">
      <header className="z-10 flex h-14 w-full shrink-0 items-center gap-2 border-b bg-background px-4">
        <SidebarTrigger className="-ml-1" />
        <div className="truncate text-sm font-medium text-foreground">
          {conversation.title}
        </div>
      </header>

      <div className="relative min-h-0 flex-1 overflow-y-auto">
        <ChatContainerRoot key={conversation.id} className="h-full">
          {conversation.messages.length === 0 ? (
            <ChatContainerContent className="h-full items-center justify-center gap-2 px-6 text-center">
              <div className="size-10 rounded-xl bg-primary/10" />
              <p className="text-base font-medium text-foreground">
                Start a new conversation
              </p>
              <p className="text-xs text-muted-foreground">
                Type a prompt below to stream a reply inside this workspace.
              </p>
            </ChatContainerContent>
          ) : (
            <ChatContainerContent className="space-y-6 px-5 py-8">
              {conversation.messages.map((message, index) => {
                const isAssistant = message.role === "assistant"
                const isLastMessage =
                  index === conversation.messages.length - 1

                return (
                  <div
                    key={message.id}
                    className={cn(
                      "mx-auto flex w-full max-w-3xl flex-col gap-2 px-2 md:px-6",
                      isAssistant ? "items-start" : "items-end"
                    )}
                  >
                    {isAssistant ? (
                      <div className="group flex w-full flex-col gap-1">
                        <div className="flex-1 space-y-2.5 text-sm leading-relaxed text-foreground [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:bg-muted/60 [&_pre]:p-3 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_ul]:list-disc [&_ul]:pl-5">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {message.content || "..."}
                          </ReactMarkdown>
                        </div>
                        <div
                          className={cn(
                            "-ml-2 flex gap-0.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100",
                            isLastMessage && "opacity-100"
                          )}
                        >
                          <ActionTooltip tooltip="Copy">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="size-7 rounded-full"
                              onClick={() =>
                                handleCopy(message.id, message.content)
                              }
                            >
                              {copiedId === message.id ? (
                                <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Copy className="size-3.5" />
                              )}
                            </Button>
                          </ActionTooltip>
                          <ActionTooltip tooltip="Upvote">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className={cn(
                                "size-7 rounded-full",
                                votes[message.id] === "up" &&
                                  "text-emerald-600 dark:text-emerald-400"
                              )}
                              onClick={() =>
                                setVotes((v) => ({
                                  ...v,
                                  [message.id]:
                                    v[message.id] === "up" ? "down" : "up",
                                }))
                              }
                            >
                              <ThumbsUp className="size-3.5" />
                            </Button>
                          </ActionTooltip>
                          <ActionTooltip tooltip="Downvote">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className={cn(
                                "size-7 rounded-full",
                                votes[message.id] === "down" &&
                                  "text-destructive"
                              )}
                              onClick={() =>
                                setVotes((v) => ({
                                  ...v,
                                  [message.id]:
                                    v[message.id] === "down" ? "up" : "down",
                                }))
                              }
                            >
                              <ThumbsDown className="size-3.5" />
                            </Button>
                          </ActionTooltip>
                        </div>
                      </div>
                    ) : (
                      <div className="group flex flex-col items-end gap-1">
                        <div className="max-w-[85%] rounded-3xl bg-muted px-5 py-2.5 text-sm text-primary sm:max-w-[75%]">
                          {message.content}
                        </div>
                        <div className="flex gap-0.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                          <ActionTooltip tooltip="Edit">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="size-7 rounded-full"
                              onClick={() => setPrompt(message.content)}
                            >
                              <Pencil className="size-3.5" />
                            </Button>
                          </ActionTooltip>
                          <ActionTooltip tooltip="Delete">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="size-7 rounded-full"
                              onClick={() => handleDeleteMessage(message.id)}
                            >
                              <Trash className="size-3.5" />
                            </Button>
                          </ActionTooltip>
                          <ActionTooltip tooltip="Copy">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="size-7 rounded-full"
                              onClick={() =>
                                handleCopy(message.id, message.content)
                              }
                            >
                              {copiedId === message.id ? (
                                <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Copy className="size-3.5" />
                              )}
                            </Button>
                          </ActionTooltip>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </ChatContainerContent>
          )}
          <div className="pointer-events-none absolute bottom-4 left-1/2 flex w-full max-w-3xl -translate-x-1/2 justify-end px-5">
            <ScrollButton className="shadow-sm" />
          </div>
        </ChatContainerRoot>
      </div>

      <div className="z-10 shrink-0 bg-background px-3 pb-3 md:px-5 md:pb-4">
        <div className="mx-auto max-w-3xl">
          <div className="relative z-10 w-full rounded-3xl border border-input bg-popover p-0 pt-1 shadow-xs">
            <div className="flex flex-col">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault()
                    handleSubmit()
                  }
                }}
                rows={1}
                placeholder="Ask anything"
                className="min-h-[42px] max-h-28 w-full resize-none bg-transparent pt-2.5 pr-4 pl-4 text-sm leading-[1.35] outline-none placeholder:text-muted-foreground"
              />

              <div className="mt-2 flex w-full items-center justify-between gap-2 px-3 pb-2.5">
                <div className="flex items-center gap-1.5">
                  <ActionTooltip tooltip="Add a new action">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="size-8 rounded-full"
                    >
                      <Plus className="size-4" />
                    </Button>
                  </ActionTooltip>

                  <ActionTooltip tooltip="Search">
                    <Button
                      type="button"
                      variant={searchEnabled ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSearchEnabled((s) => !s)}
                      className="h-8 gap-1.5 rounded-full px-3 text-xs"
                    >
                      <Globe className="size-3.5" />
                      Search
                    </Button>
                  </ActionTooltip>

                  <ActionTooltip tooltip="More actions">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="size-8 rounded-full"
                    >
                      <MoreHorizontal className="size-4" />
                    </Button>
                  </ActionTooltip>
                </div>

                <div className="flex items-center gap-1.5">
                  <ActionTooltip tooltip="Voice input">
                    <Button
                      type="button"
                      variant={voiceActive ? "default" : "outline"}
                      size="icon"
                      onClick={() => setVoiceActive((v) => !v)}
                      className="size-8 rounded-full"
                    >
                      <Mic className="size-4" />
                    </Button>
                  </ActionTooltip>

                  <Button
                    type="button"
                    size="icon"
                    disabled={!prompt.trim() && !isLoading}
                    onClick={handleSubmit}
                    aria-label={isLoading ? "Stop" : "Send"}
                    className="size-8 rounded-full"
                  >
                    {!isLoading ? (
                      <ArrowUp className="size-4" />
                    ) : (
                      <span className="size-2.5 rounded-xs bg-primary-foreground" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

const VIEWS = [
  { key: "desktop", label: "桌面" },
  { key: "mobile", label: "窄屏（移动端抽屉）" },
] as const

type ViewKey = (typeof VIEWS)[number]["key"]

export default function Demo() {
  const [view, setView] = React.useState<ViewKey>("desktop")
  const [conversations, setConversations] = React.useState<ConversationItem[]>(
    INITIAL_CONVERSATIONS
  )
  const [activeId, setActiveId] = React.useState<string>("t1")

  const activeConversation =
    conversations.find((c) => c.id === activeId) ?? conversations[0]

  const handleNewChat = () => {
    const next: ConversationItem = {
      id: `chat-${Date.now()}`,
      period: "Today",
      title: "New Chat",
      messages: [],
    }
    setConversations((prev) => [next, ...prev])
    setActiveId(next.id)
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VIEWS} value={view} onChange={setView} />
      <MiniApp key={view} mobile={view === "mobile"}>
        <ChatSidebar
          conversations={conversations}
          activeId={activeConversation.id}
          onSelect={setActiveId}
          onNewChat={handleNewChat}
        />
        <SidebarInset className="min-h-0 overflow-hidden">
          <ChatContent
            conversation={activeConversation}
            onUpdateMessages={(updater) =>
              setConversations((prev) =>
                prev.map((c) =>
                  c.id === activeConversation.id
                    ? { ...c, messages: updater(c.messages) }
                    : c
                )
              )
            }
            onUpdateTitle={(title) =>
              setConversations((prev) =>
                prev.map((c) =>
                  c.id === activeConversation.id ? { ...c, title } : c
                )
              )
            }
          />
        </SidebarInset>
      </MiniApp>
    </div>
  )
}
