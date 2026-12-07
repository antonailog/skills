// 来源：https://kokonutui.com/docs/navigation/marking-menu ｜ 许可证：MIT（kokonut-labs/kokonutui LICENSE）
// 移植改动：保持原作 MarkingMenu 完整手势与键盘交互逻辑不变；外层增加 8 向（原作默认）与 6 向（画布工具）变体切换。

import { useState } from "react";
import {
  Brush,
  Crop,
  Eraser,
  Pipette,
  Shapes,
  Type,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  DEFAULT_MARKING_ITEMS,
  MarkingMenu,
  type MarkingMenuItem,
} from "./marking-menu";

const VARIANTS = [
  { key: "nav-8", label: "8 向导航（默认）" },
  { key: "canvas-6", label: "6 向画布工具" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

const CANVAS_ITEMS: MarkingMenuItem[] = [
  { id: "brush", label: "Brush", icon: Brush },
  { id: "shapes", label: "Shapes", icon: Shapes },
  { id: "type", label: "Type", icon: Type },
  { id: "eyedropper", label: "Picker", icon: Pipette },
  { id: "crop", label: "Crop", icon: Crop },
  { id: "eraser", label: "Eraser", icon: Eraser },
];

export default function KokonutMarkingMenuDemo() {
  const [variant, setVariant] = useState<VariantKey>("nav-8");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={setVariant}
          ariaLabel="扇区数量"
        />
        <span className="text-xs text-muted-foreground">
          按住展开 · 快划盲选 · 右键/Menu 键盘导航
        </span>
      </div>

      <MarkingMenu
        key={variant}
        items={variant === "nav-8" ? DEFAULT_MARKING_ITEMS : CANVAS_ITEMS}
      />
    </div>
  );
}
