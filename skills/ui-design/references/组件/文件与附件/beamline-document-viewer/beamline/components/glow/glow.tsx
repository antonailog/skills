"use client";

import { useDeprecatedProp } from "../../hooks/use-deprecated-prop";

import { useComponentDefaults } from "../../runtime/appearance";
import type { GlowDefaults } from "./defaults";
export type { GlowDefaults } from "./defaults";

import { useEffect, useRef, type CSSProperties, type ReactNode, type Ref } from "react";
import { useActive } from "../../hooks/use-active";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { useMotionTokens } from "../../hooks/use-motion-tokens";
import { useReducedMotionSafe } from "../../hooks/use-reduced-motion-safe";
import { cn } from "../../lib/utils";
import styles from "./glow.module.css";

export interface GlowClassNames {
  /** Classes for the root part; no override by default. */
  root?: string;
  /** Classes for the field part; no override by default. */
  field?: string;
  /** Classes for the blob part; no override by default. */
  blob?: string;
  /** Classes for the bloom part; no override by default. */
  bloom?: string;
  /** Classes for the ring part; no override by default. */
  ring?: string;
  /** Classes for the band part; no override by default. */
  band?: string;
}

export interface GlowProps {
  /** Content rendered inside the component. Defaults to no children. */
  children?: ReactNode;
  /** While true the glow fades in and moves; false fades it out and stops all motion. */
  active?: boolean;
  /** Aurora light behind the content or a ring around it; defaults to aurora. */
  effect?: "aurora" | "ring";
  /** Legacy effect setting; omitted by default. @deprecated Use effect instead. */
  variant?: "aurora" | "ring";
  /** 0–1, how strong the light is. */
  intensity?: number;
  /** Corner radius of the wrapped element, so the ring follows it. Defaults to the card radius. */
  radius?: string;
  /** Classes on the documented visual root; no override by default. */
  className?: string;
  /** Inline styles on the documented visual root; no inline overrides by default. */
  style?: CSSProperties;
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLDivElement>;
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: GlowClassNames;
}

/**
 * Ambient light around one element that says "something is happening here": the composer while an agent works, the
 * live card, the call in progress. One running per screen (bind `active` to a state that ends). Compositor-only motion; nothing runs while inactive or off screen.
 */
export function Glow({
  children,
  active = true,
  effect: effectProp,
  variant: variantProp,
  intensity = 1,
  radius,
  className,
  classNames,
  style,
  ref,
}: GlowProps) {
  const scopeDefaults = useComponentDefaults<GlowDefaults>("glow", ["variant"]);
  useDeprecatedProp(
    "glow",
    "variant",
    "effect",
    variantProp !== undefined || (effectProp === undefined && scopeDefaults.variant !== undefined),
  );
  const variant = effectProp ?? variantProp ?? scopeDefaults.variant ?? "aurora";

  const own = useRef<HTMLDivElement>(null);
  const attach = useComposedRef(own, ref);
  const tokens = useMotionTokens(own);
  const managedReduced = useReducedMotionSafe();
  const onScreen = useActive(own);
  // The ring's rotating band must cover the element's diagonal and no more (a larger layer only costs GPU memory).
  useEffect(() => {
    const el = own.current;
    if (!el || variant !== "ring" || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      el.style.setProperty("--pui-d", `${Math.ceil(Math.hypot(width, height) + 24)}px`);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [variant]);
  return (
    <div
      ref={attach}
      data-slot="glow"
      data-variant={variant}
      data-active={active || undefined}
      data-paused={onScreen ? undefined : ""}
      data-reduced={tokens.reduced || managedReduced ? "" : undefined}
      className={cn(styles.root, classNames?.root, className)}
      style={{ ...(radius ? { "--pui-r": radius } : {}), "--pui-i": intensity, ...style } as CSSProperties}
    >
      {variant === "aurora" ? (
        <span data-slot="glow-field" aria-hidden="true" className={cn(styles.field, styles.aurora, classNames?.field)}>
          <span data-slot="glow-blob" className={cn(styles.blob, classNames?.blob)} />
          <span data-slot="glow-blob" className={cn(styles.blob, classNames?.blob)} />
          <span data-slot="glow-blob" className={cn(styles.blob, classNames?.blob)} />
        </span>
      ) : (
        <>
          <span
            data-slot="glow-bloom"
            aria-hidden="true"
            className={cn(styles.field, styles.bloom, classNames?.field, classNames?.bloom)}
          >
            <span data-slot="glow-band" className={cn(styles.band, classNames?.band)} />
          </span>
          <span
            data-slot="glow-ring"
            aria-hidden="true"
            className={cn(styles.field, styles.ring, classNames?.field, classNames?.ring)}
          >
            <span data-slot="glow-band" className={cn(styles.band, classNames?.band)} />
          </span>
        </>
      )}
      {children}
    </div>
  );
}

export default Glow;
