"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

type Ctx = {
  loading: boolean;
  reduce: boolean;
  duration: number; // seconds
  highlight: string;
  base: string;
};

const SkeletonCtx = React.createContext<Ctx | null>(null);

function useSkeletonCtx(): Ctx {
  return (
    React.useContext(SkeletonCtx) ?? {
      loading: true,
      reduce: false,
      duration: 1.6,
      highlight: "var(--wgs-shimmer-hi)",
      base: "var(--wgs-shimmer-base)",
    }
  );
}

export interface ShimmeringSkeletonWrapperProps {
  children: React.ReactNode;
  /** Show the skeleton state. When `false`, renders children with no shimmer. */
  loading?: boolean;
  /** Sweep cycle duration in seconds. Default 1.6s. */
  duration?: number;
  /** Highlight colour of the moving slice. */
  highlight?: string;
  /** Resting colour of each placeholder box. */
  base?: string;
  /** Optional border-radius applied to the wrapper itself. */
  rounded?: string;
  className?: string;
}

export function ShimmeringSkeletonWrapper({
  children,
  loading = true,
  duration = 1.6,
  highlight,
  base,
  rounded,
  className,
}: ShimmeringSkeletonWrapperProps) {
  const reduce = useReducedMotion() ?? false;

  const ctx: Ctx = React.useMemo(
    () => ({
      loading,
      reduce,
      duration,
      highlight: highlight ?? "var(--wgs-shimmer-hi)",
      base: base ?? "var(--wgs-shimmer-base)",
    }),
    [loading, reduce, duration, highlight, base]
  );

  return (
    <SkeletonCtx.Provider value={ctx}>
      <div
        aria-busy={loading || undefined}
        aria-live={loading ? "polite" : undefined}
        className={cn(
          "relative",
          "[--wgs-shimmer-base:rgb(228_228_231/0.9)] [--wgs-shimmer-hi:rgb(244_244_245/1)]",
          "dark:[--wgs-shimmer-base:rgb(255_255_255/0.045)] dark:[--wgs-shimmer-hi:rgb(255_255_255/0.10)]",
          rounded,
          className
        )}
      >
        {children}
      </div>
    </SkeletonCtx.Provider>
  );
}

interface SkeletonShellProps {
  className?: string;
  width?: number | string;
  height?: number | string;
  radius?: number | string;
  /** Per-box stagger in milliseconds for cascading shimmer. Default 0. */
  delay?: number;
  style?: React.CSSProperties;
}

function SkeletonShell({
  className,
  width,
  height,
  radius = 10,
  delay = 0,
  style,
}: SkeletonShellProps) {
  const { loading, reduce, duration, highlight, base } = useSkeletonCtx();

  const r = typeof radius === "number" ? `${radius}px` : radius;

  if (!loading) {
    return (
      <div
        className={className}
        style={{ width, height, borderRadius: r, ...style }}
      />
    );
  }

  const bgImage = `linear-gradient(90deg, ${base} 0%, ${base} 35%, ${highlight} 50%, ${base} 65%, ${base} 100%)`;

  return (
    <div
      className={className}
      style={{
        width,
        height,
        borderRadius: r,
        backgroundColor: base,
        backgroundImage: reduce ? undefined : bgImage,
        backgroundSize: "200% 100%",
        backgroundRepeat: "no-repeat",
        animation: reduce
          ? undefined
          : `wensity-generative-skeleton-shimmer-bg ${duration}s linear infinite`,
        animationDelay: reduce ? undefined : `${delay}ms`,
        willChange: "background-position",
        ...style,
      }}
    />
  );
}

export interface SkeletonBoxProps {
  className?: string;
  width?: number | string;
  height?: number | string;
  radius?: number | string;
  delay?: number;
}

export function SkeletonBox(props: SkeletonBoxProps) {
  return <SkeletonShell {...props} />;
}

export interface SkeletonLineProps {
  className?: string;
  width?: number | string;
  height?: number | string;
  delay?: number;
}

export function SkeletonLine({
  className,
  width = "100%",
  height = 12,
  delay = 0,
}: SkeletonLineProps) {
  return (
    <SkeletonShell
      className={className}
      width={width}
      height={height}
      radius={9999}
      delay={delay}
    />
  );
}

export interface SkeletonCircleProps {
  className?: string;
  size?: number | string;
  delay?: number;
}

export function SkeletonCircle({
  className,
  size = 40,
  delay = 0,
}: SkeletonCircleProps) {
  return (
    <SkeletonShell
      className={className}
      width={size}
      height={size}
      radius="9999px"
      delay={delay}
    />
  );
}
