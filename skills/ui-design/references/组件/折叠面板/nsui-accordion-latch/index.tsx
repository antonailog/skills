// https://design.helpmarq.com/components/accordion-latch | MIT
// 移植说明：完整保留 SVG 搭扣环（hasp-and-staple）四段式 CSS 延迟编排与 grid-template-rows 展开过渡；将内联 <style> 抽离为独立 CSS 并统一加 nsui-accordion-latch- 前缀，补齐浅/深色 --nsui-accordion-latch-muted 与 accent 变量。
import { useState } from "react"

import { VariantTabs } from "@/lib/variant-tabs"

import { HaspFold, type HaspFoldItem } from "./accordion-latch"

const MODES = [
  { key: "single", label: "单开" },
  { key: "multiple", label: "多开" },
] as const

type ModeKey = (typeof MODES)[number]["key"]

const ITEMS: HaspFoldItem[] = [
  {
    id: "choreography",
    title: "How is the four-stage latch choreographed?",
    content:
      "A single data-state flip drives four CSS transitions with staggered delays: the hasp swings -58deg off the staple first, the header lid lifts 2px as it clears, then grid-template-rows unfolds 0fr to 1fr while the body fades upward.",
  },
  {
    id: "hover-test",
    title: "Why does hovering a closed row nudge the hasp?",
    content:
      "A plain CSS :hover rule slides the resting strap 1.5px sideways without any JavaScript—giving the subtle tactile cue of testing the latch before opening.",
  },
  {
    id: "keyboard",
    title: "What keyboard navigation is supported?",
    content:
      "Headers use a roving tabindex: ArrowUp and ArrowDown wrap between headers, Home and End jump to the ends, and Enter or Space toggles the focused latch.",
  },
  {
    id: "reduced-motion",
    title: "What happens under prefers-reduced-motion?",
    content:
      "Every stage collapses its duration and delay to 0ms so sections still unlatch and unfold cleanly as an instant state snap.",
  },
]

export default function NsuiAccordionLatchDemo() {
  const [mode, setMode] = useState<ModeKey>("single")

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
      <div className="flex justify-center">
        <VariantTabs
          items={MODES}
          value={mode}
          onChange={setMode}
          ariaLabel="搭扣展开模式"
        />
      </div>

      <HaspFold
        key={mode}
        items={ITEMS}
        multiple={mode === "multiple"}
        defaultOpen={mode === "single" ? ["choreography"] : ["choreography", "hover-test"]}
      />
    </div>
  )
}
