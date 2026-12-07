// 来源: https://magicui.design/r/aurora-text.json | 许可证: MIT (https://github.com/magicuidesign/magicui/blob/main/LICENSE.md)
// 移植说明: 还原 Magic UI 官方 Ship beautiful 展示效果，提供三组极光色板与流动倍速切换。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { AuroraText } from "./aurora-text";

type PaletteKey = "default" | "sunset" | "ocean";

const PALETTES: readonly { key: PaletteKey; label: string }[] = [
  { key: "default", label: "默认极光" },
  { key: "sunset", label: "暖金落日" },
  { key: "ocean", label: "极地青蓝" },
];

const PALETTE_CONFIG: Record<
  PaletteKey,
  { prefix: string; highlight: string; colors: string[] }
> = {
  default: {
    prefix: "Ship ",
    highlight: "beautiful",
    colors: ["#FF0080", "#7928CA", "#0070F3", "#38bdf8"],
  },
  sunset: {
    prefix: "Build ",
    highlight: "faster",
    colors: ["#FF5F6D", "#FFC371", "#F43F5E", "#FB923C"],
  },
  ocean: {
    prefix: "Design ",
    highlight: "smarter",
    colors: ["#10B981", "#06B6D4", "#3B82F6", "#8B5CF6"],
  },
};

const SPEEDS = [0.5, 1, 2, 3] as const;

export default function MagicUiAuroraTextDemo() {
  const [palette, setPalette] = useState<PaletteKey>("default");
  const [speed, setSpeed] = useState<number>(1);
  const current = PALETTE_CONFIG[palette];

  return (
    <div className="flex w-full flex-col items-center gap-6 py-4">
      <VariantTabs items={PALETTES} value={palette} onChange={setPalette} />

      <div className="flex min-h-36 w-full flex-col items-center justify-center gap-3 rounded-xl border border-neutral-200/80 bg-white/80 px-6 py-8 dark:border-neutral-800 dark:bg-neutral-950/60">
        <h2 className="text-center text-4xl font-bold tracking-tighter text-neutral-900 sm:text-5xl dark:text-neutral-50">
          {current.prefix}
          <AuroraText colors={current.colors} speed={speed}>
            {current.highlight}
          </AuroraText>
        </h2>
        <div className="flex items-center gap-1.5">
          {current.colors.map((c) => (
            <span
              key={c}
              className="size-3 rounded-full ring-1 ring-black/10 dark:ring-white/15"
              style={{ backgroundColor: c }}
              title={c}
            />
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
        <span>流动速度</span>
        <div className="inline-flex gap-1">
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSpeed(s)}
              className={
                speed === s
                  ? "cursor-pointer rounded-md bg-neutral-900 px-2.5 py-1 font-mono text-xs font-medium text-white dark:bg-white dark:text-neutral-900"
                  : "cursor-pointer rounded-md border border-neutral-300 bg-white px-2.5 py-1 font-mono text-xs text-neutral-600 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800"
              }
            >
              {s}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
