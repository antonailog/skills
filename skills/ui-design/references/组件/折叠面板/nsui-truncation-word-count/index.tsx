// 来源: https://design.helpmarq.com/components/truncation-word-count | 许可证: MIT
// 移植说明: 保留原作 SelvageFold 精确逐词测量与 ResizeObserver 重测逻辑；将原作 --ns-muted/--ns-accent 收窄到带前缀的局部作用域变量，并给 innerRef 加上 relative 保证 offsetTop 相对自身容器计算准确；通过 VariantTabs 演示 3 行默认、2 行紧凑、窄栏实时重测与短文无溢出

"use client"

import { useState } from "react"
import { VariantTabs } from "@/lib/variant-tabs"
import { SelvageFold } from "./truncation-word-count"
import "./truncation-word-count.css"

const VARIANTS = [
  { key: "default", label: "3 行折叠" },
  { key: "compact", label: "2 行紧凑" },
  { key: "narrow", label: "窄栏重测" },
  { key: "short", label: "短文无溢出" },
] as const

type VariantKey = (typeof VARIANTS)[number]["key"]

const LONG_PROSE =
  "An ellipsis tells a reader that something was removed, yet hides whether three words or three paragraphs wait behind the fold. By measuring each word span against the actual computed line height, the selvage edge reports the exact remainder on the first render and recalculates whenever the column narrows or widens. Unfolding eases the paragraph open in place rather than swapping nodes, while keeping every word in the document for screen readers, copy, and find-in-page."

const SHORT_PROSE =
  "Text that already fits within three lines renders cleanly with no fade mask, no dashed selvage rule, and no decorative button."

export default function NsuiTruncationWordCountDemo() {
  const [variant, setVariant] = useState<VariantKey>("default")

  const isShort = variant === "short"
  const lines = variant === "compact" ? 2 : 3
  const maxWidthClass =
    variant === "narrow" ? "max-w-[270px]" : "max-w-[460px]"

  return (
    <div className="nsui-truncation-word-count-scope flex w-full flex-col items-center gap-5">
      <VariantTabs
        items={VARIANTS}
        value={variant}
        onChange={setVariant}
        ariaLabel="截断展示模式"
      />

      <div
        className={`w-full ${maxWidthClass} rounded-lg border border-border bg-background p-5 transition-[max-width] duration-300`}
      >
        <SelvageFold
          lines={lines}
          className="text-sm leading-relaxed text-foreground/90"
        >
          {isShort ? SHORT_PROSE : LONG_PROSE}
        </SelvageFold>
      </div>
    </div>
  )
}
