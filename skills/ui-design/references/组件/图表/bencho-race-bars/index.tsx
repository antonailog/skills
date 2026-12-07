// 自建仿制：参考 https://bencho.dev/blocks/race-bars，不是原作代码
// 还原特性：动态时间轴排名竞速柱图，支持播放/暂停、拖拽时间进度条定位任意年份、柱条宽度连续插值、排名超越平滑弹簧换位、顶部年份与合计值联动滚动、Market cap/Population 与彩色/单色及倍速切换
import * as React from "react";
import { motion } from "motion/react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  MARKET_CAP_DATASET,
  POPULATION_DATASET,
  type RaceDataset,
} from "./data";
import { EntityBadge } from "./icons";

type RaceVariant = "cap-colour" | "cap-grey" | "population";

const VARIANTS: { key: RaceVariant; label: string }[] = [
  { key: "cap-colour", label: "Market cap（彩色）" },
  { key: "cap-grey", label: "Market cap（单色）" },
  { key: "population", label: "Population（人口）" },
];

const PACES = [0.5, 1, 2] as const;
const ROW_H = 38;

function interpolateValues(dataset: RaceDataset, progress: number): {
  year: number;
  entries: { id: string; value: number }[];
  combined: number;
} {
  const frames = dataset.frames;
  const maxIdx = frames.length - 1;
  const clamped = Math.max(0, Math.min(1, progress));
  const fPos = clamped * maxIdx;
  const lo = Math.floor(fPos);
  const hi = Math.min(maxIdx, lo + 1);
  const t = fPos - lo;

  const year = Math.round(frames[lo].year + (frames[hi].year - frames[lo].year) * t);
  let combined = 0;
  const entries = dataset.entities.map((entity) => {
    const v0 = frames[lo].values[entity.id] ?? 0;
    const v1 = frames[hi].values[entity.id] ?? 0;
    const value = v0 + (v1 - v0) * t;
    combined += value;
    return { id: entity.id, value };
  });

  return { year, entries, combined };
}

export function BenchoRaceBars({
  dataset,
  monochrome = false,
  pace = 1,
}: {
  dataset: RaceDataset;
  monochrome?: boolean;
  pace?: number;
}) {
  // Start at 1.0 (2026 final frame) to match screenshot immediately; clicking Play rewinds & plays full race
  const [progress, setProgress] = React.useState(1);
  const [playing, setPlaying] = React.useState(false);
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const draggingRef = React.useRef(false);

  // Reset to final frame when dataset switches
  React.useEffect(() => {
    setPlaying(false);
    setProgress(1);
  }, [dataset.id]);

  // Smooth rAF playback loop
  React.useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    let lastTs = performance.now();
    const durationMs = 9500 / pace;

    const tick = (now: number) => {
      const dt = now - lastTs;
      lastTs = now;
      setProgress((prev) => {
        const next = prev + dt / durationMs;
        if (next >= 1) {
          setPlaying(false);
          return 1;
        }
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing, pace]);

  const { year, entries, combined } = React.useMemo(
    () => interpolateValues(dataset, progress),
    [dataset, progress],
  );

  const sortedIds = React.useMemo(() => {
    return [...entries]
      .sort((a, b) => b.value - a.value)
      .map((e) => e.id);
  }, [entries]);

  const rankById = React.useMemo(() => {
    const map: Record<string, number> = {};
    sortedIds.forEach((id, idx) => {
      map[id] = idx;
    });
    return map;
  }, [sortedIds]);

  const valueById = React.useMemo(() => {
    const map: Record<string, number> = {};
    entries.forEach((e) => {
      map[e.id] = e.value;
    });
    return map;
  }, [entries]);

  const maxVal = Math.max(0.001, ...entries.map((e) => e.value));

  const updateProgressFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    setProgress(p);
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    setPlaying(false);
    updateProgressFromClientX(e.clientX);
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateProgressFromClientX(e.clientX);
  };

  const handleTrackPointerUp = () => {
    draggingRef.current = false;
  };

  const togglePlay = () => {
    if (playing) {
      setPlaying(false);
    } else {
      if (progress >= 0.995) {
        setProgress(0);
      }
      setPlaying(true);
    }
  };

  const hoveredEntity = hoveredId
    ? dataset.entities.find((e) => e.id === hoveredId)
    : null;

  return (
    <div className="mx-auto w-full max-w-[408px] rounded-[28px] border border-black/[0.04] bg-white p-6 text-neutral-900 shadow-[0_2px_18px_rgba(0,0,0,0.045)] dark:border-white/[0.06] dark:bg-neutral-900 dark:text-neutral-100 dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)]">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[18px] leading-tight font-semibold tracking-[-0.02em] text-neutral-900 dark:text-neutral-100">
            {hoveredEntity ? hoveredEntity.name : dataset.title}
          </h3>
          <p className="mt-1 text-[13px] text-neutral-400 tabular-nums dark:text-neutral-500">
            {hoveredEntity ? (
              <>
                Rank #{rankById[hoveredEntity.id] + 1} ·{" "}
                <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                  {((valueById[hoveredEntity.id] / Math.max(0.001, combined)) * 100).toFixed(1)}%
                </span>{" "}
                share
              </>
            ) : (
              <>
                {dataset.subtitlePrefix}{" "}
                <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                  {dataset.formatCombined(combined)}
                </span>
              </>
            )}
          </p>
        </div>
        <div className="text-[32px] leading-none font-medium tracking-[-0.03em] text-neutral-900 tabular-nums dark:text-neutral-100">
          {year}
        </div>
      </div>

      {/* Animated Racing Bars */}
      <div
        className="relative mt-5 w-full select-none"
        style={{ height: dataset.entities.length * ROW_H }}
      >
        {dataset.entities.map((entity) => {
          const rank = rankById[entity.id] ?? 0;
          const val = valueById[entity.id] ?? 0;
          const pct = Math.max(5, (val / maxVal) * 100);
          const isDimmed = hoveredId !== null && hoveredId !== entity.id;

          return (
            <motion.div
              key={entity.id}
              initial={false}
              animate={{
                y: rank * ROW_H,
                opacity: isDimmed ? 0.42 : 1,
              }}
              transition={{
                y: { type: "spring", stiffness: 250, damping: 28, mass: 0.85 },
                opacity: { duration: 0.16 },
              }}
              onMouseEnter={() => setHoveredId(entity.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="absolute inset-x-0 top-0 flex h-[32px] cursor-default items-center gap-2.5"
            >
              <EntityBadge id={entity.id} />

              {/* Bar track + value readout */}
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <div className="relative flex h-[30px] flex-1 items-center">
                  <div
                    className="h-[30px] rounded-[9px] transition-[background-color] duration-200"
                    style={{
                      width: `${Math.max(4, pct * 0.77)}%`,
                      backgroundColor: monochrome ? entity.greyColor : entity.color,
                    }}
                  />
                  <span className="ml-2.5 shrink-0 text-[13px] font-medium text-neutral-800 tabular-nums dark:text-neutral-200">
                    {dataset.formatValue(val)}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Bottom Timeline Scrubber + Play/Pause Button */}
      <div className="mt-5 flex items-center gap-3.5">
        <div
          ref={trackRef}
          role="slider"
          aria-label="Timeline year"
          aria-valuemin={dataset.startYear}
          aria-valuemax={dataset.endYear}
          aria-valuenow={year}
          tabIndex={0}
          onPointerDown={handleTrackPointerDown}
          onPointerMove={handleTrackPointerMove}
          onPointerUp={handleTrackPointerUp}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") {
              setPlaying(false);
              setProgress((p) => Math.max(0, p - 0.05));
            } else if (e.key === "ArrowRight") {
              setPlaying(false);
              setProgress((p) => Math.min(1, p + 0.05));
            }
          }}
          className="group relative flex h-6 flex-1 cursor-pointer touch-none items-center"
        >
          <div className="h-[4px] w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-700">
            <div
              className="h-full rounded-full bg-neutral-900 dark:bg-neutral-100"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
          <span
            className="pointer-events-none absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-neutral-900 opacity-0 shadow-sm transition-opacity group-hover:opacity-100 dark:bg-neutral-100"
            style={{ left: `${progress * 100}%` }}
          />
        </div>

        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? "Pause race" : "Play race"}
          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-neutral-100 text-neutral-900 transition-all hover:bg-neutral-200 active:scale-95 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
        >
          {playing ? (
            <Pause className="size-3.5 fill-current" />
          ) : (
            <Play className="ml-0.5 size-3.5 fill-current" />
          )}
        </button>
      </div>
    </div>
  );
}

export default function Demo() {
  const [variant, setVariant] = React.useState<RaceVariant>("cap-colour");
  const [pace, setPace] = React.useState<(typeof PACES)[number]>(1);

  const dataset = variant === "population" ? POPULATION_DATASET : MARKET_CAP_DATASET;

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <div
          role="group"
          aria-label="播放倍速"
          className="inline-flex items-center gap-0.5 rounded-lg border border-neutral-300 bg-white p-1 shadow-sm dark:border-neutral-700 dark:bg-neutral-900"
        >
          {PACES.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPace(p)}
              className={cn(
                "cursor-pointer rounded-md px-2 py-1 text-[12px] font-medium tabular-nums transition-colors",
                pace === p
                  ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                  : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white",
              )}
            >
              {p}x
            </button>
          ))}
        </div>
      </div>

      <BenchoRaceBars
        dataset={dataset}
        monochrome={variant === "cap-grey"}
        pace={pace}
      />
    </div>
  );
}
