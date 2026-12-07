// 来源: https://ui.watermelon.sh/animated-components/card-swipe | 许可证: MIT
// 移植说明: 移除 next-themes 依赖，改为监听 documentElement.classList("dark") 并提供浅色/深色/跟随页面切换；保留 Motion 速度感知拖拽、3D rotateY 过渡、Hugeicons 图标与底部进度指示点。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { CardSwipe } from "./card-swipe";

const THEMES = [
  { key: "auto", label: "跟随页面" },
  { key: "light", label: "浅色态" },
  { key: "dark", label: "深色态" },
] as const;

type ThemeChoice = (typeof THEMES)[number]["key"];

export default function WatermelonCardSwipeDemo() {
  const [themeChoice, setThemeChoice] = useState<ThemeChoice>("auto");

  return (
    <div className="flex w-full flex-col items-center gap-5 py-2">
      <VariantTabs
        items={THEMES}
        value={themeChoice}
        onChange={setThemeChoice}
      />

      <CardSwipe
        forcedTheme={themeChoice === "auto" ? undefined : themeChoice}
      />
    </div>
  );
}
