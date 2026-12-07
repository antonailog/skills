// 来源: https://ui.minidev.pro/docs/back-to-top | 许可证: MIT (amankaushik481/minidev-ui)
// 移植改动: 将 MiniDev UI 样式变量（raised/border/fg/accent/shadow-overlay/ease-hairline/ease-exit）以 minidev-back-to-top- 前缀落入局部 CSS 并用括号变量引用；按官方示例传入 target={panelRef} 与 className="absolute" 关在卡片内。

import { useEffect, useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { BackToTop } from "./back-to-top";
import "./back-to-top.css";

const VARIANTS = [
  { key: "near", label: "阈值 100px（快速出现）" },
  { key: "far", label: "阈值 360px（长文延迟）" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const CHANGELOG = [
  {
    version: "v2.4.0",
    date: "2026-11-12",
    title: "Accessible focus restoration",
    notes: "Clicking BackToTop smoothly scrolls the target container to y=0 and programmatically moves keyboard focus back to the leading heading so screen-reader and Tab users resume from the top.",
  },
  {
    version: "v2.3.2",
    date: "2026-10-28",
    title: "SVG stroke progress ring",
    notes: "A 2px SVG ring surrounds the 44px circular button and updates strokeDashoffset proportionally as you read through long documentation or changelogs.",
  },
  {
    version: "v2.3.0",
    date: "2026-10-09",
    title: "Scoped container target support",
    notes: "Pass a RefObject via the target prop to monitor an inner scrolling panel instead of window, paired with className=\"absolute\" to anchor inside cards or split panes.",
  },
  {
    version: "v2.2.1",
    date: "2026-09-21",
    title: "Hidden out of tab order",
    notes: "While scrollTop stays at or below the threshold, the button sets aria-hidden, tabIndex=-1, and pointer-events-none so keyboard users never tab onto an invisible control.",
  },
  {
    version: "v2.2.0",
    date: "2026-09-04",
    title: "Prefers reduced motion",
    notes: "Checks window.matchMedia(\"(prefers-reduced-motion: reduce)\") on click and automatically switches from smooth scroll to instant jump when reduced motion is active.",
  },
];

export default function MinidevBackToTopDemo() {
  const [variant, setVariant] = useState<Variant>("near");
  const [scrollTop, setScrollTop] = useState(0);
  const [focusHit, setFocusHit] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const threshold = variant === "near" ? 100 : 360;

  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    const onScroll = () => setScrollTop(Math.round(el.scrollTop));
    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToPos = (ratio: number) => {
    const el = panelRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    el.scrollTo({ top: Math.round(max * ratio), behavior: "smooth" });
  };

  return (
    <div className="minidev-back-to-top-scope flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={setVariant}
          ariaLabel="出现阈值"
        />
        <div className="flex items-center gap-1.5 text-xs">
          <span className="rounded-md bg-muted px-2 py-1 font-mono text-[11px] text-muted-foreground tabular-nums">
            scrollTop: {scrollTop}px / {threshold}px
          </span>
          <button
            type="button"
            onClick={() => scrollToPos(0.55)}
            className="cursor-pointer rounded-md border border-border bg-background px-2 py-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            滚到中段
          </button>
          <button
            type="button"
            onClick={() => scrollToPos(1)}
            className="cursor-pointer rounded-md border border-border bg-background px-2 py-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            滚到底部
          </button>
        </div>
      </div>

      <div className="relative h-[340px] w-full overflow-hidden rounded-xl border border-(--minidev-back-to-top-border) bg-(--minidev-back-to-top-bg) text-(--minidev-back-to-top-fg)">
        <div ref={panelRef} className="h-full overflow-y-auto px-6 py-5">
          <div className="mx-auto max-w-[52ch] space-y-6 pb-16">
            <div className="border-b border-(--minidev-back-to-top-border) pb-4">
              <h2
                onFocus={() => setFocusHit(true)}
                onBlur={() => setFocusHit(false)}
                className="inline-block rounded-sm text-lg font-semibold tracking-tight outline-none focus:ring-2 focus:ring-(--minidev-back-to-top-accent) focus:ring-offset-2 focus:ring-offset-(--minidev-back-to-top-bg)"
              >
                Release Changelog
              </h2>
              <p className="mt-1 text-xs text-(--minidev-back-to-top-fg-muted)">
                向下滚动超过 {threshold}px 后右下角浮现进度描边回顶钮，点击回顶时焦点自动归位至本标题
                {focusHit ? "（当前已聚焦）" : ""}
              </p>
            </div>

            {CHANGELOG.map((entry) => (
              <article
                key={entry.version}
                className="space-y-1.5 border-b border-(--minidev-back-to-top-border)/70 pb-5 last:border-b-0"
              >
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded-full bg-(--minidev-back-to-top-sunken) px-2 py-0.5 font-mono font-medium text-(--minidev-back-to-top-fg)">
                    {entry.version}
                  </span>
                  <span className="text-(--minidev-back-to-top-fg-muted) tabular-nums">
                    {entry.date}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-(--minidev-back-to-top-fg)">
                  {entry.title}
                </h3>
                <p className="text-[13px] leading-6 text-(--minidev-back-to-top-fg-muted)">
                  {entry.notes}
                </p>
              </article>
            ))}
          </div>
        </div>

        <BackToTop
          threshold={threshold}
          target={panelRef}
          className="absolute"
        />
      </div>
    </div>
  );
}
