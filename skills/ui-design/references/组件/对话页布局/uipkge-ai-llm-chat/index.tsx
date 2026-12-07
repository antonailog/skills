// 来源：https://uipkge.dev （https://registry.directory/uday-a/uipkge-registry/ai-llm-chat.md ，uday-a/uipkge-registry），许可证 MIT
// 移植：保留原作 886 行单文件完整状态机、侧栏按日期分组、搜索、重命名/删除、4 张空态建议瓷砖、模型切换与流式生成停止；
// 适配：外层改为 560px 迷你应用框；Input 前缀图标改用相对容器 + @/ui/input；typing-dot 动画加 id 前缀；
// 顶部加 VariantTabs 方便一键切换「对话流 / 空状态起始」预览，不在挂载时自动聚焦。

import * as React from "react"
import {
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  Code,
  Copy,
  Lightbulb,
  MessageSquarePlus,
  MoreHorizontal,
  PanelLeft,
  PanelLeftClose,
  Paperclip,
  Pencil,
  PenLine,
  RefreshCw,
  Search,
  Settings,
  Sparkles,
  Square,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from "lucide-react"

import { VariantTabs } from "@/lib/variant-tabs"
import { Avatar, AvatarFallback } from "@/ui/avatar"
import { Button } from "@/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu"
import { Input } from "@/ui/input"

import "./uipkge-ai-llm-chat.css"

type Role = "user" | "assistant"
type Feedback = "up" | "down"

interface Turn {
  id: string
  role: Role
  body: string
  code?: { lang: string; content: string }
  createdAt: Date
}

interface Thread {
  id: string
  title: string
  updatedAt: Date
  turns: Turn[]
}

const now = new Date()
const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000)
const sevenDays = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

const PLACEHOLDER_REPLY =
  "Here is a placeholder response. Wire `onSend` to your streaming endpoint and push assistant tokens onto the last turn as they arrive."

const suggestions = [
  {
    icon: Code,
    label: "Explain this code",
    body: "Walk me through what `useRegistry()` does line by line.",
  },
  {
    icon: PenLine,
    label: "Draft a release note",
    body: "Write a release note for shipping the new inbox + chat blocks.",
  },
  {
    icon: Lightbulb,
    label: "Brainstorm",
    body: "Give me five ideas for verticals to build on top of the uipkge registry.",
  },
  {
    icon: BookOpen,
    label: "Summarise",
    body: 'Summarise the CLAUDE.md "Primitive vs Block" boundary in three bullets.',
  },
]

const models = [
  { id: "opus-4-7", label: "Opus 4.7", hint: "Most capable" },
  { id: "sonnet-4-6", label: "Sonnet 4.6", hint: "Balanced" },
  { id: "haiku-4-5", label: "Haiku 4.5", hint: "Fastest" },
]

const initialThreads: Thread[] = [
  {
    id: "t1",
    title: "Designing the registry block boundary",
    updatedAt: new Date(now.getTime() - 12 * 60 * 1000),
    turns: [
      {
        id: "u1",
        role: "user",
        body: "When should I extract a repeating tile pattern across blocks into a primitive?",
        createdAt: new Date(now.getTime() - 22 * 60 * 1000),
      },
      {
        id: "a1",
        role: "assistant",
        body: 'Short answer: almost never until you have 5+ distinct blocks calling for the *exact same* shape, and the extraction is slot-only with no layout opinion.\n\nThe trap is that StatCard-style primitives — ones that bake an "icon top-right, value below title, trend pill bottom-right" layout — look reusable but lock every block that consumes them. The user installing the block can\'t swap one tile into a chart-led tile without un-abstracting the primitive first.\n\nThe heuristic the CLAUDE.md spells out:',
        createdAt: new Date(now.getTime() - 21 * 60 * 1000),
      },
      {
        id: "a1b",
        role: "assistant",
        body: "Here is the minimal check you can run on any candidate primitive:",
        code: {
          lang: "ts",
          content:
            "// If the prop changes BEHAVIOR -> primitive (variant, disabled, multiple)\n// If the prop changes LAYOUT or WHICH FIELDS RENDER -> block territory\n//\n// Red flag: a primitive that accepts an `items` array of structured records\n// and renders them with a fixed shape. That is layout opinion in a prop.\ninterface KpiItem { title: string; value: string; icon: any; trend: number }\n//                ^ if you see this on a `registry:ui` item, stop.",
        },
        createdAt: new Date(now.getTime() - 20 * 60 * 1000),
      },
      {
        id: "u2",
        role: "user",
        body: "And if the same 3 tiles repeat inside one block file?",
        createdAt: new Date(now.getTime() - 14 * 60 * 1000),
      },
      {
        id: "a2",
        role: "assistant",
        body: 'Leave them inline. The registry rule is "three similar lines is better than a premature abstraction." Blocks are supposed to read top-to-bottom at the call site — that is the whole reason a user installs a block instead of a primitive. The cost of writing the tile out three times is small; the cost of pre-abstracting and getting the shape slightly wrong is high (every consumer downstream pays for it).',
        createdAt: new Date(now.getTime() - 13 * 60 * 1000),
      },
    ],
  },
  {
    id: "t2",
    title: "Tailwind v4 OKLCH dark mode tokens",
    updatedAt: new Date(now.getTime() - 3 * 60 * 60 * 1000),
    turns: [],
  },
  {
    id: "t3",
    title: "Zero-downtime migration plan",
    updatedAt: yesterday,
    turns: [],
  },
  {
    id: "t4",
    title: "Composing kanban + calendar in one view",
    updatedAt: new Date(now.getTime() - 30 * 60 * 60 * 1000),
    turns: [],
  },
  {
    id: "t5",
    title: "shadcn-vue resolver circular warning",
    updatedAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000),
    turns: [],
  },
  {
    id: "t6",
    title: "Cloudflare Pages preview env wiring",
    updatedAt: new Date(now.getTime() - 9 * 24 * 60 * 60 * 1000),
    turns: [],
  },
]

function formatTime(d: Date): string {
  if (d >= todayStart)
    return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday"
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" })
}

function titleFromBody(body: string) {
  return body.slice(0, 48) + (body.length > 48 ? "…" : "")
}

const MODES = [
  { key: "empty", label: "空状态起始（4 建议瓷砖）" },
  { key: "chat", label: "已有对话流" },
] as const

type ModeKey = (typeof MODES)[number]["key"]

export function AiLlmChat({
  initialMode = "empty",
}: {
  initialMode?: ModeKey
} = {}) {
  const [threads, setThreads] = React.useState<Thread[]>(initialThreads)
  const [activeId, setActiveId] = React.useState(
    initialMode === "empty" ? "t2" : "t1"
  )
  const [draft, setDraft] = React.useState("")
  const [sidebarOpen, setSidebarOpen] = React.useState(true)
  const [sidebarSearch, setSidebarSearch] = React.useState("")
  const [activeModel, setActiveModel] = React.useState(models[0])
  const [isStreaming, setIsStreaming] = React.useState(false)
  const [copiedId, setCopiedId] = React.useState<string | null>(null)
  const [feedback, setFeedback] = React.useState<Record<string, Feedback>>({})
  const [attachment, setAttachment] = React.useState<{ name: string } | null>(
    null
  )
  const [renamingId, setRenamingId] = React.useState<string | null>(null)
  const [renameDraft, setRenameDraft] = React.useState("")
  const scrollRoot = React.useRef<HTMLDivElement | null>(null)
  const composer = React.useRef<HTMLTextAreaElement | null>(null)
  const fileInput = React.useRef<HTMLInputElement | null>(null)
  const streamTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const copyTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const activeIdRef = React.useRef(activeId)
  activeIdRef.current = activeId

  const activeThread = threads.find((t) => t.id === activeId) ?? threads[0]
  const turns = activeThread?.turns ?? []
  const isEmpty = turns.length === 0

  const filteredThreads = React.useMemo(() => {
    const q = sidebarSearch.trim().toLowerCase()
    return q
      ? threads.filter((t) => t.title.toLowerCase().includes(q))
      : threads
  }, [threads, sidebarSearch])

  const groupedThreads = React.useMemo(() => {
    const today: Thread[] = []
    const ydy: Thread[] = []
    const week: Thread[] = []
    const earlier: Thread[] = []
    for (const t of [...filteredThreads].sort(
      (a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()
    )) {
      if (t.updatedAt >= todayStart) today.push(t)
      else if (t.updatedAt.toDateString() === yesterday.toDateString())
        ydy.push(t)
      else if (t.updatedAt >= sevenDays) week.push(t)
      else earlier.push(t)
    }
    return [
      { key: "Today", items: today },
      { key: "Yesterday", items: ydy },
      { key: "Previous 7 days", items: week },
      { key: "Earlier", items: earlier },
    ].filter((g) => g.items.length > 0)
  }, [filteredThreads])

  function scrollToBottom() {
    if (!scrollRoot.current) return
    scrollRoot.current.scrollTop = scrollRoot.current.scrollHeight
  }

  function autosizeComposer() {
    const el = composer.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }

  React.useEffect(() => {
    scrollToBottom()
  }, [activeId, turns.length, isStreaming])

  React.useEffect(() => {
    autosizeComposer()
  }, [draft])

  React.useEffect(() => {
    return () => {
      if (streamTimer.current) clearTimeout(streamTimer.current)
      if (copyTimer.current) clearTimeout(copyTimer.current)
    }
  }, [])

  function selectThread(id: string) {
    setActiveId(id)
    setRenamingId(null)
  }

  function newChat() {
    const t: Thread = {
      id: `t${Date.now()}`,
      title: "New chat",
      updatedAt: new Date(),
      turns: [],
    }
    setThreads((prev) => [t, ...prev])
    setActiveId(t.id)
    setDraft("")
    setAttachment(null)
    requestAnimationFrame(() => composer.current?.focus({ preventScroll: true }))
  }

  function patchThread(id: string, updater: (t: Thread) => Thread) {
    setThreads((prev) => prev.map((t) => (t.id === id ? updater(t) : t)))
  }

  function startStream(threadId: string) {
    setIsStreaming(true)
    if (streamTimer.current) clearTimeout(streamTimer.current)
    streamTimer.current = setTimeout(() => {
      patchThread(threadId, (t) => ({
        ...t,
        turns: [
          ...t.turns,
          {
            id: `a${Date.now()}`,
            role: "assistant",
            body: PLACEHOLDER_REPLY,
            createdAt: new Date(),
          },
        ],
      }))
      setIsStreaming(false)
      streamTimer.current = null
    }, 1400)
  }

  function send(prefill?: string) {
    const body = (prefill ?? draft).trim()
    if ((!body && !attachment) || isStreaming) return
    const content = attachment
      ? `${body}${body ? "\n\n" : ""}Attached: ${attachment.name}`
      : body
    const threadId = activeIdRef.current
    patchThread(threadId, (t) => ({
      ...t,
      updatedAt: new Date(),
      title: t.title === "New chat" ? titleFromBody(content) : t.title,
      turns: [
        ...t.turns,
        {
          id: `u${Date.now()}`,
          role: "user",
          body: content,
          createdAt: new Date(),
        },
      ],
    }))
    setDraft("")
    setAttachment(null)
    startStream(threadId)
  }

  function stop() {
    if (streamTimer.current) {
      clearTimeout(streamTimer.current)
      streamTimer.current = null
    }
    setIsStreaming(false)
  }

  function regenerate(id: string) {
    if (isStreaming) return
    const threadId = activeIdRef.current
    patchThread(threadId, (t) => {
      const idx = t.turns.findIndex((turn) => turn.id === id)
      if (idx < 0) return t
      return { ...t, turns: t.turns.slice(0, idx) }
    })
    startStream(threadId)
  }

  function copyTurn(id: string, body: string) {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(body).catch(() => {})
    }
    setCopiedId(id)
    if (copyTimer.current) clearTimeout(copyTimer.current)
    copyTimer.current = setTimeout(() => {
      setCopiedId((curr) => (curr === id ? null : curr))
    }, 1500)
  }

  function copyConversation() {
    const text = turns
      .map((t) => `${t.role === "user" ? "You" : "Assistant"}: ${t.body}`)
      .join("\n\n")
    copyTurn("conversation", text)
  }

  function clearThread() {
    stop()
    patchThread(activeIdRef.current, (t) => ({
      ...t,
      turns: [],
      title: "New chat",
    }))
  }

  function deleteThread(id: string) {
    setThreads((prev) => {
      const remaining = prev.filter((t) => t.id !== id)
      if (remaining.length === 0) {
        const t: Thread = {
          id: `t${Date.now()}`,
          title: "New chat",
          updatedAt: new Date(),
          turns: [],
        }
        setActiveId(t.id)
        return [t]
      }
      if (id === activeIdRef.current) setActiveId(remaining[0].id)
      return remaining
    })
  }

  function startRename(t: Thread) {
    setRenamingId(t.id)
    setRenameDraft(t.title)
  }

  function commitRename() {
    const id = renamingId
    if (!id) return
    const next = renameDraft.trim()
    if (next) {
      setThreads((prev) =>
        prev.map((t) => (t.id === id ? { ...t, title: next } : t))
      )
    }
    setRenamingId(null)
  }

  function toggleFeedback(id: string, value: Feedback) {
    setFeedback((prev) => {
      const next = { ...prev }
      if (next[id] === value) delete next[id]
      else next[id] = value
      return next
    })
  }

  function onComposerKey(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  function onAttach(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) setAttachment({ name: file.name })
    e.target.value = ""
  }

  return (
    <div
      data-slot="ai-llm-chat"
      className="relative grid h-[560px] w-full overflow-hidden rounded-xl border bg-background text-foreground shadow-sm transition-[grid-template-columns] duration-200"
      style={{ gridTemplateColumns: sidebarOpen ? "16.25rem 1fr" : "0fr 1fr" }}
    >
      <aside className="flex min-h-0 min-w-0 flex-col overflow-hidden border-r bg-muted/30">
        <div className="flex h-14 shrink-0 items-center gap-2 border-b px-3">
          <Button
            className="h-9 flex-1 justify-start gap-2 rounded-lg"
            variant="outline"
            onClick={newChat}
          >
            <MessageSquarePlus className="size-4" />
            New chat
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 shrink-0"
            aria-label="Collapse sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <PanelLeftClose className="size-4" />
          </Button>
        </div>
        <div className="px-3 pt-3 pb-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={sidebarSearch}
              onChange={(e) => setSidebarSearch(e.target.value)}
              placeholder="Search chats"
              className="h-8 rounded-lg pl-8 text-xs"
            />
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto pb-3">
          {filteredThreads.length === 0 && (
            <p className="px-3 py-6 text-center text-xs text-muted-foreground">
              No chats match “{sidebarSearch.trim()}”
            </p>
          )}
          {groupedThreads.map((group) => (
            <React.Fragment key={group.key}>
              <p className="px-3 pt-3 pb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {group.key}
              </p>
              {group.items.map((t) => (
                <div
                  key={t.id}
                  className={[
                    "group flex w-full items-center gap-0.5 px-1.5 py-0.5",
                    t.id === activeId ? "bg-primary/10" : "hover:bg-muted/60",
                  ].join(" ")}
                >
                  {renamingId === t.id ? (
                    <input
                      value={renameDraft}
                      onChange={(e) => setRenameDraft(e.target.value)}
                      className="h-7 min-w-0 flex-1 rounded-md border border-input bg-background px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          commitRename()
                        }
                        if (e.key === "Escape") {
                          e.preventDefault()
                          setRenamingId(null)
                        }
                      }}
                      onBlur={commitRename}
                      autoFocus
                    />
                  ) : (
                    <button
                      type="button"
                      className={[
                        "min-w-0 flex-1 truncate px-1.5 py-1.5 text-left text-sm",
                        t.id === activeId
                          ? "font-medium text-foreground"
                          : "text-foreground/80",
                      ].join(" ")}
                      onClick={() => selectThread(t.id)}
                    >
                      {t.title}
                    </button>
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 shrink-0 text-muted-foreground opacity-0 group-focus-within:opacity-100 group-hover:opacity-100"
                        aria-label="Thread actions"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <MoreHorizontal className="size-3.5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                      <DropdownMenuItem onSelect={() => startRename(t)}>
                        <Pencil className="size-3.5" />
                        Rename
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant="destructive"
                        onSelect={() => deleteThread(t.id)}
                      >
                        <Trash2 className="size-3.5" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </React.Fragment>
          ))}
        </div>
        <div className="border-t px-3 py-3">
          <div className="flex items-center gap-2">
            <Avatar className="size-8">
              <AvatarFallback className="text-xs font-medium">U</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium">You</p>
              <p className="truncate text-xs text-muted-foreground">Free plan</p>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  aria-label="Account menu"
                >
                  <MoreHorizontal className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem>
                  <Settings className="size-3.5" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuItem>Upgrade plan</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </aside>

      <section className="flex min-h-0 min-w-0 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b px-4">
          <div className="flex min-w-0 items-center gap-2">
            {!sidebarOpen && (
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label="Open sidebar"
                onClick={() => setSidebarOpen(true)}
              >
                <PanelLeft className="size-4" />
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium transition-colors hover:bg-muted/60"
                >
                  <Sparkles className="size-3.5 text-primary" />
                  {activeModel.label}
                  <ChevronDown className="size-3.5 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                {models.map((m) => (
                  <DropdownMenuItem
                    key={m.id}
                    onSelect={() => setActiveModel(m)}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{m.label}</p>
                      <p className="text-xs text-muted-foreground">{m.hint}</p>
                    </div>
                    {m.id === activeModel.id && (
                      <Check className="size-3.5 shrink-0 text-primary" />
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label="More options"
              >
                <MoreHorizontal className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem
                disabled={isEmpty}
                onSelect={copyConversation}
              >
                <Copy className="size-3.5" />
                {copiedId === "conversation" ? "Copied" : "Copy conversation"}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                disabled={isEmpty}
                onSelect={clearThread}
              >
                <Trash2 className="size-3.5" />
                Clear thread
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <div
          ref={scrollRoot}
          className="min-h-0 flex-1 overflow-y-auto"
          role="log"
          aria-live="polite"
          aria-busy={isStreaming}
        >
          {isEmpty ? (
            <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center gap-5 px-6 py-4">
              <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Sparkles className="size-6" />
              </div>
              <div className="text-center">
                <h2 className="text-xl font-semibold tracking-tight">
                  How can I help today?
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Ask anything, or try one of these to get started.
                </p>
              </div>
              <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
                {suggestions.map((s) => {
                  const Icon = s.icon
                  return (
                    <button
                      key={s.label}
                      type="button"
                      className="group flex items-start gap-3 rounded-lg border bg-card p-3 text-left transition-colors hover:bg-muted/60"
                      onClick={() => send(s.body)}
                    >
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                        <Icon className="size-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-foreground">
                          {s.label}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                          {s.body}
                        </p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-6 px-6 py-6">
              {turns.map((t) => (
                <div key={t.id} className="group">
                  {t.role === "user" ? (
                    <div className="flex justify-end">
                      <div className="max-w-[80%] rounded-2xl rounded-tr-md bg-primary/10 px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap text-foreground">
                        {t.body}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <Sparkles className="size-3.5" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-3">
                        <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground">
                          {t.body}
                        </p>
                        {t.code && (
                          <div className="overflow-hidden rounded-lg border bg-muted/60">
                            <div className="flex items-center justify-between bg-muted/80 px-3 py-1.5 font-mono text-xs text-muted-foreground">
                              <span>{t.code.lang}</span>
                              <button
                                type="button"
                                className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
                                onClick={() =>
                                  copyTurn(t.id + "-code", t.code!.content)
                                }
                              >
                                {copiedId === t.id + "-code" ? (
                                  <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
                                ) : (
                                  <Copy className="size-3" />
                                )}
                                {copiedId === t.id + "-code"
                                  ? "Copied"
                                  : "Copy"}
                              </button>
                            </div>
                            <pre className="overflow-x-auto px-3 py-2.5 font-mono text-xs leading-relaxed">
                              <code>{t.code.content}</code>
                            </pre>
                          </div>
                        )}
                        <div className="flex items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
                          <button
                            type="button"
                            className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                            onClick={() => copyTurn(t.id, t.body)}
                          >
                            {copiedId === t.id ? (
                              <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Copy className="size-3" />
                            )}
                            {copiedId === t.id ? "Copied" : "Copy"}
                          </button>
                          <button
                            type="button"
                            className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                            aria-label="Regenerate"
                            onClick={() => regenerate(t.id)}
                          >
                            <RefreshCw className="size-3" />
                          </button>
                          <button
                            type="button"
                            className={[
                              "inline-flex size-7 items-center justify-center rounded-md transition-colors hover:bg-muted",
                              feedback[t.id] === "up"
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-muted-foreground hover:text-emerald-600 dark:hover:text-emerald-400",
                            ].join(" ")}
                            aria-label="Good response"
                            aria-pressed={feedback[t.id] === "up"}
                            onClick={() => toggleFeedback(t.id, "up")}
                          >
                            <ThumbsUp className="size-3" />
                          </button>
                          <button
                            type="button"
                            className={[
                              "inline-flex size-7 items-center justify-center rounded-md transition-colors hover:bg-muted",
                              feedback[t.id] === "down"
                                ? "text-destructive"
                                : "text-muted-foreground hover:text-destructive",
                            ].join(" ")}
                            aria-label="Bad response"
                            aria-pressed={feedback[t.id] === "down"}
                            onClick={() => toggleFeedback(t.id, "down")}
                          >
                            <ThumbsDown className="size-3" />
                          </button>
                          <span className="ml-auto text-xs text-muted-foreground tabular-nums">
                            {formatTime(t.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {isStreaming && (
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Sparkles className="size-3.5" />
                  </div>
                  <div
                    className="flex items-center gap-1.5 pt-1.5 text-muted-foreground"
                    aria-label="Generating"
                  >
                    <span className="uipkge-ai-llm-chat-typing-dot" />
                    <span
                      className="uipkge-ai-llm-chat-typing-dot"
                      style={{ animationDelay: "0.15s" }}
                    />
                    <span
                      className="uipkge-ai-llm-chat-typing-dot"
                      style={{ animationDelay: "0.3s" }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="shrink-0 border-t bg-muted/20 px-4 py-3">
          <div className="mx-auto max-w-3xl">
            <div className="flex flex-col overflow-hidden rounded-2xl border border-input/60 bg-background shadow-sm transition-colors duration-150 focus-within:border-primary/40 focus-within:shadow-md focus-within:ring-4 focus-within:ring-primary/10">
              {attachment && (
                <div className="flex items-center gap-2 px-3 pt-3">
                  <span className="inline-flex max-w-full items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-xs text-foreground">
                    <Paperclip className="size-3 shrink-0" />
                    <span className="truncate">{attachment.name}</span>
                    <button
                      type="button"
                      className="hover:text-destructive"
                      aria-label="Remove attachment"
                      onClick={() => setAttachment(null)}
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                </div>
              )}
              <textarea
                ref={composer}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Message ${activeModel.label}`}
                rows={1}
                className="max-h-40 min-h-11 w-full resize-none border-0 bg-transparent px-4 pt-3 pb-1 text-sm leading-relaxed outline-none placeholder:text-muted-foreground/70"
                onKeyDown={onComposerKey}
              />
              <div className="flex items-center justify-between gap-2 px-2 pb-2">
                <div className="flex items-center gap-0.5">
                  <input
                    ref={fileInput}
                    type="file"
                    className="sr-only"
                    onChange={onAttach}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 text-muted-foreground hover:text-foreground"
                    aria-label="Attach file"
                    onClick={() => fileInput.current?.click()}
                  >
                    <Paperclip className="size-4" />
                  </Button>
                  <span className="ml-1 inline-flex h-7 items-center gap-1.5 rounded-md bg-muted px-2 text-xs font-medium text-muted-foreground">
                    <Sparkles className="size-3 text-primary" />
                    {activeModel.label}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <kbd className="hidden h-5 items-center gap-0.5 rounded border bg-muted px-1.5 font-mono text-xs text-muted-foreground sm:inline-flex">
                    ↵
                  </kbd>
                  {isStreaming ? (
                    <Button
                      variant="outline"
                      className="h-8 gap-1.5 rounded-lg px-3 text-xs font-medium"
                      aria-label="Stop generating"
                      onClick={stop}
                    >
                      <Square className="size-3 fill-current" />
                      Stop
                    </Button>
                  ) : (
                    <Button
                      className="h-8 gap-1.5 rounded-lg px-3 text-xs font-medium"
                      disabled={!draft.trim() && !attachment}
                      aria-label="Send"
                      onClick={() => send()}
                    >
                      Send
                      <ArrowUp className="size-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
            <p className="mt-2 text-center text-xs text-muted-foreground/70">
              AI can make mistakes. Verify important info.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

export default function Demo() {
  const [mode, setMode] = React.useState<ModeKey>("empty")

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={MODES} value={mode} onChange={setMode} />
      <AiLlmChat key={mode} initialMode={mode} />
    </div>
  )
}
