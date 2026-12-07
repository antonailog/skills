// 来源：https://beamline.io/components/color-palette | 许可证：MIT（dprvda/beamline）
// 移植说明：完整保留 12 色相外环+6 浅色内环+中心白同心圆几何与极坐标轨道环动画；移除 Beamline 运行时依赖，将 @property 与 keyframes 加 beamline-color-palette 前缀并内联 Prism 主题变量

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ColorPalette, DEFAULT_SWATCHES } from "./color-palette";

const VARIANTS = [
  { key: "default", label: "默认 19 色盘" },
  { key: "large", label: "大号展示" },
  { key: "disabled", label: "禁用态" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function BeamlineColorPaletteDemo() {
  const [variant, setVariant] = useState<Variant>("default");
  const [selected, setSelected] = useState("blue");

  const current = DEFAULT_SWATCHES.find((s) => s.value === selected) ?? DEFAULT_SWATCHES[0];

  return (
    <div className="flex w-full flex-col items-center gap-6 py-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="flex flex-col items-center gap-5 pt-2">
        <ColorPalette
          value={selected}
          onValueChange={setSelected}
          diameter={variant === "large" ? 268 : 224}
          disabled={variant === "disabled"}
        />

        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs shadow-xs">
          <span
            aria-hidden="true"
            className="size-3 rounded-full ring-1 ring-black/15 dark:ring-white/20"
            style={{ background: current.color }}
          />
          <span className="font-medium text-foreground">{current.name}</span>
          <span className="font-mono text-muted-foreground">{current.color}</span>
        </div>
      </div>
    </div>
  );
}
