"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

const LIFT_SPRING = { type: "spring", stiffness: 500, damping: 30 } as const;
const SMOOTH = [0.22, 1, 0.36, 1] as const;

export const ROW_HOLD_MS = 420;

export function useRowExit(hold = ROW_HOLD_MS) {
  const [leaving, setLeaving] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const start = useCallback(
    (id: string, onDone: () => void) => {
      if (leaving) return;
      setLeaving(id);
      timer.current = window.setTimeout(() => {
        onDone();
        setLeaving(null);
      }, hold);
    },
    [hold, leaving],
  );
  return { leaving, start };
}

export const rowExit = (reduced: boolean | null) =>
  reduced
    ? { opacity: 0, transition: { duration: 0.15 } }
    : {
        opacity: 0,
        x: 16,
        height: 0,
        transition: {
          duration: 0.3,
          ease: SMOOTH,
          height: { duration: 0.3, ease: SMOOTH, delay: 0.08 },
        },
      };

export const rowWash = (color: string) =>
  `color-mix(in srgb, ${color} 10%, transparent)`;

export function RowAction({
  done,
  disabled,
  onClick,
  label = "Close",
  doneLabel = "Closed",
  tone = "var(--foreground)",
  "aria-label": ariaLabel,
  className,
  children,
}: {
  done: boolean;
  disabled?: boolean;
  onClick: () => void;
  label?: string;
  doneLabel?: string;
  tone?: string;
  "aria-label"?: string;
  children?: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      whileTap={reduced ? undefined : { scale: 0.97, transition: LIFT_SPRING }}
      className={cn(
        "inline-flex h-6 cursor-pointer items-center gap-1 rounded-[9px] px-2.5 text-[10.5px] font-medium text-foreground/90 outline-none",
        "transition-[opacity,transform,translate,background-color,color] duration-150 ease-out",
        done
          ? "translate-y-0 opacity-100"
          : "translate-y-1 bg-foreground/[0.08] opacity-0 duration-100 group-hover:delay-[80ms] group-hover:duration-150 group-hover:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:translate-y-0 hover:bg-foreground/[0.14] focus-visible:translate-y-0 focus-visible:bg-foreground/[0.14] focus-visible:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100",
        className,
      )}
    >
      {done ? (
        <>
          <Check size={11} strokeWidth={2.2} aria-hidden style={{ color: tone }} />
          {doneLabel}
        </>
      ) : (
        (children ?? label)
      )}
    </motion.button>
  );
}
