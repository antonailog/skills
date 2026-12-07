import { useId, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import "./styles.css";

export interface PasswordStrengthProps {
  value: string;
  onChange: (value: string) => void;
  minLength?: number;
  placeholder?: string;
  className?: string;
}

interface RuleItem {
  id: string;
  label: string;
  met: boolean;
}

const STRENGTH_META = [
  { label: "", barColor: "transparent", textClass: "" },
  {
    label: "Weak",
    barColor: "#ef4444",
    textClass: "text-red-500 dark:text-red-400",
  },
  {
    label: "Fair",
    barColor: "#f97316",
    textClass: "text-orange-500 dark:text-orange-400",
  },
  {
    label: "Good",
    barColor: "#eab308",
    textClass: "text-amber-600 dark:text-amber-400",
  },
  {
    label: "Strong",
    barColor: "#16a34a",
    textClass: "text-emerald-600 dark:text-emerald-400",
  },
] as const;

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

export function PasswordStrength({
  value,
  onChange,
  minLength = 8,
  placeholder = "Password",
  className,
}: PasswordStrengthProps) {
  const inputId = useId();
  const reducedMotion = useReducedMotion();
  const [focused, setFocused] = useState(false);
  const [show, setShow] = useState(false);
  const [flip, setFlip] = useState<"0" | "1" | undefined>(undefined);

  const rules: RuleItem[] = useMemo(
    () => [
      {
        id: "length",
        label: `${minLength}+ characters`,
        met: value.length >= minLength,
      },
      {
        id: "case",
        label: "Upper and lower case",
        met: /[a-z]/.test(value) && /[A-Z]/.test(value),
      },
      {
        id: "number",
        label: "A number",
        met: /\d/.test(value),
      },
      {
        id: "symbol",
        label: "A symbol",
        met: /[^A-Za-z0-9]/.test(value),
      },
    ],
    [value, minLength],
  );

  const score = useMemo(() => {
    if (!value) return 0;
    const passed = rules.filter((r) => r.met).length;
    return Math.max(1, passed);
  }, [value, rules]);

  const meta = STRENGTH_META[score];

  const toggleShow = () => {
    setShow((prev) => !prev);
    setFlip((prev) => (prev === "1" ? "0" : "1"));
  };

  return (
    <div className={cn("w-full max-w-[360px] select-none", className)}>
      {/* Top input card */}
      <div
        className={cn(
          "relative flex h-[58px] w-full items-center rounded-[26px] border bg-white px-[22px] pr-[14px] transition-[border-color,box-shadow] duration-200 dark:bg-zinc-900",
          focused
            ? "border-black/20 shadow-[0_2px_10px_rgb(0_0_0/0.05)] ring-[3px] ring-black/[0.04] dark:border-white/25 dark:ring-white/[0.06]"
            : "border-black/[0.05] shadow-[0_1px_2px_rgb(0_0_0/0.03)] hover:border-black/12 dark:border-white/[0.08] dark:hover:border-white/15",
        )}
      >
        <input
          id={inputId}
          type={show ? "text" : "password"}
          value={value}
          data-flip={flip}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          aria-label={placeholder}
          autoComplete="new-password"
          spellCheck={false}
          className="bps-field h-full min-w-0 flex-1 bg-transparent text-[16px] tracking-[-0.01em] text-[#17181a] outline-none placeholder:text-[#a1a1aa] dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />
        <button
          type="button"
          data-show={show ? "true" : "false"}
          onClick={toggleShow}
          aria-label={show ? "Hide password" : "Show password"}
          aria-pressed={show}
          className="bps-eye grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-[#9ca3af] transition-[color,transform] duration-150 hover:text-[#17181a] active:scale-95 dark:text-zinc-500 dark:hover:text-zinc-200"
        >
          <Eye className="size-[19px]" strokeWidth={1.75} aria-hidden />
          <EyeOff className="size-[19px]" strokeWidth={1.75} aria-hidden />
        </button>
      </div>

      {/* Bottom meter + rules card */}
      <div className="mt-2.5 rounded-[26px] border border-black/[0.05] bg-white px-[22px] py-[22px] shadow-[0_1px_2px_rgb(0_0_0/0.03)] dark:border-white/[0.08] dark:bg-zinc-900">
        {/* 4-segment strength bar + right-aligned label */}
        <div className="flex items-center justify-between gap-3">
          <div
            className="flex w-[72%] items-center gap-[6px]"
            role="meter"
            aria-label="Password strength"
            aria-valuemin={0}
            aria-valuemax={4}
            aria-valuenow={score}
            aria-valuetext={meta.label || "Empty"}
          >
            {[0, 1, 2, 3].map((idx) => {
              const active = idx < score;
              return (
                <div
                  key={idx}
                  className="relative h-[4.5px] flex-1 overflow-hidden rounded-full bg-[#e4e4e7] dark:bg-zinc-800"
                >
                  <motion.div
                    initial={false}
                    animate={{
                      scaleX: active ? 1 : 0,
                      backgroundColor: active ? meta.barColor : "#e4e4e7",
                    }}
                    transition={
                      reducedMotion
                        ? { duration: 0.1 }
                        : {
                            scaleX: {
                              duration: 0.34,
                              ease: EASE_OUT_EXPO,
                              delay: active ? idx * 0.035 : 0,
                            },
                            backgroundColor: {
                              duration: 0.24,
                              ease: "easeOut",
                            },
                          }
                    }
                    className="h-full w-full origin-left rounded-full"
                  />
                </div>
              );
            })}
          </div>

          <div className="flex h-5 min-w-[52px] items-center justify-end overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              {meta.label ? (
                <motion.span
                  key={meta.label}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -5 }}
                  transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                  className={cn("text-[12px] font-medium tracking-[-0.01em]", meta.textClass)}
                >
                  {meta.label}
                </motion.span>
              ) : null}
            </AnimatePresence>
          </div>
        </div>

        {/* 4 rules checklist */}
        <ul className="mt-5 space-y-[13px]" aria-label="Password requirements">
          {rules.map((rule) => (
            <li key={rule.id} className="flex items-center gap-[11px]">
              <motion.span
                aria-hidden
                initial={false}
                animate={
                  rule.met
                    ? reducedMotion
                      ? { scale: 1 }
                      : { scale: [0.85, 1.12, 1] }
                    : { scale: 1 }
                }
                transition={{ duration: 0.32, ease: EASE_OUT_EXPO }}
                className="relative inline-flex size-[18px] shrink-0 items-center justify-center"
              >
                <svg viewBox="0 0 18 18" className="size-[18px] overflow-visible" fill="none">
                  <circle
                    cx="9"
                    cy="9"
                    r="7.4"
                    strokeWidth="1.5"
                    className={cn(
                      "transition-[fill,stroke] duration-200",
                      rule.met
                        ? "fill-[#16a34a] stroke-[#16a34a] dark:fill-emerald-500 dark:stroke-emerald-500"
                        : "fill-transparent stroke-[#b4b4bc] dark:stroke-zinc-600",
                    )}
                  />
                  <motion.path
                    d="M5.6 9.2L7.9 11.4L12.5 6.8"
                    stroke="#ffffff"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={false}
                    animate={{
                      pathLength: rule.met ? 1 : 0,
                      opacity: rule.met ? 1 : 0,
                    }}
                    transition={
                      reducedMotion
                        ? { duration: 0.1 }
                        : {
                            pathLength: {
                              duration: 0.26,
                              ease: EASE_OUT_EXPO,
                              delay: rule.met ? 0.04 : 0,
                            },
                            opacity: { duration: 0.12 },
                          }
                    }
                  />
                </svg>
              </motion.span>

              <span
                className={cn(
                  "text-[14.5px] leading-[1.25] tracking-[-0.01em] transition-colors duration-200",
                  rule.met
                    ? "text-[#17181a] dark:text-zinc-100"
                    : "text-[#9ca3af] dark:text-zinc-500",
                )}
              >
                {rule.label}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
