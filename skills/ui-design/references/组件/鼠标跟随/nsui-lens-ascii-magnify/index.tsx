// 来源: https://design.helpmarq.com/components/lens-ascii-magnify | 许可证: MIT (https://github.com/nikolas-sapa/ns-ui/blob/main/LICENSE)
// 移植说明: 原样保留 5x7 ASCII 点阵字体解析镜头与中心驻留回弹机制；外框使用 bg-background 与组件读取的 --background/--foreground 主题变量自动同步明暗模式。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { AsciiMagnifyLens } from "./lens-ascii-magnify";

const VARIANTS = [
  { key: "default", label: "标准镜头 (140px)" },
  { key: "wide", label: "大口径 (184px)" },
  { key: "compact", label: "紧凑微镜 (100px)" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const SPECIMENS: Record<Variant, { size: number; text: string; textClass: string }> = {
  default: {
    size: 140,
    text: "OPTICAL RESOLVER\nEVERY GLYPH UNDER\nTHE LENS BECOMES A\n5X7 ASCII MATRIX.",
    textClass: "text-[24px] sm:text-[28px] font-semibold tracking-[0.06em] leading-[1.48]",
  },
  wide: {
    size: 184,
    text: "MICROSCOPIC TYPE\nRESOLVE THE GRID\nINDEX 4096 // V2",
    textClass: "text-[26px] sm:text-[32px] font-bold tracking-[0.07em] leading-[1.45]",
  },
  compact: {
    size: 100,
    text: "SIGNAL: 98.4 DB\nPHASE LOCK: 0042\nMATRIX: 5X7 RAMP\nSCANNER: ACTIVE",
    textClass: "text-[20px] sm:text-[24px] font-medium tracking-[0.06em] leading-[1.52]",
  },
};

export default function NsuiLensAsciiMagnifyDemo() {
  const [variant, setVariant] = useState<Variant>("default");
  const cur = SPECIMENS[variant];

  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <span className="text-xs text-neutral-500 dark:text-neutral-400">移动光标扫过文字，镜内解析为 5×7 ASCII 点阵</span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-background p-6 shadow-sm sm:p-8">
        <div className="mb-4 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
          <span>ASCII Dot-Matrix Resolver</span>
          <span>5×7 Bitmap · Ramp 10</span>
        </div>
        <AsciiMagnifyLens
          key={variant}
          text={cur.text}
          lensSize={cur.size}
          className={`flex min-h-[210px] items-center justify-center rounded-xl py-4 text-center ${cur.textClass}`}
        />
      </div>
    </div>
  );
}
