// 来源：https://smoothui.dev/docs/components/parallax-layers ｜ 许可证：MIT（educlopez/smoothui 仓库 LICENSE）
// 移植改动：1) 完整保留 SmoothUI ParallaxLayers 核心实现（parallax-layers.tsx），直接通过原生 container prop 绑定 560px 迷你应用框内部滚动容器；2) 搭建 4 层不同 depth（0.15 / 0.45 / 0.75 / 1.0）与景深模糊的山地首屏场景，支持切换 vertical / horizontal / both 方向、开关 pointerParallax 光标微视差及自动滚动预览。

import { useEffect, useMemo, useRef, useState } from "react";
import { MousePointer2, Play, RotateCcw, Square } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import ParallaxLayers, {
  type ParallaxDirection,
  type ParallaxLayer,
} from "./parallax-layers";

const DIRECTIONS = [
  { key: "vertical", label: "纵向视差（vertical）" },
  { key: "horizontal", label: "横向视差（horizontal）" },
  { key: "both", label: "双向视差（both）" },
] as const;

export default function SmoothUiParallaxLayersDemo() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [direction, setDirection] = useState<ParallaxDirection>("vertical");
  const [pointerParallax, setPointerParallax] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [autoPlaying, setAutoPlaying] = useState(false);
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
  }, [direction]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!autoPlaying || !el) return;

    let raf = 0;
    const stop = () => setAutoPlaying(false);
    el.addEventListener("wheel", stop, { passive: true });
    el.addEventListener("pointerdown", stop, { passive: true });
    el.addEventListener("touchstart", stop, { passive: true });

    const maxScroll = Math.max(el.scrollHeight - el.clientHeight, 1);
    if (el.scrollTop >= maxScroll - 2) {
      el.scrollTop = 0;
    }

    let last = performance.now();
    const speed = maxScroll / 3600;

    const tick = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      const next = el.scrollTop + dt * speed;
      if (next >= maxScroll) {
        el.scrollTop = maxScroll;
        setAutoPlaying(false);
        return;
      }
      el.scrollTop = next;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("wheel", stop);
      el.removeEventListener("pointerdown", stop);
      el.removeEventListener("touchstart", stop);
    };
  }, [autoPlaying]);

  const jumpTo = (ratio: number) => {
    setAutoPlaying(false);
    const el = scrollRef.current;
    if (!el) return;
    const max = Math.max(el.scrollHeight - el.clientHeight, 0);
    el.scrollTo({ top: max * ratio, behavior: "smooth" });
  };

  const layers = useMemo<ParallaxLayer[]>(
    () => [
      {
        id: "sky-atmosphere",
        depth: 0.12,
        opacity: 0.95,
        content: (
          <div className="relative h-full w-full overflow-hidden">
            <div className="absolute -top-24 left-1/2 h-80 w-[640px] -translate-x-1/2 rounded-full bg-indigo-500/25 blur-3xl dark:bg-indigo-400/25" />
            <div className="absolute right-12 bottom-6 h-56 w-56 rounded-full bg-amber-400/20 blur-3xl dark:bg-amber-300/15" />
            <div
              className="absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.28) 1px, transparent 0)",
                backgroundSize: "24px 24px",
              }}
            />
          </div>
        ),
      },
      {
        id: "far-ridge",
        depth: 0.38,
        blur: 1.5,
        opacity: 0.85,
        content: (
          <div className="flex h-full w-full items-end justify-center">
            <svg
              aria-hidden="true"
              className="h-[88%] w-[116%] max-w-none shrink-0"
              preserveAspectRatio="none"
              viewBox="0 0 1200 420"
            >
              <defs>
                <linearGradient id="spl-far" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0.85" />
                </linearGradient>
              </defs>
              <path
                d="M0 320 L140 210 L290 255 L470 130 L640 225 L820 110 L1010 215 L1200 155 L1200 420 L0 420 Z"
                fill="url(#spl-far)"
              />
            </svg>
          </div>
        ),
      },
      {
        id: "mid-floating-cards",
        depth: 0.68,
        content: (
          <div className="relative h-full w-full">
            <div className="absolute top-12 left-10 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-left text-white shadow-lg backdrop-blur-md">
              <div className="font-mono text-[10px] tracking-wider text-indigo-200 uppercase">
                Layer 02 · Depth 0.68
              </div>
              <div className="mt-1 text-sm font-semibold">Midground Ridge</div>
              <div className="mt-0.5 text-[11px] text-slate-300">
                ±68px differential travel
              </div>
            </div>

            <div className="absolute right-12 bottom-14 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-left text-white shadow-lg backdrop-blur-md">
              <div className="font-mono text-[10px] tracking-wider text-amber-200 uppercase">
                Spring Damping
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-mono text-lg font-bold">200</span>
                <span className="text-[11px] text-slate-300">stiffness / 30 damping</span>
              </div>
            </div>

            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] w-full"
              preserveAspectRatio="none"
              viewBox="0 0 1200 260"
            >
              <defs>
                <linearGradient id="spl-mid" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#312e81" stopOpacity="0.88" />
                  <stop offset="100%" stopColor="#0f172a" stopOpacity="0.98" />
                </linearGradient>
              </defs>
              <path
                d="M0 190 L210 115 L410 170 L620 85 L840 165 L1040 95 L1200 155 L1200 260 L0 260 Z"
                fill="url(#spl-mid)"
              />
            </svg>
          </div>
        ),
      },
      {
        id: "foreground-hero",
        depth: 1,
        content: (
          <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center text-white">
            <span className="rounded-full border border-white/20 bg-black/35 px-3 py-1 font-mono text-[11px] tracking-widest text-indigo-200 uppercase backdrop-blur-sm">
              Depth 1.0 · Foreground Plane
            </span>
            <h4 className="mt-3 text-3xl font-bold tracking-tight drop-shadow-md md:text-5xl">
              Layered Depth in Motion
            </h4>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-200/90 md:text-sm">
              四层景深随容器滚动差速错位；开启光标视差后，移动指针也会带动前景层轻微浮游。
            </p>
          </div>
        ),
      },
    ],
    []
  );

  return (
    <div className="flex w-full flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={DIRECTIONS}
          value={direction}
          onChange={(next) => {
            setAutoPlaying(false);
            setDirection(next);
          }}
        />
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPointerParallax((v) => !v)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              pointerParallax
                ? "border-indigo-500/40 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300"
                : "border-border bg-background text-muted-foreground hover:bg-muted"
            }`}
          >
            <MousePointer2 className="size-3.5" />
            光标视差：{pointerParallax ? "开" : "关"}
          </button>
          <span className="rounded-md bg-muted px-2 py-1 font-mono text-xs text-muted-foreground tabular-nums">
            {scrollPct}%
          </span>
          <button
            type="button"
            onClick={() => setAutoPlaying((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            {autoPlaying ? (
              <>
                <Square className="size-3" />
                停止
              </>
            ) : (
              <>
                <Play className="size-3" />
                自动滚动
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => jumpTo(0)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-background px-2 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            aria-label="回到顶部"
          >
            <RotateCcw className="size-3.5" />
          </button>
        </div>
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <div
          ref={scrollRef}
          className="relative h-full w-full overflow-y-auto overscroll-contain px-6"
        >
          <div className="mx-auto max-w-5xl">
            <div className="flex h-[240px] flex-col items-center justify-center text-center">
              <span className="rounded-full border border-border bg-muted/60 px-3 py-1 font-mono text-[11px] text-muted-foreground">
                direction=&quot;{direction}&quot; · range=100px · pointerParallax=
                {String(pointerParallax)}
              </span>
              <h3 className="mt-3 text-xl font-semibold tracking-tight text-foreground">
                向下滚动舞台，观察 4 层景深的差速错位
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                depth 越接近 1 位移越大；切到 horizontal / both 后可同时观察横向与对角景深偏移
              </p>
            </div>

            {mounted && (
              <div className="overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-b from-[#0b1026] via-[#171c42] to-[#0f172a] shadow-xl">
                <ParallaxLayers
                  key={direction}
                  className="h-[420px] w-full"
                  container={scrollRef}
                  direction={direction}
                  layers={layers}
                  pointerParallax={pointerParallax}
                  range={100}
                />
              </div>
            )}

            <div className="flex h-[340px] flex-col items-center justify-center gap-3 text-center">
              <div className="grid w-full max-w-2xl grid-cols-4 gap-2.5 text-left">
                {[
                  { label: "Sky Glow", depth: "0.12", blur: "0px" },
                  { label: "Far Ridge", depth: "0.38", blur: "1.5px" },
                  { label: "Mid Cards", depth: "0.68", blur: "0px" },
                  { label: "Hero Text", depth: "1.00", blur: "0px" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg border border-border bg-card p-3"
                  >
                    <div className="font-mono text-[10px] text-muted-foreground">
                      depth {item.depth}
                    </div>
                    <div className="mt-0.5 text-xs font-semibold text-card-foreground">
                      {item.label}
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                      blur {item.blur}
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                已抵达底部 · 向上回滚或点击上方切换方向 / 重放
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
