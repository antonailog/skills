"use client";

import { type AnimationEvent, type Ref } from "react";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { useMotionTokens } from "../../hooks/use-motion-tokens";
import { useReducedMotionSafe } from "../../hooks/use-reduced-motion-safe";

import { useLocale, numberFormatter } from "../../runtime/localization";
import { useComponentDefaults } from "../../runtime/appearance";
import type { SlotTextDefaults } from "./defaults";
export type { SlotTextDefaults } from "./defaults";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "../../lib/utils";
import styles from "./slot-text.module.css";

export interface SlotTextClassNames {
  /** Classes for the root part; no override by default. */
  root?: string;
  /** Classes for the spoken part; no override by default. */
  spoken?: string;
  /** Classes for the visual part; no override by default. */
  visual?: string;
  /** Classes for the digit part; no override by default. */
  digit?: string;
  /** Classes for the measure part; no override by default. */
  measure?: string;
  /** Classes for the reel part; no override by default. */
  reel?: string;
  /** Classes for the numeral part; no override by default. */
  numeral?: string;
  /** Classes for the character part; no override by default. */
  character?: string;
}

export interface SlotTextProps {
  /** Text or number shown on the animated reels. Required. */
  value: string | number;
  /** Turns a number into its text: currency, thousands. */
  format?: (value: number) => string;
  /** ms per reel. Default: twice the considered duration (about 0.7 s), following the motion scale. */
  duration?: number;
  /** ms between reels, right to left. Default: the word stagger (about 30 ms), following the motion scale. */
  stagger?: number;
  /** Extra full turns a changing digit makes. Default 0. */
  spins?: number;
  /** Which side stays put when the length changes. Default end (numbers). */
  align?: "start" | "end";
  /** Read the new value aloud when it changes. Default false (most counters are glanceable). */
  announce?: boolean;
  /** Content direction. Numbers stay LTR; other text resolves its own direction instead of inheriting page layout. */
  dir?: "ltr" | "rtl" | "auto";
  /** Classes on the documented visual root; no override by default. */
  className?: string;
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: SlotTextClassNames;
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLSpanElement>;
  /** Inline styles on the documented visual root; no inline overrides by default. */
  style?: CSSProperties;
}

const DIGITS = "0123456789";

/** A roll of `n` numerals as a staircase on the system's ease-out: each numeral is shown whole and held until the eased
 *  travel reaches the next, so the reel slows into place like an odometer and no frame ever shows two digits split by
 *  the window (the owner rejected digits drawn over each other mid-roll, 27 Oct). */
const stairs = new Map<number, string>();
function staircase(n: number) {
  let s = stairs.get(n);
  if (!s) {
    // ease-out cubic: travel p at time t = 1 - (1 - p)^(1/3); numeral k shows once the travel passes the middle of k
    const at = (k: number) => `${((1 - Math.cbrt(1 - (k - 0.5) / n)) * 100).toFixed(2)}%`;
    const points = ["0 0%"];
    for (let k = 1; k <= n; k++) points.push(`${(k - 1) / n} ${at(k)}`, `${k / n} ${at(k)}`);
    points.push("1 100%");
    s = `linear(${points.join(", ")})`;
    stairs.set(n, s);
  }
  return s;
}

/** A caller's ms, or the token default, on the system's clock. */
const clock = (ms: number | undefined, token: string) =>
  ms === undefined ? token : `calc(${ms}ms * var(--pui-motion-scale, 1) * var(--pui-motion-look, 1))`;

/**
 * Text and numbers that roll into their new value on reels, digit by digit from the right. A number that goes up rolls
 * every reel up and one that goes down rolls them down (9 → 0 on the way up passes through the wrap, like an odometer),
 * so the direction of the change reads before the digits do. A reel ticks through whole numerals, slowing into place, so
 * any frame taken mid-roll reads clean digits; a place the new value no longer has goes at once, and a new place or a
 * changed sign appears whole when its turn in the ripple comes. Reduced motion swaps the value at once. The reels are
 * hidden from assistive tech, which reads the value as text.
 */
export function SlotText({
  value,
  format,
  duration,
  stagger,
  spins = 0,
  align: alignProp,
  announce = false,
  dir,
  className,
  classNames,
  ref,
  style,
}: SlotTextProps) {
  const locale = useLocale();
  const scopeDefaults = useComponentDefaults<SlotTextDefaults>("slot-text", ["align"]);
  const align = alignProp ?? scopeDefaults.align ?? "end";

  const text =
    typeof value === "number"
      ? format
        ? format(value)
        : numberFormatter(locale, { maximumSignificantDigits: 21 }).format(value)
      : value;
  const direction = dir ?? (typeof value === "number" || !/\p{L}/u.test(text) ? "ltr" : "auto");
  const host = useRef<HTMLSpanElement>(null);
  const attach = useComposedRef(host, ref);
  const tokens = useMotionTokens(host);
  const managedReduced = useReducedMotionSafe();
  const reduced = tokens.reduced || managedReduced;
  // the change is known in the same render it arrives in (no effect-delayed second pass): what it was, which way a
  // number went, and a run counter that restarts the character fades
  const [seen, setSeen] = useState({ text, value });
  const [from, setFrom] = useState(text);
  const [trend, setTrend] = useState(0);
  const [run, setRun] = useState(0);
  if (text !== seen.text) {
    setSeen({ text, value });
    setFrom(seen.text);
    setTrend(typeof value === "number" && typeof seen.value === "number" ? Math.sign(value - seen.value) : 0);
    setRun((r) => r + 1);
  }
  // when the roll has landed, the columns the old value needed and the new one does not are let go
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    if (from === text) return;
    const s = tokens.duration.considered * 2 + tokens.stagger.word * Math.max(text.length, from.length);
    const ms = Math.max((duration ?? s * 1000) + (stagger ?? 0) * Math.max(text.length, from.length), 0) + 50;
    settle.current = setTimeout(() => setFrom(text), reduced ? 0 : ms);
    return () => clearTimeout(settle.current);
  }, [from, text, run, duration, stagger, reduced, tokens.duration.considered, tokens.stagger.word]);
  // a new roll starts from where each reel rests: the resting mark from the last roll is lifted before paint
  useLayoutEffect(() => {
    host.current?.querySelectorAll("[data-settled]").forEach((r) => r.removeAttribute("data-settled"));
  }, [run]);
  const len = Math.max(text.length, from.length);
  const pad = (s: string) => (align === "end" ? s.padStart(len, " ") : s.padEnd(len, " "));
  const now = pad(text),
    was = pad(from);
  // a reel holds the digits 2·spins + 3 times; it rests on the middle run, and a roll that passes the wrap lands on
  // the run beside it, from which the reel is quietly reset to the middle once it stops
  const base = 10 * (spins + 1);
  const reel = Array.from({ length: 10 * (2 * spins + 3) }, (_, k) => DIGITS[k % 10]);
  const durationCss = clock(duration, "calc(var(--pui-duration-considered) * 2)");
  const staggerCss = clock(stagger, "var(--pui-stagger-word)");
  const landed = (e: AnimationEvent<HTMLSpanElement>) => {
    const target = e.target as HTMLElement;
    if (target.dataset.slot === "slot-text-reel") target.setAttribute("data-settled", "");
  };
  return (
    <span
      ref={attach}
      data-slot="slot-text"
      data-trend={trend > 0 ? "up" : trend < 0 ? "down" : undefined}
      dir={direction}
      className={cn("relative inline-flex tabular-nums [unicode-bidi:isolate]", classNames?.root, className)}
      style={style}
    >
      <span
        data-slot="slot-text-spoken"
        className={cn("sr-only", classNames?.spoken)}
        aria-live={announce ? "polite" : undefined}
      >
        {text}
      </span>
      <span
        aria-hidden
        data-slot="slot-text-visual"
        className={cn("inline-flex overflow-hidden", classNames?.visual)}
        onAnimationEnd={landed}
      >
        {[...now].map((ch, i) => {
          const order = align === "end" ? len - 1 - i : i;
          // a column keeps its element while it stays the same distance from the aligned side, so it can roll
          const key = align === "end" ? `e${order}` : `s${order}`;
          const delay = `calc(${order} * ${staggerCss})`;
          const old = was[i];
          // a place the new value no longer has (1,284 → 488: the "1" and the ","): gone at once, so the number takes
          // its new width with the change itself and no half-faded digit sits over its neighbour while the reels turn
          const padding = align === "end" ? i < len - text.length : i >= text.length;
          if (padding) return null;
          if (DIGITS.includes(ch)) {
            const d = Number(ch);
            const before = Number(old);
            const changed = old !== ch && DIGITS.includes(old) && run > 0;
            const turns = changed ? spins * 10 : 0;
            // the way the number went decides the way every reel turns; a text value turns each the short way
            const to =
              !changed || reduced
                ? base + d
                : trend > 0
                  ? base + d + (d > before ? 0 : 10) + turns
                  : trend < 0
                    ? base + d - (d < before ? 0 : 10) - turns
                    : base + d + turns;
            const fresh = !DIGITS.includes(old) && run > 0 && !reduced;
            const start = changed && !reduced ? base + before : to;
            const steps = Math.abs(to - start);
            return (
              <span
                key={key}
                data-slot="slot-text-digit"
                className={cn(
                  "relative inline-block h-[1lh] overflow-hidden",
                  fresh && styles.arrive,
                  classNames?.digit,
                )}
                style={fresh ? { animationDuration: delay } : undefined}
              >
                <span data-slot="slot-text-measure" className={cn("invisible", classNames?.measure)}>
                  0
                </span>
                <span
                  data-slot="slot-text-reel"
                  className={cn(styles.reel, steps > 0 && (run % 2 ? styles.rollA : styles.rollB), classNames?.reel)}
                  style={
                    {
                      "--_from": start,
                      "--_to": to,
                      "--_rest": base + d,
                      transform: "translateY(calc(var(--_to) * -1lh))",
                      ...(run > 0 &&
                        !reduced && {
                          animationDuration: durationCss,
                          animationDelay: delay,
                          animationTimingFunction: staircase(Math.max(steps, 1)),
                        }),
                    } as CSSProperties
                  }
                >
                  {reel.map((n, k) => (
                    <span key={k} data-slot="slot-text-numeral" className={cn("h-[1lh]", classNames?.numeral)}>
                      {n}
                    </span>
                  ))}
                </span>
              </span>
            );
          }
          return (
            <span
              key={`${key}-${ch}-${run}`}
              data-slot="slot-text-character"
              className={cn(
                "inline-block whitespace-pre",
                !reduced && old !== ch && run > 0 && styles.arrive,
                classNames?.character,
              )}
              style={{ animationDuration: delay }}
            >
              {ch}
            </span>
          );
        })}
      </span>
    </span>
  );
}

export default SlotText;
