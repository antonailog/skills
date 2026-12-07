// 来源：https://elements.ai-sdk.dev/examples/chatbot （https://registry.directory/vercel/ai/example-chatbot.md ，vercel/ai-elements），许可证 Apache-2.0
// 移植：保留原作 example-chatbot 完整布局与交互（Conversation 自动滚底+回底浮钮、Sources 折叠、Reasoning 折叠、MessageBranch 3 分支切换、横向 Suggestions 建议条、PromptInput 底部多工具栏与 ModelSelector 搜索选择）；
// 适配：外层改为 560px 迷你应用框；去掉 ai/sonner/globalDrop 外部耦合，Markdown 改用 react-markdown + remark-gfm；ModelSelector 改为框内非模态浮层并支持搜索；提供商图标改用内联 SVG 避免外链断图。

import * as React from "react"
import {
  ArrowDownIcon,
  BookOpenIcon,
  BrainIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CornerDownLeftIcon,
  GlobeIcon,
  Loader2Icon,
  MicIcon,
  PaperclipIcon,
  PlusIcon,
  SearchIcon,
  SquareIcon,
  XIcon,
} from "lucide-react"
import { nanoid } from "nanoid"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

import { cn } from "@/lib/utils"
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
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu"

type ChatStatus = "submitted" | "streaming" | "ready" | "error"

type MessageType = {
  key: string
  from: "user" | "assistant"
  sources?: { href: string; title: string }[]
  versions: {
    id: string
    content: string
  }[]
  reasoning?: {
    content: string
    duration: number
  }
}

const initialMessages: MessageType[] = [
  {
    key: "msg-1",
    from: "user",
    versions: [
      {
        id: "v-1",
        content: "Can you explain how to use React hooks effectively?",
      },
    ],
  },
  {
    key: "msg-2",
    from: "assistant",
    sources: [
      {
        href: "https://react.dev/reference/react",
        title: "React Documentation",
      },
      {
        href: "https://react.dev/reference/react-dom",
        title: "React DOM Documentation",
      },
    ],
    versions: [
      {
        id: "v-2",
        content: `# React Hooks Best Practices

React hooks are a powerful feature that let you use state and other React features without writing classes. Here are some tips for using them effectively:

## Rules of Hooks

1. **Only call hooks at the top level** of your component or custom hooks
2. **Don't call hooks inside loops, conditions, or nested functions**

## Common Hooks

- **useState**: For local component state
- **useEffect**: For side effects like data fetching
- **useContext**: For consuming context
- **useReducer**: For complex state logic
- **useCallback**: For memoizing functions
- **useMemo**: For memoizing values

## Example of useState and useEffect

\`\`\`jsx
function ProfilePage({ userId }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // This runs after render and when userId changes
    fetchUser(userId).then(userData => {
      setUser(userData);
    });
  }, [userId]);

  return user ? <Profile user={user} /> : <Loading />;
}
\`\`\`

Would you like me to explain any specific hook in more detail?`,
      },
    ],
  },
  {
    key: "msg-3",
    from: "user",
    versions: [
      {
        id: "v-3a",
        content:
          "Yes, could you explain useCallback and useMemo in more detail? When should I use one over the other?",
      },
      {
        id: "v-3b",
        content:
          "I'm particularly interested in understanding the performance implications of useCallback and useMemo. Could you break down when each is most appropriate?",
      },
      {
        id: "v-3c",
        content:
          "Thanks for the overview! Could you dive deeper into the specific use cases where useCallback and useMemo make the biggest difference in React applications?",
      },
    ],
  },
  {
    key: "msg-4",
    from: "assistant",
    reasoning: {
      content: `The user is asking for a detailed explanation of useCallback and useMemo. I should provide a clear and concise explanation of each hook's purpose and how they differ.

The useCallback hook is used to memoize functions to prevent unnecessary re-renders of child components that receive functions as props.

The useMemo hook is used to memoize values to avoid expensive recalculations on every render.

Both hooks help with performance optimization, but they serve different purposes.`,
      duration: 10,
    },
    versions: [
      {
        id: "v-4",
        content: `## useCallback vs useMemo

Both hooks help with performance optimization, but they serve different purposes:

### useCallback

\`useCallback\` memoizes **functions** to prevent unnecessary re-renders of child components that receive functions as props.

\`\`\`jsx
// Without useCallback - a new function is created on every render
const handleClick = () => {
  console.log(count);
};

// With useCallback - the function is only recreated when dependencies change
const handleClick = useCallback(() => {
  console.log(count);
}, [count]);
\`\`\`

### useMemo

\`useMemo\` memoizes **values** to avoid expensive recalculations on every render.

\`\`\`jsx
// Without useMemo - expensive calculation runs on every render
const sortedList = expensiveSort(items);

// With useMemo - calculation only runs when items change
const sortedList = useMemo(() => expensiveSort(items), [items]);
\`\`\`

### When to use which?

- Use **useCallback** when:
  - Passing callbacks to optimized child components that rely on reference equality
  - Working with event handlers that you pass to child components

- Use **useMemo** when:
  - You have computationally expensive calculations
  - You want to avoid recreating objects that are used as dependencies for other hooks

### Performance Note

Don't overuse these hooks! They come with their own overhead. Only use them when you have identified a genuine performance issue.`,
      },
    ],
  },
]

const models = [
  {
    id: "gpt-4o",
    name: "GPT-4o",
    chef: "OpenAI",
    chefSlug: "openai",
    providers: ["openai", "azure"],
  },
  {
    id: "gpt-4o-mini",
    name: "GPT-4o Mini",
    chef: "OpenAI",
    chefSlug: "openai",
    providers: ["openai", "azure"],
  },
  {
    id: "claude-opus-4-20250514",
    name: "Claude 4 Opus",
    chef: "Anthropic",
    chefSlug: "anthropic",
    providers: ["anthropic", "azure", "google", "amazon-bedrock"],
  },
  {
    id: "claude-sonnet-4-20250514",
    name: "Claude 4 Sonnet",
    chef: "Anthropic",
    chefSlug: "anthropic",
    providers: ["anthropic", "azure", "google", "amazon-bedrock"],
  },
  {
    id: "gemini-2.0-flash-exp",
    name: "Gemini 2.0 Flash",
    chef: "Google",
    chefSlug: "google",
    providers: ["google"],
  },
] as const

const suggestions = [
  "What are the latest trends in AI?",
  "How does machine learning work?",
  "Explain quantum computing",
  "Best practices for React development",
  "Tell me about TypeScript benefits",
  "How to optimize database queries?",
  "What is the difference between SQL and NoSQL?",
  "Explain cloud computing basics",
]

const mockResponses = [
  "That's a great question! Let me help you understand this concept better. The key thing to remember is that proper implementation requires careful consideration of the underlying principles and best practices in the field.",
  "I'd be happy to explain this topic in detail. From my understanding, there are several important factors to consider when approaching this problem. Let me break it down step by step for you.",
  "This is an interesting topic that comes up frequently. The solution typically involves understanding the core concepts and applying them in the right context. Here's what I recommend...",
  "Great choice of topic! This is something that many developers encounter. The approach I'd suggest is to start with the fundamentals and then build up to more complex scenarios.",
  "That's definitely worth exploring. From what I can see, the best way to handle this is to consider both the theoretical aspects and practical implementation details.",
]

function ProviderGlyph({
  provider,
  className,
}: {
  provider: string
  className?: string
}) {
  const styles: Record<string, { bg: string; label: string }> = {
    openai: { bg: "bg-emerald-600 text-white", label: "O" },
    anthropic: { bg: "bg-amber-700 text-white", label: "A" },
    google: { bg: "bg-blue-600 text-white", label: "G" },
    azure: { bg: "bg-sky-600 text-white", label: "Az" },
    "amazon-bedrock": { bg: "bg-orange-600 text-white", label: "B" },
  }
  const s = styles[provider] ?? { bg: "bg-muted text-foreground", label: "?" }
  return (
    <span
      title={provider}
      className={cn(
        "inline-flex size-3.5 shrink-0 items-center justify-center rounded-full text-[8px] font-bold leading-none",
        s.bg,
        className
      )}
    >
      {s.label}
    </span>
  )
}

function MessageBranchView({ message }: { message: MessageType }) {
  const [branchIdx, setBranchIdx] = React.useState(0)
  const total = message.versions.length
  const activeVersion = message.versions[branchIdx] ?? message.versions[0]
  const isUser = message.from === "user"

  return (
    <div className="grid w-full gap-2">
      <div
        className={cn(
          "group flex w-full max-w-[95%] flex-col gap-2",
          isUser ? "ml-auto items-end" : "items-start"
        )}
      >
        <div className={cn("flex w-full flex-col gap-2", isUser && "items-end")}>
          {message.sources && message.sources.length > 0 && (
            <Collapsible className="text-xs text-primary">
              <CollapsibleTrigger className="flex items-center gap-1.5 font-medium text-muted-foreground transition-colors hover:text-foreground">
                <span>Used {message.sources.length} sources</span>
                <ChevronDownIcon className="size-3.5" />
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-2 flex flex-col gap-1.5">
                {message.sources.map((source) => (
                  <a
                    key={source.href}
                    href={source.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-primary underline-offset-4 hover:underline"
                  >
                    <BookOpenIcon className="size-3.5 shrink-0" />
                    <span>{source.title}</span>
                  </a>
                ))}
              </CollapsibleContent>
            </Collapsible>
          )}

          {message.reasoning && (
            <Collapsible className="mb-1 text-xs">
              <CollapsibleTrigger className="group/reason flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground">
                <BrainIcon className="size-3.5" />
                <span>Thought for {message.reasoning.duration} seconds</span>
                <ChevronDownIcon className="size-3.5 transition-transform group-data-[state=open]/reason:rotate-180" />
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-2 border-l-2 border-border pl-3 text-xs leading-relaxed whitespace-pre-wrap text-muted-foreground">
                {message.reasoning.content}
              </CollapsibleContent>
            </Collapsible>
          )}

          <div
            className={cn(
              "text-sm leading-relaxed",
              isUser
                ? "max-w-[82%] rounded-lg bg-secondary px-4 py-2.5 text-foreground"
                : "w-full text-foreground"
            )}
          >
            {isUser ? (
              <div className="whitespace-pre-wrap">{activeVersion.content}</div>
            ) : (
              <div className="space-y-2.5 [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_h1]:text-base [&_h1]:font-semibold [&_h2]:text-sm [&_h2]:font-semibold [&_h3]:text-sm [&_h3]:font-medium [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:bg-muted/60 [&_pre]:p-3 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_ul]:list-disc [&_ul]:pl-5">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {activeVersion.content || "..."}
                </ReactMarkdown>
              </div>
            )}
          </div>
        </div>
      </div>

      {total > 1 && (
        <div
          className={cn(
            "flex items-center gap-1 text-xs text-muted-foreground",
            isUser ? "justify-end" : "justify-start"
          )}
        >
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-6"
            aria-label="Previous branch"
            onClick={() => setBranchIdx((i) => (i > 0 ? i - 1 : total - 1))}
          >
            <ChevronLeftIcon className="size-3.5" />
          </Button>
          <span className="tabular-nums">
            {branchIdx + 1} of {total}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-6"
            aria-label="Next branch"
            onClick={() => setBranchIdx((i) => (i < total - 1 ? i + 1 : 0))}
          >
            <ChevronRightIcon className="size-3.5" />
          </Button>
        </div>
      )}
    </div>
  )
}

export default function Demo() {
  const [model, setModel] = React.useState<string>(models[0].id)
  const [modelSelectorOpen, setModelSelectorOpen] = React.useState(false)
  const [modelQuery, setModelQuery] = React.useState("")
  const [text, setText] = React.useState<string>("")
  const [files, setFiles] = React.useState<{ id: string; name: string }[]>([])
  const [useWebSearch, setUseWebSearch] = React.useState<boolean>(false)
  const [useMicrophone, setUseMicrophone] = React.useState<boolean>(false)
  const [status, setStatus] = React.useState<ChatStatus>("ready")
  const [messages, setMessages] = React.useState<MessageType[]>(initialMessages)
  const [showScrollButton, setShowScrollButton] = React.useState(false)
  const [notice, setNotice] = React.useState<string | null>(null)

  const scrollRef = React.useRef<HTMLDivElement>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const timersRef = React.useRef<ReturnType<typeof setTimeout>[]>([])
  const selectorRef = React.useRef<HTMLDivElement>(null)

  const selectedModelData = models.find((m) => m.id === model) ?? models[0]

  const clearTimers = React.useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t))
    timersRef.current = []
  }, [])

  React.useEffect(() => clearTimers, [clearTimers])

  // 点击外部关闭模型弹层
  React.useEffect(() => {
    if (!modelSelectorOpen) return
    const onPointerDown = (e: MouseEvent) => {
      if (
        selectorRef.current &&
        !selectorRef.current.contains(e.target as Node)
      ) {
        setModelSelectorOpen(false)
      }
    }
    document.addEventListener("mousedown", onPointerDown)
    return () => document.removeEventListener("mousedown", onPointerDown)
  }, [modelSelectorOpen])

  const scrollToBottom = React.useCallback((smooth = true) => {
    const el = scrollRef.current
    if (!el) return
    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth ? "smooth" : "auto",
    })
  }, [])

  const handleScroll = React.useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const dist = el.scrollHeight - el.scrollTop - el.clientHeight
    setShowScrollButton(dist > 48)
  }, [])

  const prevMsgCountRef = React.useRef(messages.length)
  React.useEffect(() => {
    if (messages.length > prevMsgCountRef.current) {
      scrollToBottom(true)
    }
    prevMsgCountRef.current = messages.length
  }, [messages.length, scrollToBottom])

  const stopStreaming = React.useCallback(() => {
    clearTimers()
    setStatus("ready")
  }, [clearTimers])

  const streamResponse = React.useCallback(
    (messageId: string, content: string) => {
      setStatus("streaming")
      const words = content.split(" ")

      words.forEach((_, idx) => {
        const timer = setTimeout(() => {
          const partial = words.slice(0, idx + 1).join(" ")
          setMessages((prev) =>
            prev.map((msg) =>
              msg.versions.some((v) => v.id === messageId)
                ? {
                    ...msg,
                    versions: msg.versions.map((v) =>
                      v.id === messageId ? { ...v, content: partial } : v
                    ),
                  }
                : msg
            )
          )
          if (scrollRef.current) {
            const el = scrollRef.current
            if (el.scrollHeight - el.scrollTop - el.clientHeight < 90) {
              el.scrollTop = el.scrollHeight
            }
          }
          if (idx === words.length - 1) {
            setStatus("ready")
          }
        }, idx * 45)
        timersRef.current.push(timer)
      })
    },
    []
  )

  const addUserMessage = React.useCallback(
    (content: string) => {
      clearTimers()
      const userMessage: MessageType = {
        key: `user-${nanoid()}`,
        from: "user",
        versions: [{ id: `uv-${nanoid()}`, content }],
      }

      setMessages((prev) => [...prev, userMessage])
      setStatus("submitted")

      const t = setTimeout(() => {
        const assistantMessageId = `av-${nanoid()}`
        const randomResponse =
          mockResponses[Math.floor(Math.random() * mockResponses.length)]
        const assistantMessage: MessageType = {
          key: `assistant-${nanoid()}`,
          from: "assistant",
          versions: [{ id: assistantMessageId, content: "" }],
        }
        setMessages((prev) => [...prev, assistantMessage])
        streamResponse(assistantMessageId, randomResponse)
      }, 450)

      timersRef.current.push(t)
    },
    [clearTimers, streamResponse]
  )

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault()
    if (status === "streaming" || status === "submitted") {
      stopStreaming()
      return
    }
    const trimmed = text.trim()
    if (!trimmed && files.length === 0) return

    if (files.length > 0) {
      setNotice(`${files.length} file(s) attached to message`)
      setTimeout(() => setNotice(null), 2200)
    }

    const suffix =
      files.length > 0
        ? `\n\n[Attached: ${files.map((f) => f.name).join(", ")}]`
        : ""
    addUserMessage((trimmed || "Sent with attachments") + suffix)
    setText("")
    setFiles([])
  }

  const handleSuggestionClick = (suggestion: string) => {
    if (status !== "ready") return
    addUserMessage(suggestion)
  }

  const filteredModels = React.useMemo(() => {
    const q = modelQuery.trim().toLowerCase()
    if (!q) return models
    return models.filter(
      (m) =>
        m.name.toLowerCase().includes(q) || m.chef.toLowerCase().includes(q)
    )
  }, [modelQuery])

  return (
    <div className="relative flex h-[560px] w-full flex-col divide-y overflow-hidden rounded-xl border bg-background text-foreground shadow-sm">
      {notice && (
        <div className="absolute top-3 right-3 z-30 rounded-lg border bg-popover px-3 py-1.5 text-xs font-medium text-popover-foreground shadow-md">
          {notice}
        </div>
      )}

      {/* Conversation */}
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          role="log"
          className="h-full overflow-y-auto"
        >
          <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-6">
            {messages.map((message) => (
              <MessageBranchView key={message.key} message={message} />
            ))}
          </div>
        </div>

        {showScrollButton && (
          <Button
            type="button"
            size="icon"
            variant="outline"
            aria-label="Scroll to bottom"
            onClick={() => scrollToBottom(true)}
            className="absolute bottom-3 left-1/2 z-10 size-8 -translate-x-1/2 rounded-full bg-background/95 shadow-sm backdrop-blur"
          >
            <ArrowDownIcon className="size-4" />
          </Button>
        )}
      </div>

      {/* Bottom Docked Suggestions + PromptInput */}
      <div className="grid shrink-0 gap-3 bg-background pt-3">
        <div className="flex w-full items-center gap-2 overflow-x-auto px-4 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {suggestions.map((suggestion) => (
            <Button
              key={suggestion}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleSuggestionClick(suggestion)}
              className="h-8 shrink-0 cursor-pointer rounded-full px-3.5 text-xs font-normal whitespace-nowrap"
            >
              {suggestion}
            </Button>
          ))}
        </div>

        <div className="mx-auto w-full max-w-3xl px-4 pb-3">
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border border-input bg-background shadow-xs transition-colors focus-within:border-ring"
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) {
                  const next = Array.from(e.target.files).map((f) => ({
                    id: nanoid(),
                    name: f.name,
                  }))
                  setFiles((prev) => [...prev, ...next])
                }
                e.target.value = ""
              }}
            />

            {files.length > 0 && (
              <div className="flex flex-wrap gap-1.5 px-3 pt-2.5">
                {files.map((f) => (
                  <span
                    key={f.id}
                    className="inline-flex items-center gap-1.5 rounded-md border bg-muted/60 px-2 py-0.5 text-xs"
                  >
                    <PaperclipIcon className="size-3 text-muted-foreground" />
                    <span className="max-w-36 truncate">{f.name}</span>
                    <button
                      type="button"
                      aria-label="Remove attachment"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() =>
                        setFiles((prev) => prev.filter((x) => x.id !== f.id))
                      }
                    >
                      <XIcon className="size-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  handleSubmit()
                }
              }}
              rows={2}
              placeholder="What would you like to know?"
              className="min-h-12 max-h-32 w-full resize-none bg-transparent px-3.5 pt-2.5 pb-1 text-sm outline-none placeholder:text-muted-foreground"
            />

            <div className="flex items-center justify-between gap-2 px-2 pb-2">
              <div className="flex flex-wrap items-center gap-1">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="size-8 rounded-lg"
                      aria-label="Add attachment"
                    >
                      <PlusIcon className="size-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    <DropdownMenuItem
                      onSelect={() => fileInputRef.current?.click()}
                    >
                      <PaperclipIcon className="size-4" />
                      Add photos or files
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <Button
                  type="button"
                  size="icon"
                  variant={useMicrophone ? "default" : "ghost"}
                  className="size-8 rounded-lg"
                  aria-label="Microphone"
                  aria-pressed={useMicrophone}
                  onClick={() => setUseMicrophone((v) => !v)}
                >
                  <MicIcon className="size-4" />
                </Button>

                <Button
                  type="button"
                  size="sm"
                  variant={useWebSearch ? "default" : "ghost"}
                  className="h-8 gap-1.5 rounded-lg px-2.5 text-xs"
                  aria-pressed={useWebSearch}
                  onClick={() => setUseWebSearch((v) => !v)}
                >
                  <GlobeIcon className="size-3.5" />
                  <span>Search</span>
                </Button>

                {/* ModelSelector (frame-contained non-modal popover) */}
                <div ref={selectorRef} className="relative">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-8 gap-1.5 rounded-lg px-2.5 text-xs"
                    aria-expanded={modelSelectorOpen}
                    onClick={() => setModelSelectorOpen((o) => !o)}
                  >
                    <ProviderGlyph provider={selectedModelData.chefSlug} />
                    <span>{selectedModelData.name}</span>
                  </Button>

                  {modelSelectorOpen && (
                    <div
                      role="listbox"
                      className="absolute bottom-full left-0 z-30 mb-2 w-72 overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-lg"
                    >
                      <div className="flex items-center gap-2 border-b px-2.5 py-2">
                        <SearchIcon className="size-3.5 shrink-0 text-muted-foreground" />
                        <input
                          value={modelQuery}
                          onChange={(e) => setModelQuery(e.target.value)}
                          placeholder="Search models..."
                          className="w-full bg-transparent text-xs outline-none placeholder:text-muted-foreground"
                        />
                      </div>
                      <div className="max-h-56 overflow-y-auto p-1">
                        {filteredModels.length === 0 ? (
                          <div className="py-4 text-center text-xs text-muted-foreground">
                            No models found.
                          </div>
                        ) : (
                          ["OpenAI", "Anthropic", "Google"].map((chef) => {
                            const items = filteredModels.filter(
                              (m) => m.chef === chef
                            )
                            if (items.length === 0) return null
                            return (
                              <div key={chef} className="mb-1 last:mb-0">
                                <div className="px-2 py-1 text-[11px] font-medium text-muted-foreground">
                                  {chef}
                                </div>
                                {items.map((m) => (
                                  <button
                                    key={m.id}
                                    type="button"
                                    onClick={() => {
                                      setModel(m.id)
                                      setModelSelectorOpen(false)
                                      setModelQuery("")
                                    }}
                                    className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors hover:bg-accent hover:text-accent-foreground"
                                  >
                                    <ProviderGlyph provider={m.chefSlug} />
                                    <span className="truncate font-medium">
                                      {m.name}
                                    </span>
                                    <span className="ml-1 flex items-center -space-x-1">
                                      {m.providers.map((p) => (
                                        <ProviderGlyph
                                          key={p}
                                          provider={p}
                                          className="ring-1 ring-popover"
                                        />
                                      ))}
                                    </span>
                                    <span className="ml-auto flex size-4 items-center justify-center">
                                      {model === m.id && (
                                        <CheckIcon className="size-3.5" />
                                      )}
                                    </span>
                                  </button>
                                ))}
                              </div>
                            )
                          })
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <Button
                type="submit"
                size="icon"
                className="size-8 rounded-lg"
                aria-label={
                  status === "streaming" || status === "submitted"
                    ? "Stop"
                    : "Submit"
                }
                disabled={
                  status === "ready" && !text.trim() && files.length === 0
                }
              >
                {status === "submitted" ? (
                  <Loader2Icon className="size-4 animate-spin" />
                ) : status === "streaming" ? (
                  <SquareIcon className="size-3.5 fill-current" />
                ) : (
                  <CornerDownLeftIcon className="size-4" />
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
