// 来源：https://ui.shadcn.com/docs/ai-elements/base/message （shadcn/ui，MIT；Message、Bubble、Tooltip、CodeBlock 取 base-rhea 样式 registry JSON）
// 移植：主演示照 message-pattern.tsx（用户 muted 气泡靠右 + 复制 / 编辑；助手 markdown 通栏 + 复制→勾 2 秒、赞 / 踩 aria-pressed、重试），
// 外层套 chat-demo.tsx 的标题栏、重置按钮和输入框，useChat + createChat 假流换成本地计时器逐词出字（原作 transport delayMs 16）；
// 原作 Retry / Edit 只是按钮，这里接上：重试把这条回答清空重新流式出一遍，编辑把这句话放回输入框（文档的写法）；
// 不在剧本里的输入回原作 transport 的 fallback 句子。chat-demo 的 MessageScroller 是另一个候选，这里用一个贴底滚动的普通容器代替，
// 输入框左边的「+」菜单没搬。Streamdown 换 react-markdown（见 markdown.tsx）。
// 另三个页签照原作文档的 bubble-variants、bubble-demo + bubble-reactions、message-demo 三个示例（头像图片不在，显示 fallback 字母）
import * as React from "react"
import {
  ArrowUpIcon,
  CheckIcon,
  CopyIcon,
  MessageCircleDashedIcon,
  PencilIcon,
  RefreshCcwIcon,
  RotateCwIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { VariantTabs } from "@/lib/variant-tabs"
import { cn } from "@/lib/utils"
import { Button } from "./button"
import { Markdown } from "./markdown"
import {
  Avatar,
  AvatarFallback,
  Bubble,
  BubbleContent,
  BubbleGroup,
  BubbleReactions,
  Marker,
  MarkerContent,
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./message"
import "./shadcn-ai-elements-message.css"

const VARIANTS = [
  { key: "chat", label: "对话（Message）" },
  { key: "variants", label: "气泡颜色" },
  { key: "group", label: "连发与角标" },
  { key: "avatar", label: "头像" },
] as const
type V = (typeof VARIANTS)[number]["key"]

export default function Demo() {
  const [v, setV] = React.useState<V>("chat")
  return (
    <TooltipProvider>
      <div className="flex w-full flex-col gap-4">
        <VariantTabs items={VARIANTS} value={v} onChange={setV} />
        {v === "chat" && <ChatDemo />}
        {v !== "chat" && (
          <div className="rounded-xl bg-background px-6">
            {v === "variants" && <BubbleVariantsDemo />}
            {v === "group" && <BubbleGroupDemo />}
            {v === "avatar" && <MessageAvatarDemo />}
          </div>
        )}
      </div>
    </TooltipProvider>
  )
}

/* ---------------- 对话：message-pattern + chat-demo 外壳 ---------------- */

// message-pattern.tsx 的一轮，加 chat-demo.tsx 剧本里的两轮回答
const TURNS = [
  {
    user: "How do I add a settings dialog? It should open from the gear icon in the header.",
    reply: `Install Dialog, then open it from the gear button in \`site-header.tsx\`.

\`\`\`bash
npx shadcn@latest add dialog
\`\`\`

Wrap the button in a \`DialogTrigger\` and put the settings form in \`DialogContent\`. Focus moves into the dialog when it opens, and **Esc** closes it.`,
  },
  {
    user: "Add a dark mode toggle to the settings page.",
    reply: `next-themes is already set up in \`app/layout.tsx\`, so the toggle only has to call \`setTheme\`.

**Changes**

- Added \`components/mode-toggle.tsx\` with a Light and Dark option.
- Put \`<ModeToggle />\` next to the Appearance heading in \`app/settings/page.tsx\`.

\`\`\`tsx
const { setTheme } = useTheme()
\`\`\`
`,
  },
  {
    user: "Make it follow the system setting by default.",
    reply: `It was set to \`light\`. I updated the \`ThemeProvider\` in \`app/layout.tsx\`:

\`\`\`tsx
<ThemeProvider attribute="class" defaultTheme="system" enableSystem>
\`\`\`

New visitors now get the theme from their OS. The toggle also has a **System** option, so anyone who picked Light or Dark can switch back.
`,
  },
]
const FALLBACK = "This demo only knows the scripted turns. Press reset to start over."

type ChatMsg = {
  id: string
  role: "user" | "assistant"
  text: string
  full: string
  streaming: boolean
  // 重试时换 key 让操作条状态（已复制、赞踩）重置
  run: number
}

/** 词级切块（原作 transport 也是按块推流） */
function chunks(text: string) {
  return text.match(/\s*\S+/g) ?? []
}

function useScriptedChat() {
  const [messages, setMessages] = React.useState<ChatMsg[]>([])
  const timers = React.useRef<number[]>([])
  const seq = React.useRef(0)

  const clear = React.useCallback(() => {
    timers.current.forEach((t) => {
      window.clearTimeout(t)
      window.clearInterval(t)
    })
    timers.current = []
  }, [])

  const stream = React.useCallback((id: string, full: string) => {
    const parts = chunks(full)
    let i = 0
    const t = window.setInterval(() => {
      i += 1
      const done = i >= parts.length
      setMessages((ms) =>
        ms.map((m) =>
          m.id === id
            ? { ...m, text: parts.slice(0, i).join(""), streaming: !done }
            : m
        )
      )
      if (done) window.clearInterval(t)
    }, 35)
    timers.current.push(t)
  }, [])

  const send = React.useCallback(
    (text: string) => {
      const turn = TURNS.find((x) => x.user === text)
      const uid = `u${++seq.current}`
      const aid = `a${seq.current}`
      setMessages((ms) => [
        ...ms,
        { id: uid, role: "user", text, full: text, streaming: false, run: 0 },
      ])
      // chat-demo 剧本里每轮回答前 sleep(600)
      const t = window.setTimeout(() => {
        setMessages((ms) => [
          ...ms,
          {
            id: aid,
            role: "assistant",
            text: "",
            full: turn?.reply ?? FALLBACK,
            streaming: true,
            run: 0,
          },
        ])
        stream(aid, turn?.reply ?? FALLBACK)
      }, 600)
      timers.current.push(t)
    },
    [stream]
  )

  const retry = React.useCallback(
    (id: string) => {
      let full = ""
      setMessages((ms) =>
        ms.map((m) => {
          if (m.id !== id) return m
          full = m.full
          return { ...m, text: "", streaming: true, run: m.run + 1 }
        })
      )
      const t = window.setTimeout(() => stream(id, full), 300)
      timers.current.push(t)
    },
    [stream]
  )

  const reset = React.useCallback(() => {
    clear()
    setMessages([])
  }, [clear])

  return { messages, send, retry, reset }
}

function ChatDemo() {
  const { messages, send, retry, reset } = useScriptedChat()
  const [draft, setDraft] = React.useState<string | null>(null)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const stick = React.useRef(true)
  const shouldReduceMotion = useReducedMotion()

  const userCount = messages.filter((m) => m.role === "user").length
  const nextTurn = TURNS[userCount]
  const last = messages.at(-1)
  const busy = last?.role === "user" || messages.some((m) => m.streaming)
  const text = draft ?? nextTurn?.user ?? ""
  const canSend = text.trim().length > 0 && !busy

  // 挂载后自动发出第一轮；卸载时清掉计时器
  React.useEffect(() => {
    send(TURNS[0].user)
    return reset
  }, [send, reset])

  React.useLayoutEffect(() => {
    const el = scrollRef.current
    if (el && stick.current) el.scrollTop = el.scrollHeight
  }, [messages])

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSend) return
    stick.current = true
    send(text.trim())
    setDraft(null)
  }

  return (
    <div className="flex h-[600px] w-full flex-col gap-4 rounded-xl bg-background">
      <div className="flex items-start justify-between gap-4 p-6 pb-0">
        <div className="flex flex-col gap-1">
          <div className="font-medium">New Thread</div>
          <div className="text-sm text-muted-foreground">
            Ask the agent to change your code.
          </div>
        </div>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="outline"
                size="icon"
                aria-label="Reset conversation"
                onClick={() => {
                  reset()
                  setDraft(null)
                }}
                disabled={busy}
              />
            }
          >
            <RotateCwIcon />
          </TooltipTrigger>
          <TooltipContent>
            <p>Reset</p>
          </TooltipContent>
        </Tooltip>
      </div>
      <div className="min-h-0 flex-1">
        {messages.length === 0 ? (
          <div className="flex h-full w-full min-w-0 flex-1 flex-col items-center justify-center gap-4 rounded-3xl border-dashed p-12 text-center text-balance">
            <div className="flex max-w-sm flex-col items-center gap-2">
              <div className="mb-2 flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground [&_svg:not([class*='size-'])]:size-5">
                <MessageCircleDashedIcon />
              </div>
              <div className="text-lg font-medium tracking-tight">
                What should we build?
              </div>
              <div className="text-sm/relaxed text-muted-foreground">
                The agent can read your code, run commands and make changes.
                Press send to start.
              </div>
            </div>
          </div>
        ) : (
          <div
            ref={scrollRef}
            onScroll={(e) => {
              const el = e.currentTarget
              stick.current =
                el.scrollHeight - el.scrollTop - el.clientHeight < 48
            }}
            className="shadcn-ai-elements-message-scrollbar-thin size-full overflow-y-auto overscroll-contain"
          >
            <div
              aria-busy={busy}
              className="mx-auto flex w-full max-w-md flex-col gap-8 px-6 pb-4 text-sm"
            >
              {messages.map((message) =>
                message.role === "user" ? (
                  <motion.div
                    key={message.id}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.26, ease: [0.16, 1, 0.3, 1] },
                    }}
                  >
                    <UserTurn
                      text={message.text}
                      onEdit={() => {
                        setDraft(message.text)
                        textareaRef.current?.focus()
                      }}
                    />
                  </motion.div>
                ) : (
                  <AssistantTurn
                    key={`${message.id}-${message.run}`}
                    text={message.text}
                    streaming={message.streaming}
                    onRetry={() => retry(message.id)}
                    disabled={busy}
                  />
                )
              )}
            </div>
          </div>
        )}
      </div>
      <div className="mx-auto w-full max-w-md px-6 pb-6">
        <form onSubmit={onSubmit} className="w-full">
          <div
            data-slot="input-group"
            role="group"
            className="group/input-group relative flex h-auto w-full min-w-0 flex-col items-center rounded-2xl border border-transparent bg-input/50 transition-[color,box-shadow] duration-200 outline-none has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-3 has-[[data-slot=input-group-control]:focus-visible]:ring-ring/30"
          >
            <textarea
              ref={textareaRef}
              data-slot="input-group-control"
              value={text}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask the agent..."
              aria-label="Message"
              rows={2}
              className="field-sizing-content min-h-14 w-full flex-1 resize-none rounded-none border-0 bg-transparent px-3 py-2 text-sm shadow-none outline-none placeholder:text-muted-foreground"
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault()
                  event.currentTarget.form?.requestSubmit()
                }
              }}
            />
            <div
              data-slot="input-group-addon"
              data-align="block-end"
              className="order-last flex h-auto w-full items-center justify-start gap-2 px-2.5 pt-1 pb-2 text-sm font-medium text-muted-foreground"
            >
              <Button
                type="submit"
                variant="default"
                disabled={!canSend}
                className="ml-auto flex size-8 items-center gap-2 rounded-2xl p-0 text-sm shadow-none has-[>svg]:p-0"
              >
                <ArrowUpIcon />
                <span className="sr-only">Send</span>
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

function useCopied() {
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copied) return
    const timeout = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timeout)
  }, [copied])
  return [copied, setCopied] as const
}

function UserTurn({ text, onEdit }: { text: string; onEdit: () => void }) {
  const [copied, setCopied] = useCopied()
  return (
    <Message align="end">
      <MessageContent className="gap-2">
        <Bubble align="end" variant="muted">
          <BubbleContent>{text}</BubbleContent>
        </Bubble>
        <MessageFooter>
          <MessageAction
            label={copied ? "Copied" : "Copy"}
            onClick={() => {
              navigator.clipboard?.writeText(text).catch(() => {})
              setCopied(true)
            }}
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
          </MessageAction>
          <MessageAction label="Edit" onClick={onEdit}>
            <PencilIcon />
          </MessageAction>
        </MessageFooter>
      </MessageContent>
    </Message>
  )
}

function AssistantTurn({
  text,
  streaming,
  onRetry,
  disabled,
}: {
  text: string
  streaming: boolean
  onRetry: () => void
  disabled: boolean
}) {
  const [copied, setCopied] = useCopied()
  const [feedback, setFeedback] = React.useState<"like" | "dislike" | null>(
    null
  )

  return (
    <Message>
      <MessageContent className="gap-2">
        {text && <Markdown streaming={streaming}>{text}</Markdown>}
        {!streaming && (
          <MessageFooter className="px-0">
            <MessageAction
              label={copied ? "Copied" : "Copy"}
              onClick={() => {
                navigator.clipboard?.writeText(text).catch(() => {})
                setCopied(true)
              }}
            >
              {copied ? <CheckIcon /> : <CopyIcon />}
            </MessageAction>
            <MessageAction
              label="Good response"
              aria-pressed={feedback === "like"}
              onClick={() => setFeedback(feedback === "like" ? null : "like")}
            >
              <ThumbsUpIcon
                className={feedback === "like" ? "fill-current" : undefined}
              />
            </MessageAction>
            <MessageAction
              label="Bad response"
              aria-pressed={feedback === "dislike"}
              onClick={() =>
                setFeedback(feedback === "dislike" ? null : "dislike")
              }
            >
              <ThumbsDownIcon
                className={feedback === "dislike" ? "fill-current" : undefined}
              />
            </MessageAction>
            <MessageAction label="Retry" onClick={onRetry} disabled={disabled}>
              <RefreshCcwIcon />
            </MessageAction>
          </MessageFooter>
        )}
      </MessageContent>
    </Message>
  )
}

function MessageAction({
  label,
  children,
  ...props
}: React.ComponentProps<typeof Button> & { label: string }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={label}
            {...props}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>
        <p>{label}</p>
      </TooltipContent>
    </Tooltip>
  )
}

/* ---------------- 气泡颜色：bubble-variants.tsx ---------------- */

function BubbleVariantsDemo() {
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-12 py-6">
      <Bubble>
        <BubbleContent>This is the default primary bubble.</BubbleContent>
      </Bubble>
      <Bubble variant="secondary" align="end">
        <BubbleContent>This is the secondary variant.</BubbleContent>
      </Bubble>
      <Bubble variant="muted">
        <BubbleContent>
          This one is muted. It uses a lower emphasis color for the chat bubble.
        </BubbleContent>
        <BubbleReactions role="img" aria-label="Reaction: thumbs up">
          <span>👍</span>
        </BubbleReactions>
      </Bubble>
      <Bubble variant="tinted" align="end">
        <BubbleContent>
          This one is tinted. The tint is a softer color derived from the
          primary color.
        </BubbleContent>
      </Bubble>
      <Bubble variant="outline">
        <BubbleContent>We can also use an outlined variant.</BubbleContent>
      </Bubble>
      <Bubble variant="destructive" align="end">
        <BubbleContent>Or a destructive variant with a reaction.</BubbleContent>
        <BubbleReactions role="img" aria-label="Reaction: fire">
          <span>🔥</span>
        </BubbleReactions>
      </Bubble>
      <Bubble variant="ghost">
        <BubbleContent>
          <Markdown>{`Ghost bubbles work for assistant text, **markdown**, and other content that should not be framed.

This is perfect for assistant messages that should not have a frame and can take the full width of the container. You can also render \`code\` in it.

Ghost bubbles are full width and can take the full width of the container.
`}</Markdown>
        </BubbleContent>
      </Bubble>
    </div>
  )
}

/* ---------------- 连发与角标：bubble-demo.tsx + bubble-reactions.tsx ---------------- */

function BubbleGroupDemo() {
  const [ran, setRan] = React.useState(false)
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-8 py-6">
      <Bubble align="end">
        <BubbleContent>Hey there! what&apos;s up?</BubbleContent>
      </Bubble>
      <BubbleGroup>
        <Bubble variant="muted">
          <BubbleContent>Hey! Want to see chat bubbles?</BubbleContent>
        </Bubble>
        <Bubble variant="muted">
          <BubbleContent>
            I can group messages, switch sides, and keep the whole thread easy
            to scan.
          </BubbleContent>
          <BubbleReactions role="img" aria-label="Reaction: thumbs up">
            <span>👍</span>
          </BubbleReactions>
        </Bubble>
      </BubbleGroup>
      <Bubble align="end">
        <BubbleContent>Sure. Hit me with your best demo.</BubbleContent>
      </Bubble>
      <Bubble variant="muted">
        <BubbleContent>
          Yes. You are reading a demo that is demoing itself. Very meta. Very
          on-brand.
        </BubbleContent>
        <BubbleReactions
          role="img"
          aria-label="Reactions: thumbs up, fire, eyes, and 2 more"
        >
          <span>👍</span>
          <span>🔥</span>
          <span>👀</span>
          <span>+2</span>
        </BubbleReactions>
      </Bubble>
      <Bubble variant="default" align="end" className="mt-4">
        <BubbleContent>
          Tests passed on the first try. All 142 of them. Looking good!
        </BubbleContent>
        <BubbleReactions
          side="top"
          align="start"
          role="img"
          aria-label="Reactions: party popper, clapping hands"
        >
          <span>🎉</span>
          <span>👏</span>
        </BubbleReactions>
      </Bubble>
      <Bubble variant="destructive">
        <BubbleContent>
          {ran
            ? "You clicked yes, running command..."
            : "Are you sure I can run this command?"}
        </BubbleContent>
        <BubbleReactions>
          <Button
            variant="ghost"
            size="xs"
            disabled={ran}
            onClick={() => setRan(true)}
          >
            {ran ? "Running" : "Yes, run it"}
          </Button>
        </BubbleReactions>
      </Bubble>
      <button
        type="button"
        onClick={() => setRan(false)}
        className={cn(
          "mx-auto text-xs text-muted-foreground underline-offset-4 hover:underline",
          !ran && "invisible"
        )}
      >
        重置
      </button>
    </div>
  )
}

/* ---------------- 头像：message-demo.tsx ---------------- */

function MessageAvatarDemo() {
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6 py-6">
      <Message align="end">
        <MessageAvatar>
          <Avatar>
            <AvatarFallback>ME</AvatarFallback>
          </Avatar>
        </MessageAvatar>
        <MessageContent>
          <Bubble>
            <BubbleContent>Deploying to prod real quick.</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message>
        <MessageAvatar>
          <Avatar>
            <AvatarFallback>R</AvatarFallback>
          </Avatar>
        </MessageAvatar>
        <MessageContent>
          <Bubble variant="muted">
            <BubbleContent>It&apos;s 4:55 PM. On a Friday.</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message align="end">
        <MessageAvatar>
          <Avatar>
            <AvatarFallback>ME</AvatarFallback>
          </Avatar>
        </MessageAvatar>
        <MessageContent>
          <Bubble>
            <BubbleContent>It&apos;s a one-line change.</BubbleContent>
          </Bubble>
          <MessageFooter>Delivered</MessageFooter>
        </MessageContent>
      </Message>
      <Message>
        <MessageAvatar>
          <Avatar>
            <AvatarFallback>R</AvatarFallback>
          </Avatar>
        </MessageAvatar>
        <MessageContent>
          <BubbleGroup>
            <Bubble variant="muted">
              <BubbleContent>
                It&apos;s always a one-line change 😭.
              </BubbleContent>
            </Bubble>
            <Bubble variant="muted">
              <BubbleContent>Alright, let me take a look.</BubbleContent>
              <BubbleReactions aria-label="Reactions: thumbs up">
                <span>👍</span>
              </BubbleReactions>
            </Bubble>
          </BubbleGroup>
        </MessageContent>
      </Message>
      <Marker role="status">
        <MarkerContent className="shadcn-ai-elements-message-shimmer">
          <span className="font-medium">Oliver</span> is typing...
        </MarkerContent>
      </Marker>
    </div>
  )
}
