// 来源：https://ui.shadcn.com/docs/ai-elements/base/reasoning （shadcn/ui，MIT；Trace 取自 base-rhea 样式 trace.json）
// 移植：useChat + createChat 假流换成本地计时器（play.ts），挂载即播放，「重放」换 key 重来；原作 Demo 初始先显示完整记录、点 Replay 才播，这里改成自动播。
// collapsible、message、bubble、button 用 base-rhea 版复制进来；shadcn/tailwind.css 的 shimmer 工具类改成 shadcn-reasoning.css 里带前缀的选择器；
// IconPlaceholder 换 lucide ChevronRightIcon。三个切换对应官方三个示例：reasoning-demo、trace-thinking、reasoning-duration（静态）

import * as React from "react"
import { useState } from "react"
import { BrainIcon, CircleCheckIcon, RotateCcwIcon } from "lucide-react"
import { VariantTabs } from "@/lib/variant-tabs"
import { Bubble, BubbleContent, Message, MessageContent } from "./chat"
import { usePlay, words } from "./play"
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "./trace"
import "./shadcn-reasoning.css"

const VARIANTS = [
  { key: "demo", label: "Reasoning" },
  { key: "thinking", label: "Brain 图标" },
  { key: "duration", label: "带用时（静态）" },
] as const
type Variant = (typeof VARIANTS)[number]["key"]

const QUESTION = "Why is the checkout deploy so slow?"

const SCRIPTS = {
  demo: {
    reasoning:
      "The deploy log has three phases. Install takes 38s and next build takes 52s, both normal for this repo.\n\nImage optimization takes 3m 50s. It reruns on every deploy because its cache key includes the commit hash, so the cache never hits.",
    reasoningDelay: 40,
    text: "Image optimization is the bottleneck. Key its cache on the lockfile and the image directory instead of the commit hash, and the deploy should take under two minutes.",
  },
  thinking: {
    reasoning:
      "The build log shows install and compile finish in under a minute. Image optimization takes almost four, and it reruns on every deploy because the cache key includes the commit hash.",
    reasoningDelay: 60,
    text: "Image optimization is the bottleneck. Key its cache on the lockfile and the image directory instead of the commit hash.",
  },
}

/** reasoning-demo 里的 ReasoningRow，原样 */
function ReasoningRow({
  text,
  running,
  defaultOpen,
}: {
  text: string
  running: boolean
  defaultOpen?: boolean
}) {
  const [open, setOpen] = React.useState(defaultOpen)

  const line = (
    <TraceLine status={running ? "running" : undefined}>
      <TraceTitle>{running ? "Thinking" : "Thought for 5s"}</TraceTitle>
    </TraceLine>
  )

  if (text.length === 0) {
    return line
  }

  return (
    <TraceCollapsible open={open ?? running} onOpenChange={setOpen}>
      <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
      <TraceCollapsibleContent className="whitespace-pre-wrap">
        {text}
      </TraceCollapsibleContent>
    </TraceCollapsible>
  )
}

/** trace-thinking 里的 ThinkingTrace，原样 */
function ThinkingTrace({ text, running }: { text: string; running: boolean }) {
  const [open, setOpen] = React.useState<boolean>()

  const line = (
    <TraceLine status={running ? "running" : undefined}>
      <TraceIcon>
        <BrainIcon />
      </TraceIcon>
      <TraceTitle>{running ? "Thinking" : "Thought"}</TraceTitle>
    </TraceLine>
  )

  if (text.length === 0) {
    return line
  }

  return (
    <TraceCollapsible open={open ?? running} onOpenChange={setOpen}>
      <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
      <TraceCollapsibleContent className="whitespace-pre-wrap">
        {text}
      </TraceCollapsibleContent>
    </TraceCollapsible>
  )
}

type Assistant = { reasoning: string; reasoningDone: boolean; text: string }

function Run({ variant }: { variant: "demo" | "thinking" }) {
  const script = SCRIPTS[variant]
  const [assistant, setAssistant] = useState<Assistant | null>(null)
  const [busy, setBusy] = useState(true)

  usePlay((at) => {
    // submitted：只有用户消息
    at(500, () => setAssistant({ reasoning: "", reasoningDone: false, text: "" }))
    let acc = ""
    for (const w of words(script.reasoning)) {
      const next = (acc += w)
      at(script.reasoningDelay, () =>
        setAssistant((a) => a && { ...a, reasoning: next })
      )
    }
    at(20, () => setAssistant((a) => a && { ...a, reasoningDone: true }))
    let txt = ""
    at(400, () => {})
    for (const w of words(script.text)) {
      const next = (txt += w)
      at(20, () => setAssistant((a) => a && { ...a, text: next }))
    }
    at(20, () => setBusy(false))
  })

  const streaming = busy && assistant !== null
  const running = streaming && !assistant.reasoningDone

  return (
    <div className="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
      <Message align="end">
        <MessageContent>
          <Bubble align="end" variant="muted">
            <BubbleContent>{QUESTION}</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      {assistant && (
        <Message>
          <MessageContent className="gap-4">
            <Trace>
              {variant === "demo" ? (
                <ReasoningRow
                  text={assistant.reasoning}
                  running={running}
                  defaultOpen={busy ? undefined : true}
                />
              ) : (
                <ThinkingTrace text={assistant.reasoning} running={running} />
              )}
            </Trace>
            {assistant.text && <p>{assistant.text}</p>}
          </MessageContent>
        </Message>
      )}
    </div>
  )
}

/** reasoning-duration 示例，静态 */
function ReasoningDuration() {
  return (
    <div className="flex min-h-72 w-full max-w-sm flex-col py-6 text-sm">
      <Trace className="max-w-sm">
        <TraceCollapsible>
          <TraceCollapsibleTrigger>
            <TraceLine>
              <TraceIcon>
                <CircleCheckIcon />
              </TraceIcon>
              <TraceTitle>Thought</TraceTitle>
              <TraceDescription>12s</TraceDescription>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent className="whitespace-pre-wrap">
            The build log shows install and compile finish in under a minute.
            Image optimization takes almost four, and it reruns on every deploy
            because the cache key includes the commit hash.
          </TraceCollapsibleContent>
        </TraceCollapsible>
      </Trace>
    </div>
  )
}

export default function Demo() {
  const [v, setV] = useState<Variant>("demo")
  const [run, setRun] = useState(0)
  return (
    <div className="shadcn-reasoning flex w-full flex-col gap-3">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={v}
          onChange={(k) => (setV(k), setRun((n) => n + 1))}
        />
        {v !== "duration" && (
          <button
            type="button"
            onClick={() => setRun((n) => n + 1)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <RotateCcwIcon className="size-3.5" />
            重放
          </button>
        )}
      </div>
      <div className="flex w-full justify-center">
        {v === "duration" ? (
          <ReasoningDuration key={run} />
        ) : (
          <Run key={`${v}-${run}`} variant={v} />
        )}
      </div>
    </div>
  )
}
