// 来源：https://github.com/syeddhasnainn/pastaui/blob/main/src/components/ai/model-picker.tsx（MIT）
// 移植：model-picker.tsx 照搬（Base UI Menu + Submenu、@solar-icons 都是已装的原包）；演示数据和 footer 照官网预览（model-options.ts）。
// 官网预览没演示徽标 / 价格 / Upgrade，另加两个变体：接了 onUpgrade（点 Upgrade 用计时器模拟升级完成后解锁）、没接 onUpgrade（Upgrade 行禁用）。
// 外面套的输入框照 Pasta 的 prompt-input（模型按钮就放在它左下角），+ 号的工具弹层没搬，只留按钮外观
import { useEffect, useRef, useState } from "react"
import { AddIcon } from "@solar-icons/react/linear/add"
import { ArrowUpIcon } from "@solar-icons/react/linear/arrow-up"

import { cn } from "@/lib/utils"
import { VariantTabs } from "@/lib/variant-tabs"
import { Button } from "@/ui/button"

import { ModelPicker, type ModelOption } from "./model-picker"
import "./pasta.css"

const defaultModels: ModelOption[] = [
  { id: "gpt-6-astra", name: "GPT-6 Astra", provider: "openai", description: "Complex reasoning and coding" },
  { id: "gpt-5.6-sol", name: "GPT-5.6 Sol", provider: "openai", description: "Professional work and everyday tasks" },
  { id: "claude-opus-5", name: "Claude Opus 5", provider: "claude", description: "Complex tasks and extended analysis" },
  { id: "claude-sonnet-5", name: "Claude Sonnet 5", provider: "claude", description: "Everyday tasks and agentic coding" },
]

const additionalModels: ModelOption[] = [
  { id: "gpt-5.6-terra", name: "GPT-5.6 Terra", provider: "openai", description: "Balanced capability and cost" },
  { id: "gpt-5.6-luna", name: "GPT-5.6 Luna", provider: "openai", description: "Fast, cost-sensitive workloads" },
  { id: "claude-haiku-4-5", name: "Claude Haiku 4.5", provider: "claude", description: "Quick answers and lightweight tasks" },
]

const gatedModels: ModelOption[] = [
  { id: "gpt-6-astra", name: "GPT-6 Astra", provider: "openai", badge: "Pro", description: "Complex reasoning and coding", requiresUpgrade: true },
  { id: "gpt-5.6-sol", name: "GPT-5.6 Sol", provider: "openai", description: "Professional work and everyday tasks", price: "$1.25" },
  { id: "claude-opus-5", name: "Claude Opus 5", provider: "claude", badge: "Max", description: "Complex tasks and extended analysis", requiresUpgrade: true },
  { id: "claude-sonnet-5", name: "Claude Sonnet 5", provider: "claude", badge: "New", description: "Everyday tasks and agentic coding", price: "$3" },
]

const VARIANTS = [
  { key: "default", label: "官网预览" },
  { key: "upgrade", label: "需升级（接了 onUpgrade）" },
  { key: "disabled", label: "需升级（没接 onUpgrade）" },
] as const
type Variant = (typeof VARIANTS)[number]["key"]

export default function PastaModelPickerDemo() {
  const [variant, setVariant] = useState<Variant>("default")
  const [unlocked, setUnlocked] = useState<string[]>([])
  const [status, setStatus] = useState<string | null>(null)
  const [text, setText] = useState("")
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const switchVariant = (v: Variant) => {
    window.clearTimeout(timer.current)
    setVariant(v)
    setUnlocked([])
    setStatus(null)
  }

  const models =
    variant === "default" ? defaultModels : gatedModels.map((m) => (unlocked.includes(m.id) ? { ...m, requiresUpgrade: false } : m))

  const onUpgrade =
    variant === "upgrade"
      ? (id: string) => {
          const name = gatedModels.find((m) => m.id === id)?.name ?? id
          setStatus(`Upgrading to unlock ${name}…`)
          window.clearTimeout(timer.current)
          timer.current = window.setTimeout(() => {
            setUnlocked((prev) => [...prev, id])
            setStatus(`Plan upgraded — ${name} is now available.`)
          }, 1200)
        }
      : undefined

  return (
    <div className="flex h-[41rem] w-full max-w-xl flex-col gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={switchVariant} />
      <p className={cn("-my-1 min-h-4 px-1 text-xs text-muted-foreground", !status && "invisible")}>{status ?? "—"}</p>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          setText("")
        }}
        className="w-full rounded-[16px] border-[0.5px] border-border bg-card p-2.5 shadow-[0_1px_0_rgb(0_0_0/0.04),0_6px_8px_-6px_rgb(0_0_0/0.08)] dark:border-transparent"
      >
        <textarea
          aria-label="Message"
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ask anything…"
          className="min-h-18 w-full resize-none rounded-md border-0 bg-transparent px-2 py-1.5 text-[15px]/6 font-[450] tracking-normal outline-none placeholder:font-normal placeholder:text-muted-foreground"
        />
        <div className="flex items-center justify-between gap-2 pt-2">
          <div className="flex items-center gap-1">
            <Button aria-label="Add files and more" className="rounded-full" size="icon" type="button" variant="ghost">
              <AddIcon className="size-5" />
            </Button>
            <ModelPicker
              key={variant}
              defaultValue={variant === "default" ? "claude-sonnet-5" : "gpt-5.6-sol"}
              models={models}
              moreModels={additionalModels}
              onUpgrade={onUpgrade}
              footer={
                variant === "default"
                  ? "Choose a model from OpenAI or Anthropic. Availability depends on your provider."
                  : "You're on the Free plan. Pro and Max models need an upgrade."
              }
            />
          </div>
          <Button
            aria-label="Send message"
            className="rounded-full border-0 bg-primary bg-linear-to-b from-[color-mix(in_oklch,var(--primary),var(--primary-foreground)_30%)] to-primary text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_1px_2px_rgba(0,0,0,0.18)] hover:brightness-110 dark:bg-none"
            disabled={!text.trim()}
            size="icon-lg"
            type="submit"
          >
            <ArrowUpIcon className="size-5" />
          </Button>
        </div>
      </form>

    </div>
  )
}
