// 来源：https://raw.githubusercontent.com/assistant-ui/assistant-ui/main/packages/ui/src/components/react/assistant-ui/elements/suggestions.tsx（演示页 https://www.assistant-ui.com/elements/follow-up-suggestions） | 许可证：MIT
// 移植调整：仅引入同目录 surfaces.ts 中的 paper 表面样式，脱离 @assistant-ui/react 运行时独立运行；补充 dark:bg-foreground 确保深色模式下选中态反色生效；顶部用 VariantTabs 切换 pills / list 布局并提供换一批（递增 cycle）重播错峰淡入。

import { useState } from "react"
import { RefreshCw } from "lucide-react"
import { VariantTabs } from "@/lib/variant-tabs"
import { Button } from "@/ui/button"
import { Suggestions } from "./suggestions"

const VARIANTS = [
  { key: "pills", label: "Pills 胶囊" },
  { key: "list", label: "List 列表" },
] as const

type LayoutVariant = (typeof VARIANTS)[number]["key"]

const SUGGESTION_SETS: readonly (readonly string[])[] = [
  [
    "Explain the trade-offs in plain terms",
    "Show a minimal TypeScript example",
    "What edge cases should I test first?",
    "How does this behave on mobile?",
  ],
  [
    "Compare with server-sent events",
    "Add retry backoff with jitter",
    "Walk through memory usage at scale",
    "Turn this into a checklist",
  ],
]

export default function AssistantUiSuggestionsDemo() {
  const [variant, setVariant] = useState<LayoutVariant>("pills")
  const [cycle, setCycle] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)

  const currentSet = SUGGESTION_SETS[cycle % SUGGESTION_SETS.length]

  const replayNextCycle = () => {
    setSelected(null)
    setCycle((c) => c + 1)
  }

  return (
    <div className="flex w-full max-w-[560px] flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={(next) => {
            setVariant(next)
            setCycle((c) => c + 1)
          }}
        />
        <Button type="button" variant="outline" size="xs" onClick={replayNextCycle}>
          <RefreshCw className="size-3" />
          换一批（重播入场）
        </Button>
      </div>

      <div className="flex flex-col items-center gap-4 rounded-xl border bg-background p-5 shadow-xs">
        <div className="w-full rounded-xl bg-muted/50 px-4 py-3 text-[13px] leading-relaxed text-muted-foreground">
          Streaming responses chunk by chunk keeps time-to-first-token low, while buffering
          complete lines prevents layout jumps on markdown tables.
        </div>

        <Suggestions
          variant={variant}
          suggestions={currentSet}
          selectedSuggestion={selected}
          cycle={cycle}
          onSuggestion={(item) => setSelected((prev) => (prev === item ? null : item))}
        />

        <div className="min-h-5 text-xs text-muted-foreground">
          {selected ? (
            <span>
              已选中追问：<strong className="font-medium text-foreground">{selected}</strong>
            </span>
          ) : (
            <span>点击任意追问查看 aria-pressed 选中态，或点右上角重播错峰入场</span>
          )}
        </div>
      </div>
    </div>
  )
}
