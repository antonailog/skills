import { useEffect, useId, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useAnimate, useReducedMotion } from "motion/react";
import { AlertCircle, ArrowRight, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type FormStatus = "idle" | "error" | "success";

export interface FormErrorInputProps {
  value: string;
  onChange: (value: string) => void;
  status: FormStatus;
  errorMessage: string;
  successMessage?: string;
  shakeKey: number;
  onSubmit: () => void;
  placeholder?: string;
  className?: string;
}

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

export function validateEmail(raw: string): string | null {
  const v = raw.trim();
  if (!v) return "Please enter your email address.";
  if (!v.includes("@")) return "Include an '@' in the email address.";
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  if (!ok) return "Please enter a valid email address.";
  return null;
}

export function FormErrorInput({
  value,
  onChange,
  status,
  errorMessage,
  successMessage = "Subscribed! Check your inbox.",
  shakeKey,
  onSubmit,
  placeholder = "you@studio.com",
  className,
}: FormErrorInputProps) {
  const inputId = useId();
  const feedbackId = useId();
  const reducedMotion = useReducedMotion();
  const [focused, setFocused] = useState(false);
  const [shakeScope, animateShake] = useAnimate<HTMLDivElement>();

  const isError = status === "error";
  const isSuccess = status === "success";

  useEffect(() => {
    if (shakeKey <= 0 || !isError || reducedMotion || !shakeScope.current) return;
    void animateShake(
      shakeScope.current,
      { x: [0, -7, 6, -4.5, 3, -1.5, 0] },
      { duration: 0.4, ease: [0.36, 0.07, 0.19, 0.97] },
    );
  }, [shakeKey, isError, reducedMotion, animateShake, shakeScope]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={cn("w-full max-w-[360px]", className)}
    >
      {/* Shake wrapper — keeps <input> mounted and focused while re-triggering damped shake */}
      <div
        ref={shakeScope}
        className={cn(
          "relative flex h-[58px] w-full items-center gap-2 rounded-[22px] border bg-white p-[7px] pl-[22px] transition-[border-color,box-shadow] duration-200 dark:bg-zinc-900",
          isError
            ? "border-[#e5484d] shadow-[0_2px_10px_rgb(229_72_77/0.10)] ring-[3px] ring-[#e5484d]/15 dark:border-red-500/85 dark:ring-red-500/20"
            : isSuccess
              ? "border-emerald-500/75 shadow-[0_2px_10px_rgb(16_185_129/0.08)] ring-[3px] ring-emerald-500/12 dark:border-emerald-500/70"
              : focused
                ? "border-black/22 shadow-[0_2px_10px_rgb(0_0_0/0.05)] ring-[3px] ring-black/[0.04] dark:border-white/25 dark:ring-white/[0.06]"
                : "border-black/[0.05] shadow-[0_1px_2px_rgb(0_0_0/0.03)] hover:border-black/12 dark:border-white/[0.08] dark:hover:border-white/15",
        )}
      >
        <input
          id={inputId}
          type="email"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          aria-label="Email address"
          aria-invalid={isError || undefined}
          aria-describedby={isError || isSuccess ? feedbackId : undefined}
          autoComplete="email"
          spellCheck={false}
          className="h-full min-w-0 flex-1 bg-transparent text-[16px] tracking-[-0.01em] text-[#17181a] outline-none placeholder:text-[#a1a1aa] dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />

        {/* Concentric dark squircle submit button (outer 22px - 7px padding = 15px radius) */}
        <motion.button
          type="submit"
          aria-label={isSuccess ? "Submitted" : "Submit email"}
          whileTap={reducedMotion ? undefined : { scale: 0.94 }}
          transition={{ duration: 0.15, ease: EASE_OUT_EXPO }}
          className={cn(
            "group relative grid size-[44px] shrink-0 cursor-pointer place-items-center rounded-[15px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:focus-visible:outline-zinc-100",
            isSuccess
              ? "bg-emerald-600 text-white hover:bg-emerald-600 dark:bg-emerald-500 dark:text-white"
              : "bg-[#141416] text-white hover:bg-[#27272a] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white",
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            {isSuccess ? (
              <motion.svg
                key="check"
                viewBox="0 0 20 20"
                className="size-[18px]"
                fill="none"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
              >
                <motion.path
                  d="M4.5 10.3L8.2 14L15.5 6.5"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.28, ease: EASE_OUT_EXPO, delay: 0.04 }}
                />
              </motion.svg>
            ) : (
              <motion.span
                key="arrow"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                className="inline-flex transition-transform duration-200 ease-out group-hover:translate-x-[1.5px]"
              >
                <ArrowRight className="size-[18px]" strokeWidth={2} aria-hidden />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Smoothly unfolding error / success feedback message */}
      <AnimatePresence initial={false} mode="wait">
        {isError && errorMessage ? (
          <motion.div
            key={`err-${errorMessage}`}
            id={feedbackId}
            role="alert"
            aria-live="polite"
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, height: 0, y: -5, filter: "blur(3px)" }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 1, height: "auto", y: 0, filter: "blur(0px)" }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, height: 0, y: -4, filter: "blur(2px)" }
            }
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            className="overflow-hidden"
          >
            <div className="flex items-center gap-1.5 pt-2.5 pl-[18px] text-[13px] leading-[1.35] font-medium text-[#dc2626] dark:text-red-400">
              <AlertCircle className="size-[14px] shrink-0" strokeWidth={2} aria-hidden />
              <span>{errorMessage}</span>
            </div>
          </motion.div>
        ) : isSuccess ? (
          <motion.div
            key="ok"
            id={feedbackId}
            role="status"
            aria-live="polite"
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, height: 0, y: -5, filter: "blur(3px)" }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 1, height: "auto", y: 0, filter: "blur(0px)" }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, height: 0, y: -4, filter: "blur(2px)" }
            }
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            className="overflow-hidden"
          >
            <div className="flex items-center gap-1.5 pt-2.5 pl-[18px] text-[13px] leading-[1.35] font-medium text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="size-[14px] shrink-0" strokeWidth={2} aria-hidden />
              <span>{successMessage}</span>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </form>
  );
}
