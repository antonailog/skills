// 来源：https://beui.dev/components/motion/range-slider（range-slider-bubble.json）｜许可证：MIT（starc007/ui-components）
// 移植说明：完整保留原作 BubbleSlider、useSlider、touch 防护与 useVelocity 速度倾摆/挤压弹簧物理；提供百分比、小数步进与禁用态三个切换变体。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { BubbleSlider } from "./range-slider-bubble";

const VARIANTS = [
  { key: "volume", label: "百分比" },
  { key: "step", label: "小数步进" },
  { key: "disabled", label: "禁用态" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function BeuiSliderBubbleDemo() {
  const [variant, setVariant] = useState<Variant>("volume");
  const [volume, setVolume] = useState(42);
  const [temp, setTemp] = useState(22.5);

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="w-full max-w-sm rounded-xl border bg-card px-5 pt-4 pb-2 shadow-xs">
        {variant === "volume" && (
          <>
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-foreground">Volume</span>
              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                {volume}%
              </span>
            </div>
            <BubbleSlider
              aria-label="Volume"
              min={0}
              max={100}
              step={1}
              value={volume}
              onValueChange={setVolume}
              format={(v) => `${v}%`}
            />
          </>
        )}

        {variant === "step" && (
          <>
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-foreground">Temperature</span>
              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                {temp.toFixed(1)}°C
              </span>
            </div>
            <BubbleSlider
              aria-label="Temperature"
              min={16}
              max={30}
              step={0.5}
              value={temp}
              onValueChange={setTemp}
              format={(v) => `${v.toFixed(1)}°C`}
            />
          </>
        )}

        {variant === "disabled" && (
          <>
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-muted-foreground">Locked gain</span>
              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                65%
              </span>
            </div>
            <BubbleSlider
              aria-label="Locked gain"
              min={0}
              max={100}
              defaultValue={65}
              disabled
              format={(v) => `${v}%`}
            />
          </>
        )}
      </div>
    </div>
  );
}
