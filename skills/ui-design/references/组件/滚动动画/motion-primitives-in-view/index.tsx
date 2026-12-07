// 来源：https://motion-primitives.com/docs/in-view ｜ 许可证：MIT（ibelick/motion-primitives 仓库 LICENSE）
// 移植改动：1) 保留原作 InView 包装器（in-view.tsx）并收紧 React 19 + TS 类型；2) 还原官网「模糊浮现 / 交错网格 / 边距触发与 once」三组典型示例，通过 viewOptions={{ root: scrollRef }} 绑定迷你应用框滚动容器；3) 图片网格改用内置渐变图形卡片替代外部图床，确保离线单文件稳定渲染。

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowDown, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { InView } from "./in-view";

const VARIANTS = [
  { key: "blur-fade", label: "基础模糊浮现" },
  { key: "stagger-grid", label: "交错网格入场" },
  { key: "margin-once", label: "自定义边距 · 对比 once" },
] as const;

type DemoVariant = (typeof VARIANTS)[number]["key"];

const GRID_CARDS = [
  {
    title: "Alpine Mist",
    tag: "01 · Landscape",
    gradient: "from-slate-800 via-sky-900 to-cyan-700",
    aspect: "h-44",
    accent: "rgba(186, 230, 253, 0.35)",
  },
  {
    title: "Terracotta Noon",
    tag: "02 · Architecture",
    gradient: "from-amber-700 via-orange-600 to-rose-500",
    aspect: "h-56",
    accent: "rgba(254, 215, 170, 0.4)",
  },
  {
    title: "Botanical Study",
    tag: "03 · Nature",
    gradient: "from-emerald-900 via-teal-700 to-lime-600",
    aspect: "h-48",
    accent: "rgba(167, 243, 208, 0.35)",
  },
  {
    title: "Twilight Glass",
    tag: "04 · Minimal",
    gradient: "from-indigo-900 via-violet-800 to-fuchsia-600",
    aspect: "h-52",
    accent: "rgba(221, 214, 254, 0.35)",
  },
  {
    title: "Quiet Concrete",
    tag: "05 · Interior",
    gradient: "from-zinc-800 via-neutral-700 to-stone-500",
    aspect: "h-44",
    accent: "rgba(228, 228, 231, 0.3)",
  },
  {
    title: "Coastal Horizon",
    tag: "06 · Horizon",
    gradient: "from-blue-900 via-cyan-700 to-teal-400",
    aspect: "h-56",
    accent: "rgba(165, 243, 252, 0.38)",
  },
  {
    title: "Amber Dusk",
    tag: "07 · Light",
    gradient: "from-rose-900 via-pink-700 to-amber-500",
    aspect: "h-48",
    accent: "rgba(253, 186, 116, 0.35)",
  },
  {
    title: "Nordic Pine",
    tag: "08 · Forest",
    gradient: "from-green-950 via-emerald-800 to-teal-600",
    aspect: "h-44",
    accent: "rgba(110, 231, 183, 0.3)",
  },
  {
    title: "Cobalt Geometry",
    tag: "09 · Form",
    gradient: "from-blue-950 via-indigo-700 to-sky-500",
    aspect: "h-52",
    accent: "rgba(147, 197, 253, 0.38)",
  },
];

const EDITORIAL_BLOCKS = [
  {
    eyebrow: "Motion Primitives",
    title: "Crafted for smooth viewport choreography",
    body: "Wrap any element in <InView> and pass standard Motion variants, transition curves, and IntersectionObserver options. Elements animate cleanly as they enter the scroll container.",
  },
  {
    eyebrow: "Blur & Lift",
    title: "Subtle blur-to-sharp transitions without layout shift",
    body: "Combining vertical translation with Gaussian blur softens entrance timing, giving long-form editorial pages and product showcases an unhurried, tactile cadence.",
  },
  {
    eyebrow: "Container Scoped",
    title: "Works inside nested scroll areas with zero global listeners",
    body: "Pass viewOptions={{ root: containerRef }} directly to useInView so nested panels, split views, and drawers trigger reveals based on their own scroll viewport.",
  },
];

export default function MotionPrimitivesInViewDemo() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [variant, setVariant] = useState<DemoVariant>("blur-fade");
  const [replayKey, setReplayKey] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleVariantChange = (next: DemoVariant) => {
    setVariant(next);
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    setReplayKey((k) => k + 1);
  };

  const handleReplay = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: "instant" });
    }
    setReplayKey((k) => k + 1);
  };

  const handleScrollDown = () => {
    const el = scrollRef.current;
    if (!el) return;
    const maxTop = el.scrollHeight - el.clientHeight;
    const target = el.scrollTop >= maxTop - 24 ? 0 : Math.min(maxTop, el.scrollTop + 360);
    el.scrollTo({ top: target, behavior: "smooth" });
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={handleVariantChange} />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleScrollDown}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <ArrowDown className="size-3.5" />
            向下滚动
          </button>
          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <RotateCcw className="size-3.5" />
            回顶重放
          </button>
        </div>
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <div ref={scrollRef} className="h-full w-full overflow-y-auto">
          {mounted && variant === "blur-fade" && (
            <div key={`blur-${replayKey}`} className="mx-auto max-w-2xl px-8 pb-32">
              <div className="flex h-[320px] flex-col items-center justify-center text-center">
                <span className="mb-3 rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground">
                  InView · Basic Blur Reveal
                </span>
                <p className="text-sm text-muted-foreground">向下滚动查看区块淡入与去模糊浮现</p>
                <ArrowDown className="mt-3 size-4 animate-bounce text-muted-foreground/70" />
              </div>

              <div className="space-y-28">
                {EDITORIAL_BLOCKS.map((block) => (
                  <InView
                    key={block.title}
                    variants={{
                      hidden: { opacity: 0, y: 80, filter: "blur(6px)" },
                      visible: { opacity: 1, y: 0, filter: "blur(0px)" },
                    }}
                    viewOptions={{ root: scrollRef, margin: "0px 0px -80px 0px" }}
                    transition={{ duration: 0.45, ease: "easeInOut" }}
                  >
                    <div className="rounded-2xl border border-border/80 bg-card p-8 shadow-sm">
                      <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                        {block.eyebrow}
                      </p>
                      <h3 className="mt-2 text-2xl font-semibold tracking-tight text-card-foreground">
                        {block.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                        {block.body}
                      </p>
                    </div>
                  </InView>
                ))}
              </div>
            </div>
          )}

          {mounted && variant === "stagger-grid" && (
            <div key={`grid-${replayKey}`} className="mx-auto max-w-4xl px-8 pb-24">
              <div className="flex h-[240px] flex-col items-center justify-center text-center">
                <span className="mb-3 rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground">
                  InView · Staggered Grid (staggerChildren: 0.09)
                </span>
                <p className="text-sm text-muted-foreground">向下滚动触发卡片网格交错去模糊入场</p>
                <ArrowDown className="mt-3 size-4 animate-bounce text-muted-foreground/70" />
              </div>

              <InView
                viewOptions={{ root: scrollRef, margin: "0px 0px -60px 0px" }}
                variants={{
                  hidden: { opacity: 0 },
                  visible: {
                    opacity: 1,
                    transition: {
                      staggerChildren: 0.09,
                    },
                  },
                }}
              >
                <div className="columns-1 gap-4 sm:columns-2 md:columns-3">
                  {GRID_CARDS.map((card) => (
                    <motion.div
                      key={card.title}
                      variants={{
                        hidden: { opacity: 0, scale: 0.85, filter: "blur(10px)" },
                        visible: { opacity: 1, scale: 1, filter: "blur(0px)" },
                      }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                      className="mb-4 break-inside-avoid"
                    >
                      <div
                        className={`relative flex ${card.aspect} flex-col justify-between overflow-hidden rounded-xl bg-gradient-to-br ${card.gradient} p-4 text-white shadow-sm`}
                      >
                        <div
                          className="pointer-events-none absolute -top-10 -right-10 size-36 rounded-full blur-2xl"
                          style={{ background: card.accent }}
                        />
                        <span className="relative text-[11px] font-medium tracking-wide text-white/75">
                          {card.tag}
                        </span>
                        <div className="relative">
                          <div className="text-base font-semibold tracking-tight">
                            {card.title}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </InView>
            </div>
          )}

          {mounted && variant === "margin-once" && (
            <div key={`once-${replayKey}`} className="mx-auto max-w-4xl px-8 pb-32">
              <div className="flex h-[260px] flex-col items-center justify-center text-center">
                <span className="mb-3 rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground">
                  viewOptions margin: 0px 0px -120px 0px
                </span>
                <p className="text-sm text-muted-foreground">
                  左侧 once=&#123;true&#125; 出现后锁定可见；右侧 once=&#123;false&#125; 滚出视口即恢复隐藏，反复上下滚动可对比
                </p>
                <ArrowDown className="mt-3 size-4 animate-bounce text-muted-foreground/70" />
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {[1, 2, 3].map((idx) => (
                  <div key={idx} className="contents">
                    <InView
                      once
                      viewOptions={{ root: scrollRef, margin: "0px 0px -120px 0px" }}
                      variants={{
                        hidden: { opacity: 0, x: -36, filter: "blur(4px)" },
                        visible: { opacity: 1, x: 0, filter: "blur(0px)" },
                      }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                    >
                      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-6">
                        <div className="flex items-center justify-between">
                          <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-xs text-emerald-700 dark:text-emerald-300">
                            once=&#123;true&#125;
                          </span>
                          <span className="font-mono text-xs text-muted-foreground">
                            0{idx}
                          </span>
                        </div>
                        <h4 className="mt-3 text-base font-semibold text-foreground">
                          单次锁定显示 · 区块 {idx}
                        </h4>
                        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                          首次进入触发线后固定为 visible，再次向上或向下滚出视口不会退回 hidden。
                        </p>
                      </div>
                    </InView>

                    <InView
                      once={false}
                      viewOptions={{ root: scrollRef, margin: "0px 0px -120px 0px" }}
                      variants={{
                        hidden: { opacity: 0, x: 36, filter: "blur(4px)" },
                        visible: { opacity: 1, x: 0, filter: "blur(0px)" },
                      }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                    >
                      <div className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-6">
                        <div className="flex items-center justify-between">
                          <span className="rounded-md bg-sky-500/15 px-2 py-0.5 font-mono text-xs text-sky-700 dark:text-sky-300">
                            once=&#123;false&#125;
                          </span>
                          <span className="font-mono text-xs text-muted-foreground">
                            0{idx}
                          </span>
                        </div>
                        <h4 className="mt-3 text-base font-semibold text-foreground">
                          进出重复切换 · 区块 {idx}
                        </h4>
                        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                          离开距底部 120px 的触发区域后即退回 hidden，再次滚回视口时重新入场。
                        </p>
                      </div>
                    </InView>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
