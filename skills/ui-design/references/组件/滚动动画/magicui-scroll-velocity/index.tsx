// 来源：https://magicui.design/docs/components/scroll-based-velocity ｜ 许可证：MIT（magicuidesign/magicui 仓库 LICENSE）
// 移植改动：1) 在 ScrollVelocityContainer 中扩展可选 container ref 参数透传给 useScroll({ container })，使其响应 560px 迷你应用框内部滚动速度与方向而非 window；2) 在框内铺设 3200px 滚动轨道与 560px 粘性居中舞台，提供「标语文字」「图文展示带」两套原作变体，并附带实时速度倍率 HUD 及「向下冲刺」「向上反转」模拟滚轮测试按钮。

import { type RefObject, useEffect, useRef, useState } from "react";
import {
  useMotionValueEvent,
  useScroll,
  useSpring,
  useVelocity,
} from "motion/react";
import { ArrowDown, ArrowUp, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  ScrollVelocityContainer,
  ScrollVelocityRow,
} from "./scroll-based-velocity";

const VARIANTS = [
  { key: "text", label: "标语文字（默认）" },
  { key: "cards", label: "图文展示带" },
] as const;

type DemoVariant = (typeof VARIANTS)[number]["key"];

const VISUAL_TILES = [
  {
    title: "Kinetic Motion",
    tag: "01",
    gradient: "from-violet-600 via-indigo-600 to-blue-600",
  },
  {
    title: "Spring Inertia",
    tag: "02",
    gradient: "from-fuchsia-600 via-pink-600 to-rose-500",
  },
  {
    title: "Opposing Rows",
    tag: "03",
    gradient: "from-emerald-600 via-teal-600 to-cyan-600",
  },
  {
    title: "Direction Flip",
    tag: "04",
    gradient: "from-amber-500 via-orange-600 to-red-600",
  },
];

function VelocityTelemetry({
  scrollRef,
}: {
  scrollRef: RefObject<HTMLDivElement | null>;
}) {
  const { scrollY } = useScroll({ container: scrollRef });
  const rawVelocity = useVelocity(scrollY);
  const smooth = useSpring(rawVelocity, { damping: 50, stiffness: 400 });
  const [readout, setReadout] = useState({ dir: 0, mult: 1 });

  useMotionValueEvent(smooth, "change", (v) => {
    const absFactor = Math.min(5, (Math.abs(v) / 1000) * 5);
    const dir = absFactor > 0.08 ? (v > 0 ? 1 : -1) : 0;
    const mult = Number((1 + absFactor).toFixed(1));
    setReadout((prev) =>
      prev.dir === dir && prev.mult === mult ? prev : { dir, mult }
    );
  });

  const label =
    readout.dir === 1
      ? "↓ 向下加速"
      : readout.dir === -1
        ? "↑ 向上反转"
        : "匀速巡航";

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/90 px-3.5 py-1.5 text-xs shadow-xs backdrop-blur-sm">
      <span
        className={`size-2 rounded-full ${
          readout.dir === 1
            ? "bg-emerald-500"
            : readout.dir === -1
              ? "bg-amber-500"
              : "bg-muted-foreground/40"
        }`}
      />
      <span className="font-medium text-foreground">{label}</span>
      <span className="text-border">·</span>
      <span className="font-mono font-semibold text-foreground tabular-nums">
        {readout.mult.toFixed(1)}×
      </span>
    </div>
  );
}

export default function MagicUiScrollVelocityDemo() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const [variant, setVariant] = useState<DemoVariant>("text");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = 1200;
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const triggerScrollBurst = (direction: 1 | -1) => {
    const el = scrollRef.current;
    if (!el) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const maxScroll = Math.max(el.scrollHeight - el.clientHeight, 1);
    if (direction === 1 && el.scrollTop > maxScroll - 700) {
      el.scrollTop = 200;
    } else if (direction === -1 && el.scrollTop < 700) {
      el.scrollTop = maxScroll - 200;
    }

    const startTop = el.scrollTop;
    const distance = direction * 960;
    const duration = 680;
    const startTime = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      // easeOutCubic gives a crisp initial velocity spike followed by smooth inertia
      const eased = 1 - Math.pow(1 - t, 3);
      el.scrollTop = Math.min(
        maxScroll,
        Math.max(0, startTop + distance * eased)
      );
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      }
    };
    rafRef.current = requestAnimationFrame(step);
  };

  const resetCenter = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 1200;
    }
  };

  return (
    <div className="flex w-full flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => triggerScrollBurst(1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <ArrowDown className="size-3.5" />
            向下冲刺
          </button>
          <button
            type="button"
            onClick={() => triggerScrollBurst(-1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <ArrowUp className="size-3.5" />
            向上反转
          </button>
          <button
            type="button"
            onClick={resetCenter}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-background px-2 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            aria-label="重置滚动位置"
          >
            <RotateCcw className="size-3.5" />
          </button>
        </div>
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <div
          ref={scrollRef}
          className="relative h-full w-full overflow-x-hidden overflow-y-auto overscroll-contain"
        >
          <div className="relative h-[3200px] w-full">
            {/* 粘性中央舞台：无论框内怎么上下猛滚，双向跑马灯都锁定在视野中央 */}
            <div className="sticky top-0 flex h-[560px] w-full flex-col items-center justify-center overflow-hidden">
              <div className="mb-8 flex flex-col items-center gap-2 text-center">
                {mounted && <VelocityTelemetry scrollRef={scrollRef} />}
                <p className="text-xs text-muted-foreground">
                  在框内快速上下滚轮（或点击上方冲刺按钮）：向下顺向加速，向上即刻反转，停滚后阻尼回落
                </p>
              </div>

              {mounted && (
                <div className="relative flex w-full flex-col items-center justify-center overflow-hidden">
                  {variant === "text" ? (
                    <ScrollVelocityContainer
                      container={scrollRef}
                      className="text-4xl font-bold tracking-[-0.02em] text-foreground md:text-6xl md:leading-[4.5rem]"
                    >
                      <ScrollVelocityRow baseVelocity={18} direction={1}>
                        <span className="px-4">Velocity Scroll</span>
                        <span className="px-4 text-muted-foreground/40">•</span>
                        <span className="px-4">Magic UI</span>
                        <span className="px-4 text-muted-foreground/40">•</span>
                      </ScrollVelocityRow>
                      <ScrollVelocityRow baseVelocity={18} direction={-1}>
                        <span className="px-4">Inertia Driven</span>
                        <span className="px-4 text-muted-foreground/40">•</span>
                        <span className="px-4">Opposing Flow</span>
                        <span className="px-4 text-muted-foreground/40">•</span>
                      </ScrollVelocityRow>
                    </ScrollVelocityContainer>
                  ) : (
                    <ScrollVelocityContainer
                      container={scrollRef}
                      className="flex flex-col gap-4"
                    >
                      <ScrollVelocityRow baseVelocity={12} direction={1}>
                        {VISUAL_TILES.map((tile) => (
                          <div
                            key={`top-${tile.tag}`}
                            className={`mx-2.5 flex h-28 w-64 shrink-0 flex-col justify-between rounded-2xl bg-gradient-to-br ${tile.gradient} p-4 text-white shadow-md`}
                          >
                            <span className="font-mono text-[11px] opacity-75">
                              TRACK A · {tile.tag}
                            </span>
                            <span className="text-lg font-semibold tracking-tight">
                              {tile.title}
                            </span>
                          </div>
                        ))}
                      </ScrollVelocityRow>
                      <ScrollVelocityRow baseVelocity={12} direction={-1}>
                        {[...VISUAL_TILES].reverse().map((tile) => (
                          <div
                            key={`bot-${tile.tag}`}
                            className="mx-2.5 flex h-28 w-64 shrink-0 flex-col justify-between rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-xs"
                          >
                            <span className="font-mono text-[11px] text-muted-foreground">
                              TRACK B · {tile.tag}
                            </span>
                            <span className="text-lg font-semibold tracking-tight">
                              {tile.title}
                            </span>
                          </div>
                        ))}
                      </ScrollVelocityRow>
                    </ScrollVelocityContainer>
                  )}

                  <div className="pointer-events-none absolute inset-y-0 left-0 w-1/5 bg-gradient-to-r from-background to-transparent" />
                  <div className="pointer-events-none absolute inset-y-0 right-0 w-1/5 bg-gradient-to-l from-background to-transparent" />
                </div>
              )}

              <div className="mt-8 font-mono text-[11px] text-muted-foreground/70">
                useScroll(&#123; container &#125;) → useVelocity → useSpring(400 / 50) → useAnimationFrame
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
