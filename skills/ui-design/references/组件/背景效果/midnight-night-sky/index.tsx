// 来源：https://midnight-lite.vilqor.com/r/midnight-night-sky.json（演示页 https://midnight-lite.vilqor.com） · 许可证：MIT（vilqor/midnight-lite）
// 移植说明：完整迁入 NightSky、seeded 与 useMounted，并将 midnight-theme.json 中的色板变量、.twinkle / .meteor / .ornament-in 动画规则加 midnight-night-sky- 前缀作用域化，保留 prefers-reduced-motion 与 <48rem 静止策略。

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { NightSky } from "./night-sky";

const VARIANTS = [
  { key: "full", label: "完整夜空" },
  { key: "dense", label: "繁星密布" },
  { key: "still", label: "无流星" },
  { key: "minimal", label: "纯星点" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const PRESETS: Record<
  Variant,
  { count: number; seed: number; sparkles: boolean; meteors: boolean; desc: string }
> = {
  full: {
    count: 110,
    seed: 7,
    sparkles: true,
    meteors: true,
    desc: "110 颗确定性星点 · 4 颗四角星芒 · 稀疏流星",
  },
  dense: {
    count: 220,
    seed: 42,
    sparkles: true,
    meteors: true,
    desc: "220 颗星点（seed 42）· 闪烁与流星全开",
  },
  still: {
    count: 110,
    seed: 7,
    sparkles: true,
    meteors: false,
    desc: "仅保留星点呼吸闪烁与香槟金星芒",
  },
  minimal: {
    count: 90,
    seed: 19,
    sparkles: false,
    meteors: false,
    desc: "90 颗极简静谧星点（无星芒、无流星）",
  },
};

export default function MidnightNightSkyDemo() {
  const [variant, setVariant] = useState<Variant>("full");
  const [runKey, setRunKey] = useState(0);
  const p = PRESETS[variant];

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <button
          type="button"
          onClick={() => setRunKey((k) => k + 1)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 shadow-sm transition-colors hover:border-neutral-500 hover:text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:text-white"
        >
          <RotateCcw className="size-3.5" />
          重播
        </button>
      </div>
      <div className="midnight-night-sky-root relative flex h-[360px] w-full items-center justify-center overflow-hidden rounded-xl border border-[#242c4b]">
        <div className="midnight-night-sky-glow absolute inset-0" aria-hidden="true" />
        <NightSky
          key={`${variant}-${runKey}`}
          className="absolute inset-0"
          count={p.count}
          seed={p.seed}
          sparkles={p.sparkles}
          meteors={p.meteors}
        />
        <div className="pointer-events-none relative z-10 flex flex-col items-center px-6 text-center select-none">
          <span className="font-mono text-[11px] tracking-[0.18em] text-[#e3c592] uppercase">
            Midnight Lite · Seed {p.seed}
          </span>
          <p className="mt-2 font-serif text-3xl font-light tracking-tight text-[#ece9e1]">
            Quiet Night Sky
          </p>
          <p className="mt-2 text-xs text-[#a9afc4]">{p.desc}</p>
        </div>
      </div>
    </div>
  );
}
