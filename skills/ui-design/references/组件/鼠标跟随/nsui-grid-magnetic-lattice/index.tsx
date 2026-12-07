// 来源: https://design.helpmarq.com/components/grid-magnetic-lattice | 许可证: MIT（https://github.com/nikolas-sapa/ns-ui/blob/main/LICENSE）
// 移植说明: 原样保留 WarpLattice 共享高斯位移场、Canvas 6 阶透明批绘制与 3×2 DOM 卡片联动；将 registry.json 中的 --ns-accent/--ns-muted/--surface 与明暗线色收敛至带组件前缀的 CSS 变量，兼容 Tailwind v4 的 oklch --border 主题。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { WarpLattice } from "./WarpLattice";

const VARIANTS = [
  { key: "default", label: "标准晶格" },
  { key: "deep", label: "强磁弯折" },
  { key: "fine", label: "精密细网" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const CONFIGS: Record<
  Variant,
  { cell: number; sigma: number; peakBend: number }
> = {
  default: { cell: 32, sigma: 140, peakBend: 22 },
  deep: { cell: 32, sigma: 175, peakBend: 36 },
  fine: { cell: 20, sigma: 120, peakBend: 18 },
};

export default function NsuiGridMagneticLatticeDemo() {
  const [variant, setVariant] = useState<Variant>("default");
  const cfg = CONFIGS[variant];

  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <span className="text-xs text-neutral-500 dark:text-neutral-400">
          移入拖动光标，细线晶格与卡片共享同一磁力位移场
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
        <WarpLattice
          key={variant}
          cell={cfg.cell}
          sigma={cfg.sigma}
          peakBend={cfg.peakBend}
          className="min-h-[340px]"
        />
      </div>
    </div>
  );
}
