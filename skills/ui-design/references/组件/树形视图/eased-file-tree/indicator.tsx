import { LayoutGroup, motion } from "motion/react";
import { useId, type ReactNode } from "react";
import { reducedFade, snappy, useSafeReducedMotion } from "./motion";

export function IndicatorGroup({ children }: { children: ReactNode }) {
  const id = useId();
  return <LayoutGroup id={`eft-ind-${id}`}>{children}</LayoutGroup>;
}

export function Indicator({ name, className = "" }: { name: string; className?: string }) {
  const reduced = useSafeReducedMotion();
  return (
    <motion.span
      aria-hidden
      layoutId={name}
      transition={reduced ? reducedFade : snappy}
      className={`pointer-events-none absolute ${className}`}
    />
  );
}
