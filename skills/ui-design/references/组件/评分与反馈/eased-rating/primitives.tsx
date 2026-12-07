"use client";

import NumberFlow, { type Format } from "@number-flow/react";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { reducedFade, swap, swapIn, swapOut, swapShown, useSafeReducedMotion } from "./motion";

export function NumberRoll({
  value,
  format,
  locale = "en-US",
}: {
  value: number;
  format?: Format;
  locale?: string;
}) {
  const reduced = useSafeReducedMotion();
  return <NumberFlow value={value} format={format} locales={locale} animated={!reduced} />;
}

export function TextSwap({ children }: { children: string }) {
  const reduced = useSafeReducedMotion();
  return (
    <span className="inline-grid align-baseline">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={children}
          initial={reduced ? { opacity: 0 } : swapIn}
          animate={reduced ? { opacity: 1 } : swapShown}
          exit={reduced ? { opacity: 0 } : swapOut}
          transition={reduced ? reducedFade : swap}
          className="col-start-1 row-start-1 inline-block"
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function DemoFrame({
  title,
  meta,
  children,
}: {
  title: string;
  meta?: string;
  children: ReactNode;
}) {
  return (
    <div
      className="flex w-full flex-col overflow-hidden rounded-(--eased-radius-panel) bg-(--eased-surface) text-(--eased-text)"
      style={{ boxShadow: "var(--eased-shadow-resting)" }}
    >
      <div className="flex items-center justify-between gap-3 border-b border-(--eased-line-subtle) px-(--eased-pad) py-3">
        <p className="truncate text-[0.875rem]/[1.45] font-medium tracking-[-0.006em] text-(--eased-text)">
          {title}
        </p>
        {meta ? (
          <p className="shrink-0 text-[0.75rem]/[1.35] text-(--eased-text-muted)">{meta}</p>
        ) : null}
      </div>
      {children}
    </div>
  );
}
