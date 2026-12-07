// 来源: https://furin.dev/components/spark-trail/ | 许可证: MIT（https://github.com/MTVelazquez/furin/blob/main/LICENSE）
// 移植说明: 原样保留 SparkTrail.tsx 的 Canvas 2D 动量重力反弹物理粒子与色温冷却逻辑，将 --global 类改为卡片内 absolute；外层配深色画布还原 lighter 叠加发光效果，并用 VariantTabs 切换色温与自动巡游/纯手绘模式。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { SparkTrail } from "./SparkTrail";

const VARIANTS = [
  { key: "amber", label: "炽热余烬（自动演示）" },
  { key: "plasma", label: "电弧蓝焰" },
  { key: "manual", label: "仅鼠标触发" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const PRESETS: Record<
  Variant,
  { color: string; density: number; gravity: number; autoplay: boolean; hint: string }
> = {
  amber: {
    color: "#FFA94D",
    density: 2.2,
    gravity: 760,
    autoplay: true,
    hint: "MOVE YOUR CURSOR · 甩动喷溅余烬",
  },
  plasma: {
    color: "#38BDF8",
    density: 2.6,
    gravity: 520,
    autoplay: true,
    hint: "PLASMA ARC · 轻重力电弧",
  },
  manual: {
    color: "#FF8A3D",
    density: 2.4,
    gravity: 760,
    autoplay: false,
    hint: "SWIPE INSIDE · 仅光标移动触发",
  },
};

export default function FurinSparkTrailDemo() {
  const [variant, setVariant] = useState<Variant>("amber");
  const cfg = PRESETS[variant];

  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <span className="text-xs text-neutral-500 dark:text-neutral-400">
          火花继承光标速度、受重力坠落并在底边弹起
        </span>
      </div>

      <div className="h-[340px] w-full overflow-hidden rounded-2xl border border-neutral-800 bg-[#090a0d] shadow-lg">
        <SparkTrail
          key={variant}
          color={cfg.color}
          density={cfg.density}
          gravity={cfg.gravity}
          autoplay={cfg.autoplay}
          hint={cfg.hint}
          className="h-full w-full"
        />
      </div>
    </div>
  );
}
