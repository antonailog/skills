"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { reducedFade, swap, swapIn, swapOut, swapShown, useSafeReducedMotion } from "./motion";

export function TextSwap({
  swapKey,
  children,
}: {
  swapKey: string;
  children: ReactNode;
}) {
  const reduced = useSafeReducedMotion();

  return (
    <span className="relative inline-flex overflow-hidden align-bottom">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={swapKey}
          className="inline-block truncate"
          initial={reduced ? { opacity: 0 } : swapIn}
          animate={reduced ? { opacity: 1 } : swapShown}
          exit={reduced ? { opacity: 0 } : swapOut}
          transition={reduced ? reducedFade : swap}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
