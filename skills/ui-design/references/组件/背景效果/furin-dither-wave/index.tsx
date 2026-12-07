// 来源：https://furin.dev/r/dither-wave.json（演示页 https://furin.dev/components/dither-wave/） · 许可证：MIT（MTVelazquez/furin）
// 移植说明：完整保留原生 WebGL2 8x8 Bayer 有序抖动着色器、光标涟漪、ResizeObserver、IntersectionObserver 与 reduced-motion 支持；新增 4 组双色预设切换。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { DitherWave } from "./DitherWave";

const VARIANTS = [
  { key: "classic", label: "炭黑米白" },
  { key: "blueprint", label: "工业蓝图" },
  { key: "terminal", label: "荧光终端" },
  { key: "paper", label: "纸墨反色" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const PRESETS: Record<
  Variant,
  {
    dark: string;
    light: string;
    cell: number;
    speed: number;
    badgeBg: string;
    text: string;
  }
> = {
  classic: {
    dark: "#0a0b0f",
    light: "#d9d3c3",
    cell: 3,
    speed: 1,
    badgeBg: "bg-[#0a0b0f]/80 border-[#d9d3c3]/30 text-[#d9d3c3]",
    text: "text-[#f5f0e4]",
  },
  blueprint: {
    dark: "#07162b",
    light: "#7dd3fc",
    cell: 3,
    speed: 1.1,
    badgeBg: "bg-[#07162b]/80 border-sky-300/35 text-sky-200",
    text: "text-sky-50",
  },
  terminal: {
    dark: "#07120c",
    light: "#4ade80",
    cell: 4,
    speed: 1.2,
    badgeBg: "bg-[#07120c]/80 border-emerald-400/35 text-emerald-300",
    text: "text-emerald-50",
  },
  paper: {
    dark: "#f4f1ea",
    light: "#1c1917",
    cell: 3,
    speed: 0.9,
    badgeBg: "bg-[#f4f1ea]/85 border-stone-900/20 text-stone-800",
    text: "text-stone-900",
  },
};

export default function FurinDitherWaveDemo() {
  const [variant, setVariant] = useState<Variant>("classic");
  const p = PRESETS[variant];

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <div className="relative h-[360px] w-full overflow-hidden rounded-xl border border-neutral-300 dark:border-neutral-700">
        <DitherWave dark={p.dark} light={p.light} cell={p.cell} speed={p.speed} amplitude={1} reactivity={1.1}>
          <div className="pointer-events-none select-none px-6 text-center">
            <div className={`inline-block rounded-lg border px-4 py-3 backdrop-blur-[2px] ${p.badgeBg}`}>
              <p className={`font-mono text-lg font-semibold tracking-tight ${p.text}`}>
                1-BIT BAYER DITHER
              </p>
              <p className="mt-1 text-xs opacity-80">移动光标或点击画布激起扩散涟漪</p>
            </div>
          </div>
        </DitherWave>
      </div>
    </div>
  );
}
