// 自建仿制：参考 https://bencho.dev/blocks/avatar-group，不是原作代码
// 依据原站预览截图与交互说明独立实现：5 枚立体渐变叠放头像、近邻衰减抬升/放大、单枚滑动共享姓名 Tooltip、可调 Lift/Grow/Overlap 参数与轻量合成音效

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Play, Square, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";

interface AvatarPerson {
  id: string;
  name: string;
  role: string;
  gradient: string;
  highlight: string;
}

const PEOPLE: AvatarPerson[] = [
  {
    id: "mara",
    name: "Mara",
    role: "Design Lead",
    gradient:
      "radial-gradient(circle at 64% 30%, #60c6ff 0%, #687cff 48%, #7755f6 100%)",
    highlight: "rgba(96, 198, 255, 0.45)",
  },
  {
    id: "kai",
    name: "Kai",
    role: "Frontend Engineer",
    gradient:
      "radial-gradient(circle at 66% 36%, #ff63c3 0%, #f13fa2 48%, #d62d92 100%)",
    highlight: "rgba(255, 99, 195, 0.45)",
  },
  {
    id: "sora",
    name: "Sora",
    role: "Product Designer",
    gradient:
      "radial-gradient(circle at 64% 28%, #ffe159 0%, #f5a623 50%, #f06d42 100%)",
    highlight: "rgba(245, 166, 35, 0.45)",
  },
  {
    id: "theo",
    name: "Theo",
    role: "Systems Architect",
    gradient:
      "radial-gradient(circle at 58% 26%, #59f0a4 0%, #44e654 52%, #2dd462 100%)",
    highlight: "rgba(68, 230, 84, 0.42)",
  },
  {
    id: "elena",
    name: "Elena",
    role: "Motion Director",
    gradient:
      "radial-gradient(circle at 36% 42%, #ffcb57 0%, #f69d52 52%, #f17c67 100%)",
    highlight: "rgba(246, 157, 82, 0.45)",
  },
];

const AVATAR_SIZE = 52;

function playDriftTone(index: number, volume: number) {
  if (volume <= 0 || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const baseFreqs = [523.25, 587.33, 659.25, 739.99, 830.61];
    osc.type = "sine";
    osc.frequency.setValueAtTime(baseFreqs[index % baseFreqs.length], now);
    osc.frequency.exponentialRampToValueAtTime(
      baseFreqs[index % baseFreqs.length] * 1.12,
      now + 0.06,
    );
    const peak = 0.045 * volume;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);
    window.setTimeout(() => {
      void ctx.close();
    }, 150);
  } catch {
    // 浏览器未解锁音频时静默忽略
  }
}

function ParamSlider({
  label,
  value,
  display,
  min,
  max,
  step = 1,
  dark,
  onChange,
}: {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step?: number;
  dark: boolean;
  onChange: (next: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label
      className={cn(
        "relative flex h-8 cursor-pointer items-center justify-between overflow-hidden rounded-lg px-2.5 text-xs select-none",
        dark
          ? "bg-white/[0.06] text-neutral-300"
          : "bg-neutral-200/70 text-neutral-700",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 transition-[width] duration-75",
          dark ? "bg-white/[0.12]" : "bg-neutral-300/80",
        )}
        style={{ width: `${pct}%` }}
      />
      <span className="relative z-10 font-medium">{label}</span>
      <span
        className={cn(
          "relative z-10 font-mono text-[11px] tabular-nums",
          dark ? "text-neutral-200" : "text-neutral-900",
        )}
      >
        {display}
      </span>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="absolute inset-0 z-20 cursor-ew-resize opacity-0"
      />
    </label>
  );
}

export default function BenchoAvatarGroupDemo() {
  const reducedMotion = useReducedMotion();
  const [fill, setFill] = useState<"light" | "dark">("light");
  const [lift, setLift] = useState(4);
  const [grow, setGrow] = useState(5);
  const [overlap, setOverlap] = useState(8);
  const [soundOn, setSoundOn] = useState(true);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [playingDemo, setPlayingDemo] = useState(false);

  const rowRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [tooltipX, setTooltipX] = useState<number | null>(null);

  const isDark = fill === "dark";

  const updateTooltipPosition = useCallback((idx: number | null) => {
    if (idx === null) return;
    const row = rowRef.current;
    const item = itemRefs.current[idx];
    if (!row || !item) return;
    const rowRect = row.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    setTooltipX(itemRect.left - rowRect.left + itemRect.width / 2);
  }, []);

  const selectIndex = useCallback(
    (idx: number | null, playAudio = true) => {
      setActiveIndex((current) => {
        if (current !== idx && idx !== null) {
          setPrevIndex(current);
          if (playAudio && soundOn) {
            playDriftTone(idx, 1);
          }
        }
        return idx;
      });
      if (idx !== null) {
        updateTooltipPosition(idx);
      }
    },
    [soundOn, updateTooltipPosition],
  );

  // overlap 改变时刷新当前 tooltip 的锚点坐标
  useEffect(() => {
    if (activeIndex !== null) {
      updateTooltipPosition(activeIndex);
    }
  }, [overlap, activeIndex, updateTooltipPosition]);

  // 自动演示播放：模拟指针顺滑扫过 5 枚头像
  useEffect(() => {
    if (!playingDemo) return;
    let step = 0;
    const sequence: (number | null)[] = [0, 1, 2, 3, 4, 3, 2, null];
    selectIndex(sequence[0], false);
    const timer = window.setInterval(() => {
      step += 1;
      if (step >= sequence.length) {
        setPlayingDemo(false);
        return;
      }
      selectIndex(sequence[step], false);
    }, 520);
    return () => window.clearInterval(timer);
  }, [playingDemo, selectIndex]);

  const activePerson = activeIndex !== null ? PEOPLE[activeIndex] : null;
  const slideDir =
    activeIndex !== null && prevIndex !== null
      ? activeIndex >= prevIndex
        ? 1
        : -1
      : 1;

  return (
    <div className="mx-auto w-full max-w-[580px]">
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl border transition-colors duration-200",
          isDark
            ? "border-neutral-800 bg-[#141416] text-neutral-100"
            : "border-neutral-200/90 bg-[#f6f6f7] text-neutral-900",
        )}
      >
        {/* 主舞台 */}
        <div className="relative flex min-h-[248px] flex-col items-center justify-center px-6 pt-12 pb-10">
          <div
            ref={rowRef}
            onMouseLeave={() => {
              if (!playingDemo) selectIndex(null, false);
            }}
            className="relative inline-flex items-center"
          >
            {/* 单枚共享滑动姓名 Tooltip */}
            <AnimatePresence>
              {activePerson && tooltipX !== null && (
                <motion.div
                  key="shared-tooltip"
                  initial={{ opacity: 0, y: 6, scale: 0.92, x: tooltipX }}
                  animate={{
                    opacity: 1,
                    y: -(lift + 12),
                    scale: 1,
                    x: tooltipX,
                  }}
                  exit={{ opacity: 0, y: 4, scale: 0.94 }}
                  transition={
                    reducedMotion
                      ? { duration: 0.1 }
                      : {
                          x: { type: "spring", stiffness: 460, damping: 32 },
                          y: { type: "spring", stiffness: 440, damping: 30 },
                          opacity: { duration: 0.14 },
                          scale: { duration: 0.14 },
                        }
                  }
                  style={{ left: 0 }}
                  className="pointer-events-none absolute -top-9 z-30 -translate-x-1/2"
                >
                  <div
                    className={cn(
                      "relative flex items-center gap-1.5 overflow-hidden rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap shadow-md",
                      isDark
                        ? "bg-white text-neutral-950 shadow-black/40"
                        : "bg-neutral-900 text-white shadow-neutral-900/20",
                    )}
                  >
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={activePerson.id}
                        initial={{
                          opacity: 0,
                          x: reducedMotion ? 0 : slideDir * 8,
                          filter: "blur(2px)",
                        }}
                        animate={{
                          opacity: 1,
                          x: 0,
                          filter: "blur(0px)",
                        }}
                        exit={{
                          opacity: 0,
                          x: reducedMotion ? 0 : -slideDir * 8,
                          filter: "blur(2px)",
                        }}
                        transition={{ duration: 0.16, ease: "easeOut" }}
                        className="inline-flex items-center gap-1.5"
                      >
                        <span>{activePerson.name}</span>
                        <span
                          className={cn(
                            "text-[11px] font-normal",
                            isDark ? "text-neutral-500" : "text-neutral-400",
                          )}
                        >
                          {activePerson.role}
                        </span>
                      </motion.span>
                    </AnimatePresence>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 五枚彩色渐变叠放头像 */}
            <div className="flex items-center">
              {PEOPLE.map((person, index) => {
                const dist =
                  activeIndex === null ? null : Math.abs(index - activeIndex);
                // 悬停目标抬升 100%，紧邻抬升 42%，次邻抬升 12%
                const falloff =
                  dist === 0 ? 1 : dist === 1 ? 0.42 : dist === 2 ? 0.12 : 0;
                const itemLift = -(lift * falloff);
                const itemScale = 1 + (grow / 100) * falloff;
                const isActive = dist === 0;

                return (
                  <motion.button
                    key={person.id}
                    ref={(el) => {
                      itemRefs.current[index] = el;
                    }}
                    type="button"
                    aria-label={`${person.name} — ${person.role}`}
                    onMouseEnter={() => {
                      if (playingDemo) setPlayingDemo(false);
                      selectIndex(index, true);
                    }}
                    onFocus={() => selectIndex(index, false)}
                    onBlur={() => {
                      if (!playingDemo) selectIndex(null, false);
                    }}
                    onClick={() => {
                      if (playingDemo) setPlayingDemo(false);
                      selectIndex(activeIndex === index ? null : index, true);
                    }}
                    animate={{
                      y: itemLift,
                      scale: itemScale,
                    }}
                    transition={
                      reducedMotion
                        ? { duration: 0.08 }
                        : {
                            type: "spring",
                            stiffness: 420,
                            damping: 26,
                            mass: 0.7,
                          }
                    }
                    style={{
                      width: AVATAR_SIZE,
                      height: AVATAR_SIZE,
                      marginLeft: index === 0 ? 0 : -overlap,
                      zIndex: isActive ? 20 : PEOPLE.length - Math.abs(index - (activeIndex ?? 0)),
                    }}
                    className={cn(
                      "relative shrink-0 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                      isDark
                        ? "ring-[3px] ring-[#141416]"
                        : "ring-[3px] ring-white",
                    )}
                  >
                    <span
                      className="block size-full rounded-full transition-shadow duration-200"
                      style={{
                        background: person.gradient,
                        boxShadow: isActive
                          ? `0 10px 20px -6px ${person.highlight}, inset 0 1px 2px rgba(255,255,255,0.45)`
                          : "0 3px 8px -2px rgba(0,0,0,0.14), inset 0 1px 1.5px rgba(255,255,255,0.35)",
                      }}
                    />
                  </motion.button>
                );
              })}
            </div>
          </div>

          <p
            className={cn(
              "mt-7 text-[11px] transition-colors",
              isDark ? "text-neutral-500" : "text-neutral-400",
            )}
          >
            悬停或横扫头像查看近邻波浪抬升与共享滑移标牌
          </p>

          {/* 右下角 Bencho 同款自动演示与音效开关 */}
          <div className="absolute right-3.5 bottom-3.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPlayingDemo((p) => !p)}
              title={playingDemo ? "停止演示" : "播放演示"}
              aria-label={playingDemo ? "Stop demo" : "Play demo"}
              className={cn(
                "flex size-8 cursor-pointer items-center justify-center rounded-full border transition-colors",
                isDark
                  ? "border-neutral-700 bg-neutral-800/90 text-neutral-200 hover:bg-neutral-700"
                  : "border-neutral-200 bg-white text-neutral-700 shadow-xs hover:bg-neutral-100",
              )}
            >
              {playingDemo ? (
                <Square className="size-3 fill-current" />
              ) : (
                <Play className="size-3.5 translate-x-[0.5px] fill-current" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setSoundOn((s) => !s)}
              title={soundOn ? "关闭音效" : "开启音效"}
              aria-label={soundOn ? "Mute sound" : "Enable sound"}
              className={cn(
                "flex size-8 cursor-pointer items-center justify-center rounded-full border transition-colors",
                isDark
                  ? "border-neutral-700 bg-neutral-800/90 text-neutral-200 hover:bg-neutral-700"
                  : "border-neutral-200 bg-white text-neutral-700 shadow-xs hover:bg-neutral-100",
              )}
            >
              {soundOn ? (
                <Volume2 className="size-3.5" />
              ) : (
                <VolumeX className="size-3.5 opacity-55" />
              )}
            </button>
          </div>
        </div>

        {/* 底部参数微调面板（还原 Bencho 右侧 Fill / Lift / Grow / Overlap） */}
        <div
          className={cn(
            "grid grid-cols-2 gap-2 border-t p-3 sm:grid-cols-4",
            isDark
              ? "border-neutral-800 bg-[#1a1a1d]"
              : "border-neutral-200/80 bg-white",
          )}
        >
          <button
            type="button"
            onClick={() => setFill((f) => (f === "light" ? "dark" : "light"))}
            className={cn(
              "flex h-8 cursor-pointer items-center justify-between rounded-lg px-2.5 text-xs transition-colors",
              isDark
                ? "bg-white/[0.06] text-neutral-300 hover:bg-white/[0.1]"
                : "bg-neutral-200/70 text-neutral-700 hover:bg-neutral-200",
            )}
          >
            <span className="font-medium">Fill</span>
            <span
              className={cn(
                "font-mono text-[11px]",
                isDark ? "text-neutral-200" : "text-neutral-900",
              )}
            >
              {isDark ? "Dark" : "Light"}
            </span>
          </button>
          <ParamSlider
            label="Lift"
            value={lift}
            display={`${lift}px`}
            min={0}
            max={12}
            dark={isDark}
            onChange={setLift}
          />
          <ParamSlider
            label="Grow"
            value={grow}
            display={`${grow}%`}
            min={0}
            max={20}
            dark={isDark}
            onChange={setGrow}
          />
          <ParamSlider
            label="Overlap"
            value={overlap}
            display={`${overlap}px`}
            min={0}
            max={18}
            dark={isDark}
            onChange={setOverlap}
          />
        </div>
      </div>
    </div>
  );
}
