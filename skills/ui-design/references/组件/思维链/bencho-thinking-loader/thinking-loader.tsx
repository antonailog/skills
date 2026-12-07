import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LoaderStep {
  id: string;
  label: string;
  detail: string;
}

export type LoaderStatus = "idle" | "running" | "done";

interface ThinkingLoaderProps {
  steps: LoaderStep[];
  /** 每步展示时长（ms），对应原站 step prop（1000-4000ms） */
  stepDuration?: number;
  /** 工作时标签是否带扫光，对应原站 shine prop */
  shine?: boolean;
  /** 初始模式：running 自动跑完、idle 停在预览步、done 直接完成 */
  initialStatus?: LoaderStatus;
  /** 外部变更时重播 */
  replayKey?: number;
}

function SunburstIcon({
  spinning,
  size = 16,
}: {
  spinning: boolean;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      className={cn(
        "shrink-0 text-neutral-900 dark:text-neutral-100",
        spinning && "bencho-thinking-loader-rays-spinning",
      )}
    >
      {Array.from({ length: 8 }).map((_, i) => (
        <line
          key={i}
          x1="9"
          y1="2.2"
          x2="9"
          y2="5.4"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          transform={`rotate(${i * 45} 9 9)`}
          className={spinning ? "bencho-thinking-loader-ray-active" : undefined}
          style={
            spinning
              ? { animationDelay: `${(i * -150)}ms` }
              : undefined
          }
        />
      ))}
    </svg>
  );
}

function AnimatedCheckIcon() {
  return (
    <motion.svg
      width={16}
      height={16}
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      initial={{ scale: 0.72, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 460, damping: 26 }}
      className="shrink-0 text-neutral-900 dark:text-neutral-100"
    >
      <motion.path
        d="M3.75 9.5L7.25 13L14.25 5.5"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1], delay: 0.04 }}
      />
    </motion.svg>
  );
}

export function ThinkingLoader({
  steps,
  stepDuration = 2000,
  shine = true,
  initialStatus = "running",
  replayKey = 0,
}: ThinkingLoaderProps) {
  const [status, setStatus] = useState<LoaderStatus>(initialStatus);
  const [activeIndex, setActiveIndex] = useState<number>(() => {
    if (initialStatus === "idle") return Math.min(2, steps.length - 1);
    if (initialStatus === "done") return steps.length - 1;
    return 0;
  });
  const [expanded, setExpanded] = useState(false);

  // replayKey 或 initialStatus 变化时重置
  useEffect(() => {
    setStatus(initialStatus);
    if (initialStatus === "idle") {
      setActiveIndex(Math.min(2, steps.length - 1));
    } else if (initialStatus === "done") {
      setActiveIndex(steps.length - 1);
    } else {
      setActiveIndex(0);
    }
  }, [initialStatus, replayKey, steps.length]);

  // running 状态下按 stepDuration 依次滚过每一步，最后落到 done
  useEffect(() => {
    if (status !== "running") return;
    const timer = window.setTimeout(() => {
      if (activeIndex < steps.length - 1) {
        setActiveIndex((idx) => idx + 1);
      } else {
        setStatus("done");
      }
    }, stepDuration);
    return () => window.clearTimeout(timer);
  }, [status, activeIndex, stepDuration, steps.length]);

  const isRunning = status === "running";
  const isDone = status === "done";

  const currentLabel = isDone
    ? `Done · ${steps.length} steps`
    : (steps[activeIndex]?.label ?? "Thinking");

  return (
    <div className="flex flex-col items-start gap-2.5">
      {/* 状态胶囊：左侧旋转光芒 / 完成对勾 + 中间滚轴步骤文字 + 右侧折叠箭头 */}
      <motion.button
        type="button"
        layout
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        transition={{ layout: { duration: 0.28, ease: [0.22, 1, 0.36, 1] } }}
        className={cn(
          "group inline-flex h-[42px] cursor-pointer items-center gap-2.5 rounded-full border border-neutral-200/90 bg-neutral-50/90 px-4 text-[14.5px] shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:border-neutral-300 hover:bg-white active:scale-[0.985] dark:border-neutral-700/80 dark:bg-neutral-900/90 dark:hover:border-neutral-600 dark:hover:bg-neutral-800/90",
        )}
      >
        <span className="relative flex size-[18px] items-center justify-center">
          <AnimatePresence mode="wait" initial={false}>
            {isDone ? (
              <motion.span
                key="check"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.18 }}
                className="flex items-center justify-center"
              >
                <AnimatedCheckIcon />
              </motion.span>
            ) : (
              <motion.span
                key="rays"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.65, rotate: 45 }}
                transition={{ duration: 0.2 }}
                className="flex items-center justify-center"
              >
                <SunburstIcon spinning={isRunning} size={17} />
              </motion.span>
            )}
          </AnimatePresence>
        </span>

        <span className="relative inline-flex h-5 items-center overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={currentLabel}
              initial={{ y: 14, opacity: 0, filter: "blur(3px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
              exit={{ y: -14, opacity: 0, filter: "blur(3px)" }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "whitespace-nowrap text-[14px] leading-5 font-normal tracking-[-0.01em]",
                isRunning && shine
                  ? "bencho-thinking-loader-shine"
                  : isDone
                    ? "text-neutral-800 dark:text-neutral-200"
                    : "text-neutral-500 dark:text-neutral-400",
              )}
            >
              {currentLabel}
            </motion.span>
          </AnimatePresence>
        </span>

        <ChevronDown
          className={cn(
            "size-3.5 shrink-0 text-neutral-400 transition-transform duration-200 group-hover:text-neutral-600 dark:text-neutral-500 dark:group-hover:text-neutral-300",
            expanded && "rotate-180",
          )}
        />
      </motion.button>

      {/* 点开后的步骤列表 */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="steps-panel"
            initial={{ height: 0, opacity: 0, y: -4 }}
            animate={{ height: "auto", opacity: 1, y: 0 }}
            exit={{ height: 0, opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[330px] overflow-hidden"
          >
            <div className="rounded-2xl border border-neutral-200/80 bg-white/95 p-3 shadow-xs dark:border-neutral-800 dark:bg-neutral-900/95">
              <ul className="flex flex-col gap-2">
                {steps.map((step, idx) => {
                  const stepDone =
                    isDone ||
                    (status === "running" && idx < activeIndex) ||
                    (status === "idle" && idx < activeIndex);
                  const stepActive = !isDone && idx === activeIndex;

                  return (
                    <li
                      key={step.id}
                      className="flex items-start gap-2.5 text-[13px]"
                    >
                      <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center">
                        {stepDone ? (
                          <span className="flex size-4 items-center justify-center rounded-full bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900">
                            <Check className="size-2.5 stroke-[2.6]" />
                          </span>
                        ) : stepActive ? (
                          <SunburstIcon spinning={isRunning} size={14} />
                        ) : (
                          <span className="size-2 rounded-full bg-neutral-200 dark:bg-neutral-700" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div
                          className={cn(
                            "leading-4.5 font-medium",
                            stepDone
                              ? "text-neutral-800 dark:text-neutral-200"
                              : stepActive
                                ? "text-neutral-900 dark:text-neutral-100"
                                : "text-neutral-400 dark:text-neutral-500",
                          )}
                        >
                          {step.label}
                        </div>
                        <div className="mt-0.5 text-[12px] leading-4 text-neutral-500 dark:text-neutral-400">
                          {step.detail}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
