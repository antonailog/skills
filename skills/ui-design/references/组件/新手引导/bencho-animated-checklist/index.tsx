// 自建仿制：参考 https://bencho.dev/blocks/checklist，不是原作代码
// 实现说明：独立仿制 Bencho Animated Checklist 的微交互清单与右侧实时参数台，包含弹簧物理复选框、动态划掉线、Web Audio 拟真音效、新增/删除任务行，以及 Fill / Stroke / Bounce / Corner / Box / Volume 六项实时参数调节。

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  ChevronDown,
  PanelRightClose,
  PanelRightOpen,
  Play,
  RotateCcw,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";

interface TaskItem {
  id: string;
  label: string;
  checked: boolean;
}

const INITIAL_TASKS: TaskItem[] = [
  { id: "t1", label: "Book the studio", checked: true },
  { id: "t2", label: "Send the estimate", checked: false },
  { id: "t3", label: "Pick a typeface", checked: false },
];

type FillMode = "Light" | "Dark";
type StrokeMode = "Off" | "On";

function useTactileAudio() {
  const ctxRef = useRef<AudioContext | null>(null);

  const getContext = useCallback(() => {
    if (typeof window === "undefined") return null;
    if (!ctxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      ctxRef.current = new AudioCtx();
    }
    if (ctxRef.current.state === "suspended") {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, []);

  const playCheck = useCallback(
    (checked: boolean, volumePct: number) => {
      if (volumePct <= 0) return;
      try {
        const ctx = getContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const gainVal = (volumePct / 100) * 0.14;

        // Soft pitched pop
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = checked ? "triangle" : "sine";
        osc.frequency.setValueAtTime(checked ? 460 : 390, now);
        osc.frequency.exponentialRampToValueAtTime(
          checked ? 880 : 230,
          now + (checked ? 0.055 : 0.05),
        );

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(gainVal, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.08);

        // Crisp subtle harmonic tick when checking
        if (checked) {
          const tick = ctx.createOscillator();
          const tickGain = ctx.createGain();
          tick.type = "sine";
          tick.frequency.setValueAtTime(1320, now + 0.012);
          tick.frequency.exponentialRampToValueAtTime(1760, now + 0.05);
          tickGain.gain.setValueAtTime(0.0001, now + 0.012);
          tickGain.gain.linearRampToValueAtTime(gainVal * 0.45, now + 0.018);
          tickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
          tick.connect(tickGain);
          tickGain.connect(ctx.destination);
          tick.start(now + 0.012);
          tick.stop(now + 0.06);
        }
      } catch {
        // Ignore audio errors when blocked by browser autoplay policy
      }
    },
    [getContext],
  );

  const playAdd = useCallback(
    (volumePct: number) => {
      if (volumePct <= 0) return;
      try {
        const ctx = getContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const gainVal = (volumePct / 100) * 0.09;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(540, now);
        osc.frequency.exponentialRampToValueAtTime(720, now + 0.04);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(gainVal, now + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.055);
      } catch {
        // Ignore audio errors
      }
    },
    [getContext],
  );

  useEffect(() => {
    return () => {
      ctxRef.current?.close().catch(() => {});
    };
  }, []);

  return { playCheck, playAdd };
}

interface ScrubberProps {
  label: string;
  value: number;
  min: number;
  max: number;
  displayValue: string;
  onChange: (value: number) => void;
}

function ScrubberControl({
  label,
  value,
  min,
  max,
  displayValue,
  onChange,
}: ScrubberProps) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  return (
    <div className="relative flex h-9 w-full select-none items-center justify-between overflow-hidden rounded-[10px] bg-[#f4f4f5] px-3 text-[12px] dark:bg-zinc-800/80">
      {/* Filled scrubber progress */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 rounded-l-[10px] bg-[#e4e4e7] transition-[width] duration-75 dark:bg-zinc-700/90"
        style={{ width: `${pct}%` }}
      >
        {pct > 6 && (
          <span className="absolute top-1/2 right-1.5 h-3.5 w-[2px] -translate-y-1/2 rounded-full bg-zinc-400/80 dark:bg-zinc-400/60" />
        )}
      </div>

      <span className="pointer-events-none relative z-10 font-medium text-zinc-600 dark:text-zinc-300">
        {label}
      </span>
      <span className="pointer-events-none relative z-10 font-medium text-zinc-900 tabular-nums dark:text-zinc-100">
        {displayValue}
      </span>

      <input
        aria-label={label}
        className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
        max={max}
        min={min}
        onChange={(e) => onChange(Number(e.target.value))}
        type="range"
        value={value}
      />
    </div>
  );
}

interface SelectPillProps<T extends string> {
  label: string;
  value: T;
  options: readonly T[];
  open: boolean;
  onToggle: () => void;
  onSelect: (val: T) => void;
}

function SelectPill<T extends string>({
  label,
  value,
  options,
  open,
  onToggle,
  onSelect,
}: SelectPillProps<T>) {
  return (
    <div className="relative">
      <button
        aria-expanded={open}
        className="flex h-9 w-full cursor-pointer items-center justify-between rounded-[10px] bg-[#f4f4f5] px-3 text-[12px] transition-colors hover:bg-[#ebebee] dark:bg-zinc-800/80 dark:hover:bg-zinc-800"
        onClick={onToggle}
        type="button"
      >
        <span className="font-medium text-zinc-600 dark:text-zinc-300">
          {label}
        </span>
        <span className="inline-flex items-center gap-1 font-medium text-zinc-900 dark:text-zinc-100">
          {value}
          <ChevronDown
            className={cn(
              "size-3.5 text-zinc-400 transition-transform duration-150",
              open && "rotate-180",
            )}
          />
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="absolute top-[calc(100%+4px)] right-0 left-0 z-30 overflow-hidden rounded-xl border border-zinc-200/90 bg-white p-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.14 }}
          >
            {options.map((opt) => {
              const active = opt === value;
              return (
                <button
                  key={opt}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12px] transition-colors",
                    active
                      ? "bg-zinc-100 font-medium text-zinc-950 dark:bg-zinc-800 dark:text-zinc-50"
                      : "text-zinc-600 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800/60",
                  )}
                  onClick={() => onSelect(opt)}
                  type="button"
                >
                  <span>{opt}</span>
                  {active && (
                    <Check className="size-3.5 text-zinc-900 dark:text-zinc-100" />
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function BenchoAnimatedChecklistDemo() {
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [newTaskText, setNewTaskText] = useState("");
  const [fill, setFill] = useState<FillMode>("Light");
  const [stroke, setStroke] = useState<StrokeMode>("Off");
  const [bounce, setBounce] = useState(50);
  const [corner, setCorner] = useState(20);
  const [boxSize, setBoxSize] = useState(18);
  const [volume, setVolume] = useState(100);
  const [showInspector, setShowInspector] = useState(true);
  const [openMenu, setOpenMenu] = useState<"fill" | "stroke" | null>(null);
  const [isReplaying, setIsReplaying] = useState(false);

  const { playCheck, playAdd } = useTactileAudio();
  const replayTimersRef = useRef<number[]>([]);
  const nextIdRef = useRef(4);

  const clearReplayTimers = useCallback(() => {
    for (const id of replayTimersRef.current) {
      window.clearTimeout(id);
    }
    replayTimersRef.current = [];
    setIsReplaying(false);
  }, []);

  useEffect(() => {
    return () => clearReplayTimers();
  }, [clearReplayTimers]);

  // Spring physics derived smoothly from Bounce (0..100)
  const bounceRatio = bounce / 100;
  const checkboxSpring = {
    type: "spring" as const,
    stiffness: 380 + (1 - bounceRatio) * 140,
    damping: Math.max(8, 34 - bounceRatio * 24),
    mass: 0.72 + bounceRatio * 0.18,
  };

  const strikeSpring = {
    type: "spring" as const,
    stiffness: 320 + (1 - bounceRatio) * 120,
    damping: Math.max(14, 34 - bounceRatio * 18),
  };

  const toggleTask = useCallback(
    (id: string) => {
      setTasks((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const nextChecked = !item.checked;
          playCheck(nextChecked, volume);
          return { ...item, checked: nextChecked };
        }),
      );
    },
    [playCheck, volume],
  );

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskText.trim();
    if (!trimmed) return;
    const id = `t-${nextIdRef.current++}`;
    setTasks((prev) => [...prev, { id, label: trimmed, checked: false }]);
    setNewTaskText("");
    playAdd(volume);
  };

  const removeTask = (id: string) => {
    setTasks((prev) => prev.filter((item) => item.id !== id));
  };

  const handleReplay = () => {
    clearReplayTimers();
    setIsReplaying(true);
    setTasks((prev) => prev.map((t) => ({ ...t, checked: false })));

    const currentIds = tasks.map((t) => t.id);
    currentIds.forEach((id, idx) => {
      const timer = window.setTimeout(() => {
        setTasks((prev) =>
          prev.map((t) => (t.id === id ? { ...t, checked: true } : t)),
        );
        playCheck(true, volume);
      }, 360 + idx * 420);
      replayTimersRef.current.push(timer);
    });

    const endTimer = window.setTimeout(() => {
      setIsReplaying(false);
    }, 360 + currentIds.length * 420 + 200);
    replayTimersRef.current.push(endTimer);
  };

  const handleReset = () => {
    clearReplayTimers();
    setTasks(INITIAL_TASKS);
    setNewTaskText("");
    setFill("Light");
    setStroke("Off");
    setBounce(50);
    setCorner(20);
    setBoxSize(18);
    setVolume(100);
    setOpenMenu(null);
  };

  const isDarkCard = fill === "Dark";
  const boxRadius = Math.max(3, Math.round(boxSize * 0.28));
  const checkIconSize = Math.max(10, Math.round(boxSize * 0.64));

  return (
    <div
      className="w-full overflow-hidden rounded-2xl border border-zinc-200/90 bg-[#f4f4f5] shadow-xs dark:border-zinc-800 dark:bg-zinc-900/90"
      onClick={() => {
        if (openMenu) setOpenMenu(null);
      }}
    >
      <div className="flex min-h-[380px] flex-col sm:flex-row">
        {/* Left: Preview Stage */}
        <div
          className={cn(
            "relative flex flex-1 flex-col items-center justify-center px-5 py-10 transition-colors duration-300",
            isDarkCard
              ? "bg-[#111113] dark:bg-[#0d0d10]"
              : "bg-[#f4f4f5] dark:bg-zinc-900",
          )}
        >
          {/* Top-left subtle inspector toggle when inspector is collapsed */}
          {!showInspector && (
            <button
              aria-label="展开参数面板"
              className={cn(
                "absolute top-3 right-3 inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border transition-colors",
                isDarkCard
                  ? "border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
                  : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50",
              )}
              onClick={() => setShowInspector(true)}
              title="展开参数面板"
              type="button"
            >
              <PanelRightOpen className="size-4" />
            </button>
          )}

          {/* Animated Checklist Card */}
          <motion.div
            layout
            className={cn(
              "w-full max-w-[272px] p-4 transition-colors duration-200",
              isDarkCard
                ? "bg-[#1c1c1f] text-zinc-100"
                : "bg-white text-zinc-900",
            )}
            style={{
              borderRadius: `${corner}px`,
              borderWidth: "1px",
              borderStyle: "solid",
              borderColor:
                stroke === "On"
                  ? isDarkCard
                    ? "#34343a"
                    : "#e4e4e7"
                  : "transparent",
              boxShadow: isDarkCard
                ? "0 1px 2px rgba(0,0,0,0.45), 0 10px 28px rgba(0,0,0,0.35)"
                : "0 1px 2px rgba(0,0,0,0.03), 0 8px 24px rgba(0,0,0,0.04)",
            }}
            transition={{ layout: { duration: 0.22, ease: [0.22, 1, 0.36, 1] } }}
          >
            <div className="flex flex-col gap-3">
              <AnimatePresence initial={false}>
                {tasks.map((task) => (
                  <motion.div
                    key={task.id}
                    animate={{ opacity: 1, y: 0 }}
                    className="group flex items-center gap-2.5"
                    exit={{ opacity: 0, height: 0, y: -4 }}
                    initial={{ opacity: 0, y: -6 }}
                    layout
                    transition={{ duration: 0.18 }}
                  >
                    <button
                      aria-checked={task.checked}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left focus-visible:outline-none"
                      onClick={() => toggleTask(task.id)}
                      role="checkbox"
                      type="button"
                    >
                      {/* Tactile Spring Checkbox */}
                      <motion.span
                        animate={{
                          scale: task.checked
                            ? [1, 0.84, 1 + bounceRatio * 0.2, 1]
                            : [1, 0.9, 1],
                        }}
                        className="relative flex shrink-0 items-center justify-center transition-colors duration-150"
                        style={{
                          width: `${boxSize}px`,
                          height: `${boxSize}px`,
                          borderRadius: `${boxRadius}px`,
                          backgroundColor: task.checked
                            ? isDarkCard
                              ? "#fafafa"
                              : "#111113"
                            : "transparent",
                          borderWidth: "1.5px",
                          borderStyle: "solid",
                          borderColor: task.checked
                            ? isDarkCard
                              ? "#fafafa"
                              : "#111113"
                            : isDarkCard
                              ? "#52525b"
                              : "#d4d4d8",
                        }}
                        transition={checkboxSpring}
                        whileTap={{ scale: 0.86 }}
                      >
                        <svg
                          aria-hidden="true"
                          fill="none"
                          height={checkIconSize}
                          viewBox="0 0 14 14"
                          width={checkIconSize}
                        >
                          <motion.path
                            animate={{
                              pathLength: task.checked ? 1 : 0,
                              opacity: task.checked ? 1 : 0,
                            }}
                            d="M2.6 7.3L5.6 10.3L11.4 3.8"
                            initial={false}
                            stroke={isDarkCard ? "#111113" : "#ffffff"}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2.1"
                            transition={{
                              pathLength: {
                                duration: 0.22 + bounceRatio * 0.06,
                                ease: [0.22, 1, 0.36, 1],
                              },
                              opacity: { duration: 0.1 },
                            }}
                          />
                        </svg>
                      </motion.span>

                      {/* Task label + animated strikethrough */}
                      <motion.span
                        animate={{
                          x: task.checked ? [0, 2 + bounceRatio * 3, 0] : 0,
                        }}
                        className={cn(
                          "relative inline-block max-w-full truncate text-[13.5px] leading-snug font-normal transition-colors duration-200",
                          task.checked
                            ? isDarkCard
                              ? "text-zinc-500"
                              : "text-zinc-400"
                            : isDarkCard
                              ? "text-zinc-100"
                              : "text-zinc-900",
                        )}
                        transition={checkboxSpring}
                      >
                        {task.label}
                        <motion.span
                          animate={{
                            scaleX: task.checked ? 1 : 0,
                            opacity: task.checked ? 1 : 0,
                          }}
                          aria-hidden="true"
                          className={cn(
                            "pointer-events-none absolute top-1/2 right-0 left-0 h-[1.5px] origin-left -translate-y-1/2 rounded-full",
                            isDarkCard ? "bg-zinc-400" : "bg-zinc-900/80",
                          )}
                          initial={false}
                          transition={strikeSpring}
                        />
                      </motion.span>
                    </button>

                    {/* Subtle delete affordance on hover */}
                    {tasks.length > 1 && (
                      <button
                        aria-label={`删除 ${task.label}`}
                        className={cn(
                          "shrink-0 cursor-pointer rounded-md p-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100",
                          isDarkCard
                            ? "text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
                            : "text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700",
                        )}
                        onClick={() => removeTask(task.id)}
                        type="button"
                      >
                        <X className="size-3.5" />
                      </button>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Add new task inline row */}
              <form
                className="flex items-center gap-2.5"
                onSubmit={handleAddTask}
              >
                <span
                  aria-hidden="true"
                  className="shrink-0"
                  style={{
                    width: `${boxSize}px`,
                    height: `${boxSize}px`,
                    borderRadius: `${boxRadius}px`,
                    borderWidth: "1.5px",
                    borderStyle: "solid",
                    borderColor: isDarkCard ? "#3f3f46" : "#e4e4e7",
                  }}
                />
                <input
                  aria-label="Add new task"
                  className={cn(
                    "w-full min-w-0 bg-transparent text-[13.5px] leading-snug outline-none placeholder:transition-colors",
                    isDarkCard
                      ? "text-zinc-100 placeholder:text-zinc-500"
                      : "text-zinc-900 placeholder:text-zinc-400",
                  )}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  placeholder="Add new task"
                  type="text"
                  value={newTaskText}
                />
              </form>
            </div>
          </motion.div>

          {/* Bottom-right playback & reset actions (Bencho preview footer style) */}
          <div className="absolute right-3 bottom-3 flex items-center gap-1.5">
            <button
              aria-label="播放勾选动画"
              className={cn(
                "inline-flex size-8 cursor-pointer items-center justify-center rounded-full shadow-xs transition-transform active:scale-95",
                isDarkCard
                  ? "border border-zinc-800 bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
                  : "border border-zinc-200/80 bg-white text-zinc-700 hover:bg-zinc-50",
              )}
              disabled={isReplaying}
              onClick={handleReplay}
              title="依次播放勾选动效"
              type="button"
            >
              <Play className="size-3.5 fill-current" />
            </button>
            <button
              aria-label="重置默认参数与任务"
              className={cn(
                "inline-flex size-8 cursor-pointer items-center justify-center rounded-full shadow-xs transition-transform active:scale-95",
                isDarkCard
                  ? "border border-zinc-800 bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
                  : "border border-zinc-200/80 bg-white text-zinc-700 hover:bg-zinc-50",
              )}
              onClick={handleReset}
              title="重置任务与参数"
              type="button"
            >
              <RotateCcw className="size-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Bencho-style Live Physics Inspector */}
        {showInspector && (
          <div
            className="flex w-full shrink-0 flex-col justify-between border-t border-zinc-200/80 bg-white p-3.5 sm:w-[215px] sm:border-t-0 sm:border-l dark:border-zinc-800 dark:bg-zinc-950"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between pb-1">
                <span className="text-[13.5px] font-semibold tracking-tight text-zinc-950 dark:text-zinc-100">
                  Checklist
                </span>
                <button
                  aria-label="收起参数面板"
                  className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                  onClick={() => setShowInspector(false)}
                  title="收起参数面板"
                  type="button"
                >
                  <PanelRightClose className="size-3.5" />
                </button>
              </div>

              <SelectPill
                label="Fill"
                onSelect={(v) => {
                  setFill(v);
                  setOpenMenu(null);
                }}
                onToggle={() =>
                  setOpenMenu((prev) => (prev === "fill" ? null : "fill"))
                }
                open={openMenu === "fill"}
                options={["Light", "Dark"] as const}
                value={fill}
              />

              <SelectPill
                label="Stroke"
                onSelect={(v) => {
                  setStroke(v);
                  setOpenMenu(null);
                }}
                onToggle={() =>
                  setOpenMenu((prev) => (prev === "stroke" ? null : "stroke"))
                }
                open={openMenu === "stroke"}
                options={["Off", "On"] as const}
                value={stroke}
              />

              <ScrubberControl
                displayValue={`${bounce}`}
                label="Bounce"
                max={100}
                min={0}
                onChange={setBounce}
                value={bounce}
              />

              <ScrubberControl
                displayValue={`${corner}px`}
                label="Corner"
                max={40}
                min={0}
                onChange={setCorner}
                value={corner}
              />

              <ScrubberControl
                displayValue={`${boxSize}px`}
                label="Box"
                max={28}
                min={14}
                onChange={setBoxSize}
                value={boxSize}
              />

              <ScrubberControl
                displayValue={`${volume}%`}
                label="Volume"
                max={100}
                min={0}
                onChange={setVolume}
                value={volume}
              />
            </div>

            <div className="mt-4 flex items-center justify-between pt-2 text-[11px] text-zinc-400 dark:text-zinc-500">
              <span className="tabular-nums">
                {tasks.filter((t) => t.checked).length}/{tasks.length} done
              </span>
              <span>回车新增任务</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
