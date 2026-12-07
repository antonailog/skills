// 来源: https://furin.dev/r/morph-text.json | 许可证: MIT (https://github.com/MTVelazquez/furin/blob/main/LICENSE)
// 移植说明: 保留原作完整 SVG Alpha 阈值 + 漫反射/高光液态融化滤镜与自适应字号测量，CSS 变量与滤镜 ID 统一加 furin-morph-text 前缀。

import { useState } from "react";
import { RotateCw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { MorphText } from "./MorphText";

type Variant = "mercury" | "amber" | "coral" | "matte";

const VARIANTS: readonly { key: Variant; label: string }[] = [
  { key: "mercury", label: "水银冰蓝" },
  { key: "amber", label: "液态鎏金" },
  { key: "coral", label: "熔岩珊瑚" },
  { key: "matte", label: "哑光墨色" },
];

const PRESETS: Record<
  Variant,
  {
    words: string[];
    color: string;
    gloss: number;
    interval: number;
    morph: number;
    surface: string;
    hint: string;
  }
> = {
  mercury: {
    words: ["Flow", "Morph", "Shine", "Drip"],
    color: "#A9C8FF",
    gloss: 1,
    interval: 1.4,
    morph: 1.5,
    surface: "bg-zinc-950 border-zinc-800",
    hint: "原作默认配置：水银冰蓝液态金属质感 + 镜面高光",
  },
  amber: {
    words: ["Melt", "Gold", "Glow", "Pour"],
    color: "#FBBF24",
    gloss: 1.2,
    interval: 1.2,
    morph: 1.6,
    surface: "bg-zinc-950 border-amber-950/60",
    hint: "提高 gloss 增强液面高光反射",
  },
  coral: {
    words: ["Pulse", "Bloom", "Spark", "Drift"],
    color: "#FB7185",
    gloss: 0.9,
    interval: 1.2,
    morph: 1.3,
    surface: "bg-zinc-950 border-rose-950/60",
    hint: "高饱和珊瑚色与较快融化节奏",
  },
  matte: {
    words: ["Ink", "Blur", "Form", "Calm"],
    color: "#334155",
    gloss: 0,
    interval: 1.4,
    morph: 1.5,
    surface: "bg-neutral-50 border-neutral-200 dark:bg-zinc-900 dark:border-zinc-800",
    hint: "gloss = 0 关闭镜面高光，呈哑光浓墨溶解效果",
  },
};

export default function FurinMorphTextDemo() {
  const [variant, setVariant] = useState<Variant>("mercury");
  const [replayKey, setReplayKey] = useState(0);
  const preset = PRESETS[variant];

  return (
    <div className="flex w-full flex-col items-center gap-5 py-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div
        className={`flex min-h-48 w-full items-center justify-center overflow-hidden rounded-xl border px-4 py-6 ${preset.surface}`}
      >
        <MorphText
          key={`${variant}-${replayKey}`}
          words={preset.words}
          color={preset.color}
          gloss={preset.gloss}
          interval={preset.interval}
          morph={preset.morph}
          fontSize={96}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setReplayKey((k) => k + 1)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
        >
          <RotateCw className="size-3.5" />
          重新融化
        </button>
        <span className="text-xs text-neutral-500 dark:text-neutral-400">
          {preset.hint}
        </span>
      </div>
    </div>
  );
}
