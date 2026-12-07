"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Minimal segmented control matching ssych ui's registryDependency contract. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  label?: string;
  className?: string;
}) {
  const id = useId();
  const reduced = useReducedMotion();

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "bg-foreground/[0.06] inline-flex items-center rounded-[7px] p-[2px]",
        className,
      )}
    >
      {options.map((option) => {
        const active = option === value;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option)}
            className={cn(
              "relative cursor-pointer rounded-[5px] px-2 py-1 text-[11px] leading-none font-medium transition-colors outline-none select-none",
              active
                ? "text-foreground"
                : "text-foreground/50 hover:text-foreground/80",
            )}
          >
            {active && (
              <motion.span
                layoutId={`ssych-heat-calendar-seg-${id}`}
                transition={
                  reduced
                    ? { duration: 0 }
                    : { duration: 0.2, ease: EASE }
                }
                className="bg-background absolute inset-0 rounded-[5px] shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
              />
            )}
            <span className="relative z-10">{option}</span>
          </button>
        );
      })}
    </div>
  );
}
