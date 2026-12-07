// 自建仿制：参考 https://bencho.dev/blocks/peek-rating，不是原作代码
// 交互：指针滑过 5 枚评分图标时按距离呈波浪探头抬升（受 Lift 调节）；点击伴随弹簧回弹与可选 Web Audio 触觉音效；右侧参数栏支持 Fill/Stroke/Colour/Shape/Lift/Volume 实时调节。

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";

type FillMode = "Light" | "Dark";
type StrokeMode = "Off" | "On";
type ColourMode = "Colour" | "Mono";
type ShapeMode = "Star" | "Heart" | "Flame" | "Sparkle";

const RATING_LABELS = ["", "Terrible", "Bad", "Okay", "Good", "Amazing"] as const;

const SHAPE_COLORS: Record<ShapeMode, { fill: string; glow: string }> = {
  Star: { fill: "#f59e0b", glow: "rgba(245, 158, 11, 0.28)" },
  Heart: { fill: "#f43f5e", glow: "rgba(244, 63, 94, 0.28)" },
  Flame: { fill: "#f97316", glow: "rgba(249, 115, 22, 0.28)" },
  Sparkle: { fill: "#8b5cf6", glow: "rgba(139, 92, 246, 0.28)" },
};

/** 合成轻快的触觉点击音，音高随星级递增 */
function playTactileTone(step: number, volumePct: number, kind: "hover" | "select") {
  if (volumePct <= 0 || typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    const osc = ctx.createOscillator();
    const baseGain = (volumePct / 100) * (kind === "select" ? 0.14 : 0.045);

    // 五声音阶递增频率
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0];
    const freq = notes[Math.max(0, Math.min(4, step - 1))];

    osc.type = kind === "select" ? "triangle" : "sine";
    osc.frequency.setValueAtTime(freq, now);
    if (kind === "select") {
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.07);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, baseGain), now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (kind === "select" ? 0.19 : 0.08));

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 300);
  } catch {
    // 浏览器未解锁音频上下文时静默忽略
  }
}

function ShapeGlyph({
  shape,
  filled,
  color,
  emptyColor,
}: {
  shape: ShapeMode;
  filled: boolean;
  color: string;
  emptyColor: string;
}) {
  const fill = filled ? color : emptyColor;

  if (shape === "Heart") {
    return (
      <svg viewBox="0 0 28 28" className="size-8 overflow-visible" aria-hidden="true">
        <path
          d="M14 24.2c-.4 0-.8-.15-1.1-.42C8.35 19.85 3.2 15.65 3.2 10.35 3.2 6.85 5.95 4.2 9.25 4.2c1.95 0 3.72.95 4.75 2.42C15.03 5.15 16.8 4.2 18.75 4.2c3.3 0 6.05 2.65 6.05 6.15 0 5.3-5.15 9.5-9.7 13.43-.3.27-.7.42-1.1.42Z"
          fill={fill}
          className="transition-colors duration-150"
        />
      </svg>
    );
  }

  if (shape === "Flame") {
    return (
      <svg viewBox="0 0 28 28" className="size-8 overflow-visible" aria-hidden="true">
        <path
          d="M14.7 2.8c.55 3.2-1.2 5.45-2.75 7.2-1.35 1.52-2.25 2.88-2.25 4.7 0 1.48.9 2.75 2.15 3.28-.35-1.45.28-2.95 1.65-3.95.25 1.85 1.65 2.95 1.65 4.82 0 1.35-.62 2.45-1.55 3.15 4.15-.35 7.4-3.75 7.4-8.1 0-4.95-3.55-8.95-6.3-11.1ZM12.8 24.4c-3.8-.55-6.6-3.68-6.6-7.65 0-2.85 1.45-5.35 3.45-7.4-.18 1.5.22 2.75 1.1 3.65-.9 1.15-1.45 2.52-1.45 4.05 0 2.9 1.45 5.5 3.5 7.35Z"
          fill={fill}
          className="transition-colors duration-150"
        />
      </svg>
    );
  }

  if (shape === "Sparkle") {
    return (
      <svg viewBox="0 0 28 28" className="size-8 overflow-visible" aria-hidden="true">
        <path
          d="M14 2.5c.6 0 1.12.38 1.3.95l2.18 6.72a2.2 2.2 0 0 0 1.42 1.42l6.72 2.18c.57.18.95.7.95 1.3s-.38 1.12-.95 1.3l-6.72 2.18a2.2 2.2 0 0 0-1.42 1.42l-2.18 6.72a1.37 1.37 0 0 1-2.6 0l-2.18-6.72a2.2 2.2 0 0 0-1.42-1.42L2.38 16.37a1.37 1.37 0 0 1 0-2.6l6.72-2.18a2.2 2.2 0 0 0 1.42-1.42l2.18-6.72c.18-.57.7-.95 1.3-.95Z"
          fill={fill}
          className="transition-colors duration-150"
        />
      </svg>
    );
  }

  // 默认圆润五角星，贴合 Bencho 视觉比例
  return (
    <svg viewBox="0 0 28 28" className="size-8 overflow-visible" aria-hidden="true">
      <path
        d="M12.74 3.65a1.4 1.4 0 0 1 2.52 0l2.53 5.14a1.4 1.4 0 0 0 1.05.77l5.67.82a1.4 1.4 0 0 1 .78 2.39l-4.1 4a1.4 1.4 0 0 0-.4 1.24l.97 5.64a1.4 1.4 0 0 1-2.03 1.48l-5.07-2.67a1.4 1.4 0 0 0-1.3 0l-5.07 2.67a1.4 1.4 0 0 1-2.03-1.48l.97-5.64a1.4 1.4 0 0 0-.4-1.24l-4.1-4a1.4 1.4 0 0 1 .78-2.39l5.67-.82a1.4 1.4 0 0 0 1.05-.77l2.51-5.14Z"
        fill={fill}
        className="transition-colors duration-150"
      />
    </svg>
  );
}

function KnobSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (next: T) => void;
}) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("mousedown", onPointerDown);
    return () => window.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex h-9 w-full cursor-pointer items-center justify-between rounded-[10px] bg-neutral-100/90 px-3 text-[13px] transition-colors hover:bg-neutral-200/70 dark:bg-neutral-800/80 dark:hover:bg-neutral-800"
      >
        <span className="text-neutral-500 dark:text-neutral-400">{label}</span>
        <span className="inline-flex items-center gap-1 font-medium text-neutral-900 dark:text-neutral-100">
          {value}
          <ChevronDown
            className={cn(
              "size-3.5 text-neutral-400 transition-transform duration-150",
              open && "rotate-180",
            )}
          />
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="absolute right-0 left-0 z-30 mt-1 overflow-hidden rounded-[10px] border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-700 dark:bg-neutral-900"
          >
            {options.map((opt) => {
              const active = opt === value;
              return (
                <button
                  key={opt}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(opt);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-[7px] px-2.5 py-1.5 text-left text-xs font-medium transition-colors",
                    active
                      ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-950"
                      : "text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800",
                  )}
                >
                  <span>{opt}</span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function KnobSlider({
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
  onChange: (next: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = useCallback(
    (clientX: number) => {
      const rect = trackRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0) return;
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
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
          e.preventDefault();
          onChange(Math.max(min, value - 5));
        } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
          e.preventDefault();
          onChange(Math.min(max, value + 5));
        }
      }}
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
      className="relative flex h-9 w-full cursor-ew-resize items-center justify-between overflow-hidden rounded-[10px] bg-neutral-100/90 px-3 text-[13px] select-none dark:bg-neutral-800/80"
    >
      <div
        className="pointer-events-none absolute inset-y-0 left-0 bg-neutral-200/90 transition-[width] duration-75 dark:bg-neutral-700/75"
        style={{ width: `${pct}%` }}
      >
        {pct > 6 && (
          <span className="absolute top-1/2 right-1.5 h-3.5 w-[2px] -translate-y-1/2 rounded-full bg-neutral-400/80 dark:bg-neutral-400" />
        )}
      </div>
      <span className="relative z-10 text-neutral-500 dark:text-neutral-400">{label}</span>
      <span className="relative z-10 font-medium tabular-nums text-neutral-900 dark:text-neutral-100">
        {value}
        {suffix}
      </span>
    </div>
  );
}

export default function BenchoPeekRatingDemo() {
  const [fill, setFill] = useState<FillMode>(() =>
    typeof document !== "undefined" && document.documentElement.classList.contains("dark")
      ? "Dark"
      : "Light",
  );
  const [stroke, setStroke] = useState<StrokeMode>("Off");
  const [colour, setColour] = useState<ColourMode>("Colour");
  const [shape, setShape] = useState<ShapeMode>("Star");
  const [lift, setLift] = useState(50);
  const [volume, setVolume] = useState(100);

  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [popIndex, setPopIndex] = useState(0);

  const isDarkCard = fill === "Dark";
  const activeCount = hovered || rating;
  const maxLiftPx = 2 + (lift / 100) * 14; // 2px ~ 16px

  const activeColor =
    colour === "Colour"
      ? SHAPE_COLORS[shape].fill
      : isDarkCard
        ? "#fafafa"
        : "#18181b";

  const emptyColor = isDarkCard ? "#2f2f35" : "#d4d4d8";

  const orbBackground =
    colour === "Colour"
      ? activeCount >= 4
        ? "radial-gradient(circle at 28% 24%, #ffb457 0%, #ff637d 58%, #e13b93 100%)"
        : activeCount > 0 && activeCount <= 2
          ? "radial-gradient(circle at 30% 25%, #fda4af 0%, #fb7185 55%, #be123c 100%)"
          : "radial-gradient(circle at 28% 24%, #ff8a5b 0%, #f44382 62%, #dd3890 100%)"
      : isDarkCard
        ? "radial-gradient(circle at 30% 25%, #71717a 0%, #3f3f46 60%, #27272a 100%)"
        : "radial-gradient(circle at 30% 25%, #d4d4d8 0%, #71717a 62%, #3f3f46 100%)";

  const handleSelect = (val: number) => {
    const next = rating === val ? 0 : val;
    setRating(next);
    if (next > 0) {
      setPopIndex(val);
      playTactileTone(val, volume, "select");
      window.setTimeout(() => setPopIndex(0), 260);
    }
  };

  return (
    <div className="flex w-full flex-col items-stretch gap-4 sm:flex-row">
      {/* 左侧预览舞台 */}
      <div
        className={cn(
          "relative flex min-h-[296px] flex-1 flex-col items-center justify-center rounded-2xl p-6 transition-colors duration-200",
          isDarkCard
            ? "bg-[#0d0d10]"
            : "bg-[#f4f4f5]",
        )}
      >
        <div
          className={cn(
            "flex w-full max-w-[272px] flex-col items-center rounded-[28px] px-7 py-8 transition-all duration-200",
            isDarkCard
              ? "bg-[#18181b] text-neutral-100 shadow-[0_14px_38px_-16px_rgba(0,0,0,0.65)]"
              : "bg-white text-neutral-900 shadow-[0_10px_30px_-14px_rgba(0,0,0,0.12)]",
            stroke === "On" &&
              (isDarkCard
                ? "ring-1 ring-white/12"
                : "ring-1 ring-neutral-900/10"),
          )}
        >
          {/* 顶部渐变圆球 */}
          <motion.div
            animate={{
              scale: popIndex > 0 ? 1.09 : activeCount > 0 ? 1.03 : 1,
              y: hovered > 0 ? -2 : 0,
            }}
            transition={{ type: "spring", stiffness: 420, damping: 24 }}
            className="mb-4 size-12 rounded-full shadow-inner"
            style={{
              background: orbBackground,
              boxShadow:
                colour === "Colour" && activeCount > 0
                  ? `0 8px 20px -6px ${SHAPE_COLORS[shape].glow}`
                  : undefined,
            }}
          />

          <p
            className={cn(
              "mb-5 text-[16px] font-medium tracking-[-0.015em]",
              isDarkCard ? "text-neutral-100" : "text-neutral-900",
            )}
          >
            How was your ride?
          </p>

          {/* 五枚波浪探头星标 */}
          <div
            role="radiogroup"
            aria-label="How was your ride?"
            onMouseLeave={() => setHovered(0)}
            className="mb-4 flex items-center justify-center gap-1.5 py-1"
          >
            {[1, 2, 3, 4, 5].map((index) => {
              const isFilled = index <= activeCount;
              const isPopping = popIndex === index;

              // 波浪探头曲线：悬停项抬升最高，相邻按距离衰减
              let yOffset = 0;
              let scaleTarget = 1;
              let rotateDeg = 0;

              if (hovered > 0) {
                const dist = Math.abs(index - hovered);
                if (dist === 0) {
                  yOffset = -maxLiftPx;
                  scaleTarget = 1.14;
                  rotateDeg = (index - 3) * 2.5;
                } else if (dist === 1) {
                  yOffset = -maxLiftPx * 0.48;
                  scaleTarget = 1.05;
                  rotateDeg = index < hovered ? -2 : 2;
                } else if (dist === 2) {
                  yOffset = -maxLiftPx * 0.14;
                  scaleTarget = 1.01;
                }
              } else if (rating > 0 && index <= rating) {
                yOffset = -Math.min(3, maxLiftPx * 0.18);
              }

              return (
                <motion.button
                  key={index}
                  type="button"
                  role="radio"
                  aria-checked={rating === index}
                  aria-label={`${index} ${shape}${index > 1 ? "s" : ""} - ${RATING_LABELS[index]}`}
                  onMouseEnter={() => {
                    if (hovered !== index) {
                      setHovered(index);
                      playTactileTone(index, volume, "hover");
                    }
                  }}
                  onFocus={() => setHovered(index)}
                  onBlur={() => setHovered(0)}
                  onClick={() => handleSelect(index)}
                  animate={{
                    y: yOffset,
                    scale: isPopping ? [1, 0.84, 1.24, 1] : scaleTarget,
                    rotate: rotateDeg,
                  }}
                  transition={
                    isPopping
                      ? { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
                      : { type: "spring", stiffness: 520, damping: 28, mass: 0.65 }
                  }
                  className="relative flex size-9 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <ShapeGlyph
                    shape={shape}
                    filled={isFilled}
                    color={activeColor}
                    emptyColor={emptyColor}
                  />
                </motion.button>
              );
            })}
          </div>

          {/* 底部反馈文案 */}
          <div className="relative flex h-5 w-full items-center justify-center overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={activeCount === 0 ? "idle" : `${activeCount}-${hovered > 0 ? "h" : "r"}`}
                initial={{ opacity: 0, y: 6, filter: "blur(2px)" }}
                animate={{ opacity: 1, y: 0, [ "filter" ]: "blur(0px)" }}
                exit={{ opacity: 0, y: -6, filter: "blur(2px)" }}
                transition={{ duration: 0.14 }}
                className={cn(
                  "text-xs font-medium",
                  activeCount === 0
                    ? isDarkCard
                      ? "text-neutral-500"
                      : "text-neutral-400"
                    : isDarkCard
                      ? "text-neutral-200"
                      : "text-neutral-700",
                )}
              >
                {activeCount === 0
                  ? "Tap to rate"
                  : hovered > 0
                    ? RATING_LABELS[hovered]
                    : `${RATING_LABELS[rating]} · ${rating}/5`}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>

        {rating > 0 && (
          <button
            type="button"
            onClick={() => {
              setRating(0);
              setHovered(0);
            }}
            className={cn(
              "mt-3 inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
              isDarkCard
                ? "text-neutral-400 hover:bg-white/10 hover:text-neutral-200"
                : "text-neutral-500 hover:bg-black/5 hover:text-neutral-800",
            )}
          >
            <RotateCcw className="size-3" />
            Reset rating
          </button>
        )}
      </div>

      {/* 右侧 Bencho 风格调参栏 */}
      <div className="flex w-full shrink-0 flex-col gap-2 rounded-2xl border border-neutral-200/80 bg-white p-3.5 shadow-xs sm:w-[216px] dark:border-neutral-800 dark:bg-neutral-900">
        <div className="mb-1 flex items-center justify-between px-0.5">
          <span className="text-[14px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            Peek rating
          </span>
          <span className="rounded-md bg-neutral-100 px-1.5 py-0.5 text-[10px] font-medium text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
            Controls
          </span>
        </div>

        <KnobSelect
          label="Fill"
          value={fill}
          options={["Light", "Dark"] as const}
          onChange={setFill}
        />
        <KnobSelect
          label="Stroke"
          value={stroke}
          options={["Off", "On"] as const}
          onChange={setStroke}
        />
        <KnobSelect
          label="Colour"
          value={colour}
          options={["Colour", "Mono"] as const}
          onChange={setColour}
        />
        <KnobSelect
          label="Shape"
          value={shape}
          options={["Star", "Heart", "Flame", "Sparkle"] as const}
          onChange={setShape}
        />
        <KnobSlider label="Lift" value={lift} min={0} max={100} onChange={setLift} />
        <KnobSlider
          label="Volume"
          value={volume}
          min={0}
          max={100}
          suffix="%"
          onChange={setVolume}
        />
      </div>
    </div>
  );
}
