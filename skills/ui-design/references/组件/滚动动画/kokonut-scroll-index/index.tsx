// 来源：https://kokonutui.com/r/scroll-index.json | 许可证：MIT（kokonut-labs/kokonutui 仓库 LICENSE）
// 移植改动：外层适配布局类模块 560px 迷你应用框（h-full），将刻度尺 scaleX(--swell) 改为显式 inline transform 以兼容 Tailwind v4，顶部附可选自动滚动演示与回到顶部控件（手动滚轮/触摸立即接管）

import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw, Square } from "lucide-react";
import ScrollIndex from "./scroll-index";

export default function KokonutScrollIndexDemo() {
  const scrollBoxRef = useRef<HTMLDivElement>(null);
  const [autoPlaying, setAutoPlaying] = useState(false);

  useEffect(() => {
    const el = scrollBoxRef.current;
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
    const speed = maxScroll / 5500; // px per ms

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

  const scrollToTop = () => {
    setAutoPlaying(false);
    scrollBoxRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex w-full flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>框内滚轮浏览，或悬停 / 点击 / 按住拖拽右侧刻度尺定位章节</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoPlaying((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent"
          >
            {autoPlaying ? (
              <>
                <Square className="size-3" />
                停止自动滚动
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
            onClick={scrollToTop}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent"
          >
            <RotateCcw className="size-3" />
            回到顶部
          </button>
        </div>
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <ScrollIndex scrollBoxRef={scrollBoxRef} />
      </div>
    </div>
  );
}
