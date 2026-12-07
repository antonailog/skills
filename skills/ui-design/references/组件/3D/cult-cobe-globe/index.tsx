// 来源：https://www.cult-ui.com/docs/components/globe (nolly-studio/cult-ui) | 许可证：MIT
// 移植改动：移除 next-themes 依赖改为监听 html.dark 与局部主题预览切换；补充 scoped --ccg-chart-* 色板变量与 ccg- 前缀 anchor id；提供预设切换与 Hero 布局演示。

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { DefaultShowcaseGlobe, MarketingHeroGlobe, type CultPresetKey } from "./globe";

type DemoMode = "default" | "hero" | "cdn" | "analytics" | "pulse";

const MODES: readonly { key: DemoMode; label: string }[] = [
  { key: "default", label: "主展台" },
  { key: "hero", label: "营销 Hero" },
  { key: "cdn", label: "CDN 预设" },
  { key: "analytics", label: "访客预设" },
  { key: "pulse", label: "暗夜脉冲" },
];

export default function CultCobeGlobeDemo() {
  const [mode, setMode] = useState<DemoMode>("default");
  const [themeMode, setThemeMode] = useState<"auto" | "light" | "dark">("auto");
  const [replayKey, setReplayKey] = useState(0);

  const themeOverride = themeMode === "auto" ? undefined : themeMode;
  const isDarkPreview = themeMode === "dark" || mode === "pulse";

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={MODES} value={mode} onChange={setMode} />
        <div className="flex items-center gap-1.5">
          {mode === "hero" && (
            <button
              type="button"
              onClick={() => setReplayKey((k) => k + 1)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
            >
              <RotateCcw className="size-3.5" />
              重放
            </button>
          )}
          <div className="inline-flex items-center gap-0.5 rounded-lg border border-neutral-200 bg-white p-0.5 text-xs dark:border-neutral-700 dark:bg-neutral-900">
            {(
              [
                ["auto", "跟随"],
                ["light", "亮色"],
                ["dark", "暗色"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setThemeMode(k)}
                className={cn(
                  "cursor-pointer rounded-md px-2 py-1 text-[11px] font-medium transition-colors",
                  themeMode === k
                    ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                    : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {mode === "hero" ? (
        <MarketingHeroGlobe key={replayKey} themeOverride={themeOverride} />
      ) : (
        <div
          className={cn(
            "relative flex w-full flex-col items-center justify-center overflow-hidden rounded-xl border px-4 py-6 transition-colors",
            isDarkPreview
              ? "border-neutral-800 bg-neutral-950"
              : "border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950",
          )}
        >
          <DefaultShowcaseGlobe
            globeSize={360}
            preset={mode as CultPresetKey}
            themeOverride={themeOverride}
            title={mode === "default" ? "CULT PRO" : mode.toUpperCase()}
          />
          <p className="mt-2 text-center text-[11px] text-neutral-500 dark:text-neutral-400">
            拖拽旋转地球并松手观察惯性滑行，切换上方亮/暗色查看主题自动重绘
          </p>
        </div>
      )}
    </div>
  );
}
