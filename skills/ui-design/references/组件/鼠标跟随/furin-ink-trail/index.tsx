// 来源: https://furin.dev/components/ink-trail/ | 许可证: MIT（https://github.com/MTVelazquez/furin/blob/main/LICENSE）
// 移植说明: 原样保留 InkTrail.tsx 的 WebGL 湿墨光泽、纸面接触阴影与纤维化干燥着色器及 InkTrail.css；外层配宣纸浅底还原湿墨与纸影质感，用 VariantTabs 切换墨色与手绘模式。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { InkTrail } from "./InkTrail";

const VARIANTS = [
  { key: "indigo", label: "宣纸靛墨（自动行笔）" },
  { key: "vermilion", label: "朱砂印泥" },
  { key: "manual", label: "仅手绘模式" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const PRESETS: Record<
  Variant,
  { color: string; sheen: string; size: number; lifetime: number; autoplay: boolean; paper: string }
> = {
  indigo: {
    color: "#12162B",
    sheen: "#9DB4FF",
    size: 1.15,
    lifetime: 2.2,
    autoplay: true,
    paper: "bg-[#f6f4ee]",
  },
  vermilion: {
    color: "#8B1E1E",
    sheen: "#FFAB91",
    size: 1.15,
    lifetime: 2.2,
    autoplay: true,
    paper: "bg-[#f8f5ee]",
  },
  manual: {
    color: "#14161F",
    sheen: "#A5B4FC",
    size: 1.1,
    lifetime: 2.4,
    autoplay: false,
    paper: "bg-[#f6f4ee]",
  },
};

export default function FurinInkTrailDemo() {
  const [variant, setVariant] = useState<Variant>("indigo");
  const cfg = PRESETS[variant];

  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <span className="text-xs text-neutral-500 dark:text-neutral-400">
          慢笔粗重晕染、疾笔纤细飞溅，收尾呈纸纤维状干涸
        </span>
      </div>

      <div
        className={`h-[340px] w-full overflow-hidden rounded-2xl border border-neutral-300/80 shadow-sm dark:border-neutral-700 ${cfg.paper}`}
      >
        <InkTrail
          key={variant}
          color={cfg.color}
          sheen={cfg.sheen}
          size={cfg.size}
          lifetime={cfg.lifetime}
          autoplay={cfg.autoplay}
          className="h-full w-full"
        >
          <div className="pointer-events-none select-none text-center">
            <p className="font-serif text-3xl tracking-tight text-neutral-800/35">
              Ink &amp; Paper
            </p>
            <p className="mt-1.5 font-mono text-[11px] tracking-[0.16em] text-neutral-500/70 uppercase">
              {cfg.autoplay
                ? "MOVE CURSOR TO WRITE · 滑动光标接管笔锋"
                : "DRAW WITH POINTER · 滑动光标落墨"}
            </p>
          </div>
        </InkTrail>
      </div>
    </div>
  );
}
