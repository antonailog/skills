// 来源：https://smoothui.dev/docs/components/ai-citation （educlopez/smoothui，MIT）
// 移植：ai-citation.tsx 原样保留（基于 motion/react 弹簧从胶囊底部原点展开、120ms 关闭宽限、Esc 关闭、useReducedMotion 回退）。
// Demo：顶部 VariantTabs 切换数字编号（1/2/3）与短标签（React/MDN/W3C），演示自定义品牌 SVG favicon 与无 favicon 时的 Globe 回退。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import AICitation from "./ai-citation";

const VARIANTS = [
  { key: "number", label: "数字编号" },
  { key: "label", label: "短标签" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

function ReactMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="2.2" />
      <ellipse
        cx="12"
        cy="12"
        rx="9.5"
        ry="3.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <ellipse
        cx="12"
        cy="12"
        rx="9.5"
        ry="3.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        transform="rotate(60 12 12)"
      />
      <ellipse
        cx="12"
        cy="12"
        rx="9.5"
        ry="3.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        transform="rotate(120 12 12)"
      />
    </svg>
  );
}

function MdnMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 18V6h3.2l4.8 7.4L16.8 6H20v12h-3V10.8L12.7 17h-1.4L7 10.8V18H4z" />
    </svg>
  );
}

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("number");

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4 pt-20 pb-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="w-full rounded-xl border border-border/60 bg-background p-6 shadow-xs">
        <p className="text-sm leading-7 text-foreground/90">
          Origin-aware popovers scale up from the marker itself so the eye never
          loses its place in the sentence
          <AICitation
            className="mx-0.5"
            description="Animating transform and opacity from the trigger origin keeps spatial continuity without triggering layout recalculation."
            favicon={<ReactMark />}
            label={variant === "number" ? 1 : "React"}
            title="Concurrent Transitions & Layout Continuity"
            url="https://react.dev/reference/react/useTransition"
          />
          . Keeping a short close grace period lets the pointer cross the gap
          into the preview card
          <AICitation
            className="mx-0.5"
            description="Using prefers-reduced-motion swaps spring travel for an instant opacity change so keyboard and motion-sensitive users stay comfortable."
            favicon={<MdnMark />}
            label={variant === "number" ? 2 : "MDN"}
            title="prefers-reduced-motion — CSS Media Feature"
            url="https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion"
          />
          , while Escape dismissal ensures full keyboard reachability
          <AICitation
            className="mx-0.5"
            description="WAI-ARIA Authoring Practices recommend allowing Escape to dismiss non-modal disclosures without moving focus away from the trigger."
            label={variant === "number" ? 3 : "W3C"}
            title="Disclosure & Non-Modal Preview Pattern"
            url="https://www.w3.org/WAI/ARIA/apg/patterns/"
          />
          .
        </p>
      </div>
    </div>
  );
}
