// 自建仿制：参考 https://bencho.dev/blocks/magnetic-dots，不是原作代码
// 实现说明：零依赖 Canvas 2D 弹簧物理磁吸点阵，还原原站 3×3 圆形点阵集群与短线/圆点双形态（Lines / Dots），支持 Pull、Radius、Spring、Spacing 实时调参与铺满背景模式，静止后自动停帧。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  MagneticDots,
  type MagneticLayout,
  type MagneticShape,
} from "./magnetic-dots";

const VARIANTS = [
  { key: "lines-clusters", label: "短线集群" },
  { key: "dots-clusters", label: "圆点集群" },
  { key: "lines-full", label: "铺满短线场" },
  { key: "dots-full", label: "铺满点阵" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

const VARIANT_CONFIG: Record<
  VariantKey,
  { shape: MagneticShape; layout: MagneticLayout }
> = {
  "lines-clusters": { shape: "lines", layout: "clusters" },
  "dots-clusters": { shape: "dots", layout: "clusters" },
  "lines-full": { shape: "lines", layout: "full" },
  "dots-full": { shape: "dots", layout: "full" },
};

export default function BenchoMagneticDotsDemo() {
  const [variant, setVariant] = useState<VariantKey>("lines-clusters");
  const [pull, setPull] = useState(50);
  const [radius, setRadius] = useState(50);
  const [spring, setSpring] = useState(50);
  const [spacing, setSpacing] = useState(14);

  const { shape, layout } = VARIANT_CONFIG[variant];

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      </div>

      <div className="relative h-[360px] w-full overflow-hidden rounded-2xl border border-neutral-200/90 bg-[#f5f5f5] dark:border-neutral-800 dark:bg-[#111113]">
        <MagneticDots
          shape={shape}
          layout={layout}
          pull={pull}
          radius={radius}
          spring={spring}
          spacing={spacing}
        />
        <span className="pointer-events-none absolute right-3 bottom-2.5 rounded-md bg-white/75 px-2 py-0.5 text-[11px] text-neutral-500 backdrop-blur-xs dark:bg-neutral-900/75 dark:text-neutral-400">
          移动光标磁吸指向 · 点击触发脉冲
        </span>
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-2 rounded-xl border border-neutral-200 bg-white/90 px-3 py-2.5 text-xs sm:grid-cols-4 dark:border-neutral-800 dark:bg-neutral-900/90">
        <label className="flex flex-col gap-1">
          <span className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
            <span>Pull</span>
            <span className="font-mono text-neutral-800 dark:text-neutral-200">
              {pull}
            </span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={pull}
            onChange={(e) => setPull(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-neutral-900 dark:accent-white"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
            <span>Radius</span>
            <span className="font-mono text-neutral-800 dark:text-neutral-200">
              {radius}
            </span>
          </span>
          <input
            type="range"
            min={10}
            max={100}
            step={1}
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-neutral-900 dark:accent-white"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
            <span>Spring</span>
            <span className="font-mono text-neutral-800 dark:text-neutral-200">
              {spring}
            </span>
          </span>
          <input
            type="range"
            min={10}
            max={100}
            step={1}
            value={spring}
            onChange={(e) => setSpring(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-neutral-900 dark:accent-white"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
            <span>Spacing</span>
            <span className="font-mono text-neutral-800 dark:text-neutral-200">
              {spacing}px
            </span>
          </span>
          <input
            type="range"
            min={10}
            max={20}
            step={1}
            value={spacing}
            onChange={(e) => setSpacing(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-neutral-900 dark:accent-white"
          />
        </label>
      </div>
    </div>
  );
}
