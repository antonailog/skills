import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import "./uibrik-otp-input.css";

export type OtpVerifyResult = "verified" | "failed";
export type OtpPhase = "idle" | "merging" | "verified" | "failed";

export interface UibrikOtpInputProps {
  length?: number;
  label?: string;
  initialValue?: string;
  /** 返回校验结果；默认 123456 为通过，其余为失败 */
  onVerify?: (code: string) => OtpVerifyResult;
  onPhaseChange?: (phase: OtpPhase) => void;
  /** 失败后自动拆回输入框的延时（ms），传 0 表示不自动重置 */
  autoResetFailedMs?: number;
  className?: string;
}

export interface UibrikOtpInputHandle {
  reset: (nextValue?: string) => void;
  simulateInput: (code: string, forceResult?: OtpVerifyResult) => void;
}

const SCRAMBLE_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function randomScrambleChar(exclude?: string) {
  let ch = SCRAMBLE_ALPHABET[Math.floor(Math.random() * SCRAMBLE_ALPHABET.length)];
  if (ch === exclude) {
    ch = SCRAMBLE_ALPHABET[(SCRAMBLE_ALPHABET.indexOf(ch) + 7) % SCRAMBLE_ALPHABET.length];
  }
  return ch;
}

export const UibrikOtpInput = forwardRef<UibrikOtpInputHandle, UibrikOtpInputProps>(
  function UibrikOtpInput(
    {
      length = 6,
      label = "Verification Code",
      initialValue = "",
      onVerify,
      onPhaseChange,
      autoResetFailedMs = 1900,
      className,
    },
    ref,
  ) {
    const prefersReducedMotion = useReducedMotion();
    const [value, setValue] = useState(() =>
      initialValue.replace(/\D/g, "").slice(0, length),
    );
    const [isFocused, setIsFocused] = useState(false);
    const [phase, setPhase] = useState<OtpPhase>("idle");
    const [resultTone, setResultTone] = useState<OtpVerifyResult | null>(null);
    const [scrambledChars, setScrambledChars] = useState<string[]>([]);
    const [shakeKey, setShakeKey] = useState(0);

    const inputRef = useRef<HTMLInputElement>(null);
    const timersRef = useRef<number[]>([]);
    const rafRef = useRef<number | null>(null);
    const forcedResultRef = useRef<OtpVerifyResult | null>(null);

    const clearAllTimers = useCallback(() => {
      for (const id of timersRef.current) {
        window.clearTimeout(id);
      }
      timersRef.current = [];
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    }, []);

    const schedule = useCallback((fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms);
      timersRef.current.push(id);
      return id;
    }, []);

    useEffect(() => {
      return clearAllTimers;
    }, [clearAllTimers]);

    useEffect(() => {
      onPhaseChange?.(phase);
    }, [phase, onPhaseChange]);

    const reset = useCallback(
      (nextValue = "") => {
        clearAllTimers();
        forcedResultRef.current = null;
        setPhase("idle");
        setResultTone(null);
        setScrambledChars([]);
        setValue(nextValue.replace(/\D/g, "").slice(0, length));
      },
      [clearAllTimers, length],
    );

    const startMergeAndScramble = useCallback(
      (code: string, explicitResult?: OtpVerifyResult) => {
        clearAllTimers();
        const verdict: OtpVerifyResult =
          explicitResult ??
          forcedResultRef.current ??
          (onVerify ? onVerify(code) : code === "123456" ? "verified" : "failed");
        forcedResultRef.current = null;

        const targetWord = verdict === "verified" ? "VERIFIED" : "FAILED";
        const targetChars = targetWord.split("");

        setPhase("merging");
        setResultTone(verdict);

        if (prefersReducedMotion) {
          setScrambledChars(targetChars);
          setPhase(verdict);
          if (verdict === "failed" && autoResetFailedMs > 0) {
            schedule(() => reset(""), autoResetFailedMs);
          }
          return;
        }

        // 先显示当前输入的数字作为乱序起点
        const seedChars = targetChars.map((_, idx) => code[idx] ?? randomScrambleChar());
        setScrambledChars(seedChars);

        const startAt = performance.now();
        const mergeLeadMs = 110;
        const perCharResolveMs = verdict === "failed" ? 95 : 75;
        const baseSpinMs = 160;
        let lastFrameTick = 0;

        const tick = (now: number) => {
          const elapsed = now - startAt;
          if (elapsed < mergeLeadMs) {
            rafRef.current = window.requestAnimationFrame(tick);
            return;
          }

          const activeElapsed = elapsed - mergeLeadMs;
          // 约每 36ms 刷新一次未锁定格子的随机字符，还原清脆的电子解码节奏
          if (now - lastFrameTick >= 36) {
            lastFrameTick = now;
            let allResolved = true;
            const nextChars = targetChars.map((target, idx) => {
              const resolveTime = baseSpinMs + idx * perCharResolveMs;
              if (activeElapsed >= resolveTime) {
                return target;
              }
              allResolved = false;
              return randomScrambleChar(target);
            });
            setScrambledChars(nextChars);

            if (allResolved) {
              rafRef.current = null;
              setPhase(verdict);
              if (verdict === "failed") {
                setShakeKey((k) => k + 1);
                if (autoResetFailedMs > 0) {
                  schedule(() => reset(""), autoResetFailedMs);
                }
              }
              return;
            }
          }

          rafRef.current = window.requestAnimationFrame(tick);
        };

        rafRef.current = window.requestAnimationFrame(tick);
      },
      [autoResetFailedMs, clearAllTimers, onVerify, prefersReducedMotion, reset, schedule],
    );

    const simulateInput = useCallback(
      (code: string, forceResult?: OtpVerifyResult) => {
        const digits = code.replace(/\D/g, "").slice(0, length);
        reset("");
        forcedResultRef.current = forceResult ?? null;

        if (!digits.length) return;

        digits.split("").forEach((_, idx) => {
          const partial = digits.slice(0, idx + 1);
          schedule(() => {
            setValue(partial);
            if (partial.length === length) {
              schedule(() => {
                startMergeAndScramble(partial, forceResult);
              }, 110);
            }
          }, idx * 85 + 40);
        });
      },
      [length, reset, schedule, startMergeAndScramble],
    );

    useImperativeHandle(
      ref,
      () => ({
        reset,
        simulateInput,
      }),
      [reset, simulateInput],
    );

    const handleChange = (raw: string) => {
      if (phase !== "idle") return;
      const cleaned = raw.replace(/\D/g, "").slice(0, length);
      setValue(cleaned);
      if (cleaned.length === length) {
        schedule(() => {
          startMergeAndScramble(cleaned);
        }, 90);
      }
    };

    const isMerged = phase !== "idle";
    const isFailedTone = resultTone === "failed";
    const isVerifiedTone = resultTone === "verified";
    const activeIndex = isFocused && phase === "idle" ? Math.min(value.length, length - 1) : -1;

    // 6 格原总宽：6 * 50 + 5 * 6 = 330px
    const slotWidth = 50;
    const slotHeight = 66;
    const gapPx = 6;
    const totalWidth = length * slotWidth + (length - 1) * gapPx;

    return (
      <div className={cn("inline-flex flex-col items-start select-none", className)}>
        {label && (
          <label
            htmlFor="uibrik-otp-hidden-input"
            onClick={() => {
              if (phase === "idle") inputRef.current?.focus();
            }}
            className="mb-2.5 cursor-pointer text-[15px] font-medium tracking-[-0.01em] text-[#52525b] dark:text-neutral-400"
          >
            {label}
          </label>
        )}

        <motion.div
          key={shakeKey}
          animate={
            phase === "failed" && !prefersReducedMotion
              ? { x: [0, -5, 5, -3.5, 3.5, -1.5, 0] }
              : { x: 0 }
          }
          transition={{ duration: 0.36, ease: "easeInOut" }}
          className="relative"
          style={{ width: totalWidth, height: slotHeight }}
        >
          {/* 合并后的整条连续结果胶囊 */}
          <AnimatePresence>
            {isMerged && (
              <motion.button
                type="button"
                aria-live="polite"
                aria-label={
                  isVerifiedTone
                    ? "Verification passed. Click to enter a new code."
                    : "Verification failed. Click to try again."
                }
                onClick={() => {
                  reset("");
                  window.requestAnimationFrame(() => inputRef.current?.focus());
                }}
                initial={{ opacity: 0, scaleX: 0.96 }}
                animate={{ opacity: 1, scaleX: 1 }}
                exit={{ opacity: 0, scaleX: 0.97 }}
                transition={{
                  duration: prefersReducedMotion ? 0.01 : 0.24,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={cn(
                  "uibrik-otp-input-slot absolute inset-0 z-20 flex w-full cursor-pointer items-center justify-center px-5 transition-colors",
                  isFailedTone &&
                    "bg-[#fee4e4] text-[#b91c1c] dark:bg-red-950/80 dark:text-red-300",
                  isVerifiedTone &&
                    "bg-[#dff6e7] text-[#15803d] dark:bg-emerald-950/80 dark:text-emerald-300",
                )}
              >
                <span
                  className={cn(
                    "grid w-full items-center text-center font-mono text-[22px] font-medium tracking-[0.02em]",
                  )}
                  style={{
                    gridTemplateColumns: `repeat(${Math.max(scrambledChars.length, length)}, minmax(0, 1fr))`,
                  }}
                >
                  {(scrambledChars.length ? scrambledChars : Array(length).fill("")).map(
                    (ch, idx) => (
                      <span key={idx} className="inline-block leading-none">
                        {ch}
                      </span>
                    ),
                  )}
                </span>
              </motion.button>
            )}
          </AnimatePresence>

          {/* 6 枚超椭圆输入槽位（填满时平滑并拢收窄间距，随后无缝交给上层胶囊） */}
          <div
            className="relative flex h-full w-full items-center justify-center"
            onClick={() => {
              if (phase === "idle") {
                inputRef.current?.focus();
              }
            }}
          >
            {Array.from({ length }).map((_, idx) => {
              const char = value[idx] ?? "";
              const isActive = activeIndex === idx;
              const isFilled = char !== "";
              const centerOffset = (idx - (length - 1) / 2) * (isMerged ? -gapPx : 0);

              return (
                <motion.div
                  key={idx}
                  animate={{
                    x: centerOffset,
                    scale: isMerged ? 0.98 : 1,
                    opacity: isMerged ? 0 : 1,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 420,
                    damping: 34,
                    opacity: { duration: 0.16 },
                  }}
                  style={{
                    width: slotWidth,
                    height: slotHeight,
                    marginLeft: idx === 0 ? 0 : gapPx,
                  }}
                  className={cn(
                    "uibrik-otp-input-slot relative flex shrink-0 items-center justify-center transition-colors duration-150",
                    "bg-[#f2f2f3] dark:bg-neutral-800/90",
                    isActive &&
                      "bg-[#eaeaea] ring-2 ring-neutral-900/15 dark:bg-neutral-800 dark:ring-white/20",
                  )}
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    {isFilled ? (
                      <motion.span
                        key={`${idx}-${char}`}
                        initial={
                          prefersReducedMotion
                            ? { opacity: 1 }
                            : { opacity: 0, y: 6, scale: 0.86 }
                        }
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, y: -5, scale: 0.86 }
                        }
                        transition={{
                          type: "spring",
                          stiffness: 520,
                          damping: 30,
                        }}
                        className="text-[24px] leading-none font-normal text-[#171717] tabular-nums dark:text-neutral-100"
                      >
                        {char}
                      </motion.span>
                    ) : isActive ? (
                      <span
                        aria-hidden="true"
                        className="uibrik-otp-input-caret h-6 w-[1.5px] rounded-full bg-neutral-900 dark:bg-neutral-100"
                      />
                    ) : null}
                  </AnimatePresence>
                </motion.div>
              );
            })}

            {/* 单个原生透明 input 覆盖整个槽位区，天然保留粘贴、回删、SMS 自动填充 */}
            <input
              ref={inputRef}
              id="uibrik-otp-hidden-input"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={length}
              value={value}
              disabled={isMerged}
              onChange={(e) => handleChange(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  reset("");
                }
              }}
              aria-label={label}
              className={cn(
                "absolute inset-0 z-10 h-full w-full cursor-text opacity-0",
                isMerged && "pointer-events-none",
              )}
            />
          </div>
        </motion.div>
      </div>
    );
  },
);
