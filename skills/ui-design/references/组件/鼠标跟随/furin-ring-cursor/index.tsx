// 来源: https://furin.dev/components/ring-cursor/ | 许可证: MIT (https://github.com/MTVelazquez/furin/blob/main/LICENSE)
// 移植说明: 移除 global/fixed 窗口监听逻辑，保留完整五弹簧物理、速度方向拉伸与可点击控件轮廓磁吸；默认开启 autoplay 巡航，移入光标即接管。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { RingCursor } from "./RingCursor";

const VARIANTS = [
  { key: "snap", label: "轮廓吸附" },
  { key: "grow", label: "自由放大" },
  { key: "bouncy", label: "高弹性光环" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function FurinRingCursorDemo() {
  const [variant, setVariant] = useState<Variant>("snap");
  const [lastClick, setLastClick] = useState<string | null>(null);

  const cfg =
    variant === "grow"
      ? { snap: false, grow: 1.9, color: "#7DD3FC", stiffness: 260, damping: 0.62 }
      : variant === "bouncy"
        ? { snap: true, grow: 1.9, color: "#C4B5FD", stiffness: 180, damping: 0.44 }
        : { snap: true, grow: 1.9, color: "#FFFFFF", stiffness: 260, damping: 0.62 };

  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <span className="text-xs text-neutral-500 dark:text-neutral-400">
          {lastClick ? `已点击：${lastClick}` : "移入体验速度拉伸与轮廓吸附"}
        </span>
      </div>

      <RingCursor
        snap={cfg.snap}
        grow={cfg.grow}
        color={cfg.color}
        stiffness={cfg.stiffness}
        damping={cfg.damping}
        autoplay
        style={{ height: 340 }}
        className="rounded-2xl border border-neutral-800 bg-[#090a0e] shadow-sm"
      >
        <div className="furin-ring-cursor__demo">
          <p className="furin-ring-cursor__titulo">
            Everything clickable
            <br />
            is recognized.
          </p>
          <div className="furin-ring-cursor__fila">
            <button
              type="button"
              onClick={() => setLastClick("Get started")}
              className="furin-ring-cursor__btn furin-ring-cursor__btn--lleno"
            >
              Get started
            </button>
            <button
              type="button"
              onClick={() => setLastClick("Documentation")}
              className="furin-ring-cursor__btn"
            >
              Documentation
            </button>
            <a
              href="#furin-ring-examples"
              className="furin-ring-cursor__enlace"
              onClick={(e) => {
                e.preventDefault();
                setLastClick("See examples");
              }}
            >
              See examples
            </a>
          </div>
        </div>
      </RingCursor>
    </div>
  );
}
