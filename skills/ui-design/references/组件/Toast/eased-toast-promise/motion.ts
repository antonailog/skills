import { useSyncExternalStore } from "react";

export const snappy = { type: "spring", stiffness: 520, damping: 38 } as const;
export const smooth = { type: "spring", visualDuration: 0.4, bounce: 0 } as const;

export const ease = {
  enter: [0.16, 1, 0.3, 1],
  standard: [0.22, 1, 0.36, 1],
  exit: [0.7, 0, 0.84, 0],
} as const;

export const duration = {
  instant: 0.1,
  fast: 0.15,
  standard: 0.2,
  slow: 0.3,
} as const;

export const blur = { subtle: "2px", soft: "4px", text: "8px" } as const;

export const fade = { duration: duration.fast, ease: ease.standard } as const;
export const exitFast = { duration: duration.instant, ease: ease.exit } as const;
export const reducedFade = { duration: duration.instant } as const;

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
    () => (typeof window !== "undefined" ? window.matchMedia(REDUCE).matches : false),
    () => false,
  );
}

const pressBase =
  "[transition:color_150ms_var(--eased-ease-standard),background-color_150ms_var(--eased-ease-standard),border-color_150ms_var(--eased-ease-standard),opacity_150ms_var(--eased-ease-standard),scale_var(--eased-duration-spring-snappy)_var(--eased-spring-snappy),box-shadow_var(--eased-duration-focus)_var(--eased-ease-standard)] active:duration-(--eased-duration-instant) motion-reduce:active:scale-100 etp-focus-ring";

export const press = `${pressBase} active:scale-(--eased-press-scale)`;
export const pressIcon = `${pressBase} active:scale-(--eased-press-scale-icon)`;

export const TOAST = {
  y: 12,
  scale: 0.97,
  fade: Math.round(duration.standard * 1000),
  exit: Math.round(duration.fast * 1000),
  peek: 10,
  shrink: 0.05,
  gap: 8,
} as const;

export const panelSurface =
  "border border-(--eased-line) bg-(--eased-surface-raised) text-(--eased-text) shadow-(--eased-shadow-floating) rounded-(--eased-radius-panel) [--radius-outer:var(--eased-radius-panel)]";

export const rowGrid = "grid grid-cols-[auto_minmax(0,1fr)_var(--col,5rem)] items-center";
export const rowGridRow = "col-span-full grid grid-cols-subgrid items-center";
