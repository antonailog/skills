// 自建仿制：参考 https://www.shadcnblocks.com/block/gallery90，不是原作代码
// 依据实拍双态截图与原站交互观察自建：三列瀑布流（Field archive）点击展开暗色沉浸灯箱，支持左上计数（1 / 12）、右上点击放大/缩小切换与指针跟随平移、左右圆形切图按钮、横向拖拽滑切、居中图注与底部 12 帧白框高亮缩略条；灯箱限定在卡片容器内 absolute 渲染。

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type WheelEvent,
} from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { GALLERY_PHOTOS, type GalleryPhoto } from "./photos";

const VARIANTS = [
  { key: "lightbox", label: "暗色灯箱" },
  { key: "masonry", label: "三列瀑布流" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

export default function ShadcnblocksGallery90Demo() {
  const [view, setView] = useState<VariantKey>("lightbox");
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const swipeRef = useRef<{
    id: number;
    startX: number;
    moved: boolean;
  } | null>(null);

  const columns = useMemo(() => {
    const cols: [GalleryPhoto[], GalleryPhoto[], GalleryPhoto[]] = [[], [], []];
    for (const p of GALLERY_PHOTOS) {
      cols[p.col].push(p);
    }
    return cols;
  }, []);

  const photoIndexById = useMemo(() => {
    const map = new Map<string, number>();
    GALLERY_PHOTOS.forEach((p, idx) => map.set(p.id, idx));
    return map;
  }, []);

  const current = GALLERY_PHOTOS[activeIndex];
  const isOpen = view === "lightbox";

  const resetZoom = useCallback(() => {
    setZoomed(false);
    setZoomScale(1);
    setOrigin({ x: 50, y: 50 });
  }, []);

  const openPhoto = useCallback(
    (idx: number) => {
      setActiveIndex(idx);
      resetZoom();
      setDragX(0);
      setView("lightbox");
    },
    [resetZoom],
  );

  const closeViewer = useCallback(() => {
    resetZoom();
    setDragX(0);
    setView("masonry");
  }, [resetZoom]);

  const goTo = useCallback(
    (next: number) => {
      const total = GALLERY_PHOTOS.length;
      const wrapped = ((next % total) + total) % total;
      setActiveIndex(wrapped);
      resetZoom();
      setDragX(0);
    },
    [resetZoom],
  );

  const toggleZoom = useCallback(
    (clientX?: number, clientY?: number) => {
      if (zoomed) {
        resetZoom();
        return;
      }
      if (clientX !== undefined && clientY !== undefined && stageRef.current) {
        const rect = stageRef.current.getBoundingClientRect();
        const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
        const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
        setOrigin({ x, y });
      } else {
        setOrigin({ x: 50, y: 50 });
      }
      setZoomed(true);
      setZoomScale(2.25);
    },
    [resetZoom, zoomed],
  );

  // 自动将当前缩略图滚入可视区
  useEffect(() => {
    if (!isOpen) return;
    const btn = thumbRefs.current[activeIndex];
    btn?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [activeIndex, isOpen]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!zoomed || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setOrigin({ x, y });
  };

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.3 : -0.3;
    setZoomScale((prev) => {
      const next = Math.min(3, Math.max(1, Number((prev + delta).toFixed(2))));
      if (next <= 1.05) {
        setZoomed(false);
        setOrigin({ x: 50, y: 50 });
        return 1;
      }
      setZoomed(true);
      return next;
    });
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || zoomed) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    swipeRef.current = { id: e.pointerId, startX: e.clientX, moved: false };
    setDragging(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = swipeRef.current;
    if (!s || s.id !== e.pointerId || zoomed) return;
    const dx = e.clientX - s.startX;
    if (Math.abs(dx) > 6) s.moved = true;
    setDragX(dx);
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const s = swipeRef.current;
    if (!s || s.id !== e.pointerId) return;
    swipeRef.current = null;
    setDragging(false);
    const dx = e.clientX - s.startX;
    if (!s.moved) {
      toggleZoom(e.clientX, e.clientY);
      return;
    }
    if (dx < -55) {
      goTo(activeIndex + 1);
    } else if (dx > 55) {
      goTo(activeIndex - 1);
    } else {
      setDragX(0);
    }
  };

  const handleStageClick = (e: MouseEvent<HTMLDivElement>) => {
    if (zoomed) {
      toggleZoom(e.clientX, e.clientY);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!isOpen) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(activeIndex + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(activeIndex - 1);
    } else if (e.key === "Escape") {
      e.preventDefault();
      closeViewer();
    } else if (e.key === "z" || e.key === "Z" || e.key === "+" || e.key === "=") {
      e.preventDefault();
      toggleZoom();
    }
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={view}
          onChange={(next) => {
            setView(next);
            resetZoom();
            setDragX(0);
          }}
        />
        <span className="text-xs text-neutral-500 tabular-nums dark:text-neutral-400">
          {isOpen
            ? zoomed
              ? `放大 ${zoomScale.toFixed(1)}× · 移动指针审视细节`
              : "点击画面缩放 · 拖拽或点箭头切图"
            : "点击任意作品打开暗色灯箱"}
        </span>
      </div>

      <div className="relative h-[480px] w-full overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
        {/* 底层：三列编辑摄影瀑布流（Field archive） */}
        <div className="h-full w-full overflow-y-auto px-5 py-5">
          <div className="mb-4">
            <h3 className="text-xl font-semibold tracking-tight text-neutral-950 dark:text-neutral-50">
              Field archive
            </h3>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
              Twelve photographs from the spring trip. Open any frame for the full viewer, with zoom, swipe, and keyboard controls.
            </p>
          </div>

          <div className="grid grid-cols-3 items-start gap-2.5">
            {columns.map((colItems, colIdx) => (
              <div key={colIdx} className="flex flex-col gap-2.5">
                {colItems.map((photo) => {
                  const idx = photoIndexById.get(photo.id) ?? 0;
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      aria-label={`Open ${photo.title}`}
                      onClick={() => openPhoto(idx)}
                      className={cn(
                        "group relative w-full cursor-pointer overflow-hidden rounded-lg bg-neutral-100 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:bg-neutral-900 dark:focus-visible:outline-white",
                        photo.aspect,
                      )}
                    >
                      <img
                        src={photo.src}
                        alt={photo.title}
                        draggable={false}
                        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />
                      <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent px-2.5 py-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                        <span className="block text-[11px] font-medium text-white">
                          {photo.title}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* 暗色沉浸灯箱层 */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              key="gallery90-lightbox"
              role="dialog"
              aria-label="Gallery 90 dark lightbox"
              tabIndex={0}
              onKeyDown={handleKeyDown}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 z-30 flex flex-col bg-[#0a0a0a] text-white outline-none select-none"
            >
              {/* 顶部控制栏：左上计数 + 右上缩放/关闭 */}
              <div className="flex shrink-0 items-center justify-between px-4 py-3">
                <span className="font-mono text-xs tracking-wider text-white/80 tabular-nums">
                  {activeIndex + 1} <span className="text-white/40">/</span> {GALLERY_PHOTOS.length}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={zoomed ? "Zoom out" : "Zoom in"}
                    title={zoomed ? "退出放大 (Z)" : "点击放大 (Z)"}
                    onClick={() => toggleZoom()}
                    className={cn(
                      "flex size-8 cursor-pointer items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-white",
                      zoomed && "bg-white/18 text-white",
                    )}
                  >
                    {zoomed ? <ZoomOut className="size-4" /> : <ZoomIn className="size-4" />}
                  </button>
                  <button
                    type="button"
                    aria-label="Close lightbox"
                    title="关闭 (Esc)"
                    onClick={closeViewer}
                    className="flex size-8 cursor-pointer items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-white"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              </div>

              {/* 中央主图舞台 */}
              <div className="relative flex min-h-0 flex-1 items-center justify-center px-12">
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={() => goTo(activeIndex - 1)}
                  className="absolute top-1/2 left-3 z-20 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/85 backdrop-blur-sm transition-colors hover:bg-white/20 hover:text-white"
                >
                  <ChevronLeft className="size-4" />
                </button>

                <div
                  ref={stageRef}
                  onMouseMove={handleMouseMove}
                  onWheel={handleWheel}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  onClick={handleStageClick}
                  className={cn(
                    "relative flex h-full w-full items-center justify-center overflow-hidden rounded-md",
                    zoomed ? "cursor-zoom-out" : "cursor-zoom-in",
                  )}
                >
                  <motion.img
                    key={current.id}
                    src={current.src}
                    alt={current.title}
                    draggable={false}
                    initial={{ opacity: 0.4, scale: 0.97 }}
                    animate={{ opacity: 1, scale: zoomScale }}
                    transition={
                      dragging
                        ? { duration: 0 }
                        : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
                    }
                    className="max-h-full max-w-full rounded-[4px] object-contain"
                    style={{
                      transformOrigin: `${origin.x}% ${origin.y}%`,
                      x: zoomed ? 0 : dragX,
                    }}
                  />
                </div>

                <button
                  type="button"
                  aria-label="Next image"
                  onClick={() => goTo(activeIndex + 1)}
                  className="absolute top-1/2 right-3 z-20 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/85 backdrop-blur-sm transition-colors hover:bg-white/20 hover:text-white"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>

              {/* 底部图注 + 12 帧高对比白框缩略条 */}
              <div className="shrink-0 px-4 pt-2 pb-3">
                <p className="mb-2.5 text-center text-xs">
                  <span className="font-medium text-white">{current.title}</span>
                  <span className="mx-1.5 text-white/35">·</span>
                  <span className="text-white/55">{current.location}</span>
                </p>

                <div className="flex items-center justify-center">
                  <div className="flex max-w-full items-center gap-1.5 overflow-x-auto px-1 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {GALLERY_PHOTOS.map((item, idx) => {
                      const active = idx === activeIndex;
                      return (
                        <button
                          key={item.id}
                          ref={(node) => {
                            thumbRefs.current[idx] = node;
                          }}
                          type="button"
                          aria-label={`View ${item.title}`}
                          aria-current={active ? "true" : undefined}
                          onClick={() => goTo(idx)}
                          className={cn(
                            "relative size-9 shrink-0 cursor-pointer overflow-hidden rounded-[4px] transition-all duration-200",
                            active
                              ? "opacity-100 ring-[1.5px] ring-white"
                              : "opacity-40 hover:opacity-75",
                          )}
                        >
                          <img
                            src={item.src}
                            alt={item.title}
                            draggable={false}
                            className="h-full w-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
