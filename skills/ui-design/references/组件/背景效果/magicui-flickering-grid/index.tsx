// 来源：https://magicui.design/docs/components/flickering-grid | 许可证：MIT（magicuidesign/magicui）
// 移植说明：完整保留原作 Canvas 2D 呼吸方格与 ResizeObserver/IntersectionObserver；首帧 resize 后立即绘制并钳制 deltaTime；提供原作的默认、径向渐隐与暗色矩阵三种变体。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { FlickeringGrid } from "./flickering-grid";

const VARIANTS = [
  {
    key: "default",
    label: "默认点阵",
    squareSize: 4,
    gridGap: 6,
    color: "#6B7280",
    maxOpacity: 0.5,
    flickerChance: 0.1,
    masked: false,
    darkSurface: false,
  },
  {
    key: "radial-mask",
    label: "径向渐隐（官网示例）",
    squareSize: 4,
    gridGap: 6,
    color: "#60A5FA",
    maxOpacity: 0.5,
    flickerChance: 0.1,
    masked: true,
    darkSurface: false,
  },
  {
    key: "dense-dark",
    label: "暗色高密度",
    squareSize: 3,
    gridGap: 5,
    color: "#34D399",
    maxOpacity: 0.45,
    flickerChance: 0.3,
    masked: true,
    darkSurface: true,
  },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

export default function MagicuiFlickeringGridDemo() {
  const [variantKey, setVariantKey] = useState<VariantKey>("default");
  const v = VARIANTS.find((item) => item.key === variantKey) ?? VARIANTS[0];

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs
        items={VARIANTS.map(({ key, label }) => ({ key, label }))}
        value={variantKey}
        onChange={setVariantKey}
      />

      <div
        className={
          v.darkSurface
            ? "relative h-[380px] w-full overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 shadow-sm"
            : "relative h-[380px] w-full overflow-hidden rounded-xl border border-neutral-200 bg-background shadow-sm dark:border-neutral-800"
        }
      >
        <FlickeringGrid
          key={variantKey}
          className={
            v.masked
              ? "absolute inset-0 z-0 size-full [mask-image:radial-gradient(260px_circle_at_center,white,transparent)]"
              : "absolute inset-0 z-0 size-full"
          }
          squareSize={v.squareSize}
          gridGap={v.gridGap}
          color={v.color}
          maxOpacity={v.maxOpacity}
          flickerChance={v.flickerChance}
        />

        <div className="pointer-events-none relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
          <span
            className={
              v.darkSurface
                ? "rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-300"
                : "rounded-full border border-neutral-200 bg-white/80 px-3 py-1 text-[11px] font-medium text-neutral-600 backdrop-blur-sm dark:border-neutral-700 dark:bg-neutral-900/80 dark:text-neutral-300"
            }
          >
            squareSize={v.squareSize} · gridGap={v.gridGap} · chance={v.flickerChance}
          </span>
          <h4
            className={
              v.darkSurface
                ? "mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl"
                : "mt-3 text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl dark:text-white"
            }
          >
            Flickering Grid
          </h4>
          <p
            className={
              v.darkSurface
                ? "mt-1.5 max-w-sm text-sm text-neutral-400"
                : "mt-1.5 max-w-sm text-sm text-neutral-600 dark:text-neutral-400"
            }
          >
            低概率随机明暗呼吸的 Canvas 点阵底纹，不抢前景文字
          </p>
        </div>
      </div>
    </div>
  );
}
