// 来源：https://smoothui.dev/docs/components/scroll-image-reveal ｜ 许可证：MIT（educlopez/smoothui 仓库 LICENSE）
// 移植改动：1) 完整保留 SmoothUI ScrollImageReveal 核心实现（scroll-image-reveal.tsx），通过原生 container prop 绑定 560px 迷你应用框内部滚动容器；2) 使用内联矢量编辑插画数据 URI 避免单文件离线构建断图，支持切换全部 5 种原生遮罩（wipe / curtain / circle / blinds / scale）、4 个方向、once 定格开关及自动滚动预览。

import { useEffect, useRef, useState } from "react";
import { Lock, Play, RotateCcw, Square, Unlock } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import ScrollImageReveal, {
  type ScrollImageRevealDirection,
  type ScrollImageRevealMask,
} from "./scroll-image-reveal";

const MASKS = [
  { key: "wipe", label: "擦除 wipe" },
  { key: "curtain", label: "幕帘 curtain" },
  { key: "circle", label: "圆形 circle" },
  { key: "blinds", label: "百叶窗 blinds" },
  { key: "scale", label: "缩放 scale" },
] as const;

const DIRECTIONS: { key: ScrollImageRevealDirection; label: string }[] = [
  { key: "left", label: "左" },
  { key: "right", label: "右" },
  { key: "up", label: "上" },
  { key: "down", label: "下" },
];

function svgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const EDITORIAL_ARTWORKS = [
  {
    id: "pavilion",
    issue: "PLATE 01",
    title: "Solstice Concrete Pavilion",
    caption: "暖日斜照下的现代建筑拱廊，外框随遮罩展开、内部画面反向视差微移。",
    src: svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640">
      <defs>
        <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f97316"/>
          <stop offset="45%" stop-color="#ea580c"/>
          <stop offset="100%" stop-color="#1c1917"/>
        </linearGradient>
        <radialGradient id="sun" cx="72%" cy="28%" r="36%">
          <stop offset="0%" stop-color="#fef3c7" stop-opacity="0.95"/>
          <stop offset="55%" stop-color="#fb923c" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#fb923c" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="960" height="640" fill="url(#g1)"/>
      <rect width="960" height="640" fill="url(#sun)"/>
      <circle cx="690" cy="180" r="82" fill="#fef3c7" opacity="0.9"/>
      <path d="M0 430 L960 360 L960 640 L0 640 Z" fill="#1c1917"/>
      <path d="M90 640 L90 250 C90 170 250 170 250 250 L250 640 Z" fill="#292524"/>
      <path d="M310 640 L310 280 C310 205 460 205 460 280 L460 640 Z" fill="#44403c"/>
      <path d="M520 640 L520 315 C520 250 650 250 650 315 L650 640 Z" fill="#57534e" opacity="0.85"/>
      <path d="M0 515 L960 470 L960 640 L0 640 Z" fill="#0c0a09" opacity="0.72"/>
      <rect x="64" y="64" width="160" height="2" fill="#fed7aa" opacity="0.7"/>
      <rect x="64" y="80" width="96" height="2" fill="#fed7aa" opacity="0.45"/>
    </svg>`),
  },
  {
    id: "fjord",
    issue: "PLATE 02",
    title: "Nordic Mist & Glass Horizon",
    caption: "冰蓝峡湾晨雾层叠，测试滚动进入视口中段时的遮罩完全打开与双向回滚。",
    src: svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640">
      <defs>
        <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="48%" stop-color="#0e7490"/>
          <stop offset="100%" stop-color="#ecfeff"/>
        </linearGradient>
      </defs>
      <rect width="960" height="640" fill="url(#g2)"/>
      <circle cx="480" cy="215" r="96" fill="#cffafe" opacity="0.35"/>
      <circle cx="480" cy="215" r="52" fill="#f0fdfa" opacity="0.85"/>
      <path d="M0 370 L180 255 L340 315 L520 220 L740 310 L960 235 L960 640 L0 640 Z" fill="#164e63" opacity="0.82"/>
      <path d="M0 445 L240 355 L470 420 L690 340 L960 415 L960 640 L0 640 Z" fill="#083344"/>
      <rect x="0" y="470" width="960" height="170" fill="#042f2e" opacity="0.68"/>
      <line x1="280" y1="510" x2="680" y2="510" stroke="#67e8f9" stroke-width="2" opacity="0.5"/>
      <line x1="340" y1="538" x2="620" y2="538" stroke="#67e8f9" stroke-width="2" opacity="0.35"/>
      <line x1="400" y1="566" x2="560" y2="566" stroke="#67e8f9" stroke-width="2" opacity="0.25"/>
    </svg>`),
  },
  {
    id: "botanical",
    issue: "PLATE 03",
    title: "Emerald Botanical Conservatory",
    caption: "深翠温室玻璃穹顶，内部 60px overscan 反向视差让画幅边缘始终饱满不露底。",
    src: svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640">
      <defs>
        <linearGradient id="g3" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#064e3b"/>
          <stop offset="55%" stop-color="#059669"/>
          <stop offset="100%" stop-color="#022c22"/>
        </linearGradient>
      </defs>
      <rect width="960" height="640" fill="url(#g3)"/>
      <circle cx="240" cy="180" r="180" fill="#34d399" opacity="0.2"/>
      <circle cx="720" cy="460" r="220" fill="#a7f3d0" opacity="0.16"/>
      <path d="M160 640 C160 280 800 280 800 640" fill="none" stroke="#a7f3d0" stroke-width="3" opacity="0.45"/>
      <path d="M260 640 C260 340 700 340 700 640" fill="none" stroke="#a7f3d0" stroke-width="2" opacity="0.35"/>
      <line x1="480" y1="240" x2="480" y2="640" stroke="#a7f3d0" stroke-width="2" opacity="0.3"/>
      <ellipse cx="480" cy="390" rx="140" ry="72" transform="rotate(-24 480 390)" fill="#10b981" opacity="0.55"/>
      <ellipse cx="480" cy="390" rx="140" ry="72" transform="rotate(24 480 390)" fill="#047857" opacity="0.72"/>
      <circle cx="480" cy="390" r="44" fill="#ecfdf5" opacity="0.88"/>
    </svg>`),
  },
];

export default function SmoothUiScrollImageRevealDemo() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [mask, setMask] = useState<ScrollImageRevealMask>("wipe");
  const [direction, setDirection] =
    useState<ScrollImageRevealDirection>("left");
  const [once, setOnce] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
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
  }, [mask, direction, once, replayKey]);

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
    const speed = maxScroll / 4200;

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

  const handleMaskChange = (next: ScrollImageRevealMask) => {
    setAutoPlaying(false);
    setMask(next);
    if (next === "curtain" && (direction === "left" || direction === "right")) {
      setDirection("up");
    } else if (
      (next === "wipe" || next === "blinds") &&
      (direction === "up" || direction === "down")
    ) {
      setDirection("left");
    }
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    setReplayKey((k) => k + 1);
  };

  const handleReplay = () => {
    setAutoPlaying(false);
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: "instant" });
    }
    setReplayKey((k) => k + 1);
  };

  return (
    <div className="flex w-full flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={MASKS} value={mask} onChange={handleMaskChange} />

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex items-center rounded-lg border border-border bg-background p-0.5 text-xs">
            {DIRECTIONS.map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() => {
                  setAutoPlaying(false);
                  setDirection(d.key);
                  setReplayKey((k) => k + 1);
                }}
                className={`cursor-pointer rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                  direction === d.key
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setOnce((v) => !v);
              setReplayKey((k) => k + 1);
            }}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              once
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : "border-border bg-background text-muted-foreground hover:bg-muted"
            }`}
          >
            {once ? (
              <Lock className="size-3.5" />
            ) : (
              <Unlock className="size-3.5" />
            )}
            once：{once ? "定格" : "可逆"}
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
            onClick={handleReplay}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-background px-2 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            aria-label="回顶重放"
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
          <div
            key={`${mask}-${direction}-${once}-${replayKey}`}
            className="mx-auto max-w-4xl pb-24"
          >
            <div className="flex h-[250px] flex-col items-center justify-center text-center">
              <span className="rounded-full border border-border bg-muted/60 px-3 py-1 font-mono text-[11px] text-muted-foreground">
                mask=&quot;{mask}&quot; · direction=&quot;{direction}&quot; ·
                parallax=60px
              </span>
              <h3 className="mt-3 text-xl font-semibold tracking-tight text-foreground">
                杂志编辑画廊：遮罩展开 + 内部图片反向视差
              </h3>
              <p className="mt-1 max-w-lg text-xs text-muted-foreground">
                向下滚动观察三幅作品依次以当前遮罩揭开；开启 once 后回滚保持完整展开
              </p>
            </div>

            {mounted && (
              <div className="space-y-16">
                {EDITORIAL_ARTWORKS.map((art, index) => (
                  <article
                    key={art.id}
                    className={`grid items-center gap-6 md:grid-cols-12 ${
                      index % 2 === 1 ? "md:[&>*:first-child]:order-2" : ""
                    }`}
                  >
                    <div className="md:col-span-7">
                      <div className="rounded-2xl bg-muted/40 p-1.5 ring-1 ring-border/60">
                        <ScrollImageReveal
                          alt={art.title}
                          className="h-[300px] w-full"
                          container={scrollRef}
                          direction={direction}
                          mask={mask}
                          offset={["start 0.88", "end 0.28"]}
                          once={once}
                          parallax={60}
                          rounded="rounded-xl"
                          src={art.src}
                        />
                      </div>
                    </div>

                    <div className="space-y-2 text-left md:col-span-5">
                      <span className="font-mono text-[11px] font-semibold tracking-wider text-muted-foreground">
                        {art.issue}
                      </span>
                      <h4 className="text-lg font-semibold tracking-tight text-foreground">
                        {art.title}
                      </h4>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {art.caption}
                      </p>
                      <div className="pt-1 font-mono text-[11px] text-muted-foreground/80">
                        clip-path / mask-image · overscan ±60px
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
