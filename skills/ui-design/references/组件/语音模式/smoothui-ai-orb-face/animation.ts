import { type RefObject, useEffect, useState } from "react";

export type { SpringTier } from "./springs";
export { exitFallbackMs, spring } from "./springs";

export const SPRING_DEFAULT = {
  bounce: 0.1,
  duration: 0.25,
  type: "spring" as const,
};

export const SPRING_SNAPPY = {
  bounce: 0,
  duration: 0.2,
  type: "spring" as const,
};

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.645, 0.045, 0.355, 1] as const;
export const DURATION_INSTANT = { duration: 0 };

export const DURATION = {
  complex: 0.4,
  default: 0.25,
  fast: 0.15,
  slow: 0.3,
} as const;

export const OVERLAY_ENTER = {
  opacity: 1,
  scale: 1,
  y: 0,
} as const;

export const OVERLAY_ENTER_INITIAL = {
  opacity: 0,
  scale: 0.97,
  y: 6,
} as const;

export const OVERLAY_EXIT = {
  opacity: 0,
  scale: 0.97,
  y: 6,
} as const;

export const OVERLAY_TRANSITION = SPRING_DEFAULT;
export const PRESS_SCALE = 0.97 as const;
export const PRESS_SCALE_DEEP = 0.94 as const;
export const PRESS_TRANSITION = {
  duration: DURATION.fast,
  ease: EASE_OUT,
} as const;

export const FOCUS_RING_TRANSITION =
  "box-shadow 0.15s cubic-bezier(0.23, 1, 0.32, 1)" as const;

export type SpringConfig = typeof SPRING_DEFAULT;
export type EasingCurve = readonly [number, number, number, number];

export const LOOP_CLASS = "will-change-transform" as const;

export const LOOP_REPEAT_DELAY = {
  progress: 0.2,
  pulse: 0.6,
  shimmer: 0.3,
  spin: 0,
} as const;

export const loopTransition = <T extends object>(
  transition: T,
  repeatDelay = 0,
) => ({
  ...transition,
  repeat: Number.POSITIVE_INFINITY,
  repeatDelay,
  repeatType: "loop" as const,
});

export const EASE_LINEAR = [0, 0, 1, 1] as const;

interface LoopInViewOptions {
  observeParent?: boolean;
}

export const useLoopInView = (
  ref: RefObject<Element | null>,
  { observeParent = false }: LoopInViewOptions = {},
): boolean => {
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const element = ref.current;
    const target = observeParent
      ? (element?.parentElement ?? element)
      : element;
    if (!target || typeof IntersectionObserver === "undefined") {
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      const latest = entries.at(-1);
      if (latest) {
        setInView(latest.isIntersecting);
      }
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [ref, observeParent]);

  return inView;
};
