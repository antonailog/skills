// 自建仿制：参考 https://bencho.dev/blocks/jelly-tabs，不是原作代码
// 实现说明：按原站 Playback speed 分段胶囊外观与果冻弹性拉伸动效自建，支持跨距成比例拉伸/挤压回弹、按压微形变、键盘方向键导航、深色模式与 reduced-motion。

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { motion, useAnimate, useReducedMotion } from "motion/react";
import { Play, Square } from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import "./bencho-jelly-tabs.css";

interface JellyTabOption {
  value: string;
  label: string;
}

const SPEED_OPTIONS: JellyTabOption[] = [
  { value: "0.5x", label: "0.5×" },
  { value: "1x", label: "1×" },
  { value: "1.25x", label: "1.25×" },
  { value: "1.5x", label: "1.5×" },
  { value: "2x", label: "2×" },
];

const LABEL_OPTIONS: JellyTabOption[] = [
  { value: "all", label: "All" },
  { value: "design", label: "Design" },
  { value: "engineering", label: "Engineering" },
  { value: "qa", label: "QA" },
];

const VARIANTS = [
  { key: "speed", label: "倍速选择（原版）" },
  { key: "labels", label: "不等宽文本页签" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

const DEMO_SEQUENCE_SPEED = [1, 4, 0, 3, 2, 1];
const DEMO_SEQUENCE_LABELS = [0, 2, 3, 1, 0];

// Extra outer bulge of the active dark jelly capsule relative to inactive pills
const ACTIVE_PAD_X = 4;

interface PillMetrics {
  left: number;
  width: number;
}

export function JellyTabs({
  title,
  options,
  value,
  onChange,
}: {
  title: string;
  options: JellyTabOption[];
  value: string;
  onChange: (value: string) => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [blobScope, animateBlob] = useAnimate<HTMLDivElement>();

  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const prevIndexRef = useRef(activeIndex);
  const hasMountedRef = useRef(false);

  const [metrics, setMetrics] = useState<PillMetrics | null>(null);
  const [animatePos, setAnimatePos] = useState(false);

  const measureActive = useCallback(
    (idx: number) => {
      const el = buttonRefs.current[idx];
      if (!el) return null;
      return {
        left: el.offsetLeft - ACTIVE_PAD_X,
        width: el.offsetWidth + ACTIVE_PAD_X * 2,
      };
    },
    [],
  );

  // Measure active pill geometry before paint
  useLayoutEffect(() => {
    const next = measureActive(activeIndex);
    if (next) {
      setMetrics(next);
    }
    if (hasMountedRef.current) {
      setAnimatePos(true);
    }
  }, [activeIndex, options, measureActive]);

  // Trigger distance-aware jelly squash-stretch-wobble whenever selection changes
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      prevIndexRef.current = activeIndex;
      return;
    }

    const prevIdx = prevIndexRef.current;
    prevIndexRef.current = activeIndex;

    if (prevIdx === activeIndex || prefersReducedMotion || !blobScope.current) {
      return;
    }

    const span = Math.abs(activeIndex - prevIdx);
    const dir = activeIndex > prevIdx ? 1 : -1;

    // Longer jumps stretch more across the gap and wobble slightly harder on landing
    const stretchX = 1 + Math.min(0.34, 0.11 + span * 0.055);
    const squashY = Number((1 / Math.pow(stretchX, 0.72)).toFixed(3));
    const impactX = Number((1 - (stretchX - 1) * 0.44).toFixed(3));
    const impactY = Number((1 + (stretchX - 1) * 0.42).toFixed(3));
    const reboundX = Number((1 + (stretchX - 1) * 0.17).toFixed(3));
    const reboundY = Number((1 - (stretchX - 1) * 0.14).toFixed(3));
    const settleX = Number((1 - (stretchX - 1) * 0.05).toFixed(3));
    const settleY = Number((1 + (stretchX - 1) * 0.04).toFixed(3));
    const skewPeak = dir * Math.min(7.5, 2.2 + span * 1.3);

    void animateBlob(
      blobScope.current,
      {
        scaleX: [1, stretchX, impactX, reboundX, settleX, 1],
        scaleY: [1, squashY, impactY, reboundY, settleY, 1],
        skewX: [0, -skewPeak, skewPeak * 0.35, -skewPeak * 0.12, 0, 0],
      },
      {
        duration: 0.54,
        times: [0, 0.2, 0.46, 0.68, 0.85, 1],
        ease: "easeInOut",
      },
    );
  }, [activeIndex, animateBlob, blobScope, prefersReducedMotion]);

  // Re-measure on container resize without animating jump
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const ro = new ResizeObserver(() => {
      const m = measureActive(prevIndexRef.current);
      if (m) {
        setAnimatePos(false);
        setMetrics(m);
      }
    });
    ro.observe(list);
    return () => ro.disconnect();
  }, [measureActive]);

  const handlePressActive = () => {
    if (prefersReducedMotion || !blobScope.current) return;
    void animateBlob(
      blobScope.current,
      {
        scaleX: [1, 1.09, 0.96, 1.02, 1],
        scaleY: [1, 0.91, 1.05, 0.99, 1],
      },
      {
        duration: 0.36,
        times: [0, 0.25, 0.55, 0.8, 1],
        ease: "easeInOut",
      },
    );
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let next = -1;
    if (e.key === "ArrowRight") next = (idx + 1) % options.length;
    else if (e.key === "ArrowLeft") next = (idx - 1 + options.length) % options.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = options.length - 1;
    if (next < 0) return;
    e.preventDefault();
    onChange(options[next].value);
    buttonRefs.current[next]?.focus();
  };

  return (
    <div className="bencho-jelly-tabs-card w-fit max-w-full rounded-[22px] border border-black/[0.04] bg-white px-6 pt-5 pb-6 dark:border-white/10 dark:bg-neutral-900">
      <div className="mb-4 text-[13.5px] leading-5 font-normal tracking-[-0.01em] text-neutral-500 select-none dark:text-neutral-400">
        {title}
      </div>

      <div
        ref={listRef}
        role="tablist"
        aria-label={title}
        className="relative flex flex-wrap items-center gap-3 py-1"
      >
        {metrics && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-0 z-10 h-[48px] -translate-y-1/2"
            initial={false}
            animate={{
              x: metrics.left,
              width: metrics.width,
            }}
            transition={
              !animatePos || prefersReducedMotion
                ? { duration: 0 }
                : {
                    type: "spring",
                    stiffness: 390,
                    damping: 25,
                    mass: 0.85,
                  }
            }
          >
            <div
              ref={blobScope}
              className="bencho-jelly-tabs-blob size-full rounded-full bg-[#141414] dark:bg-white"
            />
          </motion.div>
        )}

        {options.map((opt, idx) => {
          const isSelected = idx === activeIndex;
          return (
            <button
              key={opt.value}
              ref={(el) => {
                buttonRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => {
                if (isSelected) {
                  handlePressActive();
                } else {
                  onChange(opt.value);
                }
              }}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={cn(
                "group relative inline-flex h-[38px] min-w-[56px] cursor-pointer items-center justify-center rounded-full px-4 text-[14px] font-medium tabular-nums transition-colors duration-150 select-none focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-neutral-500 dark:focus-visible:ring-offset-neutral-900",
                isSelected
                  ? "text-white dark:text-neutral-950"
                  : "text-neutral-800 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white",
              )}
            >
              {/* Individual gray resting pill at z-0 so the z-10 jelly blob glides cleanly over it without clipping */}
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-0 z-0 rounded-full bg-[#f1f1f2] transition-[opacity,background-color] duration-150 group-hover:bg-[#e7e7ea] dark:bg-neutral-800 dark:group-hover:bg-neutral-700/80",
                  isSelected ? "opacity-0" : "opacity-100",
                )}
              />
              <motion.span
                className="relative z-20 whitespace-nowrap"
                animate={{
                  scale: isSelected ? 1.07 : 1,
                }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 500, damping: 28 }
                }
              >
                {opt.label}
              </motion.span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function BenchoJellyTabsDemo() {
  const [variant, setVariant] = useState<VariantKey>("speed");
  const [speedValue, setSpeedValue] = useState("1x");
  const [labelValue, setLabelValue] = useState("design");
  const [autoDemo, setAutoDemo] = useState(false);

  const options = variant === "speed" ? SPEED_OPTIONS : LABEL_OPTIONS;
  const activeValue = variant === "speed" ? speedValue : labelValue;
  const setActiveValue = variant === "speed" ? setSpeedValue : setLabelValue;

  const handleVariantChange = (next: VariantKey) => {
    setAutoDemo(false);
    setVariant(next);
  };

  useEffect(() => {
    if (!autoDemo) return;
    const seq = variant === "speed" ? DEMO_SEQUENCE_SPEED : DEMO_SEQUENCE_LABELS;
    let step = 0;
    const tick = () => {
      step = (step + 1) % seq.length;
      const target = options[seq[step]];
      if (target) setActiveValue(target.value);
    };
    const timer = window.setInterval(tick, 900);
    return () => window.clearInterval(timer);
  }, [autoDemo, variant, options, setActiveValue]);

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <VariantTabs items={VARIANTS} value={variant} onChange={handleVariantChange} />

      <div className="flex w-full flex-col items-center gap-4 py-4">
        <JellyTabs
          key={variant}
          title={variant === "speed" ? "Playback speed" : "Filter view"}
          options={options}
          value={activeValue}
          onChange={(v) => {
            setAutoDemo(false);
            setActiveValue(v);
          }}
        />

        <div className="flex items-center gap-3 text-xs text-neutral-500 dark:text-neutral-400">
          <button
            type="button"
            onClick={() => setAutoDemo((v) => !v)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              autoDemo
                ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-400 hover:text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-500",
            )}
          >
            {autoDemo ? (
              <>
                <Square className="size-3 fill-current" />
                停止演示
              </>
            ) : (
              <>
                <Play className="size-3 fill-current" />
                自动切换看果冻回弹
              </>
            )}
          </button>
          <span>或点击任意胶囊 / 左右方向键切换</span>
        </div>
      </div>
    </div>
  );
}
