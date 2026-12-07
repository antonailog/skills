// 来源: https://furin.dev/components/card-stack/ | 许可证: MIT
// 移植说明: 零依赖完整保留原作手写 rAF 惯性物理引擎、纸纹噪点与动态扫光 CSS（自带 furin-card-stack 前缀）；顶部用 VariantTabs 演示 fan 与 messiness 参数的实时弹簧重排。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { CardStack, DEFAULT_CARDS } from "./CardStack";

const PRESETS = [
  { key: "default", label: "默认叠放（fan 18 / 4°）", fan: 18, messiness: 4 },
  { key: "tidy", label: "紧凑整齐（fan 12 / 1°）", fan: 12, messiness: 1 },
  { key: "messy", label: "随性凌乱（fan 24 / 10°）", fan: 24, messiness: 10 },
] as const;

type PresetKey = (typeof PRESETS)[number]["key"];

export default function FurinCardStackDemo() {
  const [presetKey, setPresetKey] = useState<PresetKey>("default");
  const [topIdx, setTopIdx] = useState(0);

  const preset = PRESETS.find((p) => p.key === presetKey) ?? PRESETS[0];
  const topCard = DEFAULT_CARDS[topIdx];

  return (
    <div className="flex w-full flex-col items-center gap-4 py-2">
      <VariantTabs
        items={PRESETS}
        value={presetKey}
        onChange={setPresetKey}
      />

      <div className="flex w-full justify-center overflow-x-clip pt-16 pb-4">
        <CardStack
          fan={preset.fan}
          messiness={preset.messiness}
          onShuffle={setTopIdx}
        />
      </div>

      <p className="text-xs text-muted-foreground">
        当前顶卡：{String(topIdx + 1).padStart(2, "0")} · {topCard?.title}（拖拽、轻点或聚焦按 ← / → / Enter 洗牌）
      </p>
    </div>
  );
}
