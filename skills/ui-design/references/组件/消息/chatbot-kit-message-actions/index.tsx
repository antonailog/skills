// 来源：https://shadcn-chatbot-kit.vercel.app/docs/components/chat-message （Blazity/shadcn-chatbot-kit，MIT）
// 移植：ChatMessage / CopyButton / MarkdownRenderer / TypingIndicator 照 registry 源码（见同目录文件）；浮动工具条补了 focus-within。
// 对话用本地计时器走一遍原作 Chat 的状态：用户消息入场 → 最后一条是用户时显示 TypingIndicator → 助手回答逐词流出 →
// 完成后挂上 chat.tsx 里组装的工具条（复制 | 赞 踩），悬停或 Tab 聚焦气泡时浮在右下角；第二轮带推理段和一次工具调用（Calling → Result）。
// 复制照原作弹 sonner toast，Toaster 放在本 Demo 框里（toasterId 隔离）；原作赞踩只回调 onRateResponse、按钮本身没有选中态，
// 这里补了 aria-pressed 和选中底色当反馈。顶部切换原作的四种入场动画（chat-message-animations-demo），切换即重放
import * as React from "react"
import { RotateCcw, ThumbsDown, ThumbsUp } from "lucide-react"
import { Toaster } from "sonner"
import { VariantTabs } from "@/lib/variant-tabs"
import { cn } from "@/lib/utils"
import { Button } from "@/ui/button"
import { ChatMessage, TypingIndicator, type Animation, type Message } from "./chat-message"
import { CopyButton, TOASTER_ID } from "./copy-button"
import "./chatbot-kit-message-actions.css"

const VARIANTS = [
  { key: "scale", label: "scale（默认）" },
  { key: "slide", label: "slide" },
  { key: "fade", label: "fade" },
  { key: "none", label: "none" },
] as const
type V = (typeof VARIANTS)[number]["key"]

export default function Demo() {
  const [anim, setAnim] = React.useState<V>("scale")
  const [run, setRun] = React.useState(0)
  const dark = useHtmlDark()
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <VariantTabs
          items={VARIANTS}
          value={anim}
          onChange={(k) => {
            setAnim(k)
            setRun((r) => r + 1)
          }}
        />
        <Button variant="outline" size="sm" className="ml-auto" onClick={() => setRun((r) => r + 1)}>
          <RotateCcw />
          重放
        </Button>
      </div>
      <div className="relative overflow-hidden rounded-xl border bg-background">
        <Conversation key={run} animation={anim} />
        <Toaster
          id={TOASTER_ID}
          theme={dark ? "dark" : "light"}
          position="bottom-center"
          style={{ position: "absolute" }}
          offset={16}
        />
      </div>
    </div>
  )
}

/** 候选页用 html.dark 切深色，toast 跟着换主题 */
function useHtmlDark() {
  const [dark, setDark] = React.useState(() => document.documentElement.classList.contains("dark"))
  React.useEffect(() => {
    const el = document.documentElement
    const ob = new MutationObserver(() => setDark(el.classList.contains("dark")))
    ob.observe(el, { attributes: true, attributeFilter: ["class"] })
    return () => ob.disconnect()
  }, [])
  return dark
}

const Q1 = "What's the difference between `useMemo` and `useCallback`?"
const A1 = `Both cache something between renders:

- \`useMemo\` caches the **result** of a function.
- \`useCallback\` caches the **function itself**.

\`\`\`tsx
const total = useMemo(() => sum(items), [items])
const onSelect = useCallback((id) => setActive(id), [])
\`\`\`

\`useCallback(fn, deps)\` is the same as \`useMemo(() => fn, deps)\`.`
const Q2 = "Should I wrap every handler in `useCallback`?"
const R2 =
  "The user wants a rule of thumb. Check what the React docs say about when memoization actually helps, then answer briefly."
const A2 = `No. It only helps when the function is passed to a component wrapped in \`memo\`, or used as a dependency of another hook.

Everywhere else it adds work without saving a render. Start without it and add it when the profiler shows a slow re-render.`

type Msg = Message & { streaming?: boolean }

function chunks(text: string) {
  return text.match(/\s*\S+/g) ?? []
}

function Conversation({ animation }: { animation: Animation }) {
  const [messages, setMessages] = React.useState<Msg[]>([])
  const [ratings, setRatings] = React.useState<Record<string, "thumbs-up" | "thumbs-down" | undefined>>({})
  const scrollRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const timers: number[] = []
    let t = 0
    const at = (wait: number, fn: () => void) => {
      t += wait
      timers.push(window.setTimeout(fn, t))
    }
    const update = (id: string, patch: (m: Msg) => Msg) =>
      setMessages((ms) => ms.map((m) => (m.id === id ? patch(m) : m)))
    const streamText = (id: string, text: string, partIndex?: number) => {
      chunks(text).forEach((_, i, all) => {
        at(40, () => {
          const so = all.slice(0, i + 1).join("")
          const done = i === all.length - 1
          update(id, (m) => {
            if (partIndex === undefined) return { ...m, content: so, streaming: !done }
            const parts = [...(m.parts ?? [])]
            parts[partIndex] = { type: "text", text: so }
            return { ...m, content: so, parts, streaming: !done }
          })
        })
      })
    }

    at(300, () => setMessages([{ id: "u1", role: "user", content: Q1, createdAt: new Date() }]))
    // 最后一条是用户消息时，原作 Chat 显示 TypingIndicator
    at(1200, () =>
      setMessages((ms) => [...ms, { id: "a1", role: "assistant", content: "", createdAt: new Date(), streaming: true }])
    )
    streamText("a1", A1)
    at(1500, () => setMessages((ms) => [...ms, { id: "u2", role: "user", content: Q2, createdAt: new Date() }]))
    at(1000, () =>
      setMessages((ms) => [
        ...ms,
        {
          id: "a2",
          role: "assistant",
          content: "",
          createdAt: new Date(),
          streaming: true,
          parts: [
            { type: "reasoning", reasoning: R2 },
            { type: "tool-invocation", toolInvocation: { state: "call", toolName: "searchDocs" } },
          ],
        },
      ])
    )
    at(1600, () =>
      update("a2", (m) => ({
        ...m,
        parts: [
          m.parts![0],
          {
            type: "tool-invocation",
            toolInvocation: {
              state: "result",
              toolName: "searchDocs",
              result: { page: "react.dev/reference/react/useCallback", section: "Should you add useCallback everywhere?" },
            },
          },
          { type: "text", text: "" },
        ],
      }))
    )
    streamText("a2", A2, 2)
    return () => timers.forEach(window.clearTimeout)
  }, [])

  // 新内容进来时贴底（只在已经贴着底部时）
  const stick = React.useRef(true)
  React.useLayoutEffect(() => {
    const el = scrollRef.current
    if (el && stick.current) el.scrollTop = el.scrollHeight
  }, [messages])

  const last = messages.at(-1)
  const isTyping = last?.role === "user"

  const rate = (id: string, r: "thumbs-up" | "thumbs-down") =>
    setRatings((x) => ({ ...x, [id]: x[id] === r ? undefined : r }))

  return (
    <div
      ref={scrollRef}
      onScroll={(e) => {
        const el = e.currentTarget
        stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48
      }}
      className="h-[520px] overflow-y-auto overscroll-contain p-4"
    >
      {/* message-list.tsx */}
      <div className="space-y-4 overflow-visible pb-6">
        {messages.map((message) => {
          // chat.tsx 的 messageOptions：onRateResponse 存在时 复制 | 赞 踩
          const actions =
            message.role === "assistant" && !message.streaming ? (
              <>
                <div className="border-r pr-1">
                  <CopyButton content={message.content} copyMessage="Copied response to clipboard!" />
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Good response"
                  aria-pressed={ratings[message.id] === "thumbs-up"}
                  className={cn("h-6 w-6", ratings[message.id] === "thumbs-up" && "bg-accent text-accent-foreground")}
                  onClick={() => rate(message.id, "thumbs-up")}
                >
                  <ThumbsUp className={cn("h-4 w-4", ratings[message.id] === "thumbs-up" && "fill-current")} />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Bad response"
                  aria-pressed={ratings[message.id] === "thumbs-down"}
                  className={cn("h-6 w-6", ratings[message.id] === "thumbs-down" && "bg-accent text-accent-foreground")}
                  onClick={() => rate(message.id, "thumbs-down")}
                >
                  <ThumbsDown className={cn("h-4 w-4", ratings[message.id] === "thumbs-down" && "fill-current")} />
                </Button>
              </>
            ) : undefined
          const parts = message.parts?.filter((p) => p.type !== "text" || p.text)
          const hasText = message.content.length > 0
          if (message.role === "assistant" && !hasText && !parts?.length) return null
          return (
            <ChatMessage
              key={message.id}
              showTimeStamp
              animation={animation}
              {...message}
              parts={parts}
              actions={actions}
            />
          )
        })}
        {(isTyping || (last?.role === "assistant" && !last.content && !last.parts)) && <TypingIndicator />}
      </div>
    </div>
  )
}
