// 自建仿制：参考 https://motion.dev/examples/react-gallery-detail，不是原作代码
// 满屏视觉画廊网格（支持拖拽平移）点击单卡后经由共享 layoutId 弹簧放大进详情主舞台，其余卡片同步飞落收拢为底部可横滑点选的胶片缩略图条，切项或关闭时全部元素双向归位。

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Grid2x2, RotateCcw, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { POPSICLE_ITEMS } from "./artwork";

const SPRING = {
  type: "spring" as const,
  stiffness: 340,
  damping: 32,
  mass: 0.9,
};

// Build a full-bleed 4-row x 10-column wall that overflows all 4 edges of the 1500x560 frame.
// The 12 core cards in the middle 2 rows x 6 center columns carry unique shared layoutIds
// so they spring directly into the center hero & bottom filmstrip; surrounding edge tiles
// create the exact infinite edge-bleed framing and also open their corresponding item on click.
const ROW_TOP_INDICES = [4, 5, 6, 7, 8, 9, 10, 11, 0, 1];
const ROW_MID1_LEFT = [10, 11];
const ROW_MID1_RIGHT = [6, 7];
const ROW_MID2_LEFT = [4, 5];
const ROW_MID2_RIGHT = [0, 1];
const ROW_BOT_INDICES = [10, 11, 0, 1, 2, 3, 4, 5, 6, 7];

export default function MotionGalleryDetailDemo() {
  const scope = useId();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  const stripItemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const selectedIndex = selectedId
    ? POPSICLE_ITEMS.findIndex((item) => item.id === selectedId)
    : -1;
  const selectedItem = selectedIndex >= 0 ? POPSICLE_ITEMS[selectedIndex] : null;

  useEffect(() => {
    if (!selectedId) return;
    const node = stripItemRefs.current[selectedId];
    node?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [selectedId]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (selectedId) return;
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || selectedId) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (!dragRef.current.moved && Math.hypot(dx, dy) > 6) {
      dragRef.current.moved = true;
      setIsDragging(true);
    }
    if (dragRef.current.moved) {
      const nextX = Math.max(-180, Math.min(180, dragRef.current.originX + dx));
      const nextY = Math.max(-90, Math.min(90, dragRef.current.originY + dy));
      setPan({ x: nextX, y: nextY });
    }
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
    if (isDragging) {
      window.setTimeout(() => setIsDragging(false), 30);
    }
  };

  const openCard = (id: string) => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    setSelectedId(id);
  };

  const stepSelection = (delta: number) => {
    if (selectedIndex < 0) return;
    const nextIdx = (selectedIndex + delta + POPSICLE_ITEMS.length) % POPSICLE_ITEMS.length;
    setSelectedId(POPSICLE_ITEMS[nextIdx].id);
  };

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-[#09090b] text-white select-none">
      <LayoutGroup id={`motion-gallery-detail-${scope}`}>
        {/* Full-bleed Pannable Gallery Grid */}
        <motion.div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          animate={{
            opacity: selectedItem ? 0 : 1,
            scale: selectedItem ? 0.96 : 1,
          }}
          transition={{ duration: 0.25 }}
          className={cn(
            "absolute inset-0 flex items-center justify-center overflow-hidden",
            selectedItem ? "pointer-events-none" : isDragging ? "cursor-grabbing" : "cursor-grab",
          )}
        >
          <motion.div
            animate={{ x: pan.x, y: pan.y }}
            transition={
              isDragging
                ? { type: "tween", duration: 0 }
                : { type: "spring", stiffness: 260, damping: 28 }
            }
            className="flex flex-col gap-3"
          >
            {/* Top bleeding decorative row (10 cols) */}
            <div className="flex items-center gap-3 opacity-92">
              {ROW_TOP_INDICES.map((idx, i) => {
                const item = POPSICLE_ITEMS[idx];
                return (
                  <button
                    key={`top-${i}`}
                    type="button"
                    onClick={() => openCard(item.id)}
                    className="h-[192px] w-[144px] shrink-0 overflow-hidden rounded-[12px] bg-neutral-900 transition-transform duration-200 hover:scale-[1.025]"
                    aria-label={item.title}
                  >
                    {item.renderSvg()}
                  </button>
                );
              })}
            </div>

            {/* Middle Row 1: 2 ambient left + 6 primary shared-layout cards + 2 ambient right */}
            <div className="flex items-center gap-3">
              {ROW_MID1_LEFT.map((idx, i) => {
                const item = POPSICLE_ITEMS[idx];
                return (
                  <button
                    key={`m1l-${i}`}
                    type="button"
                    onClick={() => openCard(item.id)}
                    className="h-[192px] w-[144px] shrink-0 cursor-pointer overflow-hidden rounded-[12px] bg-neutral-900 opacity-92 transition-transform duration-200 hover:scale-[1.025]"
                    aria-label={item.title}
                  >
                    {item.renderSvg()}
                  </button>
                );
              })}

              {POPSICLE_ITEMS.slice(0, 6).map((item) => {
                const isInGrid = !selectedItem;
                return (
                  <div key={item.id} className="relative h-[192px] w-[144px] shrink-0">
                    {isInGrid ? (
                      <motion.button
                        type="button"
                        layoutId={`${scope}-card-${item.id}`}
                        transition={SPRING}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => openCard(item.id)}
                        className="group relative h-full w-full cursor-pointer overflow-hidden rounded-[12px] shadow-lg ring-1 ring-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        aria-label={`Open ${item.title}`}
                      >
                        <div className="h-full w-full">{item.renderSvg()}</div>
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 via-black/20 to-transparent px-2.5 pt-6 pb-2 text-left opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                          <div className="truncate text-[11px] font-semibold tracking-tight text-white">
                            {item.title}
                          </div>
                        </div>
                      </motion.button>
                    ) : (
                      <div className="h-full w-full rounded-[12px] bg-white/[0.03]" />
                    )}
                  </div>
                );
              })}

              {ROW_MID1_RIGHT.map((idx, i) => {
                const item = POPSICLE_ITEMS[idx];
                return (
                  <button
                    key={`m1r-${i}`}
                    type="button"
                    onClick={() => openCard(item.id)}
                    className="h-[192px] w-[144px] shrink-0 cursor-pointer overflow-hidden rounded-[12px] bg-neutral-900 opacity-92 transition-transform duration-200 hover:scale-[1.025]"
                    aria-label={item.title}
                  >
                    {item.renderSvg()}
                  </button>
                );
              })}
            </div>

            {/* Middle Row 2: 2 ambient left + 6 primary shared-layout cards + 2 ambient right */}
            <div className="flex items-center gap-3">
              {ROW_MID2_LEFT.map((idx, i) => {
                const item = POPSICLE_ITEMS[idx];
                return (
                  <button
                    key={`m2l-${i}`}
                    type="button"
                    onClick={() => openCard(item.id)}
                    className="h-[192px] w-[144px] shrink-0 cursor-pointer overflow-hidden rounded-[12px] bg-neutral-900 opacity-92 transition-transform duration-200 hover:scale-[1.025]"
                    aria-label={item.title}
                  >
                    {item.renderSvg()}
                  </button>
                );
              })}

              {POPSICLE_ITEMS.slice(6, 12).map((item) => {
                const isInGrid = !selectedItem;
                return (
                  <div key={item.id} className="relative h-[192px] w-[144px] shrink-0">
                    {isInGrid ? (
                      <motion.button
                        type="button"
                        layoutId={`${scope}-card-${item.id}`}
                        transition={SPRING}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => openCard(item.id)}
                        className="group relative h-full w-full cursor-pointer overflow-hidden rounded-[12px] shadow-lg ring-1 ring-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        aria-label={`Open ${item.title}`}
                      >
                        <div className="h-full w-full">{item.renderSvg()}</div>
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 via-black/20 to-transparent px-2.5 pt-6 pb-2 text-left opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                          <div className="truncate text-[11px] font-semibold tracking-tight text-white">
                            {item.title}
                          </div>
                        </div>
                      </motion.button>
                    ) : (
                      <div className="h-full w-full rounded-[12px] bg-white/[0.03]" />
                    )}
                  </div>
                );
              })}

              {ROW_MID2_RIGHT.map((idx, i) => {
                const item = POPSICLE_ITEMS[idx];
                return (
                  <button
                    key={`m2r-${i}`}
                    type="button"
                    onClick={() => openCard(item.id)}
                    className="h-[192px] w-[144px] shrink-0 cursor-pointer overflow-hidden rounded-[12px] bg-neutral-900 opacity-92 transition-transform duration-200 hover:scale-[1.025]"
                    aria-label={item.title}
                  >
                    {item.renderSvg()}
                  </button>
                );
              })}
            </div>

            {/* Bottom bleeding decorative row (10 cols) */}
            <div className="flex items-center gap-3 opacity-92">
              {ROW_BOT_INDICES.map((idx, i) => {
                const item = POPSICLE_ITEMS[idx];
                return (
                  <button
                    key={`bot-${i}`}
                    type="button"
                    onClick={() => openCard(item.id)}
                    className="h-[192px] w-[144px] shrink-0 overflow-hidden rounded-[12px] bg-neutral-900 transition-transform duration-200 hover:scale-[1.025]"
                    aria-label={item.title}
                  >
                    {item.renderSvg()}
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Subtle grid HUD */}
          {!selectedItem && (
            <>
              <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-white/12 bg-black/70 px-3.5 py-1.5 text-[11px] font-medium tracking-wide text-white/80 backdrop-blur-md">
                Click any card to open detail · Drag to pan grid
              </div>
              {(pan.x !== 0 || pan.y !== 0) && (
                <button
                  type="button"
                  onClick={() => setPan({ x: 0, y: 0 })}
                  className="absolute top-3 right-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-black/75 px-3 py-1.5 text-[11px] font-medium text-white/85 backdrop-blur-md transition-colors hover:bg-black"
                >
                  <RotateCcw className="size-3" />
                  Center
                </button>
              )}
            </>
          )}
        </motion.div>

        {/* Detail Stage + Bottom Filmstrip */}
        <AnimatePresence>
          {selectedItem && (
            <motion.div
              key="detail-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="absolute inset-0 z-20 flex flex-col justify-between bg-[#09090b]/95"
            >
              {/* Soft ambient radial backdrop tinted by active item */}
              <motion.div
                key={`glow-${selectedItem.id}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.24 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(circle at 50% 42%, ${selectedItem.bg} 0%, transparent 58%)`,
                }}
              />

              {/* Top minimal bar */}
              <div className="relative z-10 flex items-center justify-between px-5 pt-4">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-full border border-white/12 bg-white/[0.06] px-2.5 py-1 font-mono text-[11px] text-white/75">
                    {String(selectedIndex + 1).padStart(2, "0")} /{" "}
                    {String(POPSICLE_ITEMS.length).padStart(2, "0")}
                  </span>
                  <div className="flex items-center gap-2">
                    <span
                      className="size-2.5 rounded-full ring-1 ring-white/25"
                      style={{ backgroundColor: selectedItem.bg }}
                    />
                    <span className="text-sm font-medium tracking-tight text-white">
                      {selectedItem.title}
                    </span>
                    <span className="text-xs text-white/50">— {selectedItem.flavor}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1.5 text-xs font-medium text-white/90 transition-colors hover:bg-white/15"
                  >
                    <Grid2x2 className="size-3.5" />
                    Grid
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    aria-label="Close detail view"
                    className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.08] text-white/85 transition-colors hover:bg-white/15"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              </div>

              {/* Center Hero Stage */}
              <div
                className="relative z-10 flex min-h-0 flex-1 items-center justify-center px-16 py-3"
                onClick={(e) => {
                  if (e.target === e.currentTarget) setSelectedId(null);
                }}
              >
                <button
                  type="button"
                  onClick={() => stepSelection(-1)}
                  aria-label="Previous item"
                  className="absolute left-5 inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.06] text-white/80 backdrop-blur-md transition-all hover:scale-105 hover:bg-white/15 hover:text-white active:scale-95"
                >
                  <ChevronLeft className="size-5" />
                </button>

                <motion.div
                  key={`hero-${selectedItem.id}`}
                  layoutId={`${scope}-card-${selectedItem.id}`}
                  transition={SPRING}
                  onClick={() => setSelectedId(null)}
                  title="Click to return to grid"
                  className="relative aspect-[3/4] h-[355px] cursor-zoom-out overflow-hidden rounded-[20px] shadow-[0_24px_70px_rgba(0,0,0,0.65)] ring-1 ring-white/20"
                >
                  {selectedItem.renderSvg()}
                </motion.div>

                <button
                  type="button"
                  onClick={() => stepSelection(1)}
                  aria-label="Next item"
                  className="absolute right-5 inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.06] text-white/80 backdrop-blur-md transition-all hover:scale-105 hover:bg-white/15 hover:text-white active:scale-95"
                >
                  <ChevronRight className="size-5" />
                </button>
              </div>

              {/* Bottom Filmstrip Thumbnail Bar */}
              <div className="relative z-10 border-t border-white/10 bg-black/60 px-6 py-3 backdrop-blur-xl">
                <div className="mx-auto flex max-w-full items-center justify-center gap-2.5 overflow-x-auto py-1">
                  {POPSICLE_ITEMS.map((item) => {
                    const isActive = item.id === selectedItem.id;
                    return (
                      <button
                        key={item.id}
                        ref={(el) => {
                          stripItemRefs.current[item.id] = el;
                        }}
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        aria-label={`View ${item.title}`}
                        className={cn(
                          "relative h-[68px] w-[52px] shrink-0 cursor-pointer rounded-[8px] transition-all duration-200",
                          isActive
                            ? "-translate-y-1 scale-105 ring-2 ring-white ring-offset-2 ring-offset-[#09090b]"
                            : "opacity-65 hover:opacity-100",
                        )}
                      >
                        {isActive ? (
                          <div className="h-full w-full overflow-hidden rounded-[8px] opacity-90">
                            {item.renderSvg()}
                          </div>
                        ) : (
                          <motion.div
                            layoutId={`${scope}-card-${item.id}`}
                            transition={SPRING}
                            className="h-full w-full overflow-hidden rounded-[8px]"
                          >
                            {item.renderSvg()}
                          </motion.div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </LayoutGroup>
    </div>
  );
}
