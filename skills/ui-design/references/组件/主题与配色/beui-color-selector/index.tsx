// 来源：https://beui.dev/components/motion/color-selector | 许可证：MIT（starc007/ui-components）
// 移植说明：完整保留原作 arc() 弧线跃迁选中环、弹簧按压与原生 radio 键盘导航，补齐默认/禁用两态演示

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  ColorSelector,
  ColorSelectorItem,
  ColorSelectorLabel,
  ColorSelectorList,
} from "./color-selector";

const VARIANTS = [
  { key: "default", label: "主题强调色" },
  { key: "disabled", label: "含禁用态" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const SWATCHES = [
  { value: "cobalt", label: "Cobalt", color: "#3478f6" },
  { value: "indigo", label: "Indigo", color: "#6366f1" },
  { value: "violet", label: "Violet", color: "#8b5cf6" },
  { value: "rose", label: "Rose", color: "#f43f5e" },
  { value: "orange", label: "Orange", color: "#f97316" },
  { value: "amber", label: "Amber", color: "#eab308" },
  { value: "emerald", label: "Emerald", color: "#10b981" },
  { value: "zinc", label: "Graphite", color: "#52525b" },
] as const;

export default function BeuiColorSelectorDemo() {
  const [variant, setVariant] = useState<Variant>("default");
  const [accent, setAccent] = useState<string>("cobalt");
  const [allDisabled, setAllDisabled] = useState(false);

  const current = SWATCHES.find((s) => s.value === accent) ?? SWATCHES[0];

  return (
    <div className="flex w-full flex-col items-center gap-6 py-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="flex w-full max-w-[500px] flex-col gap-5 rounded-2xl border border-border bg-card p-6 shadow-xs">
        <ColorSelector
          value={accent}
          onValueChange={setAccent}
          disabled={variant === "disabled" && allDisabled}
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <ColorSelectorLabel className="mb-0">Accent color</ColorSelectorLabel>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 px-2.5 py-0.5 font-mono text-xs text-foreground">
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full"
                style={{ backgroundColor: current.color }}
              />
              {current.label} · {current.color.toUpperCase()}
            </span>
          </div>
          <ColorSelectorList>
            {SWATCHES.map((s) => (
              <ColorSelectorItem
                key={s.value}
                value={s.value}
                color={s.color}
                label={s.label}
                disabled={
                  variant === "disabled" && (s.value === "amber" || s.value === "zinc")
                }
              />
            ))}
          </ColorSelectorList>
        </ColorSelector>

        {variant === "disabled" && (
          <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
            <span>Amber 与 Graphite 单项禁用；也可切换整组禁用</span>
            <button
              type="button"
              onClick={() => setAllDisabled((v) => !v)}
              className="cursor-pointer rounded-md border border-border bg-background px-2.5 py-1 font-medium text-foreground transition-colors hover:bg-muted"
            >
              {allDisabled ? "恢复启用" : "整组禁用"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
