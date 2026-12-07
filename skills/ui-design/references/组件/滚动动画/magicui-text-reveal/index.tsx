// 来源：https://magicui.design/docs/components/text-reveal ｜ 许可证：MIT（magicuidesign/magicui 仓库 LICENSE）
// 移植改动：1) 在 TextReveal 上增加可选 container 与 stickyClassName 属性，将 useScroll({ target, container }) 绑定到 560px 迷你应用框内部滚动容器，并把轨道高与粘性盒高由 200vh/50% 换算为 1500px/560px；2) 修复原作 xl:lg-3 笔误为 xl:mx-2.5，提供「官方经典短句」与「长段宣言」两套文案变体及 0%/50%/100% 快捷定位与自动滚动。

import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw, Square } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { TextReveal } from "./text-reveal";

const COPIES = [
  {
    key: "classic",
    label: "官方经典短句",
    text: "Magic UI will change the way you design.",
  },
  {
    key: "manifesto",
    label: "产品宣言长句",
    text: "Great interfaces feel effortless when typography responds directly to your reading rhythm, illuminating one clear thought at a time as you scroll.",
  },
] as const;

type CopyKey = (typeof COPIES)[number]["key"];

export default function MagicUiTextRevealDemo() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [copyKey, setCopyKey] = useState<CopyKey>("classic");
  const [mounted, setMounted] = useState(false);
  const [autoPlaying, setAutoPlaying] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);

  const activeCopy = COPIES.find((c) => c.key === copyKey) ?? COPIES[0];

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => {
      // TextReveal section is 1500px tall inside a 560px viewport => active reveal range is 0..940px
      const revealSpan = 1500 - 560;
      const pct = Math.min(100, Math.max(0, Math.round((el.scrollTop / revealSpan) * 100)));
      setScrollPct(pct);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => el.removeEventListener("scroll", onScroll);
  }, [copyKey]);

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

  const jumpToRevealRatio = (ratio: number) => {
    setAutoPlaying(false);
    const el = scrollRef.current;
    if (!el) return;
    const revealSpan = 1500 - 560;
    const target = ratio > 1 ? el.scrollHeight - el.clientHeight : revealSpan * ratio;
    el.scrollTo({ top: target, behavior: "smooth" });
  };

  return (
    <div className="flex w-full flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={COPIES}
          value={copyKey}
          onChange={(next) => {
            setAutoPlaying(false);
            setCopyKey(next);
            if (scrollRef.current) {
              scrollRef.current.scrollTop = 0;
            }
          }}
        />
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-md bg-muted px-2 py-1 font-mono text-xs text-muted-foreground tabular-nums">
            点亮 {scrollPct}%
          </span>
          {[
            { label: "0% 残影", ratio: 0 },
            { label: "50% 逐词", ratio: 0.5 },
            { label: "100% 全亮", ratio: 1 },
          ].map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={() => jumpToRevealRatio(btn.ratio)}
              className="cursor-pointer rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              {btn.label}
            </button>
          ))}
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
            onClick={() => jumpToRevealRatio(0)}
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
          className="relative h-full w-full overflow-y-auto overscroll-contain"
        >
          {mounted && (
            <div key={copyKey} className="relative">
              <div className="pointer-events-none sticky top-4 z-10 flex justify-center">
                <span className="rounded-full border border-border bg-background/85 px-3 py-1 font-mono text-[11px] text-muted-foreground backdrop-blur-sm">
                  {scrollPct === 0
                    ? "向下滚动逐词点亮宣言 ↓"
                    : scrollPct < 100
                      ? `逐词点亮中 · ${scrollPct}%`
                      : "全段已点亮 · 继续向下脱离粘性区域"}
                </span>
              </div>

              <TextReveal
                className="-mt-8 h-[1500px]"
                container={scrollRef}
                stickyClassName="h-[560px] py-10"
              >
                {activeCopy.text}
              </TextReveal>

              <div className="flex h-[240px] flex-col items-center justify-center border-t border-border/60 bg-muted/20 px-6 text-center">
                <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
                  Next Section
                </span>
                <p className="mt-2 text-sm font-medium text-foreground">
                  粘性宣言完成点亮后自然接续页面后续内容
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
