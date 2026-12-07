// 来源: https://ui.watermelon.sh/animated-components/feature-tour | 许可证: MIT (WatermelonCorp/watermelon-platform)
// 移植说明: 移除挂载时自动 focus 与全局 window keydown 监听（改为卡片聚焦内响应左右方向键与 Esc）；layoutId 加上 useId 前缀避免撞名；外层在框内提供模拟弹窗背板与循环/重开切换以便完整演示交互。

import React, { useState, useRef, useCallback, useId } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  type Transition,
} from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  Layers,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from "lucide-react";

import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";

export interface TourStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

interface FeatureTourProps {
  steps: TourStep[];
  onClose: () => void;
  onLearnMore?: (step: TourStep) => void;
  className?: string;
  loop?: boolean;
  closeOnBackdrop?: boolean;
  currentIndex?: number;
  onIndexChange?: (index: number) => void;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const FAST_OUT = [0.22, 1, 0.36, 1] as const;

const SPRING_ICON: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 34,
  mass: 0.7,
};

const SPRING_BG: Transition = {
  type: "spring",
  stiffness: 340,
  damping: 30,
  mass: 0.8,
};

export const FeatureTour: React.FC<FeatureTourProps> = ({
  steps,
  onClose,
  onLearnMore,
  className = "",
  loop = false,
  closeOnBackdrop = true,
  currentIndex: controlledIndex,
  onIndexChange,
}) => {
  const uid = useId();
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [innerIndex, setInnerIndex] = useState(0);

  const currentIndex = controlledIndex ?? innerIndex;
  const setIndex = useCallback(
    (updater: number | ((prev: number) => number)) => {
      const next =
        typeof updater === "function" ? updater(currentIndex) : updater;
      if (controlledIndex === undefined) {
        setInnerIndex(next);
      }
      onIndexChange?.(next);
    },
    [controlledIndex, currentIndex, onIndexChange],
  );

  const goToStep = useCallback(
    (index: number) => {
      setIndex((prev) => (index === prev ? prev : index));
    },
    [setIndex],
  );

  const goNext = useCallback(() => {
    setIndex((prev) =>
      prev === steps.length - 1 ? (loop ? 0 : prev) : prev + 1,
    );
  }, [loop, steps.length, setIndex]);

  const goPrev = useCallback(() => {
    setIndex((prev) =>
      prev === 0 ? (loop ? steps.length - 1 : prev) : prev - 1,
    );
  }, [loop, steps.length, setIndex]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    },
    [goNext, goPrev, onClose],
  );

  const currentStep = steps[currentIndex];
  if (!steps || steps.length === 0 || !currentStep) return null;

  return (
    <div
      className="flex h-full w-full items-center justify-center p-4"
      onClick={closeOnBackdrop ? onClose : undefined}
      onKeyDown={handleKeyDown}
      role="dialog"
      aria-label="Feature tour"
      tabIndex={-1}
    >
      <motion.div
        ref={containerRef}
        onClick={(e) => e.stopPropagation()}
        initial={{
          opacity: 0,
          scale: 0.96,
          y: 16,
          filter: "blur(4px)",
        }}
        animate={{
          opacity: 1,
          scale: 1,
          y: 0,
          filter: "blur(0px)",
        }}
        exit={{
          opacity: 0,
          scale: 0.98,
          y: 12,
        }}
        transition={{
          duration: 0.18,
          ease: EASE_OUT,
        }}
        className={`relative flex min-h-[480px] w-full max-w-[380px] flex-col items-center overflow-hidden rounded-[34px] border border-neutral-200 bg-white p-6 shadow-sm transition-colors duration-300 sm:aspect-[1/1.28] sm:min-h-0 sm:p-8 dark:border-neutral-800 dark:bg-neutral-900 ${className}`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close tour"
          className="absolute top-6 right-6 z-50 cursor-pointer rounded-full bg-neutral-300 p-2 transition-colors hover:bg-neutral-400 dark:bg-neutral-800 dark:hover:bg-neutral-700"
        >
          <X
            size={20}
            strokeWidth={3}
            className="text-white dark:text-neutral-200"
          />
        </button>

        <div className="relative flex w-full flex-1 flex-col items-center justify-center">
          {/* Icon Morph */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep.id}
              initial={{
                opacity: 0,
                scale: 0.92,
                y: 8,
                filter: "blur(3px)",
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
                filter: "blur(0px)",
              }}
              exit={{
                opacity: 0,
                scale: 0.92,
                y: -6,
                filter: "blur(3px)",
              }}
              transition={{
                duration: 0.16,
                ease: FAST_OUT,
              }}
              className="relative flex min-h-[120px] items-center justify-center"
            >
              <motion.div
                layoutId={`watermelon-tour-icon-bg-${uid}`}
                transition={SPRING_BG}
                className="absolute h-24 w-24 rounded-3xl bg-neutral-100 shadow-inner dark:bg-neutral-800 dark:shadow-black/40"
              />

              <motion.div
                layoutId={`watermelon-tour-icon-${uid}`}
                transition={SPRING_ICON}
                className="relative text-neutral-700 drop-shadow-[0_4px_12px_rgba(0,0,0,0.12)] dark:text-neutral-200 dark:drop-shadow-[0_4px_16px_rgba(255,255,255,0.12)]"
              >
                {currentStep.icon}
              </motion.div>
            </motion.div>
          </AnimatePresence>

          {/* Content Slide */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`content-${currentStep.id}`}
              initial={{
                opacity: 0,
                y: shouldReduceMotion ? 0 : 20,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                y: shouldReduceMotion ? 0 : -14,
              }}
              transition={{
                duration: 0.16,
                ease: EASE_OUT,
              }}
              className="mt-6 space-y-2 px-3 text-center sm:mt-10"
            >
              <h2 className="text-[24px] font-bold text-neutral-900 dark:text-white">
                {currentStep.title}
              </h2>

              <p className="text-[18px] leading-tight font-medium text-neutral-500 dark:text-neutral-400">
                {currentStep.description}
              </p>

              {onLearnMore && (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{
                    type: "spring",
                    stiffness: 400,
                    damping: 30,
                  }}
                  onClick={() => onLearnMore(currentStep)}
                  className="mt-6 cursor-pointer rounded-full bg-neutral-100 px-10 py-3 text-base font-semibold text-neutral-700 transition-colors hover:bg-neutral-200 sm:mt-8 dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700"
                >
                  Learn More
                </motion.button>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Dots */}
        <div className="mt-6 flex items-center gap-3 sm:mt-8" role="tablist">
          {steps.map((step, index) => (
            <button
              key={step.id}
              type="button"
              role="tab"
              aria-selected={index === currentIndex}
              aria-label={`Go to ${step.title}`}
              onClick={() => goToStep(index)}
              className="relative h-3 cursor-pointer focus:outline-none"
            >
              <motion.div
                animate={{
                  scale: index === currentIndex ? 1.2 : 1,
                }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 20,
                }}
                className={`h-[12px] w-[12px] rounded-full ${
                  index === currentIndex
                    ? "bg-neutral-500 dark:bg-neutral-200"
                    : "bg-neutral-200 dark:bg-neutral-700"
                }`}
              />
            </button>
          ))}
        </div>

        <div className="pointer-events-none absolute inset-0 rounded-[40px] bg-linear-to-br from-white/20 via-transparent to-black/5 dark:from-white/5 dark:via-transparent dark:to-black/40" />
      </motion.div>
    </div>
  );
};

const DEMO_STEPS: TourStep[] = [
  {
    id: "instant-capture",
    title: "Instant Capture",
    description: "Save thoughts, snippets, and links in one keystroke.",
    icon: <Zap size={44} strokeWidth={2} />,
  },
  {
    id: "smart-canvas",
    title: "Smart Canvas",
    description: "Group related notes into live workspaces automatically.",
    icon: <Layers size={44} strokeWidth={2} />,
  },
  {
    id: "ai-polish",
    title: "AI Polish",
    description: "Refine structure and clarity without leaving your flow.",
    icon: <Sparkles size={44} strokeWidth={2} />,
  },
  {
    id: "private-sync",
    title: "Private Sync",
    description: "End-to-end encrypted across desktop and mobile.",
    icon: <ShieldCheck size={44} strokeWidth={2} />,
  },
];

const MODE_TABS = [
  { key: "modal", label: "弹窗背板" },
  { key: "card", label: "纯卡片态" },
] as const;

export default function WatermelonFeatureTourDemo() {
  const [mode, setMode] = useState<"modal" | "card">("modal");
  const [isOpen, setIsOpen] = useState(true);
  const [stepIndex, setStepIndex] = useState(0);
  const [loop, setLoop] = useState(true);
  const [learnedStep, setLearnedStep] = useState<string | null>(null);

  const handlePrev = () => {
    setStepIndex((prev) =>
      prev === 0 ? (loop ? DEMO_STEPS.length - 1 : 0) : prev - 1,
    );
  };

  const handleNext = () => {
    setStepIndex((prev) =>
      prev === DEMO_STEPS.length - 1
        ? loop
          ? 0
          : DEMO_STEPS.length - 1
        : prev + 1,
    );
  };

  const handleReopen = () => {
    setStepIndex(0);
    setLearnedStep(null);
    setIsOpen(true);
  };

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex w-full max-w-xl flex-wrap items-center justify-between gap-2">
        <VariantTabs
          ariaLabel="展示方式"
          items={MODE_TABS}
          onChange={setMode}
          value={mode}
        />
        <div className="flex items-center gap-1.5">
          <Button
            className="h-8 text-xs"
            onClick={() => setLoop((v) => !v)}
            size="sm"
            type="button"
            variant={loop ? "secondary" : "outline"}
          >
            循环: {loop ? "开" : "关"}
          </Button>
          <Button
            aria-label="上一步"
            className="size-8 p-0"
            disabled={!isOpen || (!loop && stepIndex === 0)}
            onClick={handlePrev}
            size="sm"
            type="button"
            variant="outline"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            aria-label="下一步"
            className="size-8 p-0"
            disabled={
              !isOpen || (!loop && stepIndex === DEMO_STEPS.length - 1)
            }
            onClick={handleNext}
            size="sm"
            type="button"
            variant="outline"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      <div className="relative flex min-h-[540px] w-full max-w-xl items-center justify-center overflow-hidden rounded-2xl border bg-background">
        {/* Background mock workspace when in modal mode */}
        {mode === "modal" && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 flex flex-col gap-3 p-5 opacity-60 select-none"
          >
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <div className="size-6 rounded-md bg-muted" />
                <div className="h-3 w-28 rounded bg-muted" />
              </div>
              <div className="h-6 w-20 rounded-md bg-muted" />
            </div>
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="h-24 rounded-xl border bg-muted/40" />
              <div className="h-24 rounded-xl border bg-muted/40" />
              <div className="h-24 rounded-xl border bg-muted/40" />
            </div>
            <div className="flex-1 rounded-xl border bg-muted/30" />
          </div>
        )}

        {/* In-frame scrim for modal mode */}
        <AnimatePresence>
          {isOpen && mode === "modal" && (
            <motion.div
              key="scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-black/25 backdrop-blur-[1px] dark:bg-black/50"
            />
          )}
        </AnimatePresence>

        {/* Tour Card or Closed Reopen Prompt */}
        <div className="relative z-10 flex w-full items-center justify-center">
          <AnimatePresence mode="wait">
            {isOpen ? (
              <FeatureTour
                key="tour-card"
                steps={DEMO_STEPS}
                currentIndex={stepIndex}
                onIndexChange={setStepIndex}
                loop={loop}
                closeOnBackdrop={mode === "modal"}
                onClose={() => setIsOpen(false)}
                onLearnMore={(step) => setLearnedStep(step.title)}
              />
            ) : (
              <motion.div
                key="closed-state"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="flex flex-col items-center gap-3 rounded-2xl border bg-background/95 px-6 py-5 text-center shadow-sm"
              >
                <p className="text-sm font-medium text-foreground">
                  Feature Tour 已关闭
                </p>
                <Button
                  className="gap-1.5"
                  onClick={handleReopen}
                  size="sm"
                  type="button"
                >
                  <RotateCcw className="size-3.5" />
                  重新打开导览
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Learn More feedback pill */}
        <AnimatePresence>
          {learnedStep && isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="absolute bottom-3 left-1/2 z-20 -translate-x-1/2 rounded-full border bg-background/95 px-3 py-1 text-xs text-foreground shadow-sm"
            >
              Learn More · <span className="font-medium">{learnedStep}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
