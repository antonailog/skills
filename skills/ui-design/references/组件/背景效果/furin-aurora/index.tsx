// 来源：https://furin.dev/components/aurora/ | 许可证：MIT（MTVelazquez/furin）
// 移植说明：完整保留原作 WebGL 垂直极光光幕着色器与离屏/减弱动态保护；外层增加固定高度演示框与配色/静止态切换。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Aurora } from "./Aurora";

const PRESETS = [
  {
    key: "northern",
    label: "默认北极光",
    color1: "#2BFFB0",
    color2: "#2D7BFF",
    color3: "#A45CFF",
    background: "#0B0B0F",
    speed: 1,
    intensity: 1,
    amplitude: 1,
  },
  {
    key: "solar",
    label: "绯红太阳风",
    color1: "#FF6B6B",
    color2: "#FFA94D",
    color3: "#C04CFD",
    background: "#0F0914",
    speed: 1.2,
    intensity: 1.05,
    amplitude: 1.15,
  },
  {
    key: "arctic",
    label: "冰川深青",
    color1: "#38BDF8",
    color2: "#22D3EE",
    color3: "#818CF8",
    background: "#050B14",
    speed: 0.85,
    intensity: 1,
    amplitude: 0.9,
  },
  {
    key: "still",
    label: "静止帧",
    color1: "#2BFFB0",
    color2: "#2D7BFF",
    color3: "#A45CFF",
    background: "#0B0B0F",
    speed: 0,
    intensity: 1,
    amplitude: 1,
  },
] as const;

type PresetKey = (typeof PRESETS)[number]["key"];

export default function FurinAuroraDemo() {
  const [presetKey, setPresetKey] = useState<PresetKey>("northern");
  const preset = PRESETS.find((p) => p.key === presetKey) ?? PRESETS[0];

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs
        items={PRESETS.map(({ key, label }) => ({ key, label }))}
        value={presetKey}
        onChange={setPresetKey}
      />

      <div className="relative h-[380px] w-full overflow-hidden rounded-xl border border-neutral-800 shadow-sm">
        <Aurora
          color1={preset.color1}
          color2={preset.color2}
          color3={preset.color3}
          background={preset.background}
          speed={preset.speed}
          intensity={preset.intensity}
          amplitude={preset.amplitude}
        >
          <div className="pointer-events-none select-none px-6 text-center text-white">
            <p className="text-xs font-medium tracking-[0.22em] text-white/65 uppercase">
              WebGL · Vertical Curtains
            </p>
            <h4 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              Northern Lights
            </h4>
            <p className="mt-1.5 text-sm text-white/75">
              三层 Simplex FBM 竖向褶皱光幕 · 零依赖 WebGL
            </p>
          </div>
        </Aurora>
      </div>
    </div>
  );
}
