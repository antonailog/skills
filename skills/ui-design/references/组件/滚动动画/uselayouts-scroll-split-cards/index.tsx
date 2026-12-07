// 来源：https://uselayouts.com/r/scroll-split-cards.json | 许可证：MIT（iurvish/uselayouts 仓库 LICENSE）
// 移植改动：将 framer-motion 导入改为 motion/react；通过原生 containerRef 绑定 560px 迷你应用框滚动容器，并将 400vh/h-screen 换算为基于 560px 框高的 2240px/560px 粘性舞台；默认封面改为与三张卡片背面配色对应的内联金门大桥矢量全景图，避免离线单文件构建断图与控制台报错

import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw, Square } from "lucide-react";
import { ScrollSplitCards } from "./scroll-split-cards";

const STAGE_HEIGHT = 560;

export default function UselayoutsScrollSplitCardsDemo() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [autoPlaying, setAutoPlaying] = useState(false);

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
    const speed = maxScroll / 4600;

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

  const jumpToRatio = (ratio: number) => {
    setAutoPlaying(false);
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(el.scrollHeight - el.clientHeight, 0);
    el.scrollTo({ top: maxScroll * ratio, behavior: "smooth" });
  };

  return (
    <div className="flex w-full flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>框内向下滚动：0% 拼合全景 → 40% 裂解三联卡 → 80% 同步 3D 翻面展现背面文案</span>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => jumpToRatio(0)}
            className="cursor-pointer rounded-md border bg-background px-2 py-1 text-xs text-foreground transition-colors hover:bg-accent"
          >
            拼合
          </button>
          <button
            type="button"
            onClick={() => jumpToRatio(0.4)}
            className="cursor-pointer rounded-md border bg-background px-2 py-1 text-xs text-foreground transition-colors hover:bg-accent"
          >
            裂解
          </button>
          <button
            type="button"
            onClick={() => jumpToRatio(0.85)}
            className="cursor-pointer rounded-md border bg-background px-2 py-1 text-xs text-foreground transition-colors hover:bg-accent"
          >
            翻面
          </button>
          <button
            type="button"
            onClick={() => setAutoPlaying((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent"
          >
            {autoPlaying ? (
              <>
                <Square className="size-3" />
                停止
              </>
            ) : (
              <>
                <Play className="size-3" />
                自动滚动预览
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => jumpToRatio(0)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border bg-background px-2 py-1 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent"
            aria-label="回到顶部"
          >
            <RotateCcw className="size-3" />
          </button>
        </div>
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-neutral-950">
        <div
          ref={scrollRef}
          className="h-full w-full overflow-y-auto overscroll-contain"
        >
          <ScrollSplitCards
            containerRef={scrollRef}
            stageHeight={STAGE_HEIGHT}
          />
        </div>
      </div>
    </div>
  );
}
