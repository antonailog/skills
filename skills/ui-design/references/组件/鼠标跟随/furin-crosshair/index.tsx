// 来源: https://furin.dev/components/crosshair/ | 许可证: MIT (https://github.com/MTVelazquez/furin/blob/main/LICENSE)
// 移植说明: 原样保留全幅中心镂空十字标线、8px/40px 边缘工程刻度尺、按压收紧准星与自动避边等宽坐标读数；默认开启 autoplay 巡航，移入即接管。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Crosshair } from "./Crosshair";

const VARIANTS = [
  { key: "px", label: "像素坐标 (PX)" },
  { key: "percent", label: "百分比 (%)" },
  { key: "minimal", label: "极简无刻度" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function FurinCrosshairDemo() {
  const [variant, setVariant] = useState<Variant>("px");

  const cfg =
    variant === "percent"
      ? { color: "#34D399", gap: 22, ruler: true, percent: true }
      : variant === "minimal"
        ? { color: "#FBBF24", gap: 14, ruler: false, percent: false }
        : { color: "#7DD3FC", gap: 18, ruler: true, percent: false };

  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <span className="text-xs text-neutral-500 dark:text-neutral-400">移入读取实时 X/Y 坐标，按住鼠标收紧中心准星</span>
      </div>

      <Crosshair
        color={cfg.color}
        gap={cfg.gap}
        ruler={cfg.ruler}
        percent={cfg.percent}
        showCoords
        autoplay
        style={{ height: 340 }}
        className="rounded-2xl border border-neutral-800 bg-[#080c12] shadow-sm"
      >
        <div
          className="pointer-events-none relative flex h-full w-full items-center justify-center"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        >
          <div className="flex flex-col items-center gap-1.5 text-center">
            <span className="furin-crosshair__pista">Aim with your cursor</span>
            <span className="font-mono text-[10px] tracking-[0.12em] text-white/25 uppercase">
              {cfg.percent ? "Normalized 000.0% — 100.0%" : "Drafting Grid · 8px / 40px Ticks"}
            </span>
          </div>
        </div>
      </Crosshair>
    </div>
  );
}
