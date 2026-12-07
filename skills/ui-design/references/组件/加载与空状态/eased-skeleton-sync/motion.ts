import { useSyncExternalStore } from "react";

export const ease = {
  enter: [0.16, 1, 0.3, 1],
  standard: [0.22, 1, 0.36, 1],
  exit: [0.7, 0, 0.84, 0],
} as const;

export const duration = {
  instant: 0.1,
  fast: 0.15,
  standard: 0.2,
} as const;

export const enter = { duration: duration.standard, ease: ease.enter } as const;
export const exit = { duration: duration.fast, ease: ease.exit } as const;
export const reducedFade = { duration: duration.instant } as const;

const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (onChange: () => void) => {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

export function useSafeReducedMotion() {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCE).matches,
    () => false
  );
}
