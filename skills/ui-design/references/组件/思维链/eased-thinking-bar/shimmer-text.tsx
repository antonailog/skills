import { useInView } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { TextSwap } from "./text-swap";

export type ShimmerTextProps = {
  /** The text. Loading labels end with "…" (R47). */
  children: ReactNode;
  /**
   * Sweep while true. Turning it off fades the band out where it is (300ms) instead of cutting
   * it mid-sweep, leaving plain text in the base colour. Default true.
   */
  active?: boolean;
  /** Seconds per cycle: the sweep takes the first 70%, then the band rests off the right edge. Default 2.4. */
  duration?: number;
  /**
   * Route text changes through Text Swap, so "Searching…" → "Reading 4 pages…" lifts and blurs
   * instead of popping, and the box springs to the new width. Default: on when `children` is a
   * string or number. Swapped text does not wrap; set `swap={false}` for multi-line copy.
   */
  swap?: boolean;
  /**
   * Colour classes. The text colour is the base the band sweeps over (default
   * `text-(--eased-text-muted)`); set `[--shimmer-highlight:…]` to change the band (default the
   * `text` token, so it lifts toward full contrast in both themes).
   */
  className?: string;
  style?: CSSProperties;
};

// 原作这里用 <style> 内联 CSS（eased-shimmer），移植后挪进 eased-tb.css 并加 eased-tb 前缀

/**
 * Text with one soft band of light sweeping across it, the "working on it" state for labels
 * and statuses. Every shimmer on the page shares one phase (pinned to the document timeline),
 * so a status that swaps mid-sweep carries the band on rather than restarting it, and a list
 * of them shines together. Pauses off-screen; under reduced motion it is plain text.
 */
export function ShimmerText({ children, active = true, duration = 2.4, swap, className = "", style }: ShimmerTextProps) {
  const color = /(^|\s)text-(text|brand|success|warning|danger|info|on-|current|inherit)/.test(className) ? "" : "text-(--eased-text-muted)";
  const swapping = swap ?? (typeof children === "string" || typeof children === "number");
  const band = (
    <Band active={active} duration={duration} className={`${color} ${className}`} style={style}>
      {children}
    </Band>
  );
  if (!swapping) return band;
  // Clip horizontally while the width springs, so a longer status is revealed left to right
  // instead of spilling over whatever follows it.
  return (
    <TextSwap swapKey={typeof children === "string" || typeof children === "number" ? children : undefined} className="overflow-x-clip">
      {band}
    </TextSwap>
  );
}

function Band({
  active,
  duration,
  className,
  style,
  children,
}: {
  active: boolean;
  duration: number;
  className: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref);
  // Keep sweeping through the 300ms fade-out after `active` turns off, then stop painting.
  const [sweep, setSweep] = useState(active);
  if (active && !sweep) setSweep(true);
  useEffect(() => {
    if (active) return;
    const t = window.setTimeout(() => setSweep(false), 320);
    return () => clearTimeout(t);
  }, [active]);

  const running = sweep && inView;

  // One phase for every shimmer: start each cycle on the document timeline's zero.
  useLayoutEffect(() => {
    if (!running) return;
    for (const a of ref.current?.getAnimations() ?? []) a.startTime = 0;
  }, [running, duration]);

  return (
    <span
      ref={ref}
      data-on={active ? "" : undefined}
      data-sweep={running ? "" : undefined}
      className={`eased-tb-shimmer ${className}`}
      style={{ ...style, "--eased-tb-shimmer-dur": `${duration}s` } as CSSProperties}
    >
      {children}
    </span>
  );
}
