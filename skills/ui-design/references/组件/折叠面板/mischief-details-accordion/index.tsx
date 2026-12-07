// https://ui.tinkererslabs.com/docs/components/accordion | MIT
// 移植说明：完整保留原生 <details>/<summary> 与共享 name 属性的零 JS 状态实现，增加单开互斥（exclusive=true）与独立多开（exclusive=false）模式切换。
import { useState } from "react"

import { VariantTabs } from "@/lib/variant-tabs"

import { Accordion } from "./accordion"

const MODES = [
  { key: "exclusive", label: "单开互斥 (name)" },
  { key: "independent", label: "独立多开" },
] as const

type ModeKey = (typeof MODES)[number]["key"]

const ITEMS = [
  {
    id: "licence",
    title: "Is it free to use?",
    content:
      "Yes. Everything here is MIT licensed, for personal and commercial work alike. Keep the notice and you are done.",
  },
  {
    id: "theme",
    title: "Will it match my theme?",
    content:
      "Components use semantic shadcn tokens, so they inherit whatever background, foreground, and border you already have.",
  },
  {
    id: "registry",
    title: "Registry or npm?",
    content:
      "Take the source through the registry when you plan to change it. Install from npm when you would rather have versioned updates.",
  },
] as const

const DEFAULT_EXCLUSIVE = ["licence"] as const
const DEFAULT_INDEPENDENT = ["licence", "theme"] as const

export default function MischiefDetailsAccordionDemo() {
  const [mode, setMode] = useState<ModeKey>("exclusive")

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
      <div className="flex justify-center">
        <VariantTabs
          items={MODES}
          value={mode}
          onChange={setMode}
          ariaLabel="原生 details 互斥模式"
        />
      </div>

      <Accordion
        key={mode}
        items={ITEMS}
        exclusive={mode === "exclusive"}
        defaultOpen={
          mode === "exclusive" ? DEFAULT_EXCLUSIVE : DEFAULT_INDEPENDENT
        }
      />
    </div>
  )
}
