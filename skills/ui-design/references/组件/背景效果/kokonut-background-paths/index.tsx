// 来源：https://kokonutui.com/r/background-paths.json（演示页 https://kokonutui.com/docs/backgrounds/background-paths） · 许可证：MIT（kokonut-labs/kokonutui）
// 移植说明：完整保留原作三层景深 Canvas 2D 流动线条、入场错落绘制、光标分流避让、明暗模式跟随与离屏暂停；仅将容器高度收敛为 360px 适配候选卡，并提供预设切换与入场重播按钮。

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import BackgroundPaths from "./background-paths";

const VARIANTS = [
  { key: "default", label: "默认丝带" },
  { key: "dense", label: "密织斜纹" },
  { key: "bare", label: "纯背景" },
  { key: "calm", label: "极慢律动" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const PRESETS: Record<
  Variant,
  { count: number; spread: number; angle: number; speed: number; bare?: boolean }
> = {
  default: { count: 42, spread: 1, angle: -8, speed: 1 },
  dense: { count: 72, spread: 1.15, angle: 14, speed: 1.3 },
  bare: { count: 48, spread: 1.05, angle: -10, speed: 1, bare: true },
  calm: { count: 27, spread: 0.78, angle: -4, speed: 0.25 },
};

export default function KokonutBackgroundPathsDemo() {
  const [variant, setVariant] = useState<Variant>("default");
  const [runKey, setRunKey] = useState(0);
  const p = PRESETS[variant];

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <button
          type="button"
          onClick={() => setRunKey((k) => k + 1)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 shadow-sm transition-colors hover:border-neutral-500 hover:text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:text-white"
        >
          <RotateCcw className="size-3.5" />
          重播入场
        </button>
      </div>
      <BackgroundPaths
        key={`${variant}-${runKey}`}
        className="h-[360px] min-h-0 rounded-xl border border-neutral-200 dark:border-neutral-800"
        count={p.count}
        spread={p.spread}
        angle={p.angle}
        speed={p.speed}
        interactive
      >
        {p.bare ? null : undefined}
      </BackgroundPaths>
    </div>
  );
}
