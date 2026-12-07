// 来源: https://furin.dev/components/marquee/ | 许可证: MIT (MTVelazquez/furin)
// 移植说明: CSS 类名与变量统一加 furin-inertia-marquee 前缀；保留原暗色画布、实心+描边交替行与 rAF 惯性轻推引擎，提供预设切换验证不同参数

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Marquee } from "./marquee";

const VARIANTS = [
  { key: "default", label: "双行惯性（默认）" },
  { key: "triple", label: "三行交替" },
  { key: "brake", label: "悬停刹停" },
  { key: "cards", label: "自定义卡片" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

const CARD_ITEMS = [
  { tag: "01", title: "Inertia Push", desc: "Cursor velocity injects momentum" },
  { tag: "02", title: "Exponential Brake", desc: "Smooth hover deceleration curve" },
  { tag: "03", title: "Zero Jump Seam", desc: "ResizeObserver copy auto-fill" },
  { tag: "04", title: "Keyboard Focus", desc: "Focus-within pauses every track" },
  { tag: "05", title: "Offscreen Sleep", desc: "IntersectionObserver pauses rAF" },
].map((card) => (
  <div
    key={card.tag}
    className="flex w-52 flex-col gap-1 rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3 text-left"
  >
    <span className="font-mono text-[11px] text-indigo-300">{card.tag}</span>
    <span className="text-sm font-semibold text-white">{card.title}</span>
    <span className="text-xs text-white/55">{card.desc}</span>
  </div>
));

export default function FurinInertiaMarqueeDemo() {
  const [variant, setVariant] = useState<VariantKey>("default");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <span className="text-xs text-muted-foreground">
          移入减速 · 横扫光标惯性轻推 · 聚焦暂停
        </span>
      </div>

      <div className="relative w-full overflow-hidden rounded-xl border border-neutral-800 bg-[#09090b] px-2 py-8">
        {variant === "default" && (
          <Marquee
            rows={2}
            speed={70}
            hoverSpeed={0.14}
            push={0.6}
            gap={36}
            fade
          />
        )}
        {variant === "triple" && (
          <Marquee
            rows={3}
            speed={82}
            hoverSpeed={0.12}
            push={0.85}
            gap={32}
            fade
          />
        )}
        {variant === "brake" && (
          <Marquee
            rows={2}
            speed={75}
            hoverSpeed={0}
            push={0.35}
            gap={36}
            fade
          />
        )}
        {variant === "cards" && (
          <Marquee
            items={CARD_ITEMS}
            rows={2}
            speed={58}
            hoverSpeed={0.1}
            push={0.5}
            gap={14}
            fade
            className="furin-inertia-marquee--cards"
          />
        )}
      </div>
    </div>
  );
}
