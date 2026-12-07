// 自建仿制：参考 https://uibrik.com/components/mesh-gradient，不是原作代码
// 实现说明：零依赖原生 WebGL 着色器实现六色漂移丝绸折缝网格渐变与细密胶片颗粒，支持单色派生六阶色板与六色多色模式，以及 scale / blend / warp / speed / grain / seed / animate 调节。

import { useState } from "react";
import { Pause, Play, Shuffle } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { DEFAULT_MULTI_COLORS, MeshGradient } from "./mesh-gradient";

const VARIANTS = [
  { key: "violet", label: "紫罗兰丝绸" },
  { key: "multi", label: "六色流光" },
  { key: "ocean", label: "深海钴蓝" },
  { key: "crisp", label: "锐利折缝" },
  { key: "still", label: "静态帧" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

type PresetConfig = {
  color: string;
  colors?: string[];
  scale: number;
  blend: number;
  warp: number;
  speed: number;
  grain: number;
  animate: boolean;
};

const PRESETS: Record<VariantKey, PresetConfig> = {
  violet: {
    color: "#7c4dff",
    scale: 1,
    blend: 1,
    warp: 1,
    speed: 1,
    grain: 0.06,
    animate: true,
  },
  multi: {
    color: "#7c4dff",
    colors: DEFAULT_MULTI_COLORS,
    scale: 1.05,
    blend: 1,
    warp: 1.05,
    speed: 1,
    grain: 0.055,
    animate: true,
  },
  ocean: {
    color: "#2563eb",
    scale: 1.08,
    blend: 1.05,
    warp: 0.95,
    speed: 0.9,
    grain: 0.06,
    animate: true,
  },
  crisp: {
    color: "#7c4dff",
    colors: ["#1c1545", "#6e44ff", "#a78bfa", "#f5d0fe", "#e0e7ff", "#3b1d8a"],
    scale: 0.95,
    blend: 0.45,
    warp: 1.35,
    speed: 1.1,
    grain: 0.065,
    animate: true,
  },
  still: {
    color: "#7c4dff",
    scale: 1,
    blend: 1,
    warp: 1,
    speed: 1,
    grain: 0.06,
    animate: false,
  },
};

export default function UibrikMeshGradientDemo() {
  const [variant, setVariant] = useState<VariantKey>("violet");
  const [blend, setBlend] = useState(PRESETS.violet.blend);
  const [warp, setWarp] = useState(PRESETS.violet.warp);
  const [grain, setGrain] = useState(PRESETS.violet.grain);
  const [seed, setSeed] = useState(0);
  const [animate, setAnimate] = useState(PRESETS.violet.animate);

  const preset = PRESETS[variant];

  const handleVariantChange = (next: VariantKey) => {
    setVariant(next);
    const cfg = PRESETS[next];
    setBlend(cfg.blend);
    setWarp(cfg.warp);
    setGrain(cfg.grain);
    setAnimate(cfg.animate);
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={handleVariantChange}
        />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSeed((s) => (s + 1) % 24)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-400 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <Shuffle className="size-3.5" />
            换构图 ({seed})
          </button>
          <button
            type="button"
            onClick={() => setAnimate((v) => !v)}
            aria-pressed={animate}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-400 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            {animate ? (
              <>
                <Pause className="size-3.5" />
                暂停
              </>
            ) : (
              <>
                <Play className="size-3.5" />
                流动
              </>
            )}
          </button>
        </div>
      </div>

      <div className="relative h-[360px] w-full overflow-hidden rounded-2xl border border-neutral-200/80 shadow-sm dark:border-neutral-800">
        <MeshGradient
          color={preset.color}
          colors={preset.colors}
          scale={preset.scale}
          blend={blend}
          warp={warp}
          speed={preset.speed}
          grain={grain}
          seed={seed}
          animate={animate}
        />
      </div>

      <div className="grid grid-cols-3 gap-2 rounded-xl border border-neutral-200 bg-white/90 px-3 py-2.5 text-xs dark:border-neutral-800 dark:bg-neutral-900/90">
        <label className="flex flex-col gap-1">
          <span className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
            <span>Blend</span>
            <span className="font-mono text-neutral-800 dark:text-neutral-200">
              {blend.toFixed(2)}
            </span>
          </span>
          <input
            type="range"
            min={0.3}
            max={1.8}
            step={0.05}
            value={blend}
            onChange={(e) => setBlend(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-neutral-900 dark:accent-white"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
            <span>Warp</span>
            <span className="font-mono text-neutral-800 dark:text-neutral-200">
              {warp.toFixed(2)}
            </span>
          </span>
          <input
            type="range"
            min={0}
            max={1.8}
            step={0.05}
            value={warp}
            onChange={(e) => setWarp(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-neutral-900 dark:accent-white"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
            <span>Grain</span>
            <span className="font-mono text-neutral-800 dark:text-neutral-200">
              {grain.toFixed(3)}
            </span>
          </span>
          <input
            type="range"
            min={0}
            max={0.14}
            step={0.005}
            value={grain}
            onChange={(e) => setGrain(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-neutral-900 dark:accent-white"
          />
        </label>
      </div>
    </div>
  );
}
