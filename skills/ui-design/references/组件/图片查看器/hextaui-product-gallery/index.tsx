// 自建仿制：参考 https://hextaui.com/blocks/product-gallery，不是原作代码
// 依据实拍双态截图与原站交互观察自建：亮色系电商商品画廊（Halden Ring Vase）+ 7 帧圆角缩略条 + 釉色/尺寸切换；点击主图展开纯白全屏缩放灯箱，支持左上计数（1 / 7）、右上独立缩小/放大/关闭按钮、左右圆形箭头切图、滚轮/点击分级缩放与平移、底部 7 帧高对比黑框选中缩略条；灯箱限定在卡片框内 absolute 渲染。

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type WheelEvent,
} from "react";
import { Check, ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { buildProductPhotos, GLAZES } from "./photos";

const VARIANTS = [
  { key: "gallery", label: "商品画廊" },
  { key: "lightbox", label: "纯白灯箱" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

const SIZES = [
  { key: "small", label: "Small", price: 48 },
  { key: "medium", label: "Medium", price: 64 },
  { key: "large", label: "Large", price: 82 },
] as const;

const ZOOM_STEPS = [1, 1.75, 2.5, 3.25] as const;

export default function HextauiProductGalleryDemo() {
  const [view, setView] = useState<VariantKey>("gallery");
  const [glazeId, setGlazeId] = useState(GLAZES[0].id);
  const [sizeKey, setSizeKey] = useState<(typeof SIZES)[number]["key"] | null>(null);
  const [bagState, setBagState] = useState<"idle" | "added">("idle");
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState(0);
  const [dragging, setDragging] = useState(false);

  const bagTimerRef = useRef<number | null>(null);
  const dragRef = useRef<{
    id: number;
    startX: number;
    startY: number;
    startPanX: number;
    startPanY: number;
    moved: boolean;
  } | null>(null);

  const glaze = useMemo(
    () => GLAZES.find((g) => g.id === glazeId) ?? GLAZES[0],
    [glazeId],
  );
  const photos = useMemo(() => buildProductPhotos(glaze), [glaze]);
  const selectedSize = SIZES.find((s) => s.key === sizeKey) ?? null;
  const current = photos[activeIndex];
  const isOpen = view === "lightbox";
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < photos.length - 1;
  const canZoomOut = zoom > 1.01;
  const canZoomIn = zoom < ZOOM_STEPS[ZOOM_STEPS.length - 1] - 0.01;

  useEffect(() => {
    return () => {
      if (bagTimerRef.current) window.clearTimeout(bagTimerRef.current);
    };
  }, []);

  const resetTransform = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setDragOffset(0);
  }, []);

  const goTo = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(photos.length - 1, next));
      setActiveIndex(clamped);
      resetTransform();
    },
    [photos.length, resetTransform],
  );

  const handleZoomIn = useCallback(() => {
    setZoom((prev) => {
      const nextStep = ZOOM_STEPS.find((s) => s > prev + 0.05);
      return nextStep ?? ZOOM_STEPS[ZOOM_STEPS.length - 1];
    });
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom((prev) => {
      const reversed = [...ZOOM_STEPS].reverse();
      const nextStep = reversed.find((s) => s < prev - 0.05) ?? 1;
      if (nextStep <= 1) setPan({ x: 0, y: 0 });
      return nextStep;
    });
  }, []);

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.35 : -0.35;
    setZoom((prev) => {
      const next = Math.min(3.25, Math.max(1, Number((prev + delta).toFixed(2))));
      if (next <= 1.02) {
        setPan({ x: 0, y: 0 });
        return 1;
      }
      return next;
    });
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startPanX: pan.x,
      startPanY: pan.y,
      moved: false,
    };
    setDragging(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.hypot(dx, dy) > 5) d.moved = true;
    if (zoom > 1) {
      const limit = 180 * (zoom - 1);
      setPan({
        x: Math.max(-limit, Math.min(limit, d.startPanX + dx)),
        y: Math.max(-limit, Math.min(limit, d.startPanY + dy)),
      });
    } else {
      const damped = (dx > 0 && !hasPrev) || (dx < 0 && !hasNext) ? dx * 0.25 : dx;
      setDragOffset(damped);
    }
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    const dx = e.clientX - d.startX;
    if (!d.moved) {
      if (zoom > 1) {
        resetTransform();
      } else {
        setZoom(2);
      }
      return;
    }
    if (zoom <= 1) {
      if (dx < -55 && hasNext) {
        goTo(activeIndex + 1);
      } else if (dx > 55 && hasPrev) {
        goTo(activeIndex - 1);
      } else {
        setDragOffset(0);
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!isOpen) return;
    if (e.key === "ArrowRight" && hasNext) {
      e.preventDefault();
      goTo(activeIndex + 1);
    } else if (e.key === "ArrowLeft" && hasPrev) {
      e.preventDefault();
      goTo(activeIndex - 1);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setView("gallery");
      resetTransform();
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      handleZoomIn();
    } else if (e.key === "-") {
      e.preventDefault();
      handleZoomOut();
    }
  };

  const handleAddToBag = () => {
    if (!selectedSize) return;
    setBagState("added");
    if (bagTimerRef.current) window.clearTimeout(bagTimerRef.current);
    bagTimerRef.current = window.setTimeout(() => setBagState("idle"), 1600);
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={view}
          onChange={(next) => {
            setView(next);
            resetTransform();
          }}
        />
        <span className="text-xs text-neutral-500 tabular-nums dark:text-neutral-400">
          {isOpen
            ? `缩放 ${Math.round(zoom * 100)}% · 点击画面或右上角 +/- 调节`
            : "点击左侧主图打开纯白灯箱"}
        </span>
      </div>

      <div className="relative h-[480px] w-full overflow-hidden rounded-xl border border-neutral-200 bg-white text-neutral-950 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-50">
        {/* 商品详情画廊态 */}
        <div className="grid h-full w-full grid-cols-[1.15fr_1fr] items-center gap-6 p-5">
          {/* 左侧：主图 + 底部 7 帧横向圆角缩略条 */}
          <div className="flex h-full min-w-0 flex-col justify-between gap-3">
            <button
              type="button"
              aria-label="Open product lightbox"
              onClick={() => {
                resetTransform();
                setView("lightbox");
              }}
              className="group relative min-h-0 flex-1 cursor-zoom-in overflow-hidden rounded-2xl bg-[#d6ccc2]/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:focus-visible:outline-white"
            >
              <img
                src={current.src}
                alt={current.alt}
                draggable={false}
                className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
              />
              <span className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-medium text-neutral-800 opacity-0 shadow-sm backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100">
                <ZoomIn className="size-3" />
                查看原图
              </span>
            </button>

            <div className="relative">
              <div className="flex items-center gap-2 overflow-x-auto px-0.5 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {photos.map((photo, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      aria-label={`Image ${idx + 1} of ${photos.length}`}
                      aria-current={active ? "true" : undefined}
                      onClick={() => setActiveIndex(idx)}
                      className={cn(
                        "shrink-0 cursor-pointer rounded-[11px] p-[2px] transition-all duration-150",
                        active
                          ? "border-[1.5px] border-neutral-900 dark:border-white"
                          : "border-[1.5px] border-transparent opacity-80 hover:opacity-100",
                      )}
                    >
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        draggable={false}
                        className="size-12 rounded-[8px] object-cover"
                      />
                    </button>
                  );
                })}
              </div>
              {/* 右侧渐隐遮罩 */}
              <div className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-white to-transparent dark:from-neutral-950" />
            </div>
          </div>

          {/* 右侧：商品信息与釉色/尺寸选择器 */}
          <div className="flex min-w-0 flex-col justify-center gap-4 pr-1">
            <div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Halden</p>
              <h3 className="mt-0.5 text-xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                Ring Vase
              </h3>
              <p className="mt-1 text-base tabular-nums">
                {selectedSize ? (
                  <span className="font-medium text-neutral-950 dark:text-white">
                    ${selectedSize.price}
                  </span>
                ) : (
                  <>
                    <span className="text-neutral-500 dark:text-neutral-400">From </span>
                    <span className="font-medium text-neutral-950 dark:text-white">$48</span>
                  </>
                )}
              </p>
            </div>

            {/* Glaze 色板 */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="font-medium text-neutral-900 dark:text-neutral-100">Glaze</span>
                <span className="text-neutral-500 dark:text-neutral-400">{glaze.name}</span>
              </div>
              <div className="flex items-center gap-2">
                {GLAZES.map((g) => {
                  const active = g.id === glazeId;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      aria-label={`Select ${g.name} glaze`}
                      aria-pressed={active}
                      onClick={() => {
                        setGlazeId(g.id);
                        setActiveIndex(0);
                      }}
                      className={cn(
                        "flex size-7 cursor-pointer items-center justify-center rounded-full p-[2px] transition-all",
                        active
                          ? "border-[1.5px] border-neutral-900 dark:border-white"
                          : "border-[1.5px] border-transparent hover:border-neutral-300",
                      )}
                    >
                      <span
                        className="size-full rounded-full border border-black/10"
                        style={{ backgroundColor: g.swatch }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size 尺寸 */}
            <div className="space-y-2">
              <span className="block text-xs font-medium text-neutral-900 dark:text-neutral-100">
                Size
              </span>
              <div className="flex flex-wrap gap-1.5">
                {SIZES.map((s) => {
                  const active = sizeKey === s.key;
                  return (
                    <button
                      key={s.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSizeKey(s.key)}
                      className={cn(
                        "cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                        active
                          ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                          : "border-neutral-200 bg-white text-neutral-800 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200",
                      )}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* CTA 按钮 */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                disabled={!selectedSize}
                onClick={handleAddToBag}
                className={cn(
                  "flex w-full items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-medium transition-colors",
                  selectedSize
                    ? "cursor-pointer bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                    : "cursor-not-allowed bg-neutral-900/90 text-white/95 dark:bg-neutral-800 dark:text-neutral-300",
                )}
              >
                {bagState === "added" ? (
                  <>
                    <Check className="size-3.5" />
                    Added to bag
                  </>
                ) : selectedSize ? (
                  `Add to bag — $${selectedSize.price}`
                ) : (
                  "Select a size"
                )}
              </button>
              <p className="text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-400">
                Each piece is thrown by hand, so glaze and size vary a little.
              </p>
            </div>
          </div>
        </div>

        {/* 纯白全屏缩放灯箱层 */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              key="hextaui-white-lightbox"
              role="dialog"
              aria-label="Product gallery lightbox"
              tabIndex={0}
              onKeyDown={handleKeyDown}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="absolute inset-0 z-30 flex flex-col bg-white text-neutral-900 outline-none select-none"
            >
              {/* 顶栏：左上 1 / 7 计数 + 右上缩小/放大/关闭 */}
              <div className="flex shrink-0 items-center justify-between px-4 py-3">
                <span className="text-xs text-neutral-500 tabular-nums">
                  {activeIndex + 1} / {photos.length}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Zoom out"
                    title="缩小 (-)"
                    disabled={!canZoomOut}
                    onClick={handleZoomOut}
                    className={cn(
                      "flex size-8 items-center justify-center rounded-full transition-colors",
                      canZoomOut
                        ? "cursor-pointer text-neutral-900 hover:bg-neutral-100"
                        : "cursor-default text-neutral-300",
                    )}
                  >
                    <ZoomOut className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Zoom in"
                    title="放大 (+)"
                    disabled={!canZoomIn}
                    onClick={handleZoomIn}
                    className={cn(
                      "flex size-8 items-center justify-center rounded-full transition-colors",
                      canZoomIn
                        ? "cursor-pointer text-neutral-900 hover:bg-neutral-100"
                        : "cursor-default text-neutral-300",
                    )}
                  >
                    <ZoomIn className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Close lightbox"
                    title="关闭 (Esc)"
                    onClick={() => {
                      resetTransform();
                      setView("gallery");
                    }}
                    className="flex size-8 cursor-pointer items-center justify-center rounded-full text-neutral-900 transition-colors hover:bg-neutral-100"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              </div>

              {/* 中央主图区域 */}
              <div className="relative flex min-h-0 flex-1 items-center justify-center px-14">
                <button
                  type="button"
                  aria-label="Previous image"
                  disabled={!hasPrev}
                  onClick={() => hasPrev && goTo(activeIndex - 1)}
                  className={cn(
                    "absolute top-1/2 left-3.5 z-20 flex size-8 -translate-y-1/2 items-center justify-center rounded-full transition-all",
                    hasPrev
                      ? "cursor-pointer border border-neutral-200 bg-white text-neutral-900 shadow-xs hover:bg-neutral-50"
                      : "cursor-default text-neutral-300",
                  )}
                >
                  <ChevronLeft className="size-4" />
                </button>

                <div
                  onWheel={handleWheel}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className={cn(
                    "flex h-full w-full items-center justify-center overflow-hidden",
                    zoom > 1
                      ? dragging
                        ? "cursor-grabbing"
                        : "cursor-grab"
                      : "cursor-zoom-in",
                  )}
                >
                  <img
                    key={current.id}
                    src={current.src}
                    alt={current.alt}
                    draggable={false}
                    className="max-h-full max-w-full object-contain"
                    style={{
                      transform: `translate3d(${pan.x + dragOffset}px, ${pan.y}px, 0) scale(${zoom})`,
                      transition: dragging
                        ? "none"
                        : "transform 240ms cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  />
                </div>

                <button
                  type="button"
                  aria-label="Next image"
                  disabled={!hasNext}
                  onClick={() => hasNext && goTo(activeIndex + 1)}
                  className={cn(
                    "absolute top-1/2 right-3.5 z-20 flex size-8 -translate-y-1/2 items-center justify-center rounded-full transition-all",
                    hasNext
                      ? "cursor-pointer border border-neutral-200 bg-white text-neutral-900 shadow-xs hover:bg-neutral-50"
                      : "cursor-default text-neutral-300",
                  )}
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>

              {/* 底部 7 帧高对比黑框选中缩略条 */}
              <div className="flex shrink-0 items-center justify-center px-4 pt-2 pb-3.5">
                <div className="flex max-w-full items-center gap-2 overflow-x-auto px-1 py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {photos.map((photo, idx) => {
                    const active = idx === activeIndex;
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        aria-label={`Select image ${idx + 1} of ${photos.length}`}
                        aria-current={active ? "true" : undefined}
                        onClick={() => goTo(idx)}
                        className={cn(
                          "shrink-0 cursor-pointer rounded-[10px] p-[2px] transition-all duration-150",
                          active
                            ? "border-[1.5px] border-neutral-900"
                            : "border-[1.5px] border-transparent opacity-75 hover:opacity-100",
                        )}
                      >
                        <img
                          src={photo.src}
                          alt={photo.alt}
                          draggable={false}
                          className="size-10 rounded-[7px] object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
