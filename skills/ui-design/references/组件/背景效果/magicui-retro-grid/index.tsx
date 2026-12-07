// 来源：https://magicui.design/docs/components/retro-grid | 许可证：MIT（magicuidesign/magicui）
// 移植说明：完整保留原作 WebGL 透视抗锯齿网格着色器与 CSS 降级方案；fallback keyframe 与 data 属性加 id 前缀防撞名；提供默认 65°、低视角 75° 与暗黑合成波三种演示预设。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { RetroGrid } from "./retro-grid";

const PRESETS = [
  {
    key: "default",
    label: "默认 65°",
    angle: 65,
    cellSize: 60,
    opacity: 0.5,
    lightLineColor: "gray",
    darkLineColor: "gray",
    darkSurface: false,
  },
  {
    key: "steep",
    label: "低视角 75°",
    angle: 75,
    cellSize: 45,
    opacity: 0.55,
    lightLineColor: "#6366f1",
    darkLineColor: "#818cf8",
    darkSurface: false,
  },
  {
    key: "synthwave",
    label: "暗黑合成波",
    angle: 65,
    cellSize: 55,
    opacity: 0.7,
    lightLineColor: "#c084fc",
    darkLineColor: "#c084fc",
    darkSurface: true,
  },
] as const;

type PresetKey = (typeof PRESETS)[number]["key"];

export default function MagicuiRetroGridDemo() {
  const [presetKey, setPresetKey] = useState<PresetKey>("default");
  const preset = PRESETS.find((p) => p.key === presetKey) ?? PRESETS[0];

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs
        items={PRESETS.map(({ key, label }) => ({ key, label }))}
        value={presetKey}
        onChange={setPresetKey}
      />

      <div
        className={
          preset.darkSurface
            ? "relative flex h-[380px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 shadow-sm"
            : "relative flex h-[380px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-neutral-200 bg-background shadow-sm dark:border-neutral-800"
        }
      >
        <span className="pointer-events-none z-10 bg-linear-to-b from-[#ffd319] via-[#ff2975] to-[#8c1eff] bg-clip-text text-center text-5xl leading-none font-bold tracking-tighter whitespace-pre-wrap text-transparent sm:text-6xl">
          Retro Grid
        </span>
        <p
          className={
            preset.darkSurface
              ? "pointer-events-none z-10 mt-3 text-xs font-medium text-neutral-400"
              : "pointer-events-none z-10 mt-3 text-xs font-medium text-neutral-500 dark:text-neutral-400"
          }
        >
          angle={preset.angle}° · cellSize={preset.cellSize}px · WebGL 抗锯齿透视地板
        </p>

        <RetroGrid
          angle={preset.angle}
          cellSize={preset.cellSize}
          opacity={preset.opacity}
          lightLineColor={preset.lightLineColor}
          darkLineColor={preset.darkLineColor}
          fadeClassName={
            preset.darkSurface
              ? "from-neutral-950 to-transparent to-90% dark:from-neutral-950"
              : undefined
          }
        />
      </div>
    </div>
  );
}
