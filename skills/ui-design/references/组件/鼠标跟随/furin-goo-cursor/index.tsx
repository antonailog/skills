// 来源: https://furin.dev/components/goo-cursor/ | 许可证: MIT (https://github.com/MTVelazquez/furin/blob/main/LICENSE)
// 移植说明: 移除 global/fixed 窗口模式，保留完整 WebGL Metaball 镜面高光果冻着色器、多级弹簧拖尾链与按压回弹；默认开启 autoplay 八字巡航，移入即接管。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { GooCursor } from "./GooCursor";

const VARIANTS = [
  { key: "cobalt", label: "钴蓝果冻" },
  { key: "amber", label: "琥珀蜜糖" },
  { key: "emerald", label: "翡翠液滴" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function FurinGooCursorDemo() {
  const [variant, setVariant] = useState<Variant>("cobalt");

  const cfg =
    variant === "amber"
      ? { color: "#F59E0B", size: 17, drops: 9 }
      : variant === "emerald"
        ? { color: "#10B981", size: 14, drops: 6 }
        : { color: "#4D7CFF", size: 15, drops: 8 };

  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <span className="text-xs text-neutral-500 dark:text-neutral-400">快速划动拉出粘连水珠，按住鼠标果冻会弹大</span>
      </div>

      <GooCursor
        color={cfg.color}
        size={cfg.size}
        drops={cfg.drops}
        autoplay
        style={{ height: 340 }}
        className="rounded-2xl border border-neutral-800 bg-[#090b10] shadow-sm"
      >
        <div className="pointer-events-none flex flex-col items-center gap-2 px-6 text-center">
          <span className="font-mono text-[11px] tracking-[0.2em] text-white/35 uppercase">
            WebGL Metaball · {cfg.drops} Droplets
          </span>
          <p className="text-xl font-medium tracking-tight text-white/75">
            Drag to stretch, pause to melt.
          </p>
          <p className="text-xs text-white/40">按住可放大主液滴，松手弹性回缩</p>
        </div>
      </GooCursor>
    </div>
  );
}
