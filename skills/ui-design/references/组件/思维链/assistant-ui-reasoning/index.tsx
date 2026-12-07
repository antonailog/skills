// 来源：https://www.assistant-ui.com/elements/reasoning （assistant-ui/assistant-ui，MIT）
// 移植：用 standalone 版 reasoning.tsx（不接 @assistant-ui/react 运行时）和同页的 reasoning-panel.tsx，组件文件基本原样；tw-shimmer 改写成带前缀的 CSS。
// Demo：Outline / Ghost / Muted 三种外观用计时器逐词流入推理（段落取自官方 states 演示），超过 max-h-64 后贴底跟随、上下渐隐，往上翻暂停跟随；
// 结束时 duration 填实际用时、回到收起。Panel 照官方 ReasoningPanelDemo 的阶段时长（1700/1900/1800/1600ms）推进，
// 官方演示没传 elapsed，这里传了实时秒数，让「Thinking」旁带计时。「重放」从头再走

import { useEffect, useRef, useState } from "react"
import { RotateCcwIcon } from "lucide-react"
import { VariantTabs } from "@/lib/variant-tabs"
import {
  ReasoningContent,
  ReasoningRoot,
  ReasoningText,
  ReasoningTrigger,
} from "./reasoning"
import { ReasoningPanel, type ReasoningStep } from "./reasoning-panel"
import "./assistant-ui-reasoning.css"

const VARIANTS = [
  { key: "outline", label: "Outline" },
  { key: "ghost", label: "Ghost" },
  { key: "muted", label: "Muted" },
  { key: "panel", label: "ReasoningPanel" },
] as const
type Variant = (typeof VARIANTS)[number]["key"]

// 官方 demo/elements/states/reasoning.tsx 里 STEPS + long-content 的段落
const PARAGRAPHS = [
  "The user wants the cheapest way to cut cold-start time on the docs search route.",
  "Moving the embedding model into a module-level singleton avoids reloading it on every request, which accounts for most of the 1.8s.",
  "Caching the top 200 queries would also help, but it adds invalidation work whenever the docs are rebuilt.",
  "Lazy-loading the reranker only matters on long queries, so it is the lowest priority.",
  "Checking the trace again: the first request after a deploy spends 1.2s loading the model, 0.4s warming the vector index, and 0.2s in the reranker.",
  "A singleton fixes the first two on every warm instance. The cache would only shave the remaining 0.2s for repeated queries, which are about a third of traffic.",
  "So the order is: singleton first, measure again, then decide whether the cache is worth the invalidation work.",
]

const WORD_MS = 35

function ReasoningRun({ variant }: { variant: "outline" | "ghost" | "muted" }) {
  // 每段已流入的词数
  const [paras, setParas] = useState<string[]>([])
  const [streaming, setStreaming] = useState(true)
  const [duration, setDuration] = useState<number>()

  useEffect(() => {
    const ids: number[] = []
    const start = performance.now()
    let t = 400
    PARAGRAPHS.forEach((p, pi) => {
      const ws = p.match(/\S+\s*/g) ?? []
      ws.forEach((_, wi) => {
        t += WORD_MS
        const text = ws.slice(0, wi + 1).join("")
        ids.push(
          window.setTimeout(
            () =>
              setParas((prev) => {
                const next = prev.slice(0, pi)
                next[pi] = text
                return next
              }),
            t
          )
        )
      })
      t += 250
    })
    ids.push(
      window.setTimeout(() => {
        setStreaming(false)
        setDuration(Math.round((performance.now() - start) / 1000))
      }, t)
    )
    return () => ids.forEach(window.clearTimeout)
  }, [])

  return (
    <ReasoningRoot variant={variant} streaming={streaming} className="mb-0">
      <ReasoningTrigger active={streaming} duration={duration} />
      <ReasoningContent aria-busy={streaming}>
        <ReasoningText>
          {paras.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </ReasoningText>
      </ReasoningContent>
    </ReasoningRoot>
  )
}

// 官方 demo/elements/reasoning-panel.tsx
const STEPS: ReasoningStep[] = [
  {
    title: "Reading the request",
    body: "The user wants drafts restored per thread, so the composer state has to move out of component state.",
  },
  {
    title: "Locating the seam",
    body: "Draft state already flows through the runtime; persisting it per thread id avoids a parallel store.",
  },
  {
    title: "Settling on an approach",
    body: "Keep a map keyed by thread id, hydrate on switch, and clear the entry once a message is sent.",
  },
]

const PHASES = [1700, 1900, 1800, 1600, 0] as const

/** 代替官方 useStoryPhases：按 PHASES 逐段推进，走完或用户手动开合（takeOver）就停 */
function useStoryPhases(phases: readonly number[]) {
  const [phase, setPhase] = useState(0)
  const [running, setRunning] = useState(true)
  useEffect(() => {
    if (!running) return
    if (phase >= phases.length - 1) {
      setRunning(false)
      return
    }
    const id = window.setTimeout(() => setPhase((p) => p + 1), phases[phase])
    return () => window.clearTimeout(id)
  }, [phase, running, phases])
  return { phase, running, takeOver: () => setRunning(false) }
}

function PanelRun() {
  const { phase, running, takeOver } = useStoryPhases(PHASES)
  const [userOpen, setUserOpen] = useState<boolean | null>(null)

  const streaming = running && phase < STEPS.length
  const open = running ? phase < STEPS.length + 1 : (userOpen ?? false)
  const visibleSteps = streaming ? phase + 1 : STEPS.length

  // 实时用时（官方演示没传 elapsed）
  const start = useRef(performance.now())
  const [secs, setSecs] = useState(0)
  useEffect(() => {
    if (!streaming) return
    const id = window.setInterval(
      () => setSecs(Math.floor((performance.now() - start.current) / 1000)),
      200
    )
    return () => window.clearInterval(id)
  }, [streaming])

  return (
    <ReasoningPanel
      steps={STEPS}
      visibleSteps={visibleSteps}
      streaming={streaming}
      open={open}
      onOpenChange={(next) => {
        takeOver()
        setUserOpen(next)
      }}
      restingLabel="Thought for 5s"
      elapsed={`${secs}s`}
    />
  )
}

export default function Demo() {
  const [v, setV] = useState<Variant>("outline")
  const [run, setRun] = useState(0)
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={v}
          onChange={(k) => (setV(k), setRun((n) => n + 1))}
        />
        <button
          type="button"
          onClick={() => setRun((n) => n + 1)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <RotateCcwIcon className="size-3.5" />
          重放
        </button>
      </div>
      <div className="w-full max-w-xl min-h-80">
        {v === "panel" ? (
          <PanelRun key={run} />
        ) : (
          <ReasoningRun key={`${v}-${run}`} variant={v} />
        )}
      </div>
    </div>
  )
}
