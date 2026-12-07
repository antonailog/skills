// 来源：https://kokonutui.com/docs/cards/card-flip（https://kokonutui.com/r/card-flip.json），许可证：MIT（kokonut-labs/kokonutui）
// 移植说明：完整保留原作 7 层实体厚度切片、弹簧惯性甩翻、扫光与地面投影；增加 VariantTabs 切换水平（Y 轴）/ 垂直（X 轴）翻面与受控翻面按钮。

import { useState } from "react";
import { RotateCw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import CardFlip from "./card-flip";

const AXES = [
  { key: "y", label: "水平翻转 (Y 轴)" },
  { key: "x", label: "垂直翻转 (X 轴)" },
] as const;

type AxisKey = (typeof AXES)[number]["key"];

export default function Kokonut3dCardFlipDemo() {
  const [axis, setAxis] = useState<AxisKey>("y");
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <VariantTabs items={AXES} value={axis} onChange={setAxis} />
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-[13px] font-medium text-neutral-700 shadow-sm transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
        >
          <RotateCw className="size-3.5" />
          {flipped ? "翻回正面" : "翻到背面"}
        </button>
      </div>

      <div className="pt-2 pb-10">
        <CardFlip axis={axis} flipped={flipped} onFlippedChange={setFlipped} />
      </div>

      <p className="text-xs text-muted-foreground">点击、拖拽任意角度端详厚度，或轻甩体验惯性多圈旋转</p>
    </div>
  );
}
