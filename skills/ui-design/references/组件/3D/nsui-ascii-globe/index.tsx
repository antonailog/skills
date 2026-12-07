// 来源：https://design.helpmarq.com/components/ascii-globe-spin (nikolas-sapa/ns-ui) | 许可证：MIT
// 移植改动：完整保留零 WebGL 等宽字符地球核心算法（大陆轮廓、昼夜晨昏线、光标经纬度 HUD 读数与惯性拖拽）；补充 ResizeObserver 与网格密度/终端风格切换变体。

import { useState, type CSSProperties } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { MeridianSpin } from "./ascii-globe-spin";

type StyleVariant = "standard" | "dense" | "phosphor";

const VARIANTS: readonly { key: StyleVariant; label: string }[] = [
  { key: "standard", label: "标准网格 (13px)" },
  { key: "dense", label: "高密度 (10px)" },
  { key: "phosphor", label: "绿磷终端" },
];

export default function NsuiAsciiGlobeDemo() {
  const [variant, setVariant] = useState<StyleVariant>("standard");

  const isPhosphor = variant === "phosphor";
  const cellSize = variant === "dense" ? 10 : 13;

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div
        className={cn(
          "relative h-[380px] w-full overflow-hidden rounded-xl border p-3 transition-colors",
          isPhosphor
            ? "border-emerald-900/70 bg-[#040d08]"
            : "border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950",
        )}
        style={
          {
            "--nsui-ascii-muted": isPhosphor ? "#15803d" : "#9ca3af",
          } as CSSProperties
        }
      >
        <MeridianSpin
          key={variant}
          cellSize={cellSize}
          mutedColor={isPhosphor ? "#22c55e" : undefined}
          className={cn(isPhosphor ? "!text-emerald-400" : "text-neutral-900 dark:text-neutral-100")}
        />
      </div>

      <p className="text-center text-xs text-neutral-500 dark:text-neutral-400">
        纯 Canvas 字符渲染（零 WebGL）· 悬停地球表面查看顶部实时经纬度，拖拽可甩动旋转
      </p>
    </div>
  );
}
