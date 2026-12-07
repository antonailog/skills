// 来源：https://smoothui.dev/docs/components/ai-message （educlopez/smoothui，MIT）
// 移植：AIMessage、SmoothButton 照 registry 源码（见同目录文件），头像 SiriOrb 按原作简化搬入（siri-orb.tsx）。
// 演示照文档 example-ai-message.tsx 的那一问一答（14:31 / 14:32），后面补了一轮追问；助手回答用本地计时器逐词流出，
// 出字时光球用 streaming 档、出完切回原作演示用的 done 档，出完才挂上复制 / 重试 / 赞 / 踩（悬停或 Tab 聚焦从气泡边滑出）。
// 重试会把这条回答重新流式出一遍；原作的 onRetry / onVote 是空回调，赞踩选中态由组件自己管。
// 顶部切换「无气泡」对应 bubble={false}（助手消息里有推理、工具卡片时关掉气泡）
import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { VariantTabs } from "@/lib/variant-tabs"
import { Button } from "@/ui/button"
import AIMessage from "./ai-message"
import SiriOrb from "./siri-orb"
import "./smoothui-ai-message.css"

const VARIANTS = [
  { key: "bubble", label: "气泡（默认）" },
  { key: "plain", label: "无气泡（bubble={false}）" },
] as const
type V = (typeof VARIANTS)[number]["key"]

// example-ai-message.tsx 原文，第二轮是移植时补的
const SCRIPT = [
  {
    user: "Which flavour should we retire before Q4?",
    userTime: "14:31",
    answer:
      "Rocky road is the one to retire — down 6% year on year and the weakest of the classics. Mint chip absorbs most of that volume on weekends.",
    answerTime: "14:32",
  },
  {
    user: "What should take its slot on the menu?",
    userTime: "14:33",
    answer:
      "Pistachio. It sold out twice as a summer special, and it shares a base with mint chip, so the kitchen keeps one fewer mix in rotation.",
    answerTime: "14:33",
  },
]

type Msg = {
  id: string
  from: "user" | "assistant"
  text: string
  full: string
  time: string
  streaming: boolean
}

function chunks(text: string) {
  return text.match(/\s*\S+/g) ?? []
}

export default function Demo() {
  const [v, setV] = React.useState<V>("bubble")
  const [run, setRun] = React.useState(0)
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <VariantTabs items={VARIANTS} value={v} onChange={setV} />
        <Button variant="outline" size="sm" className="ml-auto" onClick={() => setRun((r) => r + 1)}>
          <RotateCcwIcon />
          重放
        </Button>
      </div>
      <div className="rounded-xl border bg-background">
        <Thread key={run} bubble={v === "bubble"} />
      </div>
    </div>
  )
}

function Thread({ bubble }: { bubble: boolean }) {
  const [messages, setMessages] = React.useState<Msg[]>([])
  const timers = React.useRef<number[]>([])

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
    }, 70)
    timers.current.push(t)
  }, [])

  const later = React.useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms))
  }, [])

  React.useEffect(() => {
    const turn = (i: number) => {
      const s = SCRIPT[i]
      setMessages((ms) => [
        ...ms,
        { id: `u${i}`, from: "user", text: s.user, full: s.user, time: s.userTime, streaming: false },
      ])
      later(700, () => {
        setMessages((ms) => [
          ...ms,
          { id: `a${i}`, from: "assistant", text: "", full: s.answer, time: s.answerTime, streaming: true },
        ])
        stream(`a${i}`, s.answer, () => {
          if (i + 1 < SCRIPT.length) later(1500, () => turn(i + 1))
        })
      })
    }
    later(300, () => turn(0))
    const ids = timers.current
    return () => {
      ids.forEach((t) => {
        window.clearTimeout(t)
        window.clearInterval(t)
      })
      timers.current = []
    }
  }, [later, stream])

  const retry = (id: string) => {
    const m = messages.find((x) => x.id === id)
    if (!m) return
    setMessages((ms) => ms.map((x) => (x.id === id ? { ...x, text: "", streaming: true } : x)))
    later(250, () => stream(id, m.full))
  }

  return (
    <div className="mx-auto flex min-h-[420px] w-full max-w-xl flex-col gap-5 p-8">
      {messages.map((m) =>
        m.from === "user" ? (
          <AIMessage key={m.id} from="user" timestamp={m.time}>
            {m.text}
          </AIMessage>
        ) : (
          <AIMessage
            key={m.id}
            avatar={<SiriOrb size="26px" state={m.streaming ? "streaming" : "done"} />}
            bubble={bubble}
            copyText={m.streaming ? undefined : m.full}
            from="assistant"
            onRetry={m.streaming ? undefined : () => retry(m.id)}
            onVote={
              m.streaming
                ? undefined
                : () => {
                    // Demo only.
                  }
            }
            timestamp={m.time}
          >
            {m.text || " "}
          </AIMessage>
        )
      )}

      <p className="mt-auto text-center text-xs text-muted-foreground">
        Hover a message — or tab into it — to reveal its actions.
      </p>
    </div>
  )
}
