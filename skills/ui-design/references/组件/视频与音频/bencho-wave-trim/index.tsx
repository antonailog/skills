// 自建仿制：参考 https://bencho.dev/blocks/wave-trim，不是原作代码
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const TOTAL_SECONDS = 50;
const MIN_WINDOW_SECONDS = 5;

/** 对称垂直波形振幅（64 根柱子，还原原站左右两簇副峰 + 中央主峰的节奏） */
const WAVE_BARS: readonly number[] = [
  0.34, 0.52, 0.44, 0.62, 0.56, 0.68, 0.58, 0.64, 0.5, 0.38, 0.24, 0.14, 0.12,
  0.14, 0.17, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.2, 0.32, 0.52, 0.72,
  0.88, 0.96, 0.84, 1.0, 0.9, 0.74, 0.6, 0.44, 0.28, 0.18, 0.18, 0.18, 0.18,
  0.18, 0.18, 0.18, 0.18, 0.18, 0.14, 0.12, 0.14, 0.26, 0.42, 0.56, 0.66, 0.6,
  0.7, 0.64, 0.54, 0.62, 0.52, 0.36, 0.16, 0.13, 0.13, 0.13,
];

type DragMode = "left" | "right" | "move";

function formatTime(sec: number): string {
  const clamped = Math.max(0, Math.min(TOTAL_SECONDS, Math.round(sec)));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function BenchoWaveTrimDemo() {
  // 默认 0:11 - 0:35（占总长 50s 的 22% ~ 70%）
  const [startSec, setStartSec] = useState(11);
  const [endSec, setEndSec] = useState(35);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playheadSec, setPlayheadSec] = useState(11);
  const [savedRange, setSavedRange] = useState<[number, number] | null>(null);
  const [dragMode, setDragMode] = useState<DragMode | null>(null);

  const trackRef = useRef<HTMLDivElement>(null);
  const dragOriginRef = useRef<{
    clientX: number;
    startSec: number;
    endSec: number;
    width: number;
  } | null>(null);

  const startPct = (startSec / TOTAL_SECONDS) * 100;
  const endPct = (endSec / TOTAL_SECONDS) * 100;
  const playheadPct = (playheadSec / TOTAL_SECONDS) * 100;

  const isSavedCurrent = useMemo(() => {
    if (!savedRange) return false;
    return (
      Math.round(savedRange[0]) === Math.round(startSec) &&
      Math.round(savedRange[1]) === Math.round(endSec)
    );
  }, [savedRange, startSec, endSec]);

  // 播放推进：在选区内平滑循环试听
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;
      setPlayheadSec((prev) => {
        const next = prev + dt;
        if (next >= endSec) return startSec;
        if (next < startSec) return startSec;
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, startSec, endSec]);

  // 当选区变化时确保 playhead 落在选区内
  useEffect(() => {
    setPlayheadSec((prev) => {
      if (prev < startSec) return startSec;
      if (prev > endSec) return startSec;
      return prev;
    });
  }, [startSec, endSec]);

  const beginDrag = useCallback(
    (mode: DragMode, e: React.PointerEvent<HTMLElement>) => {
      e.preventDefault();
      e.stopPropagation();
      const rect = trackRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0) return;

      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      setDragMode(mode);
      dragOriginRef.current = {
        clientX: e.clientX,
        startSec,
        endSec,
        width: rect.width,
      };
    },
    [startSec, endSec],
  );

  const onDragMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!dragMode || !dragOriginRef.current) return;
      const { clientX, startSec: origStart, endSec: origEnd, width } =
        dragOriginRef.current;
      const deltaSec = ((e.clientX - clientX) / width) * TOTAL_SECONDS;

      if (dragMode === "left") {
        const nextStart = Math.max(
          0,
          Math.min(origEnd - MIN_WINDOW_SECONDS, origStart + deltaSec),
        );
        setStartSec(nextStart);
      } else if (dragMode === "right") {
        const nextEnd = Math.min(
          TOTAL_SECONDS,
          Math.max(origStart + MIN_WINDOW_SECONDS, origEnd + deltaSec),
        );
        setEndSec(nextEnd);
      } else if (dragMode === "move") {
        const span = origEnd - origStart;
        const clampedStart = Math.max(
          0,
          Math.min(TOTAL_SECONDS - span, origStart + deltaSec),
        );
        setStartSec(clampedStart);
        setEndSec(clampedStart + span);
      }
    },
    [dragMode],
  );

  const endDrag = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragMode(null);
    dragOriginRef.current = null;
  }, []);

  const handleTogglePlay = () => {
    setIsPlaying((prev) => {
      if (!prev && (playheadSec < startSec || playheadSec >= endSec - 0.15)) {
        setPlayheadSec(startSec);
      }
      return !prev;
    });
  };

  const handleSave = () => {
    setSavedRange([startSec, endSec]);
  };

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragMode) return;
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const clickedSec = ratio * TOTAL_SECONDS;
    if (clickedSec >= startSec && clickedSec <= endSec) {
      setPlayheadSec(clickedSec);
    } else {
      // 点击框外时，把选区中心平滑移到点击处
      const half = (endSec - startSec) / 2;
      const nextStart = Math.max(
        0,
        Math.min(TOTAL_SECONDS - (endSec - startSec), clickedSec - half),
      );
      setStartSec(nextStart);
      setEndSec(nextStart + (endSec - startSec));
      setPlayheadSec(nextStart);
    }
  };

  return (
    <div className="flex w-full items-center justify-center py-4">
      <div
        className={cn(
          "w-full max-w-[446px] rounded-[28px] bg-white px-7 pt-6 pb-6 select-none",
          "shadow-[0_1px_2px_rgba(0,0,0,0.03),0_12px_32px_-12px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.04]",
          "dark:bg-neutral-900 dark:ring-white/10 dark:shadow-[0_12px_36px_-12px_rgba(0,0,0,0.6)]",
        )}
      >
        {/* 顶栏：标题 + Save + 播放键 */}
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-[21px] font-medium tracking-[-0.02em] text-neutral-950 dark:text-neutral-50">
            Voice memo
          </h3>

          <div className="flex items-center gap-2.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleSave}
              className={cn(
                "inline-flex h-10 min-w-[74px] cursor-pointer items-center justify-center gap-1.5 rounded-full px-4.5 text-[15px] font-medium transition-colors",
                isSavedCurrent
                  ? "bg-amber-400/20 text-amber-800 dark:bg-amber-400/20 dark:text-amber-300"
                  : "bg-[#f3f3f4] text-neutral-900 hover:bg-[#e9e9eb] dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700",
              )}
            >
              <AnimatePresence mode="wait" initial={false}>
                {isSavedCurrent ? (
                  <motion.span
                    key="saved"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={{ duration: 0.14 }}
                    className="inline-flex items-center gap-1"
                  >
                    <Check className="size-3.5 stroke-[2.5]" />
                    Saved
                  </motion.span>
                ) : (
                  <motion.span
                    key="save"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={{ duration: 0.14 }}
                  >
                    Save
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.93 }}
              aria-label={isPlaying ? "Pause trimmed clip" : "Play trimmed clip"}
              onClick={handleTogglePlay}
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-neutral-950 text-white shadow-xs transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              <AnimatePresence mode="wait" initial={false}>
                {isPlaying ? (
                  <motion.svg
                    key="pause"
                    initial={{ scale: 0.75, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.75, opacity: 0 }}
                    transition={{ duration: 0.12 }}
                    viewBox="0 0 16 16"
                    className="size-4 fill-current"
                    aria-hidden
                  >
                    <rect x="3.5" y="2.5" width="3.2" height="11" rx="1.1" />
                    <rect x="9.3" y="2.5" width="3.2" height="11" rx="1.1" />
                  </motion.svg>
                ) : (
                  <motion.svg
                    key="play"
                    initial={{ scale: 0.75, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.75, opacity: 0 }}
                    transition={{ duration: 0.12 }}
                    viewBox="0 0 16 16"
                    className="size-4 translate-x-[1px] fill-current"
                    aria-hidden
                  >
                    <path d="M4.2 2.95c0-.9.98-1.46 1.76-1l7.15 4.25c.76.45.76 1.55 0 2l-7.15 4.25c-.78.46-1.76-.1-1.76-1V2.95Z" />
                  </motion.svg>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>

        {/* 中部：对称波形 + 黄色可拖拽裁剪选区框 */}
        <div
          ref={trackRef}
          onClick={handleTrackClick}
          className="relative mt-5 mb-4 flex h-[112px] w-full items-center"
        >
          {/* 波形柱列 */}
          <div className="pointer-events-none flex h-[92px] w-full items-center justify-between gap-[2.5px]">
            {WAVE_BARS.map((amp, idx) => {
              const barCenterPct = ((idx + 0.5) / WAVE_BARS.length) * 100;
              const inSelection =
                barCenterPct >= startPct && barCenterPct <= endPct;
              const isPlayed =
                isPlaying && inSelection && barCenterPct <= playheadPct;
              const heightPx = Math.max(5, Math.round(amp * 86));

              return (
                <span
                  key={idx}
                  style={{ height: `${heightPx}px` }}
                  className={cn(
                    "w-[2.5px] shrink-0 rounded-full transition-colors duration-100",
                    isPlayed
                      ? "bg-[#f5b400]"
                      : inSelection
                        ? "bg-neutral-950 dark:bg-neutral-100"
                        : "bg-[#d4d4d8] dark:bg-neutral-700",
                  )}
                />
              );
            })}
          </div>

          {/* 播放进度游标线（仅播放时显现） */}
          {isPlaying && (
            <div
              aria-hidden
              style={{ left: `${playheadPct}%` }}
              className="pointer-events-none absolute top-2 bottom-2 z-10 w-[2px] -translate-x-1/2 rounded-full bg-[#f5b400] shadow-[0_0_8px_rgba(245,180,0,0.45)]"
            />
          )}

          {/* 黄色圆角选区框（框体可平移，左右双竖条手柄可缩放） */}
          <div
            role="group"
            aria-label="Audio trim selection"
            style={{
              left: `${startPct}%`,
              width: `${Math.max(endPct - startPct, 8)}%`,
            }}
            onPointerDown={(e) => beginDrag("move", e)}
            onPointerMove={onDragMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            className={cn(
              "absolute top-0 bottom-0 z-20 rounded-[14px] border-[3px] border-[#f6b800] bg-transparent touch-none",
              dragMode === "move"
                ? "cursor-grabbing shadow-[0_0_0_3px_rgba(246,184,0,0.16)]"
                : "cursor-grab",
            )}
          >
            {/* 左裁剪手柄 */}
            <div
              role="slider"
              aria-label="Trim start time"
              aria-valuemin={0}
              aria-valuemax={Math.round(endSec - MIN_WINDOW_SECONDS)}
              aria-valuenow={Math.round(startSec)}
              aria-valuetext={formatTime(startSec)}
              tabIndex={0}
              onPointerDown={(e) => beginDrag("left", e)}
              onPointerMove={onDragMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onClick={(e) => e.stopPropagation()}
              className="group/handle absolute top-0 bottom-0 -left-2.5 flex w-6 cursor-ew-resize items-center justify-center touch-none"
            >
              <span
                className={cn(
                  "ml-2.5 h-5 w-[3.5px] rounded-full bg-[#f6b800] transition-transform duration-150",
                  dragMode === "left"
                    ? "scale-y-115 bg-[#e5a800]"
                    : "group-hover/handle:scale-y-110",
                )}
              />
            </div>

            {/* 右裁剪手柄 */}
            <div
              role="slider"
              aria-label="Trim end time"
              aria-valuemin={Math.round(startSec + MIN_WINDOW_SECONDS)}
              aria-valuemax={TOTAL_SECONDS}
              aria-valuenow={Math.round(endSec)}
              aria-valuetext={formatTime(endSec)}
              tabIndex={0}
              onPointerDown={(e) => beginDrag("right", e)}
              onPointerMove={onDragMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onClick={(e) => e.stopPropagation()}
              className="group/handle absolute top-0 -right-2.5 bottom-0 flex w-6 cursor-ew-resize items-center justify-center touch-none"
            >
              <span
                className={cn(
                  "mr-2.5 h-5 w-[3.5px] rounded-full bg-[#f6b800] transition-transform duration-150",
                  dragMode === "right"
                    ? "scale-y-115 bg-[#e5a800]"
                    : "group-hover/handle:scale-y-110",
                )}
              />
            </div>
          </div>
        </div>

        {/* 底部起止时间戳 */}
        <div className="flex items-center justify-between text-[15px] font-normal tracking-[-0.01em] text-neutral-400 tabular-nums dark:text-neutral-500">
          <span>{formatTime(startSec)}</span>
          {isPlaying && (
            <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
              {formatTime(playheadSec)}
            </span>
          )}
          <span>{formatTime(endSec)}</span>
        </div>
      </div>
    </div>
  );
}
