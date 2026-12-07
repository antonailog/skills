// 来源: https://bencho.dev/blocks/dock | 许可证: MIT（Bencho 免费开源块；品牌名与山羊标不在 MIT 许可内）
// 移植说明: 原样保留 GlassDock.tsx 的余弦衰减放大、滑动胶囊标签与触控捕获逻辑；CSS 类名与 token 变量统一加 bencho-dock- 前缀并限定在组件容器内，支持玻璃态与纯平态切换。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { GlassDock } from "./GlassDock";

const VARIANTS = [
  { key: "glass", label: "玻璃态 Glass" },
  { key: "expressive", label: "强放大 Expressive" },
  { key: "flat", label: "纯平态 Flat" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function BenchoDockDemo() {
  const [variant, setVariant] = useState<Variant>("glass");

  const isFlat = variant === "flat";
  const dockProps =
    variant === "expressive"
      ? { magnify: 1.56, spread: 2, lift: 14, labels: true }
      : { magnify: 1.32, spread: 2, lift: 8, labels: true };

  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <span className="text-xs text-neutral-500 dark:text-neutral-400">
          横向扫过图标观察波浪放大，点击切换运行圆点
        </span>
      </div>

      <div
        className={`bencho-dock-root relative flex h-[280px] w-full flex-col items-center justify-end overflow-hidden rounded-2xl border border-border pb-10 shadow-sm transition-colors ${
          isFlat
            ? "bg-[#f4f4f2] dark:bg-[#111214]"
            : "bg-gradient-to-br from-[#e7eefc] via-[#f5ecf8] to-[#fceee3] dark:from-[#161c2e] dark:via-[#211829] dark:to-[#281d18]"
        }`}
        data-surface={isFlat ? "flat" : "glass"}
        data-stroke={isFlat ? "on" : undefined}
      >
        {!isFlat && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
          >
            <div className="absolute -top-12 left-10 h-44 w-44 rounded-full bg-sky-300/45 blur-3xl dark:bg-sky-500/20" />
            <div className="absolute top-6 right-12 h-48 w-48 rounded-full bg-rose-300/40 blur-3xl dark:bg-fuchsia-500/20" />
            <div className="absolute -bottom-10 left-1/2 h-36 w-72 -translate-x-1/2 rounded-full bg-amber-200/50 blur-3xl dark:bg-indigo-500/25" />
          </div>
        )}

        <div className="pointer-events-none absolute top-5 left-5 flex items-center gap-2 font-mono text-[11px] tracking-wider text-neutral-500/80 uppercase dark:text-neutral-400/80">
          <span>{isFlat ? "Flat Surface" : "Frosted Glass"}</span>
          <span>·</span>
          <span>
            {variant === "expressive" ? "1.56× / Lift 14" : "1.32× / Lift 8"}
          </span>
        </div>

        <GlassDock {...dockProps} />
      </div>
    </div>
  );
}
