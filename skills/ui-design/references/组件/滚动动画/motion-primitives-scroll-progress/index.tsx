// 来源：https://motion-primitives.com/docs/scroll-progress ｜ 许可证：MIT（ibelick/motion-primitives 仓库 LICENSE）
// 移植改动：1) 原样保留 ScrollProgress 核心组件（scroll-progress.tsx），适配 React 19 RefObject<HTMLDivElement | null> 类型；2) 还原官网基础细条、高弹性渐变、重阻尼吸顶阅读头三种配置，绑定 560px 迷你应用框内部滚动容器，并提供 0%/50%/100% 快捷跳转验证弹簧阻尼手感。

import { useEffect, useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ScrollProgress } from "./scroll-progress";

const VARIANTS = [
  { key: "basic", label: "基础顶部细条" },
  { key: "spring", label: "高弹性渐变（Spring）" },
  { key: "reader-header", label: "吸顶阅读栏 · 重阻尼" },
] as const;

type DemoVariant = (typeof VARIANTS)[number]["key"];

const ARTICLE_SECTIONS = [
  {
    heading: "01 · GPU-Composited Scroll Feedback",
    paragraphs: [
      "A reading progress bar should never trigger layout recalculations on every scroll tick. By animating transform: scaleX from an origin-left anchor, the indicator stays strictly on the compositor thread at 60–120fps.",
      "Passing containerRef directly to useScroll scopes measurement to an individual scrollable panel rather than the global browser window, making the indicator drop-in ready for split panes, documentation drawers, and side-by-side comparisons.",
    ],
  },
  {
    heading: "02 · Spring Physics vs. Raw Scroll Position",
    paragraphs: [
      "Raw scrollYProgress mirrors discrete mouse-wheel ticks, which can look jittery on non-inertial mice. Wrapping scrollYProgress in useSpring smooths discrete wheel steps into a continuous fluid glide.",
      "Tuning stiffness, damping, and mass lets you match the brand personality: a tight default (stiffness 200, damping 50) feels editorial and crisp, while lower damping (stiffness 280, damping 18, mass 0.3) introduces an energetic elastic overshoot.",
    ],
  },
  {
    heading: "03 · Layout-Safe Attachment Inside Containers",
    paragraphs: [
      "When binding a scroll container ref in React, the child effect may run before the ancestor DOM ref is populated on the initial render. Setting layoutEffect: Boolean(containerRef?.current) ensures Motion attaches cleanly once the container is mounted.",
      "Keep the ScrollProgress bar positioned outside the scrolling content flow—pinned via absolute top-0 on the outer frame or glued to the bottom edge of a sticky header—so it remains visible throughout the entire reading session.",
    ],
  },
  {
    heading: "04 · Visual Hierarchy and Restraint",
    paragraphs: [
      "Thin 2px–4px bars communicate progress passively without stealing attention from long-form prose. Pairing the active bar with a low-contrast track helps readers judge remaining length even at 5% scroll.",
      "Try jumping between 0%, 50%, and 100% using the quick controls above to compare how each spring preset accelerates, settles, and responds to abrupt scroll jumps.",
    ],
  },
  {
    heading: "05 · Accessibility & Reduced Motion",
    paragraphs: [
      "Progress bars serve as a spatial anchor in long technical specifications, release notes, and case studies. Even when users skim quickly down to the conclusion, the continuous top bar preserves orientation inside the document.",
      "You have reached the end of the sample document—notice how the scaleX bar settles cleanly at 100% right against the right edge of the container frame.",
    ],
  },
];

export default function MotionPrimitivesScrollProgressDemo() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [variant, setVariant] = useState<DemoVariant>("basic");
  const [mounted, setMounted] = useState(false);
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handleScroll = () => {
      const max = el.scrollHeight - el.clientHeight;
      setPercent(max > 0 ? Math.round((el.scrollTop / max) * 100) : 0);
    };
    el.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => el.removeEventListener("scroll", handleScroll);
  }, [variant]);

  const scrollToRatio = (ratio: number) => {
    const el = containerRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    el.scrollTo({ top: max * ratio, behavior: "smooth" });
  };

  const handleVariantChange = (next: DemoVariant) => {
    setVariant(next);
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
    setPercent(0);
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={handleVariantChange} />
        <div className="flex items-center gap-1.5">
          <span className="mr-1 rounded-md bg-muted px-2.5 py-1 font-mono text-xs text-muted-foreground tabular-nums">
            进度 {percent}%
          </span>
          {[
            { label: "顶部 0%", ratio: 0 },
            { label: "中段 50%", ratio: 0.5 },
            { label: "触底 100%", ratio: 1 },
          ].map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={() => scrollToRatio(btn.ratio)}
              className="cursor-pointer rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        {/* 顶置进度条（Basic & Spring 模式） */}
        {variant === "basic" && (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-1 bg-zinc-200/80 dark:bg-zinc-800/80">
            {mounted && (
              <ScrollProgress
                key="basic"
                containerRef={containerRef}
                className="h-1 bg-zinc-900 dark:bg-zinc-100"
              />
            )}
          </div>
        )}

        {variant === "spring" && (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-1.5 bg-zinc-200/70 dark:bg-zinc-800/70">
            {mounted && (
              <ScrollProgress
                key="spring"
                containerRef={containerRef}
                className="h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
                springOptions={{
                  stiffness: 280,
                  damping: 18,
                  mass: 0.3,
                }}
              />
            )}
          </div>
        )}

        {variant === "reader-header" && (
          <div className="absolute inset-x-0 top-0 z-20 border-b border-border bg-background/90 backdrop-blur-md">
            <div className="mx-auto flex max-w-3xl items-center justify-between px-8 py-3">
              <div className="flex items-center gap-2.5">
                <span className="size-2 rounded-full bg-emerald-500" />
                <span className="text-sm font-semibold text-foreground">
                  Motion Primitives · Reading Progress
                </span>
              </div>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {percent}% read · damping: 32
              </span>
            </div>
            <div className="relative h-1 w-full bg-muted">
              {mounted && (
                <ScrollProgress
                  key="reader-header"
                  containerRef={containerRef}
                  className="h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500"
                  springOptions={{
                    stiffness: 120,
                    damping: 32,
                    mass: 0.8,
                  }}
                />
              )}
            </div>
          </div>
        )}

        <div
          ref={containerRef}
          className={`h-full w-full overflow-y-auto px-8 pb-16 ${
            variant === "reader-header" ? "pt-20" : "pt-10"
          }`}
        >
          <article className="mx-auto max-w-3xl space-y-10">
            <header className="border-b border-border pb-6">
              <p className="font-mono text-xs text-muted-foreground">
                containerRef ·{" "}
                {variant === "basic"
                  ? "stiffness: 200, damping: 50"
                  : variant === "spring"
                    ? "stiffness: 280, damping: 18, mass: 0.3"
                    : "stiffness: 120, damping: 32, mass: 0.8"}
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
                Container-Scoped Spring Scroll Progress
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                在下方长文区域滚动，观察顶部弹性进度条随阅读进度平滑推进与回弹。
              </p>
            </header>

            {ARTICLE_SECTIONS.map((sec) => (
              <section key={sec.heading} className="space-y-3">
                <h3 className="text-lg font-semibold tracking-tight text-foreground">
                  {sec.heading}
                </h3>
                {sec.paragraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className="text-sm leading-7 text-muted-foreground"
                  >
                    {p}
                  </p>
                ))}
              </section>
            ))}
          </article>
        </div>
      </div>
    </div>
  );
}
