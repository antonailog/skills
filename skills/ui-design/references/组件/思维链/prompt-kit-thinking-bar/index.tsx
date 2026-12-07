// 来源：https://www.prompt-kit.com/docs/thinking-bar （ibelick/prompt-kit，MIT）
// 移植：thinking-bar.tsx、text-shimmer.tsx 原样，shimmer 关键帧改成带前缀的名字放进同目录 css。
// 原作只有「思考中」一种状态，onClick / onStop 只 console.log；Demo 外加了一层演示用的壳（下方灰字段落和回答，不属于组件）：
// 点标题展开 / 收起推理详情，点「Skip thinking / Answer now」立即结束思考并出回答，不点的话 6 秒后自己想完。「重放」从头再来

import { useEffect, useState } from "react"
import { RotateCcwIcon } from "lucide-react"
import { VariantTabs } from "@/lib/variant-tabs"
import { ThinkingBar } from "./thinking-bar"
import "./prompt-kit-thinking-bar.css"

const VARIANTS = [
  { key: "interactive", label: "Interactive" },
  { key: "default", label: "默认文案" },
] as const
type Variant = (typeof VARIANTS)[number]["key"]

const THINK_MS = 6000

function Run({ variant }: { variant: Variant }) {
  const [thinking, setThinking] = useState(true)
  const [skipped, setSkipped] = useState(false)
  const [details, setDetails] = useState(false)

  useEffect(() => {
    if (!thinking) return
    const id = window.setTimeout(() => setThinking(false), THINK_MS)
    return () => window.clearTimeout(id)
  }, [thinking])

  const stop = () => {
    setSkipped(true)
    setThinking(false)
  }

  return (
    <div className="flex w-full flex-col gap-3 text-sm">
      {thinking &&
        (variant === "interactive" ? (
          <ThinkingBar
            text="Deep reasoning in progress"
            stopLabel="Skip thinking"
            onStop={stop}
            onClick={() => setDetails((d) => !d)}
          />
        ) : (
          <ThinkingBar onStop={stop} />
        ))}
      {thinking && details && (
        <p className="text-muted-foreground leading-relaxed">
          Comparing the two caching strategies against the deploy log, then
          checking which one keeps the image step under a minute…
        </p>
      )}
      {!thinking && (
        <p className="leading-relaxed">
          {skipped
            ? "(Skipped thinking) Key the image cache on the lockfile instead of the commit hash."
            : "Image optimization is the bottleneck: key its cache on the lockfile and the image directory instead of the commit hash."}
        </p>
      )}
    </div>
  )
}

export default function Demo() {
  const [v, setV] = useState<Variant>("interactive")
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
      <div className="w-full p-8">
        <Run key={`${v}-${run}`} variant={v} />
      </div>
    </div>
  )
}
