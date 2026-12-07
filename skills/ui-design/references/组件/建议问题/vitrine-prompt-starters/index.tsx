// 来源：https://github.com/ham7a311/Vitrine/tree/main/src/registry/ai/prompt-starters（演示页 https://tryvitrine.dev/components/prompt-starters） | 许可证：MIT
// 移植调整：CSS 类名、变量与 keyframes 全部加上 vitrine-prompt-starters- 前缀防冲突；修正原 CSS 中 font shorthand 使用 inherit 的写法确保幽灵层与输入框逐像素对齐；为发送按钮接上本地回显，顶部用 VariantTabs 切换原作 Paper / Night 双主题。

import { useState } from "react"
import { VariantTabs } from "@/lib/variant-tabs"
import { PromptStarters, type Starter } from "./PromptStarters"

const STARTERS: Starter[] = [
  {
    icon: "✎",
    title: "Tighten this intro",
    hint: "Shorter, same meaning",
    prompt:
      "Rewrite the first paragraph of my README so it's half the length and says clearly what Vitrine is, who it's for, and why it's different — keep my voice.",
  },
  {
    icon: "◎",
    title: "Explain a chart",
    hint: "Upload an image",
    prompt:
      "Here's a screenshot of our retention chart. Explain what's happening between week 3 and week 6 in plain language, and list two things I could test to improve it.",
  },
  {
    icon: "⌘",
    title: "Review a component",
    hint: "Paste some code",
    prompt:
      "Review this React component for accessibility issues — keyboard support, focus states, ARIA — and suggest the smallest changes that fix them.",
  },
  {
    icon: "☼",
    title: "Plan a weekend",
    hint: "Muscat, 2 days",
    prompt:
      "Plan a slow two-day weekend around Muscat in November: one morning hike, a good breakfast spot, a beach in the afternoon, and somewhere quiet for dinner.",
  },
]

const VARIANTS = [
  { key: "paper", label: "Paper" },
  { key: "night", label: "Night" },
] as const

type ThemeVariant = (typeof VARIANTS)[number]["key"]

export default function VitrinePromptStartersDemo() {
  const [variant, setVariant] = useState<ThemeVariant>("paper")
  const [lastSent, setLastSent] = useState<string | null>(null)
  const night = variant === "night"

  return (
    <div className="flex w-full max-w-[600px] flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <span className="text-xs text-muted-foreground">悬停或聚焦卡片预览幽灵打字，点击落字</span>
      </div>

      <div
        className={`flex w-full flex-col items-center justify-center gap-5 rounded-2xl border p-6 transition-colors duration-200 ${
          night
            ? "border-neutral-800 bg-[#0f0e10]"
            : "border-stone-200/80 bg-[#f5f1e8]"
        }`}
      >
        <h2
          className={`text-[clamp(1.65rem,3.6vw,2.2rem)] leading-none tracking-[-0.02em] ${
            night ? "text-[#efe8dc]" : "text-[#1f1b16]"
          }`}
          style={{ fontFamily: '"Instrument Serif", Georgia, "Times New Roman", serif' }}
        >
          Good evening, Hamza.
        </h2>
        <PromptStarters
          key={variant}
          starters={STARTERS}
          theme={variant}
          onSend={setLastSent}
        />
      </div>

      {lastSent ? (
        <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/50 px-3 py-2 text-xs">
          <span className="truncate text-foreground">
            <span className="mr-1.5 text-muted-foreground">已发送：</span>
            {lastSent}
          </span>
          <button
            type="button"
            onClick={() => setLastSent(null)}
            className="shrink-0 cursor-pointer text-muted-foreground underline underline-offset-2 hover:text-foreground"
          >
            清除
          </button>
        </div>
      ) : null}
    </div>
  )
}
