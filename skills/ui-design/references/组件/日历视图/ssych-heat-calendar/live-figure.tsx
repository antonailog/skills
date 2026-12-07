"use client";

import { type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;

export function LiveFigure({
  intent,
  className,
  children,
}: {
  /** what the figure is showing: a pointed point's id, or null while it follows the stream */
  intent: string | number | null;
  className?: string;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      key={intent === null ? "live" : `at-${intent}`}
      className={cn(className)}
      initial={
        reduced ? { opacity: 0 } : { opacity: 0, y: 4, filter: "blur(2px)" }
      }
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.15, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
