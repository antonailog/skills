// 来源：https://pastaui.com/r/follow-up.json & https://pastaui.com/r/follow-up-suggestions.json（演示页 https://pastaui.com/docs/components/follow-up ；https://pastaui.com/docs/components/follow-up-suggestions） | 许可证：MIT
// 移植调整：将原 cn 包导入改为 @/lib/utils；在同目录提供基于 @base-ui/react/toggle-group 的 ToggleGroup 与 Card 组件以匹配原作 API；将 pastaui-styles 的 card-heading 与 shadow-linear-surface 收进带 pastaui-follow-up- 前缀的局部 CSS，并将 data-pressed: 修正为 Tailwind v4 生效的 data-[pressed]:；通过 VariantTabs 切换 FollowUp（含加载骨架→模糊错峰入场→选中箭头变勾+压暗）与 FollowUpSuggestions（含键盘导航、自定义输入框与 Dismiss/Submit 闭环）。

import { useEffect, useState } from "react"
import { RotateCcw } from "lucide-react"
import { VariantTabs } from "@/lib/variant-tabs"
import { Button } from "@/ui/button"
import { FollowUp, type FollowUpItem } from "./follow-up"
import { FollowUpSuggestions, type FollowUpSuggestion } from "./follow-up-suggestions"

const VARIANTS = [
  { key: "follow-up", label: "FollowUp 追问胶囊" },
  { key: "suggestions", label: "FollowUpSuggestions 选择卡" },
] as const

type DemoVariant = (typeof VARIANTS)[number]["key"]

const FOLLOW_UP_ITEMS: FollowUpItem[] = [
  { id: "benchmark", label: "Compare latency against edge caching" },
  { id: "migration", label: "Show a zero-downtime migration plan" },
  { id: "tests", label: "Generate contract tests for this schema" },
]

const SUGGESTION_ITEMS: FollowUpSuggestion[] = [
  { id: "refactor", label: "Refactor the retry loop with exponential backoff" },
  { id: "trace", label: "Add structured OpenTelemetry spans to each step" },
  { id: "docs", label: "Summarize the trade-offs for the team RFC" },
  {
    id: "custom",
    label: "Ask something else…",
    custom: true,
    placeholder: "Type your own follow-up instruction…",
  },
]

export default function PastauiFollowUpDemo() {
  const [variant, setVariant] = useState<DemoVariant>("follow-up")

  // FollowUp state
  const [loading, setLoading] = useState(false)
  const [followUpKey, setFollowUpKey] = useState(0)
  const [selectedFollowUpId, setSelectedFollowUpId] = useState<string | undefined>(undefined)

  // FollowUpSuggestions state
  const [dismissed, setDismissed] = useState(false)
  const [submitted, setSubmitted] = useState<string | null>(null)
  const [cardKey, setCardKey] = useState(0)

  useEffect(() => {
    if (!loading) return
    const timer = window.setTimeout(() => {
      setLoading(false)
      setFollowUpKey((k) => k + 1)
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [loading])

  const replayLoading = () => {
    setSelectedFollowUpId(undefined)
    setLoading(true)
  }

  return (
    <div className="flex w-full max-w-[540px] flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        {variant === "follow-up" ? (
          <div className="flex items-center gap-1.5">
            {selectedFollowUpId ? (
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => setSelectedFollowUpId(undefined)}
              >
                重置选中
              </Button>
            ) : null}
            <Button type="button" variant="outline" size="xs" onClick={replayLoading}>
              <RotateCcw className="size-3" />
              重放加载→入场
            </Button>
          </div>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => {
              setDismissed(false)
              setSubmitted(null)
              setCardKey((k) => k + 1)
            }}
          >
            <RotateCcw className="size-3" />
            重置卡片
          </Button>
        )}
      </div>

      {variant === "follow-up" ? (
        <div className="flex flex-col gap-4 rounded-xl border bg-background p-5 shadow-xs">
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            Splitting read and write paths lets you cache idempotent responses at the edge while
            keeping strong consistency on mutations.
          </p>
          <FollowUp
            key={followUpKey}
            items={FOLLOW_UP_ITEMS}
            loading={loading}
            selectedId={selectedFollowUpId}
            onSelect={(item) => setSelectedFollowUpId(item.id)}
          />
          <p className="text-xs text-muted-foreground">
            {loading
              ? "正在生成追问建议…"
              : selectedFollowUpId
                ? `已锁定：${FOLLOW_UP_ITEMS.find((i) => i.id === selectedFollowUpId)?.label}`
                : "点击胶囊或聚焦后按数字键 1–3 选中"}
          </p>
        </div>
      ) : dismissed ? (
        <div className="flex items-center justify-between rounded-xl border border-dashed bg-background px-4 py-5 text-sm text-muted-foreground">
          <span>卡片已收起（Dismissed）</span>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => {
              setDismissed(false)
              setCardKey((k) => k + 1)
            }}
          >
            重新打开
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <FollowUpSuggestions
            key={cardKey}
            items={SUGGESTION_ITEMS}
            onDismiss={() => setDismissed(true)}
            onSelect={(id, value) => {
              const found = SUGGESTION_ITEMS.find((i) => i.id === id)
              setSubmitted(value ? `自定义：${value}` : found?.label ?? id)
            }}
          />
          {submitted ? (
            <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/50 px-3 py-2 text-xs">
              <span className="truncate text-foreground">
                <span className="mr-1.5 text-muted-foreground">已提交：</span>
                {submitted}
              </span>
              <button
                type="button"
                onClick={() => setSubmitted(null)}
                className="shrink-0 cursor-pointer text-muted-foreground underline underline-offset-2 hover:text-foreground"
              >
                清除
              </button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  )
}
