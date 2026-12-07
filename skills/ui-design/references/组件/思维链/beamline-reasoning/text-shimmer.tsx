// 原作 components/text-shimmer：reasoning 只用到流光本身，elapsed 计时、useActive、i18n 去掉；keyframes 换成带前缀的 bl-r-shimmer
import { type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "./hooks";
import styles from "./text-shimmer.module.css";

export function TextShimmer({
  children,
  running = true,
  duration = 2,
  className,
}: {
  children: string;
  running?: boolean;
  duration?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const moving = running && !reduced;
  return (
    <span
      data-slot="text-shimmer"
      data-running={running ? "" : undefined}
      data-moving={moving ? "" : undefined}
      role={running ? "status" : undefined}
      className={cn(
        styles.root,
        moving && "motion-safe:animate-[bl-r-shimmer_var(--_shimmer)_linear_infinite] rtl:[animation-direction:reverse]",
        className,
      )}
      style={{ "--_shimmer": `calc(${duration}s * var(--pui-motion-scale, 1) * var(--pui-motion-look, 1))` } as CSSProperties}
    >
      {children}
    </span>
  );
}
