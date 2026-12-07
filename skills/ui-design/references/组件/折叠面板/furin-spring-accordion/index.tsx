// https://furin.dev/components/spring-accordion/ | MIT
// 移植说明：完整保留零依赖 requestAnimationFrame 弹簧物理求解器与深色玻璃外观，状态类名统一加 furin-spring-accordion-- 前缀，并在外层垫深色底以还原原站视觉对比；提供单开/多开及阻尼手感预设切换。
import { useState } from "react"

import { VariantTabs } from "@/lib/variant-tabs"
import { cn } from "@/lib/utils"

import { DEFAULT_ITEMS, SpringAccordion } from "./SpringAccordion"

const MODES = [
  { key: "single", label: "单开" },
  { key: "multiple", label: "多开 (受控)" },
] as const

type ModeKey = (typeof MODES)[number]["key"]

const PRESETS = [
  { key: "default", label: "默认回弹", stiffness: 260, damping: 0.58 },
  { key: "bouncy", label: "更弹", stiffness: 220, damping: 0.42 },
  { key: "crisp", label: "克制无回弹", stiffness: 320, damping: 0.95 },
] as const

type PresetKey = (typeof PRESETS)[number]["key"]

const ALL_IDS = DEFAULT_ITEMS.map((_, i) => String(i))

export default function FurinSpringAccordionDemo() {
  const [mode, setMode] = useState<ModeKey>("single")
  const [presetKey, setPresetKey] = useState<PresetKey>("default")
  const [openMulti, setOpenMulti] = useState<string[]>(["0"])

  const preset = PRESETS.find((p) => p.key === presetKey) ?? PRESETS[0]

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={MODES}
          value={mode}
          onChange={setMode}
          ariaLabel="展开模式"
        />

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {PRESETS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setPresetKey(p.key)}
              className={cn(
                "cursor-pointer rounded-md border px-2 py-1 font-medium transition-colors",
                presetKey === p.key
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-foreground hover:bg-muted",
              )}
            >
              {p.label}
            </button>
          ))}
          {mode === "multiple" && (
            <button
              type="button"
              onClick={() =>
                setOpenMulti((prev) =>
                  prev.length === ALL_IDS.length ? [] : ALL_IDS,
                )
              }
              className="cursor-pointer rounded-md border border-border bg-background px-2 py-1 font-medium text-foreground transition-colors hover:bg-muted"
            >
              {openMulti.length === ALL_IDS.length ? "全收" : "全展"}
            </button>
          )}
        </div>
      </div>

      <div className="flex justify-center rounded-2xl border border-white/10 bg-[#0b0c0f] p-5 sm:p-7">
        {mode === "single" ? (
          <SpringAccordion
            key="single"
            type="single"
            stiffness={preset.stiffness}
            damping={preset.damping}
          />
        ) : (
          <SpringAccordion
            key="multiple"
            type="multiple"
            value={openMulti}
            onChange={setOpenMulti}
            stiffness={preset.stiffness}
            damping={preset.damping}
          />
        )}
      </div>
    </div>
  )
}
