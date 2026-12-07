// 来源：https://smoothui.dev/docs/components/svg-draw-on-scroll ｜ 许可证：MIT（educlopez/smoothui 仓库 LICENSE）
// 移植改动：1) 原样保留 SmoothUI SvgDrawOnScroll 核心实现（svg-draw-on-scroll.tsx），通过 container prop 直接绑定 560px 迷你应用框滚动容器；2) 搭建「流程连线 + 光点跟随」「once 单次定格」「多路径矢量徽章」三种演示场景，并提供平滑自动滚动与回顶按钮。

import { useEffect, useRef, useState } from "react";
import { ArrowDown, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import SvgDrawOnScroll from "./svg-draw-on-scroll";

const VARIANTS = [
  { key: "flow-marker", label: "流程连线 + 光点跟随" },
  { key: "once-freeze", label: "绘毕定格（once）" },
  { key: "multi-path", label: "多路径分段绘制" },
] as const;

type DemoVariant = (typeof VARIANTS)[number]["key"];

const FLOW_PATH =
  "M 260 20 C 260 110, 120 110, 120 200 C 120 290, 400 290, 400 380 C 400 470, 120 470, 120 560 C 120 650, 260 650, 260 720";

const MULTI_PATHS = [
  "M 40 240 C 110 80, 190 80, 260 240 C 330 400, 410 400, 480 240",
  "M 80 120 L 440 120 L 440 360 L 80 360 Z",
  "M 260 60 L 296 196 L 432 240 L 296 284 L 260 420 L 224 284 L 88 240 L 224 196 Z",
];

const MILESTONES = [
  {
    step: "01",
    title: "Capture Intent",
    desc: "Sketch flow paths and define scroll offsets relative to the container viewport.",
    side: "left" as const,
    top: "top-[140px]",
  },
  {
    step: "02",
    title: "Bind Path Geometry",
    desc: "useScroll maps container scroll progress directly to SVG stroke pathLength.",
    side: "right" as const,
    top: "top-[320px]",
  },
  {
    step: "03",
    title: "Track Tip Marker",
    desc: "getPointAtLength + getScreenCTM keeps the glowing bead locked to the stroke tip.",
    side: "left" as const,
    top: "top-[500px]",
  },
];

export default function SmoothUiSvgDrawOnScrollDemo() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [variant, setVariant] = useState<DemoVariant>("flow-marker");
  const [mounted, setMounted] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => {
      const max = el.scrollHeight - el.clientHeight;
      setScrollPct(max > 0 ? Math.round((el.scrollTop / max) * 100) : 0);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => el.removeEventListener("scroll", onScroll);
  }, [variant, replayKey]);

  const handleVariantChange = (next: DemoVariant) => {
    setVariant(next);
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    setScrollPct(0);
    setReplayKey((k) => k + 1);
  };

  const handleReplay = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: "instant" });
    }
    setScrollPct(0);
    setReplayKey((k) => k + 1);
  };

  const handleStepScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    const next = el.scrollTop >= max - 20 ? 0 : Math.min(max, el.scrollTop + 260);
    el.scrollTo({ top: next, behavior: "smooth" });
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={handleVariantChange} />
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-muted px-2.5 py-1 font-mono text-xs text-muted-foreground tabular-nums">
            容器滚动 {scrollPct}%
          </span>
          <button
            type="button"
            onClick={handleStepScroll}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <ArrowDown className="size-3.5" />
            推进绘制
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
        <div ref={scrollRef} className="h-full w-full overflow-y-auto px-6">
          {mounted && variant !== "multi-path" && (
            <div
              key={`${variant}-${replayKey}`}
              className="mx-auto max-w-4xl pt-12 pb-36"
            >
              <div className="mb-10 flex flex-col items-center text-center">
                <span className="rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground">
                  {variant === "once-freeze"
                    ? "once={true} · 绘毕后回滚保持完整描边"
                    : "scroll-linked pathLength + 笔尖光点追踪"}
                </span>
                <h3 className="mt-3 text-xl font-semibold tracking-tight text-foreground">
                  向下滚动，路径随阅读进度实时勾勒
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  滚动到底部绘制完成；
                  {variant === "once-freeze"
                    ? "此时向上回滚，已画出的线条会定格保留"
                    : "向上回滚时线条与光点会平滑倒退擦除"}
                </p>
              </div>

              <div className="relative mx-auto h-[740px] w-full max-w-[760px]">
                {/* 浅色导轨底线，让未绘制前的轨道依然可见 */}
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 mx-auto h-full w-[520px] max-w-full text-border/70"
                  fill="none"
                  preserveAspectRatio="xMidYMid meet"
                  viewBox="0 0 520 740"
                >
                  <path
                    d={FLOW_PATH}
                    stroke="currentColor"
                    strokeDasharray="6 6"
                    strokeLinecap="round"
                    strokeWidth={2}
                  />
                </svg>

                <SvgDrawOnScroll
                  className="mx-auto h-full w-[520px] max-w-full"
                  container={scrollRef}
                  offset={["start 0.72", "end 0.58"]}
                  once={variant === "once-freeze"}
                  path={FLOW_PATH}
                  stroke={variant === "once-freeze" ? "#10b981" : "#6366f1"}
                  strokeWidth={3.5}
                  viewBox="0 0 520 740"
                  marker={
                    <span className="relative flex size-4 items-center justify-center">
                      <span
                        className={`absolute inline-flex size-full animate-ping rounded-full opacity-50 ${
                          variant === "once-freeze" ? "bg-emerald-400" : "bg-indigo-400"
                        }`}
                      />
                      <span
                        className={`relative inline-flex size-3 rounded-full border-2 border-background shadow-md ${
                          variant === "once-freeze" ? "bg-emerald-500" : "bg-indigo-500"
                        }`}
                      />
                    </span>
                  }
                />

                {MILESTONES.map((m) => (
                  <div
                    key={m.step}
                    className={`pointer-events-none absolute ${m.top} ${
                      m.side === "left" ? "left-0" : "right-0"
                    } w-52 rounded-xl border border-border/80 bg-card/90 p-3.5 shadow-sm backdrop-blur-sm`}
                  >
                    <span className="font-mono text-[11px] font-semibold text-indigo-500 dark:text-indigo-400">
                      STEP {m.step}
                    </span>
                    <h4 className="mt-1 text-sm font-semibold text-card-foreground">
                      {m.title}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {m.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {mounted && variant === "multi-path" && (
            <div
              key={`multi-${replayKey}`}
              className="mx-auto max-w-3xl pt-12 pb-44"
            >
              <div className="mb-12 flex flex-col items-center text-center">
                <span className="rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground">
                  paths=&#123;[wave, frame, compass]&#125; · 3 条路径接力绘制
                </span>
                <h3 className="mt-3 text-xl font-semibold tracking-tight text-foreground">
                  多段 SVG 路径按滚动区间依次接力描边
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  0%–33% 绘制波浪曲线 → 33%–66% 绘制外框 → 66%–100% 绘制星芒罗盘
                </p>
              </div>

              <div className="relative mx-auto h-[520px] w-full max-w-[560px] rounded-2xl border border-border/60 bg-muted/20 p-6">
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-6 h-[calc(100%-3rem)] w-[calc(100%-3rem)] text-border/50"
                  fill="none"
                  preserveAspectRatio="xMidYMid meet"
                  viewBox="0 0 520 480"
                >
                  {MULTI_PATHS.map((d, idx) => (
                    <path
                      key={idx}
                      d={d}
                      stroke="currentColor"
                      strokeDasharray="4 6"
                      strokeWidth={1.5}
                    />
                  ))}
                </svg>

                <SvgDrawOnScroll
                  className="h-full w-full"
                  container={scrollRef}
                  offset={["start 0.72", "end 0.55"]}
                  paths={MULTI_PATHS}
                  stroke="#ec4899"
                  strokeWidth={3}
                  viewBox="0 0 520 480"
                  marker={
                    <span className="block size-3.5 rounded-full border-2 border-background bg-pink-500 shadow-[0_0_12px_rgba(236,72,153,0.8)]" />
                  }
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
