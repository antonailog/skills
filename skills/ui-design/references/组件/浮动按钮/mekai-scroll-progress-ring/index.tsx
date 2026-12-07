// 来源: https://ui.mekaigames.com/components/scroll-progress-ring | 许可证: MIT (mekai-ui/mekai-ui)
// 移植改动: 将原作 theme.json 色彩变量以 mekai-scroll-progress-ring- 前缀落入局部样式文件并通过 bg-(--变量) 引用；利用组件原生 target={scrollRef} 属性自动切换为卡片内 absolute 定位。

import { useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ScrollProgressRing } from "./scroll-progress-ring";
import "./scroll-progress-ring.css";

const VARIANTS = [
  { key: "ember", label: "炽橙 + 百分比" },
  { key: "gold", label: "琥珀金 + 左侧" },
  { key: "minimal", label: "无百分比纯箭头" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const PARAGRAPHS = [
  {
    heading: "01 · Scroll-driven feedback",
    body: "Long-form essays and documentation rarely need a permanent navigation chrome. A compact progress ring stays invisible at the very top of the page, then fades in smoothly once the reader commits to scrolling past the opening threshold.",
  },
  {
    heading: "02 · Direct DOM stroke updates",
    body: "Instead of re-rendering React on every scroll frame, the SVG circle uses pathLength=1 and updates strokeDashoffset directly inside requestAnimationFrame. React state only flips twice: when crossing showAfter, and when reaching endAt.",
  },
  {
    heading: "03 · Hover preview to action",
    body: "Mid-article, the center displays tabular reading percentage. Hovering or focusing the button gracefully scales the number away and slides an upward arrow into place, signalling that you can return to the top at any moment.",
  },
  {
    heading: "04 · Morphing at the finish line",
    body: "Once the reader reaches the final 1.5% of the content (endAt = 0.985), a solid ember disc blooms from the center on a subtle overshoot curve, inverting the arrow color for high contrast as a clear back-to-top call to action.",
  },
  {
    heading: "05 · Keyboard & reduced motion",
    body: "Clicking triggers smooth scrolling unless prefers-reduced-motion is enabled. When triggered via keyboard, focus returns cleanly to the start of the scroll container so screen-reader and keyboard users are not left stranded.",
  },
];

export default function MekaiScrollProgressRingDemo() {
  const [variant, setVariant] = useState<Variant>("ember");
  const [backCount, setBackCount] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollToRatio = (ratio: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    el.scrollTo({ top: Math.round(max * ratio), behavior: "smooth" });
  };

  return (
    <div className="mekai-scroll-progress-ring-scope flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={setVariant}
          ariaLabel="样式变体"
        />
        <div className="flex items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => scrollToRatio(0)}
            className="cursor-pointer rounded-md border border-border bg-background px-2 py-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            顶部 0%
          </button>
          <button
            type="button"
            onClick={() => scrollToRatio(0.55)}
            className="cursor-pointer rounded-md border border-border bg-background px-2 py-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            中段 55%
          </button>
          <button
            type="button"
            onClick={() => scrollToRatio(1)}
            className="cursor-pointer rounded-md border border-border bg-background px-2 py-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            触底 100%
          </button>
        </div>
      </div>

      <div className="relative h-[360px] w-full overflow-hidden rounded-xl border border-(--mekai-scroll-progress-ring-ink-600) bg-(--mekai-scroll-progress-ring-ink-900) text-(--mekai-scroll-progress-ring-bone)">
        <div
          ref={scrollRef}
          className="mekai-scroll-progress-ring-thin-scroll h-full overflow-y-auto px-6 py-6"
        >
          <div className="mx-auto max-w-[46ch] space-y-6 pb-20">
            <div className="space-y-2 border-b border-white/10 pb-5">
              <p className="text-[11px] font-bold tracking-[0.22em] text-(--mekai-scroll-progress-ring-ember) uppercase">
                Mekai UI · Reading Field Notes
              </p>
              <h3 className="text-xl font-semibold tracking-tight text-(--mekai-scroll-progress-ring-bone)">
                Scroll Progress Ring
              </h3>
              <p className="text-xs text-(--mekai-scroll-progress-ring-bone-dim)">
                向下滚动查看进度环淡入与百分比变化，滚至底部观察实心回顶变形
                {backCount > 0 ? ` · 已回顶 ${backCount} 次` : ""}
              </p>
            </div>

            {PARAGRAPHS.map((p) => (
              <section key={p.heading} className="space-y-2">
                <h4 className="text-sm font-semibold text-(--mekai-scroll-progress-ring-bone)">
                  {p.heading}
                </h4>
                <p className="text-[13px] leading-6 text-(--mekai-scroll-progress-ring-bone-muted)">
                  {p.body}
                </p>
              </section>
            ))}

            <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4 text-xs text-(--mekai-scroll-progress-ring-bone-muted)">
              已到达文末 — 进度环已变形为实心高亮回顶按钮，点击即可平滑回到顶部。
            </div>
          </div>
        </div>

        <ScrollProgressRing
          key={variant}
          target={scrollRef}
          color={variant === "gold" ? "#ffc24a" : "#ff784f"}
          iconColor="#070606"
          side={variant === "gold" ? "left" : "right"}
          showPercent={variant !== "minimal"}
          size={variant === "minimal" ? 48 : 56}
          offset={20}
          onBackToTop={() => setBackCount((c) => c + 1)}
        />
      </div>
    </div>
  );
}
