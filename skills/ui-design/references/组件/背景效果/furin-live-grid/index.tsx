// 来源：https://furin.dev/r/live-grid.json（演示页 https://furin.dev/components/live-grid/） · 许可证：MIT（MTVelazquez/furin）
// 移植说明：完整保留原生 Canvas 2D 弹簧物理点阵、DPR 适配、ResizeObserver、IntersectionObserver 与 prefers-reduced-motion；点击画布同时触发一圈扩散涟漪，演示区默认 listenTo="parent" 避免多卡片抢事件。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { LiveGrid } from "./LiveGrid";

const VARIANTS = [
  { key: "indigo", label: "默认靛蓝" },
  { key: "emerald", label: "翠绿雷达" },
  { key: "dense", label: "高密强排斥" },
  { key: "light", label: "浅色纸面" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const PRESETS: Record<
  Variant,
  {
    bg: string;
    border: string;
    title: string;
    sub: string;
    baseColor: string;
    activeColor: string;
    spacing: number;
    dotSize: number;
    radius: number;
    strength: number;
  }
> = {
  indigo: {
    bg: "bg-[#090910]",
    border: "border-white/10",
    title: "text-white",
    sub: "text-indigo-200/70",
    baseColor: "#4A4A62",
    activeColor: "#8C9BFF",
    spacing: 26,
    dotSize: 3,
    radius: 160,
    strength: 1,
  },
  emerald: {
    bg: "bg-[#06110e]",
    border: "border-emerald-500/20",
    title: "text-emerald-50",
    sub: "text-emerald-200/65",
    baseColor: "#28463e",
    activeColor: "#34d399",
    spacing: 26,
    dotSize: 3,
    radius: 175,
    strength: 1.15,
  },
  dense: {
    bg: "bg-[#0c0a09]",
    border: "border-amber-500/20",
    title: "text-amber-50",
    sub: "text-amber-200/65",
    baseColor: "#443a34",
    activeColor: "#fbbf24",
    spacing: 19,
    dotSize: 2.5,
    radius: 185,
    strength: 1.35,
  },
  light: {
    bg: "bg-[#fafafa]",
    border: "border-neutral-200",
    title: "text-neutral-900",
    sub: "text-neutral-500",
    baseColor: "#c5c8d6",
    activeColor: "#4f46e5",
    spacing: 24,
    dotSize: 3,
    radius: 155,
    strength: 1,
  },
};

export default function FurinLiveGridDemo() {
  const [variant, setVariant] = useState<Variant>("indigo");
  const p = PRESETS[variant];

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <div
        className={`relative h-[360px] w-full overflow-hidden rounded-xl border ${p.bg} ${p.border}`}
      >
        <LiveGrid
          spacing={p.spacing}
          dotSize={p.dotSize}
          radius={p.radius}
          strength={p.strength}
          baseColor={p.baseColor}
          activeColor={p.activeColor}
          ambientWave
          listenTo="parent"
        >
          <div className="pointer-events-none select-none px-6">
            <p className={`text-2xl font-semibold tracking-tight ${p.title}`}>Live Grid</p>
            <p className={`mt-1.5 text-xs ${p.sub}`}>
              移动光标排斥并点亮周围圆点 · 点击画布触发涟漪
            </p>
          </div>
        </LiveGrid>
      </div>
    </div>
  );
}
