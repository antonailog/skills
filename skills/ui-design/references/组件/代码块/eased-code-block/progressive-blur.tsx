"use client";

import { motion, useMotionValue, type MotionValue } from "motion/react";
import { useEffect, useLayoutEffect, useState, type CSSProperties, type RefObject } from "react";

// 原作 eased-scroll-fade 里 progressive blur 用到的部分（observeScrollContent、blurRamp、BlurStack）并进这个文件
export type BlurSide = "top" | "bottom" | "left" | "right";

/**
 * Calls `update` whenever a scroller's own box or any of its children resize, including
 * children added or removed later (a list that grows). Returns the cleanup.
 */
export function observeScrollContent(el: HTMLElement, update: () => void) {
  const ro = new ResizeObserver(update);
  ro.observe(el);
  for (const child of el.children) ro.observe(child);
  const mo = new MutationObserver((records) => {
    for (const r of records) for (const node of r.addedNodes) if (node instanceof Element) ro.observe(node);
    update();
  });
  mo.observe(el, { childList: true });
  return () => {
    ro.disconnect();
    mo.disconnect();
  };
}

/* ---------- Progressive blur ------------------------------------------------------------ */

export type BlurLayer = {
  /** backdrop-filter blur radius, px. */
  blur: number;
  /** The mask band this layer is visible in. */
  mask: string;
};

const DIRECTION: Record<BlurSide, string> = { top: "to top", bottom: "to bottom", left: "to left", right: "to right" };

/**
 * The layers of a progressive blur. Each layer doubles the last one's radius and is masked to
 * an overlapping band, so blur ramps from 0 at the clear end to `maxBlur` at the `side` edge
 * without the visible step a single blurred strip has. Six layers to 20px is the Eased default.
 */
export function blurRamp({ side = "top", layers = 6, maxBlur = 20 }: { side?: BlurSide; layers?: number; maxBlur?: number } = {}): BlurLayer[] {
  const n = Math.max(2, Math.round(layers));
  const step = 100 / n;
  const pct = (k: number) => `${Math.min(100, Math.max(0, k * step)).toFixed(2)}%`;
  return Array.from({ length: n }, (_, i) => {
    const blur = maxBlur / 2 ** (n - 1 - i);
    // Band i fades in over [i, i+1] steps from the clear end, holds, then fades out over
    // [i+2, i+3]; bands past the edge simply stay solid there.
    const stops = [`transparent ${pct(i)}`, `#000 ${pct(i + 1)}`];
    if (i + 2 < n) stops.push(`#000 ${pct(i + 2)}`, `transparent ${pct(i + 3)}`);
    return { blur: Number(blur.toFixed(3)), mask: `linear-gradient(${DIRECTION[side]}, ${stops.join(", ")})` };
  });
}

export type BlurStackProps = {
  /** The edge the blur is strongest at. */
  side?: BlurSide;
  layers?: number;
  maxBlur?: number;
  /** 0–1. Fades every layer together; a MotionValue keeps scroll-linked strength off React's render. */
  strength?: number | MotionValue<number>;
  className?: string;
  style?: CSSProperties;
};

/**
 * The stacked, masked backdrop layers of `blurRamp`, filling their positioned parent. Strength
 * is applied as each layer's own opacity: an opacity, filter or mask on an ancestor would
 * become the backdrop root and blank the blur, so the parent must not set them.
 */
export function BlurStack({ side = "top", layers = 6, maxBlur = 20, strength = 1, className = "", style }: BlurStackProps) {
  const ramp = blurRamp({ side, layers, maxBlur });
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 ${className}`} style={style}>
      {ramp.map((layer, i) => (
        <motion.div
          key={i}
          className="absolute inset-0"
          style={{
            opacity: strength,
            backdropFilter: `blur(${layer.blur}px)`,
            WebkitBackdropFilter: `blur(${layer.blur}px)`,
            maskImage: layer.mask,
            WebkitMaskImage: layer.mask,
          }}
        />
      ))}
    </div>
  );
}

/* ---------- ProgressiveBlur ------------------------------------------------------------ */


export type ProgressiveBlurProps = {
  /** The edge the blur is strongest at; it sits flush against that edge of its positioned parent. Default "top". */
  side?: BlurSide;
  /** How far the ramp reaches in from the edge, px. Default 80. */
  size?: number;
  /** Blur at the edge, px. Default 20. */
  maxBlur?: number;
  /** Stacked layers; more is smoother and costs more. Default 6. */
  layers?: number;
  /** Lay a surface-coloured scrim under the ramp so text over busy content stays legible. Default true. */
  tint?: boolean;
  /**
   * Scroll-linked strength: the blur fades in as content scrolls under the edge and is gone
   * when nothing is there (top: scrolled to the start; bottom: scrolled to the end). A ref or
   * the element itself; a ref whose scroller mounts later links on the next render, and an
   * element held in state (from a callback ref) links as soon as it exists.
   */
  scrollRef?: RefObject<HTMLElement | null> | HTMLElement | null;
  /** Scroll distance (px) over which a scroll-linked blur reaches full strength. Default `size`. */
  scrollRange?: number;
  /** Manual strength, 0–1, when there is no `scrollRef`. Default 1. */
  strength?: number | MotionValue<number>;
  /** Position and stacking, e.g. `z-10`. Do not set opacity, filter or mask here: they blank the blur. */
  className?: string;
};

const PLACE: Record<BlurSide, string> = {
  top: "inset-x-0 top-0",
  bottom: "inset-x-0 bottom-0",
  left: "inset-y-0 left-0",
  right: "inset-y-0 right-0",
};

const TINT: Record<BlurSide, string> = {
  top: "bg-linear-to-b",
  bottom: "bg-linear-to-t",
  left: "bg-linear-to-r",
  right: "bg-linear-to-l",
};

/**
 * Progressive Blur: a blur that ramps from nothing to `maxBlur` over `size` px toward an edge,
 * built from stacked masked backdrop layers, for headers, bottom bars and composers. Linked to a
 * scroller, it only appears once there is content underneath to blur.
 */
export function ProgressiveBlur({
  side = "top",
  size = 80,
  maxBlur = 20,
  layers = 6,
  tint = true,
  scrollRef,
  scrollRange,
  strength = 1,
  className = "",
}: ProgressiveBlurProps) {
  const linked = useMotionValue(scrollRef ? 0 : 1);
  const range = scrollRange ?? size;

  // Resolve the scroller after commit, so a ref filled by a later-mounting scroller still links.
  const [el, setEl] = useState<HTMLElement | null>(null);
  // No deps on purpose: a ref's `.current` changes without a render to key on.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const next = scrollRef instanceof HTMLElement ? scrollRef : (scrollRef?.current ?? null);
    if (next !== el) setEl(next);
  });

  useEffect(() => {
    if (!el) return;
    const update = () => {
      const vertical = side === "top" || side === "bottom";
      const pos = vertical ? el.scrollTop : Math.abs(el.scrollLeft);
      const max = vertical ? el.scrollHeight - el.clientHeight : el.scrollWidth - el.clientWidth;
      const under = side === "top" || side === "left" ? pos : max - pos;
      linked.set(Math.min(1, Math.max(0, under / range)));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const unobserve = observeScrollContent(el, update);
    return () => {
      el.removeEventListener("scroll", update);
      unobserve();
    };
  }, [el, side, range, linked]);

  const level = scrollRef ? linked : strength;
  const extent: CSSProperties = side === "top" || side === "bottom" ? { height: size } : { width: size };

  return (
    <div aria-hidden className={`pointer-events-none absolute ${PLACE[side]} ${className}`} style={extent}>
      {tint && <motion.div className={`absolute inset-0 ${TINT[side]} from-(--eased-surface)/75 via-(--eased-surface)/30 to-transparent`} style={{ opacity: level }} />}
      <BlurStack side={side} layers={layers} maxBlur={maxBlur} strength={level} />
    </div>
  );
}
