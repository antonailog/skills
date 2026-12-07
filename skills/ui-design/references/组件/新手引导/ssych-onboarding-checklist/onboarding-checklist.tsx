"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";
import { RowAction, useRowExit } from "./row-action";

const EASE = [0.16, 1, 0.3, 1] as const;
const GREEN = "var(--ssych-onboarding-checklist-chart-up)";

export interface ChecklistStep {
  id: string;
  label: string;
}

const DEFAULT_STEPS: ChecklistStep[] = [
  { id: "identity", label: "Verify your identity" },
  { id: "fund", label: "Fund the account" },
  { id: "key", label: "Create an API key" },
  { id: "order", label: "Place your first order" },
];

export function OnboardingChecklist({
  steps = DEFAULT_STEPS,
  initiallyDone = ["identity"],
  title = "Start trading",
  onToggle,
  onStart,
  className,
}: {
  steps?: ChecklistStep[];
  initiallyDone?: string[];
  title?: string;
  onToggle?: (id: string, done: boolean) => void;
  onStart?: (id: string) => void;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const [done, setDone] = useState<Set<string>>(new Set(initiallyDone));
  const doneRef = useRef(done);
  doneRef.current = done;
  const [hot, setHot] = useState<string | null>(null);
  const { leaving, start } = useRowExit();

  const mark = (id: string, value: boolean) => {
    if (doneRef.current.has(id) === value) return;
    const next = new Set(doneRef.current);
    if (value) next.add(id);
    else next.delete(id);
    doneRef.current = next;
    setDone(next);
    onToggle?.(id, value);
  };

  const share = done.size / Math.max(1, steps.length);

  return (
    <div
      className={cn("w-[320px] max-w-full tabular-nums", className)}
      role="group"
      aria-label={`${title}, ${done.size} of ${steps.length} done`}
    >
      <div className="text-[13px] font-medium text-foreground/90">{title}</div>

      <div
        role="progressbar"
        aria-label={`Steps done, ${done.size} of ${steps.length}`}
        aria-valuemin={0}
        aria-valuemax={steps.length}
        aria-valuenow={done.size}
        className="mt-2 h-[2px] w-full overflow-hidden rounded-[1px] bg-foreground/[0.06]"
      >
        <motion.div
          className="h-full origin-left rounded-[1px]"
          style={{ background: GREEN }}
          animate={{ scaleX: share }}
          initial={false}
          transition={reduced ? { duration: 0 } : { duration: 0.4, ease: EASE }}
        />
      </div>

      <div className="mt-4 flex flex-col" onPointerLeave={() => setHot(null)}>
        {steps.map((s, i) => {
          const on = done.has(s.id);
          return (
            <motion.div
              key={s.id}
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                reduced
                  ? { duration: 0 }
                  : { duration: 0.3, ease: EASE, delay: Math.min(i, 7) * 0.035 }
              }
            >
              <div
                className={cn(
                  "group -mx-2 flex items-center gap-2 rounded-[9px] px-2 transition-[opacity,background-color] duration-200 hover:bg-foreground/[0.04] has-[:focus-visible]:bg-foreground/[0.06]",
                  hot !== null && hot !== s.id && "opacity-50",
                )}
                onPointerEnter={() => setHot(s.id)}
              >
                <button
                  type="button"
                  onClick={() => mark(s.id, !on)}
                  onFocus={() => setHot(s.id)}
                  onBlur={() => setHot(null)}
                  aria-pressed={on}
                  aria-label={`${s.label}, ${on ? "done" : "to do"}`}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-2.5 text-left outline-none transition-transform duration-150 active:scale-[0.98] motion-reduce:active:scale-100"
                >
                  <span
                    aria-hidden
                    className={cn(
                      "grid h-5 w-5 shrink-0 place-items-center rounded-full transition-colors duration-150",
                      !on && "bg-foreground/[0.08]",
                    )}
                    style={on ? { background: GREEN } : undefined}
                  >
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <motion.path
                        d="M1.5 5.2 4 7.6 8.5 2.4"
                        stroke="var(--background)"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={false}
                        animate={{
                          pathLength: on ? 1 : 0,
                          opacity: on ? 1 : 0,
                        }}
                        transition={
                          reduced
                            ? { duration: 0 }
                            : { duration: 0.3, ease: EASE, delay: on ? 0.1 : 0 }
                        }
                      />
                    </svg>
                  </span>
                  <span
                    className={cn(
                      "truncate text-[12.5px] transition-colors duration-200",
                      on
                        ? "text-foreground/50 line-through decoration-foreground/25"
                        : "text-foreground/70 group-hover:text-foreground/90",
                    )}
                  >
                    {s.label}
                  </span>
                </button>
                <span className="flex w-[72px] shrink-0 justify-end">
                  {!on && (
                    <RowAction
                      label="Start"
                      doneLabel="Started"
                      tone={GREEN}
                      aria-label={`Start: ${s.label}`}
                      done={leaving === s.id}
                      disabled={leaving !== null && leaving !== s.id}
                      onClick={() => {
                        onStart?.(s.id);
                        start(s.id, () => mark(s.id, true));
                      }}
                    />
                  )}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
