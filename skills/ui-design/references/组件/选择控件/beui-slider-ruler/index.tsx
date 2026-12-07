// 来源：https://beui.dev/r/range-slider-ruler.json（演示页 https://beui.dev/components/motion/range-slider）| 许可证：MIT（starc007/ui-components）
// 移植说明：完整保留 RulerSlider 原语及 use-slider / touch 辅助模块，仅将路径改为同目录相对导入；用 VariantTabs 展示体重小数步进（受控）、色温整数大范围（非受控）与禁用态。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { RulerSlider } from "./range-slider-ruler";

const VARIANTS = [
  { key: "weight", label: "体重标尺（0.5 kg）" },
  { key: "kelvin", label: "色温标尺（K）" },
  { key: "disabled", label: "禁用态" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

export default function BeuiSliderRulerDemo() {
  const [variant, setVariant] = useState<VariantKey>("weight");
  const [weight, setWeight] = useState(72.5);

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "weight" && (
        <div className="flex w-full max-w-md flex-col gap-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Weight · 拖拽 / 轻拂滚动，方向键微调</span>
            <div className="flex items-center gap-1">
              {[55, 72.5, 95].map((preset) => (
                <Button
                  key={preset}
                  type="button"
                  variant={weight === preset ? "secondary" : "ghost"}
                  size="xs"
                  className="h-6 px-2 text-xs tabular-nums"
                  onClick={() => setWeight(preset)}
                >
                  {preset}
                </Button>
              ))}
            </div>
          </div>

          <RulerSlider
            aria-label="Weight"
            min={40}
            max={120}
            step={0.5}
            majorEvery={10}
            unit="kg"
            value={weight}
            onValueChange={setWeight}
          />
        </div>
      )}

      {variant === "kelvin" && (
        <div className="flex w-full max-w-md flex-col gap-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Color temperature · 2700–6500 K</span>
            <span>非受控 · step 100</span>
          </div>

          <RulerSlider
            aria-label="Color temperature"
            min={2700}
            max={6500}
            step={100}
            defaultValue={4500}
            majorEvery={5}
            gap={16}
            unit="K"
          />
        </div>
      )}

      {variant === "disabled" && (
        <div className="flex w-full max-w-md flex-col gap-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Locked weight setting</span>
            <span>disabled</span>
          </div>

          <RulerSlider
            aria-label="Weight (disabled)"
            min={40}
            max={120}
            step={0.5}
            majorEvery={10}
            defaultValue={72.5}
            unit="kg"
            disabled
          />
        </div>
      )}
    </div>
  );
}
