// 来源：https://ui.shadcn.com/docs/components/base/message-scroller （shadcn/ui，MIT；样式层取 base-rhea message-scroller.json，滚动逻辑是 @shadcn/react 0.3.1）
// 移植：@shadcn/react 没装，packages/react/src 下 message-scroller 和 use-render 的源码原样搬进 core/；
// 两个页签照原作 message-scroller-streaming（autoScroll，跟随最新）和 message-scroller-demo（默认，新一轮锚在视口上方），剧本和文案原样；
// useChat + createChat 假流换成本地计时器：点发送 → 用户消息滑入 → 等 1 秒 → 回答逐词流出；行渲染照 components/message-animated.tsx。
// 原作行里没有操作条，按本模块 Demo 约定在助手回答下补了复制 / 重试（shadcn Message 的 ghost 图标写法），重试会重新流式出一遍；
// 输入框左边「+」菜单没搬
import * as React from "react"
import {
  ArrowUpIcon,
  CheckIcon,
  CopyIcon,
  MessageCircleDashedIcon,
  RefreshCcwIcon,
  RotateCwIcon,
} from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { VariantTabs } from "@/lib/variant-tabs"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip"
import { Button } from "./button"
import {
  Bubble,
  BubbleContent,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Message,
  MessageContent,
  MessageFooter,
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "./ui"
import "./shadcn-message-scroller.css"

const VARIANTS = [
  { key: "streaming", label: "Streaming（autoScroll）" },
  { key: "demo", label: "默认（锚定新一轮）" },
] as const
type V = (typeof VARIANTS)[number]["key"]

// 原作 createChat() 剧本，两个示例共用
const SCRIPT: { user: string; assistant: string }[] = [
  {
    user: "I'm building a chat for our app and the scroll behavior is driving me nuts. Every time the AI streams a reply, the whole thread jumps around.",
    assistant:
      "That's the classic streaming scroll problem. Wrap your message list in `MessageScroller` and turn on `autoScroll` — the viewport pins to the bottom as tokens arrive, so users always see the latest text land in place.\n\nThe important part: it only auto-scrolls while the reader is already at the bottom. The moment they scroll up to read something earlier, auto-scroll backs off and their position is preserved. You get smooth streaming without fighting the user's intent.",
  },
  {
    user: "Okay, but when someone sends a new message the view still feels jarring — like the whole conversation reloads from the top.",
    assistant:
      "MessageScrollerItem fixes that with turn anchoring. Set `scrollAnchor` on the turn that should settle near the top instead of blindly snapping to the document bottom.\n\nIt also leaves a small peek of the previous exchange visible above the anchor, so context isn't lost. The reply starts in view without that disorienting jump you get from a plain overflow container.",
  },
  {
    user: "And if they've scrolled up to re-read an older answer? I don't want to yank them back down.",
    assistant:
      "You won't. Auto-scroll only runs when the viewport is already pinned to the bottom, so scrolling up is a deliberate opt-out — their place in the thread stays put even as new tokens keep arriving below.\n\nWhen there is content they haven't seen yet, `MessageScrollerButton` appears at the bottom of the viewport. One tap jumps them back to the newest message and re-engages auto-scroll. Same pattern as Slack or iMessage: quiet when you're caught up, helpful when you're not.",
  },
  {
    user: "Last one — does this work with assistive tech?",
    assistant:
      '`MessageScrollerContent` sets `role="log"` and `aria-relevant="additions"` by default, so screen readers announce new messages as they stream in.\n\nThe scroll button is a real `<button>` with an sr-only label, and it\'s removed from the tab order when you\'re already at the bottom — no ghost focus stops.',
  },
]

type ChatMessage = {
  id: string
  role: "user" | "assistant"
  text: string
  full: string
  streaming: boolean
  run: number
}

export default function Demo() {
  const [v, setV] = React.useState<V>("streaming")
  return (
    <div className="flex w-full flex-col gap-4">
      <VariantTabs items={VARIANTS} value={v} onChange={setV} />
      {v === "streaming" ? (
        <ScrollerChat
          key="streaming"
          autoScroll
          title="Streaming Messages"
          description="Auto-scroll follows the live edge of the conversation."
          emptyTitle="Ready to Stream"
          emptyDescription="Press send to stream a scripted launch summary."
          note="Streaming is simulated. `autoScroll` is enabled."
          queuedEmpty="No messages queued. Reset the stream."
        />
      ) : (
        <ScrollerChat
          key="demo"
          title="New Chat"
          description="How can I help you today?"
          emptyTitle="Morning, shadcn!"
          emptyDescription="What are we working on today? Press send to start a new conversation"
          note="Demo is read only. Press send to send messages."
          queuedEmpty="No messages queued. Reset the conversation."
        />
      )}
    </div>
  )
}

/** 原作 transport 按块推流；这里逐词 */
function chunks(text: string) {
  return text.match(/\s*\S+/g) ?? []
}

function useScriptedChat() {
  const [messages, setMessages] = React.useState<ChatMessage[]>([])
  const timers = React.useRef<number[]>([])

  const clear = React.useCallback(() => {
    timers.current.forEach((t) => {
      window.clearTimeout(t)
      window.clearInterval(t)
    })
    timers.current = []
  }, [])

  React.useEffect(() => clear, [clear])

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
    (index: number) => {
      const turn = SCRIPT[index]
      setMessages((ms) => [
        ...ms,
        {
          id: `user-${index}`,
          role: "user",
          text: turn.user,
          full: turn.user,
          streaming: false,
          run: 0,
        },
      ])
      // 剧本里每轮回答前 sleep(1000)
      const t = window.setTimeout(() => {
        const id = `assistant-${index}`
        setMessages((ms) => [
          ...ms,
          {
            id,
            role: "assistant",
            text: "",
            full: turn.assistant,
            streaming: true,
            run: 0,
          },
        ])
        stream(id, turn.assistant)
      }, 1000)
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

function ScrollerChat({
  autoScroll = false,
  title,
  description,
  emptyTitle,
  emptyDescription,
  note,
  queuedEmpty,
}: {
  autoScroll?: boolean
  title: string
  description: string
  emptyTitle: string
  emptyDescription: string
  note: string
  queuedEmpty: string
}) {
  const { messages, send, retry, reset } = useScriptedChat()
  const userCount = messages.filter((m) => m.role === "user").length
  const nextMessage = SCRIPT[userCount]?.user
  const last = messages.at(-1)
  const isBusy = last?.role === "user" || messages.some((m) => m.streaming)
  const status = isBusy ? "streaming" : "ready"

  return (
    <MessageScrollerProvider autoScroll={autoScroll}>
      <div className="relative flex flex-col gap-4">
        <Card className="mx-auto h-140 w-full max-w-sm gap-0">
          <CardHeader className="gap-1 border-b">
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
            <CardAction>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Reset conversation"
                    onClick={reset}
                    disabled={messages.length === 0 || isBusy}
                  >
                    <RotateCwIcon />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Reset</p>
                </TooltipContent>
              </Tooltip>
            </CardAction>
          </CardHeader>
          <CardContent className="flex-1 overflow-hidden p-0">
            {messages.length === 0 ? (
              <Empty className="h-full">
                <EmptyHeader>
                  <EmptyMedia>
                    <MessageCircleDashedIcon />
                  </EmptyMedia>
                  <EmptyTitle>{emptyTitle}</EmptyTitle>
                  <EmptyDescription>{emptyDescription}</EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <MessageScroller>
                <MessageScrollerViewport>
                  <MessageScrollerContent
                    aria-busy={isBusy}
                    className="p-(--card-spacing)"
                  >
                    {messages.map((message) => (
                      <MessageAnimated
                        key={message.id}
                        message={message}
                        scrollAnchor={message.role === "user"}
                        onRetry={() => retry(message.id)}
                        retryDisabled={isBusy}
                      />
                    ))}
                  </MessageScrollerContent>
                </MessageScrollerViewport>
                <MessageScrollerButton />
              </MessageScroller>
            )}
          </CardContent>
          <CardFooter className="flex-col gap-2">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (nextMessage === undefined || isBusy) {
                  return
                }
                send(userCount)
              }}
              className="w-full"
            >
              <div
                data-slot="input-group"
                role="group"
                className="group/input-group relative flex h-auto w-full min-w-0 flex-col items-center rounded-2xl border border-transparent bg-input/50 transition-[color,box-shadow] duration-200 outline-none"
              >
                <div className="h-14 w-full px-3 py-2.5">
                  <span
                    className="line-clamp-2 opacity-60 data-[status=ready]:opacity-100"
                    data-status={status}
                  >
                    {nextMessage ?? (
                      <span className="text-muted-foreground">
                        {queuedEmpty}
                      </span>
                    )}
                  </span>
                </div>
                <div
                  data-slot="input-group-addon"
                  data-align="block-end"
                  className="order-last flex h-auto w-full items-center justify-start gap-2 px-2.5 pt-1 pb-2 text-sm font-medium text-muted-foreground"
                >
                  <Button
                    type="submit"
                    variant="default"
                    disabled={nextMessage === undefined || isBusy}
                    className="ml-auto flex size-8 items-center gap-2 rounded-2xl p-0 text-sm shadow-none has-[>svg]:p-0"
                  >
                    <ArrowUpIcon />
                    <span className="sr-only">Send</span>
                  </Button>
                </div>
              </div>
            </form>
          </CardFooter>
        </Card>
        <div className="px-0.5 text-center text-xs text-muted-foreground">
          {note}
        </div>
      </div>
    </MessageScrollerProvider>
  )
}

/* ---------------- components/message-animated.tsx ---------------- */

const MotionMessageScrollerItem = motion.create(MessageScrollerItem)

// lib/message-animations.ts 的 slide-up
const SLIDE_UP = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.26, ease: [0.16, 1, 0.3, 1] as const },
  },
  exit: { opacity: 0, y: 4, transition: { duration: 0.15 } },
}

function MessageAnimated({
  message,
  scrollAnchor,
  onRetry,
  retryDisabled,
}: {
  message: ChatMessage
  scrollAnchor?: boolean
  onRetry: () => void
  retryDisabled: boolean
}) {
  const shouldReduceMotion = useReducedMotion()
  const isUserMessage = message.role === "user"

  if (isUserMessage) {
    return (
      <MotionMessageScrollerItem
        messageId={message.id}
        scrollAnchor={scrollAnchor ?? true}
        variants={SLIDE_UP}
        initial={shouldReduceMotion ? false : "initial"}
        animate="animate"
        exit={shouldReduceMotion ? undefined : "exit"}
      >
        <MessageAnimatedRow message={message} />
      </MotionMessageScrollerItem>
    )
  }

  return (
    <MotionMessageScrollerItem
      messageId={message.id}
      scrollAnchor={scrollAnchor}
      initial={false}
    >
      <MessageAnimatedRow
        key={message.run}
        message={message}
        onRetry={onRetry}
        retryDisabled={retryDisabled}
      />
    </MotionMessageScrollerItem>
  )
}

function MessageAnimatedRow({
  message,
  onRetry,
  retryDisabled,
}: {
  message: ChatMessage
  onRetry?: () => void
  retryDisabled?: boolean
}) {
  const isUserMessage = message.role === "user"
  const paragraphs = message.text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)

  return (
    <Message align={isUserMessage ? "end" : "start"}>
      <MessageContent>
        {paragraphs.length > 0 && (
          <Bubble variant={isUserMessage ? "muted" : "ghost"}>
            <BubbleContent className="space-y-2">
              {paragraphs.map((paragraph, paragraphIndex) => (
                <p
                  key={`${message.id}-${paragraphIndex}`}
                  className="whitespace-pre-wrap"
                >
                  {paragraph}
                </p>
              ))}
            </BubbleContent>
          </Bubble>
        )}
        {!isUserMessage && !message.streaming && onRetry && (
          <ReplyActions text={message.full} onRetry={onRetry} retryDisabled={!!retryDisabled} />
        )}
      </MessageContent>
    </Message>
  )
}

function ReplyActions({
  text,
  onRetry,
  retryDisabled,
}: {
  text: string
  onRetry: () => void
  retryDisabled: boolean
}) {
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(t)
  }, [copied])

  return (
    <MessageFooter className="-mt-1">
      <Action
        label={copied ? "Copied" : "Copy"}
        onClick={() => {
          navigator.clipboard?.writeText(text).catch(() => {})
          setCopied(true)
        }}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </Action>
      <Action label="Retry" onClick={onRetry} disabled={retryDisabled}>
        <RefreshCcwIcon />
      </Action>
    </MessageFooter>
  )
}

function Action({
  label,
  children,
  ...props
}: React.ComponentProps<typeof Button> & { label: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={label} {...props}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        <p>{label}</p>
      </TooltipContent>
    </Tooltip>
  )
}
