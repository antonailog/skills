"use client";

import { useMessages, type Translator } from "../../runtime/localization";
import { english as englishMessages } from "./messages";
import { useComponentDefaults } from "../../runtime/appearance";
import type { ProgressDefaults } from "./defaults";
export type { ProgressDefaults } from "./defaults";

import { useEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { useActive } from "../../hooks/use-active";
import { useMotionTokens } from "../../hooks/use-motion-tokens";
import { useReducedMotionSafe } from "../../hooks/use-reduced-motion-safe";
import { Progress as RadixProgress } from "radix-ui";
import { Check } from "lucide-react";
import { SlotText } from "../slot-text/slot-text";
import { cn } from "../../lib/utils";
import { DeltaGhost, useDeltaGhost } from "../_shared/delta-ghost";
import styles from "./progress.module.css";

export interface ProgressClassNames {
  /** Classes for the root part; no override by default. */
  root?: string;
  /** Classes for the header part; no override by default. */
  header?: string;
  /** Classes for the label part; no override by default. */
  label?: string;
  /** Classes for the value part; no override by default. */
  value?: string;
  /** Classes for the track part; no override by default. */
  track?: string;
  /** Classes for the fill part; no override by default. */
  fill?: string;
}

export interface ProgressProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Done so far; null when the length is unknown (the bar sweeps). */
  value?: number | null;
  /** Maximum permitted value. Defaults to 100. */
  max?: number;
  /** Shown above the bar and used as its accessible name. */
  label?: ReactNode;
  /** Shows the percentage, or `format`'s text, beside the label. */
  showValue?: boolean;
  /** Custom value text: (value, max) => "12 of 40 files". */
  format?: (value: number, max: number) => string;
  /** Estimates the time left from the pace so far and shows it beside the label once the task has run for 2 s. */
  showRemaining?: boolean;
  /** Words for the estimate (ms left). Default "about 20 s left" / "about 3 min left". */
  formatRemaining?: (ms: number) => string;
  /** Semantic colour of the displayed content. Defaults to "accent". */
  tone?: "accent" | "success" | "warning" | "danger";
  /** Control size within the supported size steps. Defaults to "md". */
  size?: "sm" | "md";
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLDivElement>;
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: ProgressClassNames;
}

const FILL = {
  accent: "var(--pui-accent)",
  success: "var(--pui-green)",
  warning: "var(--pui-orange)",
  danger: "var(--pui-red)",
} as const;

/** How much of a known task is done. The fill eases to each new value and the step it took stays lit for a moment (a
 *  step back drains); an unknown length sweeps until a value arrives. */
export function Progress({
  value = 0,
  max = 100,
  label,
  showValue = false,
  format,
  showRemaining = false,
  formatRemaining: formatRemainingProp,
  tone: toneProp,
  size: sizeProp,
  className,
  classNames,
  style,
  ref,
  "aria-label": ariaLabel,
  ...props
}: ProgressProps) {
  const i18n = useMessages("progress", englishMessages);
  const formatRemaining = formatRemainingProp ?? ((ms: number) => remainingWords(ms, i18n));
  const scopeDefaults = useComponentDefaults<ProgressDefaults>("progress", ["tone", "size"]);
  const tone = toneProp ?? scopeDefaults.tone ?? "accent";
  const size = sizeProp ?? scopeDefaults.size ?? "md";
  const host = useRef<HTMLDivElement>(null);
  const attach = useComposedRef(host, ref);
  const active = useActive(host);
  const tokens = useMotionTokens(host);
  const managedReduced = useReducedMotionSafe();
  const reduced = tokens.reduced || managedReduced;

  const known = value !== null && Number.isFinite(value);
  const clamped = known ? Math.min(max, Math.max(0, value as number)) : 0;
  const text = known
    ? format
      ? format(clamped, max)
      : i18n.number(clamped / max, { style: "percent", maximumFractionDigits: 0 })
    : "";
  const named = typeof label === "string" ? label : undefined;
  const [ghost, clearGhost] = useDeltaGhost(known ? clamped / max : null);
  // the pace so far, from the first value seen (a step back starts again): time left only once there is a pace to trust
  const since = useRef<{ t: number; v: number } | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (!showRemaining || !known) return;
    const now = performance.now();
    const from = since.current;
    if (!from || clamped < from.v) {
      since.current = { t: now, v: clamped };
      setLeft(null);
      return;
    }
    const spent = now - from.t;
    const done = clamped - from.v;
    setLeft(spent >= 2000 && done > 0 && clamped < max ? ((max - clamped) / done) * spent : null);
  }, [clamped, known, showRemaining, max]);
  return (
    <div
      ref={attach}
      data-slot="progress"
      data-state={!known ? "indeterminate" : clamped >= max ? "complete" : "loading"}
      className={cn("grid gap-1.5", classNames?.root, className)}
      style={{ "--pui-progress-fill": FILL[tone], ...style } as CSSProperties}
      {...props}
    >
      {(label || showValue) && (
        <div
          data-slot="progress-header"
          className={cn("flex items-baseline justify-between gap-3 text-xs", classNames?.header)}
        >
          {label && (
            <span data-slot="progress-label" className={cn("truncate text-ink-2", classNames?.label)}>
              {label}
            </span>
          )}
          {left !== null && (
            <span data-slot="progress-remaining" className={cn(styles.remaining, "text-ink-3")}>
              {formatRemaining(left)}
            </span>
          )}
          {showValue && known && (
            <span data-slot="progress-value" className={cn(styles.value, "text-ink-3 tabular-nums", classNames?.value)}>
              {clamped >= max && <Check aria-hidden className={styles.done} />}
              <SlotText value={text} stagger={0} duration={tokens.duration.standard * 1000} />
            </span>
          )}
        </div>
      )}
      <RadixProgress.Root
        data-slot="progress-track"
        value={known ? clamped : null}
        max={max}
        getValueLabel={() => text}
        aria-label={ariaLabel ?? named}
        className={cn(styles.track, "m-inset meter", styles[size], classNames?.track)}
      >
        <DeltaGhost ghost={ghost} onDone={clearGhost} color={FILL[tone]} />
        <RadixProgress.Indicator
          data-slot="progress-fill"
          data-reduced={reduced ? "" : undefined}
          className={cn(styles.fill, "m-solid", !known && styles.indeterminate, classNames?.fill)}
          style={
            known ? { transform: `scaleX(${clamped / max})` } : { animationPlayState: active ? "running" : "paused" }
          }
        />
      </RadixProgress.Root>
    </div>
  );
}

function remainingWords(ms: number, i18n: Translator<typeof englishMessages>) {
  const s = Math.max(1, Math.round(ms / 1000));
  return i18n("remaining", {
    duration: i18n.number(s < 60 ? s : Math.round(s / 60), {
      style: "unit",
      unit: s < 60 ? "second" : "minute",
      unitDisplay: "short",
    }),
  });
}

export default Progress;
