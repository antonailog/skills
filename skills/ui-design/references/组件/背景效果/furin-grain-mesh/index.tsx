// 来源：https://furin.dev/components/grain-mesh/ | 许可证：MIT（MTVelazquez/furin）
// 移植说明：完整保留原作 WebGL2 着色器与交互逻辑；外层加上固定高度演示框、配色方案与速度切换，供候选页试用。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { GrainMesh } from "./GrainMesh";

const PRESETS = [
  {
    key: "default",
    label: "默认油画",
    colors: ["#0e1a33", "#d9b98f", "#3b5b8f", "#b86f55", "#1c2b52"],
    grain: 1,
    speed: 1,
  },
  {
    key: "dusk",
    label: "暮光暖橘",
    colors: ["#1f1024", "#e87a5d", "#f3c68f", "#732c52", "#2e1635"],
    grain: 1.15,
    speed: 1.2,
  },
  {
    key: "forest",
    label: "深林松石",
    colors: ["#091a1c", "#2d7d78", "#9cd3c0", "#17464d", "#0b2427"],
    grain: 0.9,
    speed: 0.9,
  },
  {
    key: "still",
    label: "静态（speed=0）",
    colors: ["#0e1a33", "#d9b98f", "#3b5b8f", "#b86f55", "#1c2b52"],
    grain: 1,
    speed: 0,
  },
] as const;

type PresetKey = (typeof PRESETS)[number]["key"];

export default function FurinGrainMeshDemo() {
  const [presetKey, setPresetKey] = useState<PresetKey>("default");
  const preset = PRESETS.find((p) => p.key === presetKey) ?? PRESETS[0];

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={PRESETS.map(({ key, label }) => ({ key, label }))}
          value={presetKey}
          onChange={setPresetKey}
        />
      </div>

      <div className="relative h-[380px] w-full overflow-hidden rounded-xl border border-neutral-200/80 shadow-sm dark:border-neutral-800">
        <GrainMesh
          colors={[...preset.colors]}
          grain={preset.grain}
          speed={preset.speed}
          reactivity={1}
        >
          <div className="pointer-events-none select-none px-6 text-center text-white">
            <p className="text-xs font-medium tracking-[0.22em] text-white/70 uppercase">
              WebGL2 · Film Grain
            </p>
            <h4 className="mt-2 text-2xl font-semibold tracking-tight drop-shadow-sm sm:text-3xl">
              Grain Mesh
            </h4>
            <p className="mt-1.5 text-sm text-white/80">
              移动光标轻柔牵引色团，叠加 24fps 细密胶片颗粒
            </p>
          </div>
        </GrainMesh>
      </div>
    </div>
  );
}
