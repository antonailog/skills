// 自建仿制：参考 https://bencho.dev/blocks/standing-calendar，不是原作代码
// 布局类迷你应用框（560px）：极简提交热力卡（总数/悬停读数 + 2D平铺/3D立体柱阵切换 + 拖拽旋转视角 + 波浪涟漪 + 三枚 KPI 指标卡）+ 右侧 Fill/View/Shape/Colour/Wave/Height/Volume 实时调参面板

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BarChart2,
  ChevronDown,
  LayoutGrid,
  Play,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { COLS, COMMIT_DATASET, MONTHS, ROWS, type CommitDay } from "./data";
import "./styles.css";

type FillMode = "light" | "dark";
type ViewMode = "book" | "skyline";
type ShapeMode = "squares" | "circles";
type ColourMode = "colour" | "mono";

interface ColorPalette {
  top: readonly string[];
  front: readonly string[];
  side: readonly string[];
}

const PALETTES: Record<FillMode, Record<ColourMode, ColorPalette>> = {
  light: {
    colour: {
      top: ["#eceff5", "#cfe0fe", "#8fb5fd", "#5282f6", "#4b59f0", "#6f49ff"],
      front: ["#dce1ec", "#acc8fa", "#6b99f6", "#3a68dc", "#3743ce", "#5534dc"],
      side: ["#cfd6e4", "#92b5f4", "#5483e6", "#2a55c5", "#2933b3", "#4325be"],
    },
    mono: {
      top: ["#eceef2", "#d4d4d8", "#a1a1aa", "#63636b", "#3f3f46", "#18181b"],
      front: ["#dedfe6", "#bebec6", "#878791", "#4f4f57", "#2e2e34", "#0f0f12"],
      side: ["#cfd1da", "#a7a7b1", "#71717a", "#3c3c44", "#222227", "#070709"],
    },
  },
  dark: {
    colour: {
      top: ["#27272e", "#2b3b67", "#3656a8", "#4874eb", "#5b62f6", "#805aff"],
      front: ["#1e1e24", "#202d50", "#274082", "#3459be", "#4449cf", "#6240d8"],
      side: ["#17171c", "#18223d", "#1e3269", "#284699", "#3439a8", "#4d30b2"],
    },
    mono: {
      top: ["#27272a", "#3f3f46", "#5c5c66", "#8a8a96", "#c4c4cc", "#f4f4f6"],
      front: ["#1f1f22", "#313137", "#484851", "#6f6f7b", "#9e9ea8", "#d4d4dc"],
      side: ["#18181b", "#26262b", "#383840", "#575762", "#7e7e88", "#b4b4be"],
    },
  },
};

function playSoftTick(volumePercent: number, pitchRatio: number) {
  if (volumePercent <= 0 || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxSingleton) {
      audioCtxSingleton = new AudioCtx();
    }
    const ctx = audioCtxSingleton;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(340 + pitchRatio * 320, now);
    osc.frequency.exponentialRampToValueAtTime(190 + pitchRatio * 140, now + 0.045);
    const amp = Math.min(0.06, (volumePercent / 100) * 0.045);
    gain.gain.setValueAtTime(amp, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  } catch {
    // Ignore audio context restrictions in headless browsers
  }
}

let audioCtxSingleton: AudioContext | null = null;

function InspectorSelect<T extends string>({
  label,
  value,
  options,
  open,
  onToggle,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  open: boolean;
  onToggle: () => void;
  onChange: (v: T) => void;
}) {
  const currentLabel = options.find((o) => o.value === value)?.label ?? value;

  return (
    <div className="relative">
      <button
        type="button"
        data-inspector={label.toLowerCase()}
        onClick={onToggle}
        className="flex h-9 w-full items-center justify-between rounded-xl bg-neutral-100/90 px-3 text-xs transition-colors hover:bg-neutral-200/75 dark:bg-zinc-900 dark:hover:bg-zinc-800"
      >
        <span className="font-medium text-neutral-500 dark:text-zinc-400">
          {label}
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-neutral-900 dark:text-zinc-100">
          {currentLabel}
          <ChevronDown
            className={cn(
              "size-3.5 text-neutral-400 transition-transform",
              open && "rotate-180",
            )}
          />
        </span>
      </button>

      {open && (
        <div className="absolute right-0 left-0 z-30 mt-1 overflow-hidden rounded-xl border bg-white p-1 shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                data-option={opt.value}
                onClick={() => onChange(opt.value)}
                className={cn(
                  "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors",
                  active
                    ? "bg-neutral-100 font-semibold text-neutral-900 dark:bg-zinc-800 dark:text-zinc-100"
                    : "text-neutral-600 hover:bg-neutral-50 dark:text-zinc-400 dark:hover:bg-zinc-800/60",
                )}
              >
                <span>{opt.label}</span>
                {active && <span className="text-[11px]">✓</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function InspectorSlider({
  label,
  value,
  min,
  max,
  suffix = "",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  suffix?: string;
  onChange: (v: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = useCallback(
    (clientX: number) => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const next = Math.round(min + ratio * (max - min));
      onChange(next);
    },
    [min, max, onChange],
  );

  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      onPointerDown={(e) => {
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        updateFromClientX(e.clientX);
      }}
      onPointerUp={(e) => {
        draggingRef.current = false;
        e.currentTarget.releasePointerCapture(e.pointerId);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowUp") {
          e.preventDefault();
          onChange(Math.min(max, value + 5));
        } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
          e.preventDefault();
          onChange(Math.max(min, value - 5));
        }
      }}
      className="relative flex h-9 w-full cursor-ew-resize items-center justify-between overflow-hidden rounded-xl bg-neutral-100/90 px-3 text-xs select-none dark:bg-zinc-900"
    >
      {/* Filled bar */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 bg-neutral-200/90 transition-[width] duration-75 dark:bg-zinc-700/75"
        style={{ width: `${pct}%` }}
      />
      {/* Subtle vertical handle indicator */}
      <div
        className="pointer-events-none absolute top-2 bottom-2 w-[2px] rounded-full bg-neutral-400/70 dark:bg-zinc-400/70"
        style={{ left: `calc(${Math.max(4, Math.min(96, pct))}% - 3px)` }}
      />

      <span className="relative z-10 font-medium text-neutral-500 dark:text-zinc-400">
        {label}
      </span>
      <span className="relative z-10 font-semibold tabular-nums text-neutral-900 dark:text-zinc-100">
        {value}
        {suffix}
      </span>
    </div>
  );
}

const VIEW_ANGLES: Record<ViewMode, { rotX: number; rotZ: number; scale: number; shiftY: number }> = {
  book: { rotX: 55, rotZ: -24, scale: 0.92, shiftY: 14 },
  skyline: { rotX: 70, rotZ: -4, scale: 0.96, shiftY: 22 },
};

export default function BenchoStandingCalendarDemo() {
  const [is3D, setIs3D] = useState(false);
  const [fill, setFill] = useState<FillMode>("light");
  const [view, setView] = useState<ViewMode>("book");
  const [shape, setShape] = useState<ShapeMode>("squares");
  const [colour, setColour] = useState<ColourMode>("colour");
  const [wave, setWave] = useState(50);
  const [height, setHeight] = useState(60);
  const [volume, setVolume] = useState(100);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const [hovered, setHovered] = useState<CommitDay | null>(null);
  const [sweepCol, setSweepCol] = useState<number | null>(null);

  // Orbit rotation offset when user drags the 3D calendar
  const [dragOffset, setDragOffset] = useState({ dX: 0, dZ: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; dX: number; dZ: number } | null>(
    null,
  );

  // Clean up sweep animation interval
  useEffect(() => {
    if (sweepCol === null) return;
    const timer = window.setTimeout(() => {
      if (sweepCol < COLS + 2) {
        setSweepCol(sweepCol + 1);
      } else {
        setSweepCol(null);
      }
    }, 55);
    return () => window.clearTimeout(timer);
  }, [sweepCol]);

  const palette = PALETTES[fill][colour];
  const isDarkStage = fill === "dark";

  const baseAngle = VIEW_ANGLES[view];
  const effectiveRotX = is3D
    ? Math.max(20, Math.min(78, baseAngle.rotX + dragOffset.dX))
    : 0;
  const effectiveRotZ = is3D
    ? Math.max(-55, Math.min(55, baseAngle.rotZ + dragOffset.dZ))
    : 0;

  const cellSize = 10;
  const cellGap = 3.5;

  const handleToggle3D = (next3D: boolean) => {
    setIs3D(next3D);
    playSoftTick(volume, next3D ? 0.85 : 0.35);
  };

  const handleViewChange = (nextView: ViewMode) => {
    setView(nextView);
    setDragOffset({ dX: 0, dZ: 0 });
    if (!is3D) setIs3D(true);
    playSoftTick(volume, 0.7);
  };

  const handlePlaySweep = () => {
    if (!is3D) setIs3D(true);
    setSweepCol(0);
    playSoftTick(volume, 0.9);
  };

  const handleReset = () => {
    setFill("light");
    setView("book");
    setShape("squares");
    setColour("colour");
    setWave(50);
    setHeight(60);
    setVolume(100);
    setDragOffset({ dX: 0, dZ: 0 });
    setHovered(null);
  };

  // Pre-group cells by (col, row)
  const cells = useMemo(() => COMMIT_DATASET.days, []);

  return (
    <div className="relative flex h-[560px] w-full overflow-hidden rounded-xl border bg-background text-foreground">
      {/* Left Interactive Preview Stage */}
      <div
        className={cn(
          "relative flex min-w-0 flex-1 flex-col items-center justify-center overflow-hidden p-5 transition-colors duration-300",
          isDarkStage ? "bg-[#0d0d10]" : "bg-[#f4f4f6]",
        )}
      >
        {/* Top-left subtle mode badge & drag hint */}
        <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2">
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
              isDarkStage
                ? "bg-white/10 text-zinc-300"
                : "bg-white/90 text-neutral-600 shadow-2xs",
            )}
          >
            {is3D
              ? `3D · ${view === "book" ? "Book" : "Skyline"} · Drag to orbit`
              : "2D Flat · Click 3D bars to stand up"}
          </span>
        </div>

        {/* Floating Standing Calendar Card */}
        <div
          className={cn(
            "relative w-full max-w-[392px] rounded-[24px] p-6 transition-all duration-300",
            isDarkStage
              ? "border border-white/10 bg-[#17171b] text-white shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
              : "border border-black/[0.04] bg-white text-neutral-900 shadow-[0_14px_40px_rgba(0,0,0,0.06)]",
          )}
        >
          {/* Card Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-h-[54px]">
              <div className="text-[30px] font-semibold tracking-tight leading-none tabular-nums">
                {hovered
                  ? hovered.commits.toLocaleString()
                  : COMMIT_DATASET.totalCommits.toLocaleString()}
              </div>
              <p
                className={cn(
                  "mt-1.5 text-xs transition-colors",
                  isDarkStage ? "text-zinc-400" : "text-neutral-500",
                )}
              >
                {hovered
                  ? `${hovered.commits === 1 ? "Commit" : "Commits"} on ${hovered.dateLabel}`
                  : "Commits in the last 6 months"}
              </p>
            </div>

            {/* 2D / 3D Segmented Toggle Pill */}
            <div
              className={cn(
                "inline-flex shrink-0 items-center rounded-full p-1 transition-colors",
                isDarkStage ? "bg-zinc-800/90" : "bg-neutral-100",
              )}
            >
              <button
                type="button"
                aria-label="Flat 2D grid view"
                aria-pressed={!is3D}
                onClick={() => handleToggle3D(false)}
                className={cn(
                  "inline-flex size-7 items-center justify-center rounded-full transition-all",
                  !is3D
                    ? isDarkStage
                      ? "bg-zinc-700 text-white shadow-xs"
                      : "bg-white text-neutral-900 shadow-xs"
                    : isDarkStage
                      ? "text-zinc-500 hover:text-zinc-300"
                      : "text-neutral-400 hover:text-neutral-700",
                )}
              >
                <LayoutGrid className="size-3.5" />
              </button>
              <button
                type="button"
                aria-label="3D standing bars view"
                aria-pressed={is3D}
                onClick={() => handleToggle3D(true)}
                className={cn(
                  "inline-flex size-7 items-center justify-center rounded-full transition-all",
                  is3D
                    ? isDarkStage
                      ? "bg-zinc-700 text-white shadow-xs"
                      : "bg-white text-neutral-900 shadow-xs"
                    : isDarkStage
                      ? "text-zinc-500 hover:text-zinc-300"
                      : "text-neutral-400 hover:text-neutral-700",
                )}
              >
                <BarChart2 className="size-3.5" />
              </button>
            </div>
          </div>

          {/* Heatmap / 3D Standing Bar Stage */}
          <div
            onPointerDown={(e) => {
              if (!is3D) return;
              setIsDragging(true);
              dragStartRef.current = {
                x: e.clientX,
                y: e.clientY,
                dX: dragOffset.dX,
                dZ: dragOffset.dZ,
              };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!isDragging || !dragStartRef.current) return;
              const dx = e.clientX - dragStartRef.current.x;
              const dy = e.clientY - dragStartRef.current.y;
              setDragOffset({
                dX: dragStartRef.current.dX - dy * 0.25,
                dZ: dragStartRef.current.dZ + dx * 0.35,
              });
            }}
            onPointerUp={(e) => {
              if (!isDragging) return;
              setIsDragging(false);
              dragStartRef.current = null;
              e.currentTarget.releasePointerCapture(e.pointerId);
            }}
            onMouseLeave={() => setHovered(null)}
            className={cn(
              "bencho-standing-calendar-scene relative mt-4 flex h-[156px] w-full items-center justify-center select-none",
              is3D && (isDragging ? "cursor-grabbing" : "cursor-grab"),
            )}
          >
            <div
              className={cn(
                "bencho-standing-calendar-plane relative",
                isDragging && "bencho-standing-calendar-plane-dragging",
              )}
              style={{
                width: COLS * cellSize + (COLS - 1) * cellGap,
                height: ROWS * cellSize + (ROWS - 1) * cellGap,
                transform: is3D
                  ? `translateY(${baseAngle.shiftY}px) scale(${baseAngle.scale}) rotateX(${effectiveRotX}deg) rotateZ(${effectiveRotZ}deg)`
                  : "translateY(0px) scale(1) rotateX(0deg) rotateZ(0deg)",
              }}
            >
              {/* Subtle baseplate shadow when standing in 3D */}
              <div
                className={cn(
                  "pointer-events-none absolute -inset-2 rounded-xl transition-opacity duration-500",
                  isDarkStage ? "bg-black/40" : "bg-neutral-900/[0.04]",
                  is3D ? "opacity-100" : "opacity-0",
                )}
                style={{ transform: "translateZ(-2px)" }}
              />

              {cells.map((cell) => {
                const left = cell.col * (cellSize + cellGap);
                const top = cell.row * (cellSize + cellGap);

                // Compute radial wave lift from hovered cell or active wave sweep
                let waveBoost = 0;
                if (hovered) {
                  const dist = Math.hypot(
                    cell.col - hovered.col,
                    cell.row - hovered.row,
                  );
                  if (dist < 4.5) {
                    waveBoost = Math.exp(-(dist * dist) / 4.2) * (wave / 100);
                  }
                } else if (sweepCol !== null) {
                  const dist = Math.abs(cell.col - sweepCol);
                  if (dist < 3.5) {
                    waveBoost = Math.exp(-(dist * dist) / 3.2) * (wave / 100);
                  }
                }

                const normalized = cell.commits / COMMIT_DATASET.bestDay;
                const maxBarPx = 12 + (height / 100) * 62;
                const barHeight = is3D
                  ? Math.max(
                      cell.commits > 0 ? 4 : 1.5,
                      normalized * maxBarPx + waveBoost * (18 + height * 0.25),
                    )
                  : 0;

                const isHoveredCell =
                  hovered?.col === cell.col && hovered?.row === cell.row;

                const radius = shape === "circles" ? "9999px" : "2.5px";
                const topColor = palette.top[cell.level];
                const frontColor = palette.front[cell.level];
                const sideColor = palette.side[cell.level];

                return (
                  <div
                    key={`${cell.col}-${cell.row}`}
                    onMouseEnter={() => {
                      setHovered(cell);
                      playSoftTick(volume, cell.level / 5);
                    }}
                    className="bencho-standing-calendar-bar absolute"
                    style={{
                      left,
                      top,
                      width: cellSize,
                      height: cellSize,
                      transform:
                        !is3D && waveBoost > 0.05
                          ? `scale(${1 + waveBoost * 0.28})`
                          : undefined,
                      zIndex: isHoveredCell ? 20 : cell.row,
                    }}
                  >
                    {/* 3D Front Extrusion Face (faces viewer along +Y) */}
                    {is3D && barHeight > 1 && (
                      <div
                        className="bencho-standing-calendar-face"
                        style={{
                          left: 0,
                          top: cellSize,
                          width: cellSize,
                          height: barHeight,
                          backgroundColor: frontColor,
                          borderRadius: shape === "circles" ? "0 0 3px 3px" : "1px",
                          transformOrigin: "top center",
                          transform: "rotateX(90deg)",
                        }}
                      />
                    )}

                    {/* 3D Right Extrusion Face (faces right along +X) */}
                    {is3D && barHeight > 1 && (
                      <div
                        className="bencho-standing-calendar-face"
                        style={{
                          left: cellSize,
                          top: 0,
                          width: barHeight,
                          height: cellSize,
                          backgroundColor: sideColor,
                          borderRadius: shape === "circles" ? "0 3px 3px 0" : "1px",
                          transformOrigin: "left center",
                          transform: "rotateY(-90deg)",
                        }}
                      />
                    )}

                    {/* 3D Left Extrusion Face (visible when orbited clockwise) */}
                    {is3D && barHeight > 1 && effectiveRotZ > 2 && (
                      <div
                        className="bencho-standing-calendar-face"
                        style={{
                          left: -barHeight,
                          top: 0,
                          width: barHeight,
                          height: cellSize,
                          backgroundColor: sideColor,
                          borderRadius: shape === "circles" ? "3px 0 0 3px" : "1px",
                          transformOrigin: "right center",
                          transform: "rotateY(90deg)",
                        }}
                      />
                    )}

                    {/* Top Cap */}
                    <div
                      className="bencho-standing-calendar-top"
                      style={{
                        backgroundColor: topColor,
                        borderRadius: radius,
                        transform: `translateZ(${barHeight}px)`,
                        boxShadow: isHoveredCell
                          ? isDarkStage
                            ? "0 0 0 1.5px rgba(255,255,255,0.85)"
                            : "0 0 0 1.5px rgba(17,17,17,0.75)"
                          : undefined,
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Month Labels */}
          <div
            className={cn(
              "mt-1 grid grid-cols-6 text-[11px] font-medium",
              isDarkStage ? "text-zinc-500" : "text-neutral-400",
            )}
          >
            {MONTHS.map((m) => (
              <span key={m}>{m}</span>
            ))}
          </div>

          {/* 3 KPI Metric Cards */}
          <div className="mt-5 grid grid-cols-3 gap-2.5">
            {[
              { label: "Active days", value: `${COMMIT_DATASET.activeDays}` },
              { label: "Best day", value: `${COMMIT_DATASET.bestDay}` },
              { label: "Streak", value: `${COMMIT_DATASET.longestStreak}d` },
            ].map((stat) => (
              <div
                key={stat.label}
                className={cn(
                  "rounded-2xl px-3.5 py-2.5 transition-colors",
                  isDarkStage ? "bg-white/[0.06]" : "bg-[#f4f4f6]",
                )}
              >
                <div
                  className={cn(
                    "text-[11px] font-medium",
                    isDarkStage ? "text-zinc-400" : "text-neutral-500",
                  )}
                >
                  {stat.label}
                </div>
                <div className="mt-1 text-lg font-semibold leading-none tabular-nums">
                  {stat.value}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom-right Play Wave Sweep button (inspired by Bencho's stage action) */}
        <div className="absolute right-4 bottom-4 flex items-center gap-2">
          <button
            type="button"
            onClick={handlePlaySweep}
            title="Play 3D wave demo"
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium shadow-xs transition-all",
              isDarkStage
                ? "bg-zinc-800 text-zinc-100 hover:bg-zinc-700"
                : "bg-white text-neutral-800 hover:bg-neutral-50",
            )}
          >
            <Play className="size-3 fill-current" />
            <span>Wave demo</span>
          </button>
        </div>
      </div>

      {/* Right Parameter Inspector Panel */}
      <aside className="flex w-[250px] shrink-0 flex-col justify-between border-l bg-background p-4">
        <div>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold tracking-tight text-foreground">
              Standing calendar
            </h3>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset parameters"
              title="Reset parameters"
              className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <RotateCcw className="size-3.5" />
            </button>
          </div>

          <div className="mt-3.5 space-y-2">
            <InspectorSelect
              label="Fill"
              value={fill}
              open={openMenu === "fill"}
              onToggle={() => setOpenMenu((m) => (m === "fill" ? null : "fill"))}
              options={[
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
              ]}
              onChange={(v) => {
                setFill(v);
                setOpenMenu(null);
              }}
            />

            <InspectorSelect
              label="View"
              value={view}
              open={openMenu === "view"}
              onToggle={() => setOpenMenu((m) => (m === "view" ? null : "view"))}
              options={[
                { value: "book", label: "Book" },
                { value: "skyline", label: "Skyline" },
              ]}
              onChange={(v) => {
                handleViewChange(v);
                setOpenMenu(null);
              }}
            />

            <InspectorSelect
              label="Shape"
              value={shape}
              open={openMenu === "shape"}
              onToggle={() => setOpenMenu((m) => (m === "shape" ? null : "shape"))}
              options={[
                { value: "squares", label: "Squares" },
                { value: "circles", label: "Circles" },
              ]}
              onChange={(v) => {
                setShape(v);
                setOpenMenu(null);
              }}
            />

            <InspectorSelect
              label="Colour"
              value={colour}
              open={openMenu === "colour"}
              onToggle={() => setOpenMenu((m) => (m === "colour" ? null : "colour"))}
              options={[
                { value: "colour", label: "Colour" },
                { value: "mono", label: "Mono" },
              ]}
              onChange={(v) => {
                setColour(v);
                setOpenMenu(null);
              }}
            />

            <InspectorSlider
              label="Wave"
              value={wave}
              min={0}
              max={100}
              onChange={setWave}
            />

            <InspectorSlider
              label="Height"
              value={height}
              min={15}
              max={100}
              onChange={(v) => {
                setHeight(v);
                if (!is3D) setIs3D(true);
              }}
            />

            <InspectorSlider
              label="Volume"
              value={volume}
              min={0}
              max={100}
              suffix="%"
              onChange={setVolume}
            />
          </div>
        </div>

        {/* Bottom CTA mirroring Bencho's pill action */}
        <button
          type="button"
          onClick={() => handleToggle3D(!is3D)}
          className="mt-4 inline-flex h-9 w-full items-center justify-center gap-2 rounded-full bg-foreground px-4 text-xs font-semibold text-background transition-opacity hover:opacity-90"
        >
          {is3D ? (
            <>
              <LayoutGrid className="size-3.5" />
              <span>Switch to 2D Flat</span>
            </>
          ) : (
            <>
              <BarChart2 className="size-3.5" />
              <span>Stand up in 3D</span>
            </>
          )}
        </button>
      </aside>
    </div>
  );
}
