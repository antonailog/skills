// 来源：https://shadcn-chatbot-kit.vercel.app/docs/components/chat （Blazity/shadcn-chatbot-kit chat.tsx、prompt-suggestions.tsx、message-list.tsx），许可证 MIT
// 移植：保留原作 ChatContainer (grid-rows-[1fr_auto])、PromptSuggestions 空态卡片组、ChatMessages 自动贴底与回底按钮、MessageList + TypingIndicator 和底部 ChatForm；
// 去掉后端/useChat 依赖，内置本地流式回复与停止状态机，补齐同仓 ChatMessage / CopyButton / MessageInput / useAutoScroll 原语；
// 顶部用 VariantTabs 切换「空状态起始 / 对话流」，外层放入 560px 迷你应用框。

import * as React from "react"
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Paperclip,
  RotateCcw,
  Square,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

import { cn } from "@/lib/utils"
import { VariantTabs } from "@/lib/variant-tabs"
import { Button } from "@/ui/button"

import "./chatbot-kit-chat-layout.css"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  createdAt?: Date
}

function useAutoScroll(dependencies: React.DependencyList) {
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const previousScrollTop = React.useRef<number | null>(null)
  const [shouldAutoScroll, setShouldAutoScroll] = React.useState(true)

  const scrollToBottom = React.useCallback(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight
      setShouldAutoScroll(true)
    }
  }, [])

  const handleScroll = React.useCallback(() => {
    if (containerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = containerRef.current
      const distanceFromBottom = Math.abs(
        scrollHeight - scrollTop - clientHeight
      )
      const isScrollingUp = previousScrollTop.current
        ? scrollTop < previousScrollTop.current
        : false
      const scrollUpThreshold = 50
      const isNearBottom = distanceFromBottom < scrollUpThreshold

      if (isScrollingUp && !isNearBottom) {
        setShouldAutoScroll(false)
      } else if (isNearBottom) {
        setShouldAutoScroll(true)
      }

      previousScrollTop.current = scrollTop
    }
  }, [])

  const handleTouchStart = React.useCallback(() => {
    setShouldAutoScroll(false)
  }, [])

  React.useEffect(() => {
    if (shouldAutoScroll && containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldAutoScroll, ...dependencies])

  return {
    containerRef,
    scrollToBottom,
    handleScroll,
    shouldAutoScroll,
    handleTouchStart,
  }
}

function CopyButton({ content }: { content: string }) {
  const [isCopied, setIsCopied] = React.useState(false)

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(content).catch(() => {})
    }
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 1500)
  }

  return (
    <Button
      type="button"
      size="icon"
      variant="ghost"
      className="h-6 w-6"
      aria-label="Copy message"
      onClick={handleCopy}
    >
      {isCopied ? (
        <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
    </Button>
  )
}

function TypingIndicator() {
  return (
    <div className="flex justify-start">
      <div className="rounded-lg bg-muted p-3">
        <div className="flex items-center gap-1">
          <span className="chatbot-kit-chat-layout-dot size-1.5 rounded-full bg-foreground/60" />
          <span
            className="chatbot-kit-chat-layout-dot size-1.5 rounded-full bg-foreground/60"
            style={{ animationDelay: "0.18s" }}
          />
          <span
            className="chatbot-kit-chat-layout-dot size-1.5 rounded-full bg-foreground/60"
            style={{ animationDelay: "0.36s" }}
          />
        </div>
      </div>
    </div>
  )
}

function ChatMessage({
  role,
  content,
  createdAt,
  showTimeStamp = true,
  actions,
}: Message & {
  showTimeStamp?: boolean
  actions?: React.ReactNode
}) {
  const isUser = role === "user"
  const formattedTime = createdAt?.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  })

  return (
    <div className={cn("flex flex-col", isUser ? "items-end" : "items-start")}>
      <div
        className={cn(
          "group/message relative max-w-[75%] rounded-lg p-3 text-sm break-words",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-foreground"
        )}
      >
        {isUser ? (
          <div className="whitespace-pre-wrap">{content}</div>
        ) : (
          <div className="space-y-2 leading-relaxed [&_code]:rounded [&_code]:bg-background/70 [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_ol]:list-decimal [&_ol]:pl-4 [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-background/80 [&_pre]:p-2.5 [&_ul]:list-disc [&_ul]:pl-4">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
          </div>
        )}

        {!isUser && actions ? (
          <div className="absolute -bottom-3 right-2 flex items-center space-x-1 rounded-lg border bg-background p-0.5 text-foreground opacity-0 shadow-xs transition-opacity group-hover/message:opacity-100">
            {actions}
          </div>
        ) : null}
      </div>

      {showTimeStamp && formattedTime ? (
        <time className="mt-1 block px-1 text-xs text-muted-foreground">
          {formattedTime}
        </time>
      ) : null}
    </div>
  )
}

function MessageList({
  messages,
  showTimeStamps = true,
  isTyping = false,
  messageOptions,
}: {
  messages: Message[]
  showTimeStamps?: boolean
  isTyping?: boolean
  messageOptions?: (message: Message) => { actions?: React.ReactNode }
}) {
  return (
    <div className="space-y-4 overflow-visible">
      {messages.map((message) => {
        const additionalOptions = messageOptions?.(message)
        return (
          <ChatMessage
            key={message.id}
            showTimeStamp={showTimeStamps}
            {...message}
            {...additionalOptions}
          />
        )
      })}
      {isTyping && <TypingIndicator />}
    </div>
  )
}

function PromptSuggestions({
  label,
  append,
  suggestions,
}: {
  label: string
  append: (message: { role: "user"; content: string }) => void
  suggestions: string[]
}) {
  return (
    <div className="flex flex-col justify-center space-y-6 py-8">
      <h2 className="text-center text-2xl font-bold tracking-tight">{label}</h2>
      <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
        {suggestions.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => append({ role: "user", content: suggestion })}
            className="h-max rounded-xl border bg-background p-4 text-left transition-colors hover:bg-muted"
          >
            <p>{suggestion}</p>
          </button>
        ))}
      </div>
    </div>
  )
}

function ChatMessages({
  messages,
  children,
}: React.PropsWithChildren<{ messages: Message[] }>) {
  const {
    containerRef,
    scrollToBottom,
    handleScroll,
    shouldAutoScroll,
    handleTouchStart,
  } = useAutoScroll([messages])

  return (
    <div
      className="grid min-h-0 grid-cols-1 overflow-y-auto pb-4"
      ref={containerRef}
      onScroll={handleScroll}
      onTouchStart={handleTouchStart}
    >
      <div className="max-w-full [grid-column:1/1] [grid-row:1/1]">
        {children}
      </div>

      {!shouldAutoScroll && (
        <div className="pointer-events-none flex flex-1 items-end justify-end [grid-column:1/1] [grid-row:1/1]">
          <div className="sticky bottom-1 left-0 flex w-full justify-end pr-1">
            <Button
              type="button"
              onClick={scrollToBottom}
              className="pointer-events-auto h-8 w-8 rounded-full border bg-background shadow-sm"
              size="icon"
              variant="ghost"
              aria-label="Scroll to bottom"
            >
              <ArrowDown className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

function MessageInput({
  value,
  onChange,
  files,
  setFiles,
  stop,
  isGenerating,
  onSubmitTrigger,
}: {
  value: string
  onChange: React.ChangeEventHandler<HTMLTextAreaElement>
  files: File[] | null
  setFiles: React.Dispatch<React.SetStateAction<File[] | null>>
  stop?: () => void
  isGenerating: boolean
  onSubmitTrigger: () => void
}) {
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      if (!isGenerating && (value.trim() || (files && files.length > 0))) {
        onSubmitTrigger()
      }
    }
  }

  return (
    <div className="relative flex w-full flex-col gap-2">
      {files && files.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {files.map((file, idx) => (
            <span
              key={`${file.name}-${idx}`}
              className="inline-flex items-center gap-1.5 rounded-lg border bg-muted/60 px-2.5 py-1 text-xs"
            >
              <Paperclip className="size-3 text-muted-foreground" />
              <span className="max-w-44 truncate">{file.name}</span>
              <button
                type="button"
                aria-label="Remove file"
                className="text-muted-foreground hover:text-destructive"
                onClick={() =>
                  setFiles((prev) =>
                    prev ? prev.filter((_, i) => i !== idx) : null
                  )
                }
              >
                <X className="size-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="relative flex w-full items-center">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) {
              setFiles((prev) => [
                ...(prev ?? []),
                ...Array.from(e.target.files!),
              ])
            }
            e.target.value = ""
          }}
        />
        <textarea
          aria-label="Write your prompt here"
          placeholder="Ask AI..."
          rows={2}
          value={value}
          onChange={onChange}
          onKeyDown={handleKeyDown}
          className="z-10 w-full grow resize-none rounded-xl border border-input bg-background p-3 pr-24 text-sm ring-offset-background transition-[border] placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        />

        <div className="absolute right-3 bottom-3 z-20 flex items-center gap-2">
          <Button
            type="button"
            size="icon"
            variant="outline"
            className="h-8 w-8"
            aria-label="Attach a file"
            onClick={() => fileInputRef.current?.click()}
          >
            <Paperclip className="h-4 w-4" />
          </Button>

          {isGenerating && stop ? (
            <Button
              type="button"
              size="icon"
              className="h-8 w-8"
              aria-label="Stop generating"
              onClick={stop}
            >
              <Square className="h-3 w-3 animate-pulse fill-current" />
            </Button>
          ) : (
            <Button
              type="submit"
              size="icon"
              className="h-8 w-8 transition-opacity"
              aria-label="Send message"
              disabled={!value.trim() && !(files && files.length > 0)}
            >
              <ArrowUp className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

const DEFAULT_SUGGESTIONS = [
  "Generate a tasty vegan lasagna recipe for 3 people.",
  "Generate a list of 5 questions for a job interview for a software engineer.",
  "Who won the 2022 FIFA World Cup?",
]

const SEED_MESSAGES: Message[] = [
  {
    id: "m1",
    role: "user",
    content: "How does CSS Grid `grid-rows-[1fr_auto]` help a chat layout?",
    createdAt: new Date(Date.now() - 4 * 60_000),
  },
  {
    id: "m2",
    role: "assistant",
    content:
      "`grid-rows-[1fr_auto]` splits the container into two clean tracks:\n\n1. **`1fr`** holds either the centered `PromptSuggestions` empty state or the scrollable `ChatMessages` viewport.\n2. **`auto`** pins the `ChatForm` composer at the bottom without absolute positioning or manual height calculations.\n\n```tsx\n<div className=\"grid max-h-full w-full grid-rows-[1fr_auto]\">\n  <ChatMessages>...</ChatMessages>\n  <ChatForm>...</ChatForm>\n</div>\n```",
    createdAt: new Date(Date.now() - 3 * 60_000),
  },
  {
    id: "m3",
    role: "user",
    content: "What happens when the user scrolls up while streaming?",
    createdAt: new Date(Date.now() - 2 * 60_000),
  },
  {
    id: "m4",
    role: "assistant",
    content:
      "`useAutoScroll` pauses sticky scrolling as soon as upward scroll is detected and reveals a floating **scroll-to-bottom** button anchored inside the same grid cell (`[grid-column:1/1] [grid-row:1/1]`). Clicking it snaps back to the newest token and resumes auto-scroll.",
    createdAt: new Date(Date.now() - 1 * 60_000),
  },
]

const MOCK_REPLIES: Record<string, string> = {
  [DEFAULT_SUGGESTIONS[0]]:
    "Here is a cozy **Vegan Lasagna** for 3:\n\n- **Layers**: No-boil lasagna sheets, roasted zucchini, spinach-tofu ricotta, and slow-simmered marinara.\n- **Bake**: Covered at 190°C (375°F) for 30 min, then uncovered 10 min until bubbling.\n\nLet me know if you want the exact ingredient amounts.",
  [DEFAULT_SUGGESTIONS[1]]:
    "Five focused **Software Engineer** interview questions:\n\n1. Walk through a production bug you debugged end-to-end.\n2. How do you decide when to introduce a cache—and how do you invalidate it?\n3. Compare optimistic UI updates vs. server-confirmed mutations.\n4. How do you review a PR that works but is hard to maintain?\n5. Describe a trade-off where you chose simplicity over flexibility.",
  [DEFAULT_SUGGESTIONS[2]]:
    "**Argentina** won the 2022 FIFA World Cup in Qatar, defeating France 4–2 on penalties after a dramatic 3–3 draw in the final.",
}

const VIEWS = [
  { key: "empty", label: "空状态起始" },
  { key: "conversation", label: "对话流" },
] as const

type ViewKey = (typeof VIEWS)[number]["key"]

function ChatPlayground({ initialView }: { initialView: ViewKey }) {
  const [messages, setMessages] = React.useState<Message[]>(() =>
    initialView === "conversation" ? SEED_MESSAGES : []
  )
  const [input, setInput] = React.useState("")
  const [files, setFiles] = React.useState<File[] | null>(null)
  const [isGenerating, setIsGenerating] = React.useState(false)
  const [ratings, setRatings] = React.useState<
    Record<string, "thumbs-up" | "thumbs-down">
  >({})

  const timersRef = React.useRef<ReturnType<typeof setTimeout>[]>([])

  const clearTimers = React.useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t))
    timersRef.current = []
  }, [])

  React.useEffect(() => clearTimers, [clearTimers])

  const stop = React.useCallback(() => {
    clearTimers()
    setIsGenerating(false)
  }, [clearTimers])

  const streamAnswer = React.useCallback(
    (promptText: string) => {
      clearTimers()
      setIsGenerating(true)

      const fullReply =
        MOCK_REPLIES[promptText] ??
        `Here is a quick response for **"${promptText}"**.\n\nNotice how the layout transitioned smoothly from the centered empty state into the auto-scrolling message list while keeping the bottom form pinned via \`grid-rows-[1fr_auto]\`.`

      const waitTimer = setTimeout(() => {
        const assistantId = `a-${Date.now()}`
        const words = fullReply.split(" ")
        setMessages((prev) => [
          ...prev,
          { id: assistantId, role: "assistant", content: "", createdAt: new Date() },
        ])

        words.forEach((_, idx) => {
          const t = setTimeout(() => {
            const partial = words.slice(0, idx + 1).join(" ")
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, content: partial } : m
              )
            )
            if (idx === words.length - 1) {
              setIsGenerating(false)
            }
          }, idx * 28)
          timersRef.current.push(t)
        })
      }, 650)

      timersRef.current.push(waitTimer)
    },
    [clearTimers]
  )

  const append = React.useCallback(
    (message: { role: "user"; content: string }) => {
      if (isGenerating) return
      const trimmed = message.content.trim()
      if (!trimmed) return
      setMessages((prev) => [
        ...prev,
        {
          id: `u-${Date.now()}`,
          role: "user",
          content: trimmed,
          createdAt: new Date(),
        },
      ])
      streamAnswer(trimmed)
    },
    [isGenerating, streamAnswer]
  )

  const handleSubmit = (event?: React.FormEvent) => {
    event?.preventDefault()
    if (isGenerating) return
    const trimmed = input.trim()
    const attachmentNote =
      files && files.length > 0
        ? `[Attached: ${files.map((f) => f.name).join(", ")}]`
        : ""
    const combined = [trimmed, attachmentNote].filter(Boolean).join("\n")
    if (!combined) return
    setInput("")
    setFiles(null)
    append({ role: "user", content: combined })
  }

  const onRateResponse = (
    messageId: string,
    rating: "thumbs-up" | "thumbs-down"
  ) => {
    setRatings((prev) => {
      const next = { ...prev }
      if (next[messageId] === rating) delete next[messageId]
      else next[messageId] = rating
      return next
    })
  }

  const lastMessage = messages.at(-1)
  const isEmpty = messages.length === 0
  const isTyping = isGenerating && lastMessage?.role === "user"

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      {!isEmpty && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            stop()
            setMessages([])
          }}
          className="absolute top-3 right-3 z-20 h-7 gap-1.5 text-xs text-muted-foreground"
        >
          <RotateCcw className="size-3" />
          Reset empty state
        </Button>
      )}

      <div className="mx-auto grid h-full max-h-full w-full max-w-3xl grid-rows-[1fr_auto] p-6">
        {isEmpty ? (
          <PromptSuggestions
            label="Try these prompts ✨"
            append={append}
            suggestions={DEFAULT_SUGGESTIONS}
          />
        ) : (
          <ChatMessages messages={messages}>
            <MessageList
              messages={messages}
              isTyping={isTyping}
              messageOptions={(message) => ({
                actions: (
                  <>
                    <div className="border-r pr-1">
                      <CopyButton content={message.content} />
                    </div>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className={cn(
                        "h-6 w-6",
                        ratings[message.id] === "thumbs-up" &&
                          "text-emerald-600 dark:text-emerald-400"
                      )}
                      aria-label="Thumbs up"
                      onClick={() => onRateResponse(message.id, "thumbs-up")}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className={cn(
                        "h-6 w-6",
                        ratings[message.id] === "thumbs-down" &&
                          "text-destructive"
                      )}
                      aria-label="Thumbs down"
                      onClick={() => onRateResponse(message.id, "thumbs-down")}
                    >
                      <ThumbsDown className="h-3.5 w-3.5" />
                    </Button>
                  </>
                ),
              })}
            />
          </ChatMessages>
        )}

        <form className="mt-auto pt-2" onSubmit={handleSubmit}>
          <MessageInput
            value={input}
            onChange={(e) => setInput(e.target.value)}
            files={files}
            setFiles={setFiles}
            stop={stop}
            isGenerating={isGenerating}
            onSubmitTrigger={() => handleSubmit()}
          />
        </form>
      </div>
    </div>
  )
}

export default function Demo() {
  const [view, setView] = React.useState<ViewKey>("empty")

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VIEWS} value={view} onChange={setView} />
      <ChatPlayground key={view} initialView={view} />
    </div>
  )
}
