/**
 * Eased motion tokens for Motion (motion/react), mirroring `eased.css`.
 */

import { useSyncExternalStore } from "react";

export const snappy = { type: "spring", stiffness: 520, damping: 38 } as const;
export const smooth = { type: "spring", visualDuration: 0.4, bounce: 0 } as const;
export const bouncy = { type: "spring", stiffness: 400, damping: 26 } as const;

export const ease = {
  enter: [0.16, 1, 0.3, 1],
  standard: [0.22, 1, 0.36, 1],
  exit: [0.7, 0, 0.84, 0],
  inOut: [0.65, 0, 0.35, 1],
} as const;

export const duration = {
  instant: 0.1,
  fast: 0.15,
  standard: 0.2,
  slow: 0.3,
  sheet: 0.5,
  fallback: 0.4,
} as const;

export const stagger = { char: 0.016, item: 0.035, word: 0.04, line: 0.08 } as const;

export const blur = { subtle: "2px", soft: "4px", text: "8px" } as const;

export const enter = { duration: duration.standard, ease: ease.enter } as const;
export const fade = { duration: duration.fast, ease: ease.standard } as const;
export const exit = { duration: duration.fast, ease: ease.exit } as const;
export const exitFast = { duration: duration.instant, ease: ease.exit } as const;
export const reducedFade = { duration: duration.instant } as const;
export const instant = { duration: 0 } as const;

export const swapIn = { opacity: 0, y: 4, filter: `blur(${blur.soft})` } as const;
export const swapShown = { opacity: 1, y: 0, filter: "blur(0px)" } as const;
export const swapOut = { opacity: 0, y: -3, filter: `blur(${blur.soft})` } as const;
export const swap = { ...snappy, opacity: fade, filter: fade } as const;

const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (onChange: () => void) => {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

export function useSafeReducedMotion() {
  return useSyncExternalStore(
    subscribeReduced,
    () => typeof window !== "undefined" && window.matchMedia(REDUCE).matches,
    () => false,
  );
}
