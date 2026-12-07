"use client";

import {
  LayoutGroup,
  motion,
  useMotionValue,
  type HTMLMotionProps,
  type Transition,
} from "motion/react";
import {
  createContext,
  use,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { instant, snappy, useSafeReducedMotion } from "./motion";

type IndicatorContextValue = { id: string; transition: Transition };

const IndicatorContext = createContext<IndicatorContextValue | null>(null);

export type IndicatorGroupProps = {
  children: ReactNode;
  transition?: Transition;
};

export function IndicatorGroup({
  children,
  transition = snappy,
}: IndicatorGroupProps) {
  const id = useId();
  const reduced = useSafeReducedMotion();
  const value = useMemo(
    () => ({ id, transition: reduced ? instant : transition }),
    [id, reduced, transition],
  );
  return (
    <LayoutGroup id={id}>
      <IndicatorContext value={value}>{children}</IndicatorContext>
    </LayoutGroup>
  );
}

export type IndicatorProps = Omit<
  HTMLMotionProps<"span">,
  "layoutId" | "layout"
> & {
  name?: string;
  radius?: string;
};

const CORNERS = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius",
] as const;

export function Indicator({
  name = "indicator",
  radius,
  className = "",
  transition,
  style,
  ...props
}: IndicatorProps) {
  const group = use(IndicatorContext);
  if (!group) {
    throw new Error("<Indicator> must be rendered inside an <IndicatorGroup>.");
  }
  const ref = useRef<HTMLSpanElement>(null);
  const tl = useMotionValue("");
  const tr = useMotionValue("");
  const br = useMotionValue("");
  const bl = useMotionValue("");

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const corners = [tl, tr, br, bl];
    const read = () => {
      if (radius !== undefined) {
        corners.forEach((corner) => corner.set(radius));
        return;
      }
      CORNERS.forEach((k) => {
        el.style[k] = "";
      });
      const computed = getComputedStyle(el);
      corners.forEach((corner, i) => {
        const value = computed[CORNERS[i]];
        el.style[CORNERS[i]] = value;
        corner.set(value);
      });
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [radius, tl, tr, br, bl]);

  return (
    <motion.span
      ref={ref}
      aria-hidden
      layoutId={`${group.id}-${name}`}
      layoutCrossfade={false}
      transition={
        group.transition === instant ? instant : (transition ?? group.transition)
      }
      className={`pointer-events-none absolute ${className}`}
      style={{
        borderTopLeftRadius: tl,
        borderTopRightRadius: tr,
        borderBottomRightRadius: br,
        borderBottomLeftRadius: bl,
        ...style,
      }}
      {...props}
    />
  );
}
