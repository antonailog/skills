// 来源：https://uselayouts.com/docs/components/infinite-grid | 许可证：MIT (https://github.com/iurvish/uselayouts/blob/main/LICENSE)
// 移植修改：去掉 min-h-dvh 改为适配 1500×560 布局类迷你应用框；将内联 keyframes 提取至 infinite-grid.css 并加 id 前缀；按容器宽度比例微调卡片尺寸（230px）使迷你框内可清晰览阅多列多行；补充点击卡片反馈与居中重置按钮。

import "./infinite-grid.css";
import React, { forwardRef, useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export interface GridItem {
  id: string | number;
  title: string;
  subtitle?: string;
  imageUrl?: string;
  category?: string;
  customContent?: React.ReactNode;
}

export interface LiquidGlassInfiniteGridProps
  extends React.HTMLAttributes<HTMLDivElement> {
  items?: GridItem[];
  columns?: number;
  gapPx?: number;
  cardWidthPx?: number;
  enableLiquidBlobs?: boolean;
  onItemClick?: (item: GridItem) => void;
  cardClassName?: string;
  itemClassName?: string;
  resetSignal?: number;
}

export const DEFAULT_GRID_ITEMS: GridItem[] = [
  {
    id: "a-01",
    title: "A-01 OVER-EAR STUDIO",
    subtitle: "$540.00",
    imageUrl:
      "https://images.unsplash.com/photo-1546435770-a3e426bf472b?q=85&w=800&auto=format&fit=crop",
  },
  {
    id: "w-02",
    title: "W-02 CHRONO AUTOMATIC",
    subtitle: "$2,100.00",
    imageUrl:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=85&w=800&auto=format&fit=crop",
  },
  {
    id: "c-03",
    title: "C-03 MONOCHROME OPTIC",
    subtitle: "$3,450.00",
    imageUrl:
      "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?q=85&w=800&auto=format&fit=crop",
  },
  {
    id: "s-04",
    title: "S-04 TRANSLUCENT SPEAKER",
    subtitle: "$680.00",
    imageUrl:
      "https://images.unsplash.com/photo-1545454675-3531b543be5d?q=85&w=800&auto=format&fit=crop",
  },
  {
    id: "k-05",
    title: "K-05 MACHINED KEYBOARD",
    subtitle: "$320.00",
    imageUrl:
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=85&w=800&auto=format&fit=crop",
  },
  {
    id: "m-06",
    title: "M-06 ERGONOMIC POINTER",
    subtitle: "$160.00",
    imageUrl:
      "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?q=85&w=800&auto=format&fit=crop",
  },
  {
    id: "e-07",
    title: "E-07 TITANIUM EYEWEAR",
    subtitle: "$410.00",
    imageUrl:
      "https://images.unsplash.com/photo-1572635196237-14b3f281503f?q=85&w=800&auto=format&fit=crop",
  },
  {
    id: "l-08",
    title: "L-08 ARCHITECTURAL LAMP",
    subtitle: "$750.00",
    imageUrl:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?q=85&w=800&auto=format&fit=crop",
  },
];

export interface LiquidGlassCardProps
  extends React.HTMLAttributes<HTMLDivElement> {
  item: GridItem;
  aspectRatio?: string;
  imageClassName?: string;
}

export const LiquidGlassCard = forwardRef<HTMLDivElement, LiquidGlassCardProps>(
  ({ item, className, imageClassName, aspectRatio = "1 / 1", ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "group flex w-full select-none flex-col items-center gap-3.5",
          className,
        )}
        {...props}
      >
        {item.customContent ? (
          item.customContent
        ) : (
          <>
            <div
              className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-sm bg-neutral-100/80 dark:bg-neutral-900"
              style={{ aspectRatio }}
            >
              {item.imageUrl && (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  decoding="async"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className={cn(
                    "pointer-events-none h-full w-full select-none object-cover object-center transition-transform duration-200 ease-out group-hover:scale-105",
                    imageClassName,
                  )}
                />
              )}
            </div>

            <div className="pointer-events-none flex w-full flex-col items-center text-center">
              <p className="font-mono text-[12px] font-medium uppercase leading-[1.2em] tracking-tight text-neutral-950 dark:text-neutral-100">
                {item.title}
              </p>
              {item.subtitle && (
                <p className="mt-0.5 font-mono text-[12px] font-normal uppercase leading-[1.2em] text-neutral-400 dark:text-neutral-500">
                  {item.subtitle}
                </p>
              )}
            </div>
          </>
        )}
      </div>
    );
  },
);
LiquidGlassCard.displayName = "LiquidGlassCard";

export const LiquidGlassInfiniteGrid = forwardRef<
  HTMLDivElement,
  LiquidGlassInfiniteGridProps
>(
  (
    {
      items = DEFAULT_GRID_ITEMS,
      columns = 4,
      gapPx = 28,
      cardWidthPx = 230,
      enableLiquidBlobs = true,
      onItemClick,
      className,
      cardClassName,
      itemClassName,
      resetSignal = 0,
      ...props
    },
    ref,
  ) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const gridMatrixRef = useRef<HTMLDivElement>(null);
    const singleBlockRef = useRef<HTMLDivElement>(null);

    const currentPos = useRef({ x: 0, y: 0 });
    const targetPos = useRef({ x: 0, y: 0 });
    const velocity = useRef({ vx: 0, vy: 0 });
    const blockDim = useRef({ w: 0, h: 0 });

    const isDragging = useRef(false);
    const dragStart = useRef({ x: 0, y: 0 });
    const dragStartTarget = useRef({ x: 0, y: 0 });
    const lastPointer = useRef({ x: 0, y: 0, time: 0 });
    const dragDistance = useRef(0);
    const isInitialized = useRef(false);

    const centerCanvas = useCallback((force = false) => {
      const block = singleBlockRef.current;
      const container = containerRef.current;
      if (!block || !container) return;
      const rect = block.getBoundingClientRect();
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (rect.width > 0 && rect.height > 0 && cw > 0 && ch > 0) {
        blockDim.current = { w: rect.width, h: rect.height };

        if (!isInitialized.current || force) {
          const initX = -rect.width + (cw - rect.width) / 2;
          const initY = -rect.height + (ch - rect.height) / 2;
          currentPos.current = { x: initX, y: initY };
          targetPos.current = { x: initX, y: initY };
          velocity.current = { vx: 0, vy: 0 };
          if (gridMatrixRef.current) {
            gridMatrixRef.current.style.transform = `translate3d(${initX.toFixed(2)}px, ${initY.toFixed(2)}px, 0)`;
          }
          isInitialized.current = true;
        }
      }
    }, []);

    useEffect(() => {
      if (resetSignal > 0) {
        centerCanvas(true);
      }
    }, [resetSignal, centerCanvas]);

    useEffect(() => {
      const measure = () => centerCanvas(false);
      measure();
      const container = containerRef.current;
      const ro = container ? new ResizeObserver(measure) : null;
      if (container && ro) ro.observe(container);

      let rafId: number;

      const renderLoop = () => {
        const { w, h } = blockDim.current;

        if (!isDragging.current) {
          if (
            Math.abs(velocity.current.vx) > 0.01 ||
            Math.abs(velocity.current.vy) > 0.01
          ) {
            velocity.current.vx *= 0.95;
            velocity.current.vy *= 0.95;
            targetPos.current.x += velocity.current.vx;
            targetPos.current.y += velocity.current.vy;
          }
        }

        const lerpFactor = isDragging.current ? 0.16 : 0.09;
        currentPos.current.x +=
          (targetPos.current.x - currentPos.current.x) * lerpFactor;
        currentPos.current.y +=
          (targetPos.current.y - currentPos.current.y) * lerpFactor;

        if (w > 0 && h > 0) {
          while (currentPos.current.x < -w * 1.75) {
            currentPos.current.x += w;
            targetPos.current.x += w;
            dragStartTarget.current.x += w;
          }
          while (currentPos.current.x > -w * 0.25) {
            currentPos.current.x -= w;
            targetPos.current.x -= w;
            dragStartTarget.current.x -= w;
          }
          while (currentPos.current.y < -h * 1.75) {
            currentPos.current.y += h;
            targetPos.current.y += h;
            dragStartTarget.current.y += h;
          }
          while (currentPos.current.y > -h * 0.25) {
            currentPos.current.y -= h;
            targetPos.current.y -= h;
            dragStartTarget.current.y -= h;
          }
        }

        const skewX = Math.max(Math.min(velocity.current.vx * 0.08, 3), -3);
        const skewY = Math.max(Math.min(velocity.current.vy * 0.08, 3), -3);

        if (gridMatrixRef.current) {
          gridMatrixRef.current.style.transform = `translate3d(${currentPos.current.x.toFixed(2)}px, ${currentPos.current.y.toFixed(2)}px, 0) skew(${skewX.toFixed(2)}deg, ${skewY.toFixed(2)}deg)`;
        }

        rafId = requestAnimationFrame(renderLoop);
      };

      rafId = requestAnimationFrame(renderLoop);

      return () => {
        cancelAnimationFrame(rafId);
        ro?.disconnect();
      };
    }, [centerCanvas]);

    const handlePointerDown = (e: React.PointerEvent) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;

      isDragging.current = true;
      dragDistance.current = 0;
      dragStart.current = { x: e.clientX, y: e.clientY };
      dragStartTarget.current = { ...targetPos.current };
      lastPointer.current = {
        x: e.clientX,
        y: e.clientY,
        time: performance.now(),
      };
      velocity.current = { vx: 0, vy: 0 };

      if (containerRef.current) {
        containerRef.current.setPointerCapture(e.pointerId);
      }
    };

    const handlePointerMove = (e: React.PointerEvent) => {
      if (!isDragging.current) return;

      const dragMultiplier = 0.85;
      const dx = (e.clientX - dragStart.current.x) * dragMultiplier;
      const dy = (e.clientY - dragStart.current.y) * dragMultiplier;
      dragDistance.current += Math.hypot(e.movementX, e.movementY);

      const now = performance.now();
      const dt = Math.max(now - lastPointer.current.time, 1);

      const vx = ((e.clientX - lastPointer.current.x) / dt) * 12;
      const vy = ((e.clientY - lastPointer.current.y) / dt) * 12;

      velocity.current = {
        vx: velocity.current.vx * 0.25 + vx * 0.75,
        vy: velocity.current.vy * 0.25 + vy * 0.75,
      };

      lastPointer.current = { x: e.clientX, y: e.clientY, time: now };
      targetPos.current.x = dragStartTarget.current.x + dx;
      targetPos.current.y = dragStartTarget.current.y + dy;
    };

    const handlePointerUp = (e: React.PointerEvent) => {
      if (!isDragging.current) return;
      isDragging.current = false;

      if (
        containerRef.current &&
        containerRef.current.hasPointerCapture(e.pointerId)
      ) {
        containerRef.current.releasePointerCapture(e.pointerId);
      }
    };

    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      const onWheel = (e: WheelEvent) => {
        e.preventDefault();
        const scrollSensitivity = 0.45;
        const deltaX = -e.deltaX * scrollSensitivity;
        const deltaY = -e.deltaY * scrollSensitivity;

        velocity.current.vx = velocity.current.vx * 0.3 + deltaX * 0.7;
        velocity.current.vy = velocity.current.vy * 0.3 + deltaY * 0.7;

        targetPos.current.x += deltaX;
        targetPos.current.y += deltaY;
      };

      el.addEventListener("wheel", onWheel, { passive: false });
      return () => el.removeEventListener("wheel", onWheel);
    }, []);

    const matrix = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
    ];

    return (
      <div
        ref={ref}
        className={cn(
          "relative h-full w-full overflow-hidden bg-white dark:bg-neutral-950",
          className,
        )}
      >
        <section
          ref={containerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative h-full w-full cursor-grab select-none overflow-hidden bg-white active:cursor-grabbing dark:bg-neutral-950"
          style={{
            touchAction: "none",
            userSelect: "none",
            WebkitUserSelect: "none",
          }}
          {...props}
        >
          {enableLiquidBlobs && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-40 dark:opacity-20">
              <div className="uselayouts-infinite-grid-blob-1 absolute left-1/5 top-1/4 h-[380px] w-[380px] rounded-full bg-slate-200 blur-[90px] dark:bg-slate-800" />
              <div className="uselayouts-infinite-grid-blob-2 absolute right-1/4 top-2/3 h-[420px] w-[420px] rounded-full bg-zinc-200 blur-[100px] dark:bg-zinc-800" />
              <div className="uselayouts-infinite-grid-blob-3 absolute -top-1/4 right-1/3 h-[340px] w-[340px] rounded-full bg-slate-100 blur-[85px] dark:bg-slate-900" />
            </div>
          )}

          <div
            ref={gridMatrixRef}
            className="absolute left-0 top-0"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, max-content)",
              gridTemplateRows: "repeat(3, max-content)",
              width: "max-content",
              willChange: "transform",
              transform: "translate3d(0,0,0)",
              transformOrigin: "50% 50%",
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
            }}
          >
            {matrix.map((row, rowIndex) =>
              row.map((blockId, colIndex) => {
                const isCenterBlock = rowIndex === 1 && colIndex === 1;
                return (
                  <div
                    key={`block-${blockId}`}
                    ref={isCenterBlock ? singleBlockRef : null}
                    aria-hidden={!isCenterBlock ? "true" : undefined}
                    style={{
                      display: "grid",
                      width: "max-content",
                      gridTemplateColumns: `repeat(${columns}, 1fr)`,
                      alignItems: "center",
                      gap: `${gapPx}px`,
                      padding: `${Math.round(gapPx / 2)}px`,
                    }}
                  >
                    {items.map((item) => (
                      <div
                        key={`b${blockId}-${item.id}`}
                        onClick={() => {
                          if (dragDistance.current < 6) onItemClick?.(item);
                        }}
                        style={{
                          width: `${cardWidthPx}px`,
                          userSelect: "none",
                          WebkitUserSelect: "none",
                        }}
                        className={cn("select-none", itemClassName)}
                      >
                        <LiquidGlassCard item={item} className={cardClassName} />
                      </div>
                    ))}
                  </div>
                );
              }),
            )}
          </div>
        </section>
      </div>
    );
  },
);
LiquidGlassInfiniteGrid.displayName = "LiquidGlassInfiniteGrid";

export default function InfiniteGridDemo() {
  const [selected, setSelected] = useState<GridItem | null>(null);
  const [resetSignal, setResetSignal] = useState(0);

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <LiquidGlassInfiniteGrid
        resetSignal={resetSignal}
        onItemClick={(item) => setSelected(item)}
      />

      <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex items-center justify-between">
        <span className="rounded-full border border-neutral-200/80 bg-white/85 px-3 py-1 font-mono text-[11px] text-neutral-600 backdrop-blur-sm dark:border-neutral-800 dark:bg-neutral-900/85 dark:text-neutral-300">
          拖拽或滚轮四向漫游画布
        </span>
        <button
          type="button"
          onClick={() => {
            setResetSignal((n) => n + 1);
            setSelected(null);
          }}
          className="pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-neutral-200/80 bg-white/90 px-3 py-1 text-xs font-medium text-neutral-700 shadow-xs backdrop-blur-sm transition hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900/90 dark:text-neutral-200 dark:hover:bg-neutral-800"
        >
          <RotateCcw className="size-3.5" />
          居中复位
        </button>
      </div>

      {selected && (
        <div className="absolute bottom-4 left-4 z-10 flex items-center gap-3 rounded-lg border border-neutral-200/80 bg-white/92 px-3.5 py-2 shadow-md backdrop-blur-sm dark:border-neutral-800 dark:bg-neutral-900/92">
          <div className="font-mono text-xs">
            <div className="font-medium text-neutral-900 dark:text-neutral-100">
              {selected.title}
            </div>
            {selected.subtitle && (
              <div className="text-neutral-500">{selected.subtitle}</div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="cursor-pointer rounded px-1.5 py-0.5 text-xs text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800"
          >
            关闭
          </button>
        </div>
      )}
    </div>
  );
}
