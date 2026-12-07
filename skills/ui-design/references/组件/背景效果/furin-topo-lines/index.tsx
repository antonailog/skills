// 来源：https://furin.dev/r/topo-lines.json（演示页 https://furin.dev/components/topo-lines/） · 许可证：MIT（MTVelazquez/furin）
// 移植说明：完整保留原作 3D Perlin 噪声、Marching Squares 等高线提取、主等高线高程标注、光标顶起局部山峰与离屏/减弱动态守卫；CSS 类名与变量沿用原作 furin-topo-lines 前缀，提供四组地形图配色与密度预设。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { TopoLines } from "./TopoLines";

const VARIANTS = [
  { key: "survey", label: "暗色勘测" },
  { key: "paper", label: "纸本等高线" },
  { key: "alpine", label: "高密峻岭" },
  { key: "minimal", label: "无标注极简" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const PRESETS: Record<
  Variant,
  {
    color: string;
    accent: string;
    background: string;
    levels: number;
    interval: number;
    scale: number;
    speed: number;
    labels: boolean;
    border: string;
    title: string;
    sub: string;
  }
> = {
  survey: {
    color: "#7f938f",
    accent: "#e6c58e",
    background: "#0a0c0e",
    levels: 30,
    interval: 5,
    scale: 1,
    speed: 1,
    labels: true,
    border: "border-white/10",
    title: "text-stone-100",
    sub: "text-stone-400",
  },
  paper: {
    color: "#8c8376",
    accent: "#b45309",
    background: "#f5f1e8",
    levels: 26,
    interval: 5,
    scale: 1.1,
    speed: 0.8,
    labels: true,
    border: "border-stone-300",
    title: "text-stone-900",
    sub: "text-stone-600",
  },
  alpine: {
    color: "#4b6b7c",
    accent: "#38bdf8",
    background: "#071018",
    levels: 42,
    interval: 6,
    scale: 0.75,
    speed: 1.2,
    labels: true,
    border: "border-sky-500/20",
    title: "text-sky-50",
    sub: "text-sky-200/70",
  },
  minimal: {
    color: "#6b7280",
    accent: "#e5e7eb",
    background: "#0d0e11",
    levels: 24,
    interval: 4,
    scale: 1.25,
    speed: 0.7,
    labels: false,
    border: "border-white/10",
    title: "text-zinc-100",
    sub: "text-zinc-400",
  },
};

export default function FurinTopoLinesDemo() {
  const [variant, setVariant] = useState<Variant>("survey");
  const p = PRESETS[variant];

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <div className={`relative h-[360px] w-full overflow-hidden rounded-xl border ${p.border}`}>
        <TopoLines
          color={p.color}
          accent={p.accent}
          background={p.background}
          levels={p.levels}
          interval={p.interval}
          scale={p.scale}
          speed={p.speed}
          labels={p.labels}
        >
          <div className="pointer-events-none px-6 text-center select-none">
            <p className={`text-2xl font-semibold tracking-tight ${p.title}`}>Topo Lines</p>
            <p className={`mt-1.5 text-xs ${p.sub}`}>
              移动光标抬升局部地形山峰 · 主等高线自动附带高程标注
            </p>
          </div>
        </TopoLines>
      </div>
    </div>
  );
}
