// 来源：https://ui.shadcn.com/docs/typeset （shadcn/ui，MIT；typeset.css 原文、构建器 chat 场景内容 lib/fixtures/chat.ts）
// 移植：Typeset 本身是一份 CSS（见 shadcn-typeset-message.css，类名加了前缀）。演示照构建器的 chat 场景：用户气泡是页面外壳，
// 助手回答套 typeset 容器，内容是 fixtures/chat.ts 那段 HTML 改写成的 markdown，用 react-markdown + remark-gfm 渲染、本地计时器逐词流式追加，
// 看「新段落进来时前面的段落不挪」。顶部切换三套预设：文档里的 typeset-chat、默认 typeset、typeset-docs。
// 原作没有操作条，按本模块 Demo 约定补了复制 / 重试两个 ghost 图标（shadcn Message 的写法），第二轮问答是移植时补的短对话
import * as React from "react"
import { CheckIcon, CopyIcon, RefreshCcwIcon, RotateCcwIcon } from "lucide-react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { VariantTabs } from "@/lib/variant-tabs"
import { cn } from "@/lib/utils"
import { Button } from "@/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip"
import "./shadcn-typeset-message.css"

const PRESETS = [
  { key: "chat", label: "typeset-chat" },
  { key: "default", label: "typeset（默认）" },
  { key: "docs", label: "typeset-docs" },
] as const
type P = (typeof PRESETS)[number]["key"]

const PRESET_CLASS: Record<P, string> = {
  chat: "shadcn-typeset-message-chat",
  default: "",
  docs: "shadcn-typeset-message-docs",
}

// fixtures/chat.ts 的 CHAT_QUESTION / CHAT_HTML，HTML 原样改写成 markdown
const CHAT_QUESTION =
  "My Next.js dev server takes forever to start. How do I figure out what's actually slow?"

const CHAT_ANSWER = `Slow dev startup in Next.js almost always comes down to one of three things: module count, heavy config work at boot, or something outside the compiler entirely. Here's how to narrow it down fast.

### 1. Get a baseline

Start the server with profiling on and note the two numbers it prints:

\`\`\`
NEXT_TURBOPACK_TRACING=1 next dev
\`\`\`

- **Startup time**: everything before "Ready". Config loading, env files, plugins.
- **First compile**: the time after you hit a route. Module graph size lives here.

### 2. Check the usual suspects

| Symptom | Likely cause |
| --- | --- |
| Slow before "Ready" | Heavy \`next.config\`, sync I/O in config, large \`.env\` cascade |
| Slow first page | Barrel files pulling in whole icon or UI libraries |
| Slow every save | Type checking or lint running in the dev loop |

The barrel-file one is the classic. A single \`import { Check } from "lucide-react"\` through a barrel can pull thousands of modules into the graph. Fix it with:

\`\`\`
// next.config.ts
const nextConfig = {
  experimental: {
    optimizePackageImports: ["lucide-react", "@acme/ui"],
  },
}
\`\`\`

### 3. Measure, don't guess

If neither jumps out, generate a trace and look at the actual spans:

\`\`\`
next dev
# reproduce the slow start, then:
next internal trace .next/trace
\`\`\`

> Compare against a bare \`create-next-app\` on the same machine first. If that's also slow, the problem is your machine or antivirus scanning \`node_modules\`, not your app.

Want to paste the first few lines of your trace output? I can point at the exact span that's eating the time.`

// 移植时补的第二轮
const FOLLOW_UP = "It's slow before \"Ready\". What should I check in the config?"
const FOLLOW_UP_ANSWER = `Then it's config work at boot, not the module graph. Check these in order:

1. **Sync I/O** in \`next.config.ts\`, like \`fs.readFileSync\` or a \`require\` of a big JSON file.
2. **Plugins** that wrap the config, such as \`withSentryConfig\` or \`withMDX\`. Comment them out one at a time.
3. **Env files**: every \`.env*\` in the cascade is parsed on start.

Time the config on its own:

\`\`\`
node --cpu-prof -e "require('./next.config.js')"
\`\`\`

If that alone takes more than a second, you've found it.`

const TURNS = [
  { user: CHAT_QUESTION, reply: CHAT_ANSWER },
  { user: FOLLOW_UP, reply: FOLLOW_UP_ANSWER },
]

type Msg = { id: string; role: "user" | "assistant"; text: string; full: string; streaming: boolean; run: number }

function chunks(text: string) {
  return text.match(/\s*\S+/g) ?? []
}

export default function Demo() {
  const [preset, setPreset] = React.useState<P>("chat")
  const [messages, setMessages] = React.useState<Msg[]>([])
  const timers = React.useRef<number[]>([])
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const stick = React.useRef(true)

  const clear = React.useCallback(() => {
    timers.current.forEach((t) => {
      window.clearTimeout(t)
      window.clearInterval(t)
    })
    timers.current = []
  }, [])

  const stream = React.useCallback((id: string, full: string, onDone?: () => void) => {
    const parts = chunks(full)
    let i = 0
    const t = window.setInterval(() => {
      i += 1
      const done = i >= parts.length
      setMessages((ms) =>
        ms.map((m) => (m.id === id ? { ...m, text: parts.slice(0, i).join(""), streaming: !done } : m))
      )
      if (done) {
        window.clearInterval(t)
        onDone?.()
      }
    }, 30)
    timers.current.push(t)
  }, [])

  const later = React.useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms))
  }, [])

  // 两轮问答按剧本自动走完；「重放」从头再来
  const play = React.useCallback(() => {
    clear()
    stick.current = true
    setMessages([])
    const turn = (i: number) => {
      const { user, reply } = TURNS[i]
      setMessages((ms) => [
        ...ms,
        { id: `u${i}`, role: "user", text: user, full: user, streaming: false, run: 0 },
      ])
      later(600, () => {
        setMessages((ms) => [
          ...ms,
          { id: `a${i}`, role: "assistant", text: "", full: reply, streaming: true, run: 0 },
        ])
        stream(`a${i}`, reply, () => {
          if (i + 1 < TURNS.length) later(1400, () => turn(i + 1))
        })
      })
    }
    later(300, () => turn(0))
  }, [clear, later, stream])

  React.useEffect(() => {
    play()
    return clear
  }, [play, clear])

  const retry = (id: string) => {
    const m = messages.find((x) => x.id === id)
    if (!m) return
    setMessages((ms) => ms.map((x) => (x.id === id ? { ...x, text: "", streaming: true, run: x.run + 1 } : x)))
    later(300, () => stream(id, m.full))
  }

  React.useLayoutEffect(() => {
    const el = scrollRef.current
    if (el && stick.current) el.scrollTop = el.scrollHeight
  }, [messages])

  const busy = messages.some((m) => m.streaming) || messages.at(-1)?.role === "user"

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <VariantTabs items={PRESETS} value={preset} onChange={setPreset} />
        <Button variant="outline" size="sm" className="ml-auto" onClick={play}>
          <RotateCcwIcon />
          重放
        </Button>
      </div>
      <div
        ref={scrollRef}
        onScroll={(e) => {
          const el = e.currentTarget
          stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48
        }}
        className="h-[560px] w-full overflow-y-auto overscroll-contain rounded-xl border bg-background"
      >
        <div className="mx-auto flex w-full max-w-[34rem] flex-col gap-8 px-6 py-8 text-sm">
          {messages.map((m) =>
            m.role === "user" ? (
              <div key={m.id} className="flex justify-end">
                <div className="w-fit max-w-[80%] rounded-3xl bg-muted px-3 py-2.5 text-sm leading-relaxed wrap-break-word">
                  {m.text}
                </div>
              </div>
            ) : (
              <AssistantReply
                key={`${m.id}-${m.run}`}
                text={m.text}
                streaming={m.streaming}
                presetClass={PRESET_CLASS[preset]}
                onRetry={() => retry(m.id)}
                retryDisabled={busy}
              />
            )
          )}
        </div>
      </div>
    </div>
  )
}

function AssistantReply({
  text,
  streaming,
  presetClass,
  onRetry,
  retryDisabled,
}: {
  text: string
  streaming: boolean
  presetClass: string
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
    <div className="flex flex-col gap-2">
      <div className={cn("shadcn-typeset-message", presetClass)}>
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
      </div>
      {!streaming && (
        <div className="-ml-2 flex items-center text-muted-foreground">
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
        </div>
      )}
    </div>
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
