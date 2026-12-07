// 自建仿制：参考 https://bencho.dev/blocks/step-player，不是原作代码
// 实现说明：按原站 5 步圆点胶囊条（激活步 36×8px 拉伸读条、已完成实心深色点、未开始浅灰点）+ 右侧 36×36px 圆形播放/暂停/重播键自建，支持推进波浪微动效、随时暂停续播、点击任意圆点跳转与回退、深色模式及 reduced-motion。

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import "./bencho-step-player.css";

const VARIANTS = [
  { key: "minimal", label: "原版极简播放条" },
  { key: "showcase", label: "联动步骤预览" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

const STEP_STORIES = [
  {
    tag: "01 / Capture",
    title: "Select your starting state",
    body: "Each step expands into a smooth progress capsule while upcoming steps wait as quiet dots.",
  },
  {
    tag: "02 / Fill",
    title: "Continuous 60fps progress",
    body: "Press play to fill the active capsule at steady speed; pause freezes at the exact frame.",
  },
  {
    tag: "03 / Wave",
    title: "Completed steps lock dark",
    body: "Passed dots turn solid black so your position along the flow reads at a single glance.",
  },
  {
    tag: "04 / Jump",
    title: "Random access on any dot",
    body: "Click any dot ahead or behind to jump directly — no need to wait for the timer.",
  },
  {
    tag: "05 / Replay",
    title: "Clean completion & replay",
    body: "Finishing the last step settles every dot into completed state and reveals one-click replay.",
  },
] as const;

const DEFAULT_STEP_COUNT = 5;
const DEFAULT_STEP_DURATION_MS = 2200;

function PlayIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="currentColor"
      aria-hidden="true"
      className="translate-x-[1px]"
    >
      <path d="M2.6 1.75c0-.64.7-1.03 1.25-.7l6.45 3.95a.82.82 0 0 1 0 1.4L3.85 10.35c-.55.33-1.25-.06-1.25-.7V1.75Z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="2.2" y="1.8" width="2.7" height="8.4" rx="1" />
      <rect x="7.1" y="1.8" width="2.7" height="8.4" rx="1" />
    </svg>
  );
}

export function StepPlayer({
  steps = DEFAULT_STEP_COUNT,
  durationMs = DEFAULT_STEP_DURATION_MS,
  activeStep,
  completed,
  isPlaying,
  onStepChange,
  onPlayingChange,
  onCompletedChange,
}: {
  steps?: number;
  durationMs?: number;
  activeStep: number;
  completed: boolean;
  isPlaying: boolean;
  onStepChange: (next: number) => void;
  onPlayingChange: (playing: boolean) => void;
  onCompletedChange: (done: boolean) => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const [waveTick, setWaveTick] = useState(0);
  const [waveOrigin, setWaveOrigin] = useState<number | null>(null);

  const progressRef = useRef(0);
  const dotRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Keep ref in sync so rAF resumes smoothly from paused progress
  progressRef.current = progress;

  const triggerWave = useCallback((originIndex: number) => {
    setWaveOrigin(originIndex);
    setWaveTick((t) => t + 1);
  }, []);

  // Reset progress when user jumps to a different step externally or clicks a dot
  const jumpToStep = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(steps - 1, index));
      progressRef.current = 0;
      setProgress(0);
      onCompletedChange(false);
      onStepChange(clamped);
      triggerWave(clamped);
    },
    [steps, onCompletedChange, onStepChange, triggerWave],
  );

  // Smooth rAF timer driving active step progress bar
  useEffect(() => {
    if (!isPlaying || completed) return;

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(64, now - lastTime);
      lastTime = now;
      const nextProgress = progressRef.current + dt / durationMs;

      if (nextProgress >= 1) {
        if (activeStep < steps - 1) {
          const nextStep = activeStep + 1;
          progressRef.current = 0;
          setProgress(0);
          onStepChange(nextStep);
          triggerWave(nextStep);
        } else {
          progressRef.current = 1;
          setProgress(1);
          onCompletedChange(true);
          onPlayingChange(false);
          triggerWave(steps - 1);
        }
        return;
      }

      progressRef.current = nextProgress;
      setProgress(nextProgress);
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [
    isPlaying,
    completed,
    activeStep,
    steps,
    durationMs,
    onStepChange,
    onPlayingChange,
    onCompletedChange,
    triggerWave,
  ]);

  const handleTogglePlay = () => {
    if (completed) {
      progressRef.current = 0;
      setProgress(0);
      onCompletedChange(false);
      onStepChange(0);
      onPlayingChange(true);
      triggerWave(0);
      return;
    }
    onPlayingChange(!isPlaying);
  };

  const handleDotKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    idx: number,
  ) => {
    let next = -1;
    if (e.key === "ArrowRight") next = (idx + 1) % steps;
    else if (e.key === "ArrowLeft") next = (idx - 1 + steps) % steps;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = steps - 1;
    if (next < 0) return;
    e.preventDefault();
    jumpToStep(next);
    dotRefs.current[next]?.focus();
  };

  const buttonMode = completed ? "replay" : isPlaying ? "pause" : "play";
  const buttonLabel = completed
    ? "Replay"
    : isPlaying
      ? "Pause"
      : "Play";

  return (
    <div className="inline-flex items-center gap-2">
      {/* Step dots pill capsule */}
      <div
        role="tablist"
        aria-label="Step progress"
        className="bencho-step-player-surface flex h-9 items-center gap-2 rounded-full bg-white px-3.5 ring-1 ring-black/[0.04] dark:bg-neutral-900 dark:ring-white/10"
      >
        {Array.from({ length: steps }, (_, idx) => {
          const isActive = !completed && idx === activeStep;
          const isDone = completed || idx < activeStep;
          const distFromWave =
            waveOrigin !== null ? Math.abs(idx - waveOrigin) : 99;
          const shouldWave =
            waveTick > 0 && !isActive && distFromWave > 0 && distFromWave <= 2;

          return (
            <motion.button
              key={idx}
              ref={(el) => {
                dotRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-label={`Step ${idx + 1}`}
              aria-selected={isActive}
              tabIndex={isActive || (completed && idx === steps - 1) ? 0 : -1}
              onClick={() => jumpToStep(idx)}
              onKeyDown={(e) => handleDotKeyDown(e, idx)}
              initial={false}
              animate={{
                width: isActive ? 36 : 8,
              }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.1 }
                  : {
                      type: "spring",
                      stiffness: 460,
                      damping: 30,
                      mass: 0.72,
                    }
              }
              className={cn(
                "group relative h-2 shrink-0 cursor-pointer rounded-full focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-neutral-500 dark:focus-visible:ring-offset-neutral-900",
                // Generous vertical click target without altering visual 8px height
                "before:absolute before:-inset-x-0.5 before:-inset-y-2.5 before:content-['']",
              )}
            >
              <span
                key={shouldWave ? `${idx}-${waveTick}` : `${idx}-rest`}
                style={
                  shouldWave
                    ? { animationDelay: `${(distFromWave - 1) * 45}ms` }
                    : undefined
                }
                className={cn(
                  "relative block size-full overflow-hidden rounded-full transition-colors duration-200",
                  shouldWave && "bencho-step-player-dot-wave",
                  isDone
                    ? "bg-[#141414] dark:bg-white"
                    : "bg-[#d4d4d8] group-hover:bg-[#b8b8be] dark:bg-neutral-700 dark:group-hover:bg-neutral-500",
                )}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    style={{
                      width: `${Math.min(100, Math.max(0, progress * 100))}%`,
                    }}
                    className="absolute inset-y-0 left-0 rounded-full bg-[#141414] dark:bg-white"
                  />
                )}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Circular Play / Pause / Replay control */}
      <button
        type="button"
        aria-label={buttonLabel}
        title={buttonLabel}
        onClick={handleTogglePlay}
        className="bencho-step-player-surface inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-[#141414] ring-1 ring-black/[0.04] transition-transform duration-150 hover:scale-[1.05] active:scale-[0.93] focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-2 focus-visible:outline-none dark:bg-neutral-900 dark:text-white dark:ring-white/10 dark:focus-visible:ring-neutral-500 dark:focus-visible:ring-offset-neutral-900"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={buttonMode}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.65, filter: "blur(2px)" }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, filter: "blur(0px)" }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.65, filter: "blur(2px)" }
            }
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="flex items-center justify-center"
          >
            {buttonMode === "play" && <PlayIcon />}
            {buttonMode === "pause" && <PauseIcon />}
            {buttonMode === "replay" && <RotateCcw className="size-3.5 stroke-[2.25]" />}
          </motion.span>
        </AnimatePresence>
      </button>
    </div>
  );
}

export default function BenchoStepPlayerDemo() {
  const prefersReducedMotion = useReducedMotion();
  const [variant, setVariant] = useState<VariantKey>("minimal");
  const [activeStep, setActiveStep] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const currentStory = STEP_STORIES[activeStep] ?? STEP_STORIES[0];

  const handleVariantChange = (next: VariantKey) => {
    setVariant(next);
  };

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <VariantTabs items={VARIANTS} value={variant} onChange={handleVariantChange} />

      <div className="flex w-full flex-col items-center gap-5 py-4">
        {variant === "showcase" && (
          <div className="w-full max-w-[380px] overflow-hidden rounded-2xl border border-black/[0.05] bg-white p-5 shadow-xs dark:border-white/10 dark:bg-neutral-900">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={completed ? "done" : activeStep}
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }
                }
                animate={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
                }
                exit={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }
                }
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="flex min-h-[84px] flex-col gap-1.5"
              >
                <span className="text-[11px] font-medium tracking-wider text-neutral-400 uppercase dark:text-neutral-500">
                  {completed ? "Completed" : currentStory.tag}
                </span>
                <h4 className="text-[15px] font-semibold text-neutral-900 dark:text-neutral-100">
                  {completed ? "All 5 steps finished" : currentStory.title}
                </h4>
                <p className="text-[13px] leading-relaxed text-neutral-500 dark:text-neutral-400">
                  {completed
                    ? "Click the replay button on the right or pick any dot to inspect a step again."
                    : currentStory.body}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        <StepPlayer
          steps={DEFAULT_STEP_COUNT}
          durationMs={DEFAULT_STEP_DURATION_MS}
          activeStep={activeStep}
          completed={completed}
          isPlaying={isPlaying}
          onStepChange={setActiveStep}
          onPlayingChange={setIsPlaying}
          onCompletedChange={setCompleted}
        />

        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          {completed
            ? "已完成全部 5 步 · 点击右侧重播或任意圆点回看"
            : `第 ${activeStep + 1} / ${DEFAULT_STEP_COUNT} 步${isPlaying ? " · 播放中" : " · 点击播放键或任意圆点切换"}`}
        </p>
      </div>
    </div>
  );
}
