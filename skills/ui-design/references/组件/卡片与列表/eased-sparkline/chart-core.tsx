"use client";

import {
  animate,
  motion,
  useInView,
  useMotionValue,
  type MotionValue,
  type ValueAnimationTransition,
} from "motion/react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";

// ─── Motion helpers ───────────────────────────────────────────────────────────

export const snappy = { type: "spring", stiffness: 520, damping: 38 } as const;
export const smooth = { type: "spring", visualDuration: 0.4, bounce: 0 } as const;

const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (onChange: () => void) => {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

export function useSafeReducedMotion() {
  return useSyncExternalStore(
    subscribeReduced,
    () => (typeof window !== "undefined" ? window.matchMedia(REDUCE).matches : false),
    () => false,
  );
}

// ─── Tokens ───────────────────────────────────────────────────────────────────

export function chartColor(n: number) {
  return `var(--es-chart-${n})`;
}

export function ChartTokens() {
  return null;
}

// ─── Scales ───────────────────────────────────────────────────────────────────

export type Domain = readonly [number, number];

export function linear([d0, d1]: Domain, [r0, r1]: readonly [number, number]) {
  const span = d1 - d0 || 1;
  return (v: number) => r0 + ((v - d0) / span) * (r1 - r0);
}

// ─── Size observer ────────────────────────────────────────────────────────────

export function useChartSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const rect = el.getBoundingClientRect();
      setSize((prev) =>
        prev.width === rect.width && prev.height === rect.height
          ? prev
          : { width: rect.width, height: rect.height },
      );
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return [ref, size] as const;
}

// ─── Draw-in progress ─────────────────────────────────────────────────────────

export function useDrawIn(
  ref: RefObject<Element | null>,
  { reduced }: { reduced: boolean },
) {
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const progress = useMotionValue(reduced ? 1 : 0);

  useEffect(() => {
    if (reduced) {
      progress.set(1);
      return;
    }
    if (!inView) return;
    const ctrl = animate(progress, 1, {
      duration: 0.72,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => ctrl.stop();
  }, [inView, progress, reduced]);

  return progress;
}

// ─── Range transition ─────────────────────────────────────────────────────────

export function useChartTransition(): ValueAnimationTransition<number> {
  return useMemo(
    () => ({
      duration: 0.42,
      ease: [0.22, 1, 0.36, 1],
    }),
    [],
  );
}

// ─── Curve resampling & morphing ──────────────────────────────────────────────

export type Curve = "monotone" | "linear";

export type MorphFrame = {
  series: Record<string, readonly number[]>;
  domain: Domain;
};

/** Evaluate monotone cubic Hermite spline (Fritsch-Carlson) at normalized u in [0, 1]. */
function sampleValues(values: readonly number[], count: number, curve: Curve): number[] {
  const n = values.length;
  if (n === 0) return Array.from({ length: count }, () => 0);
  if (n === 1) return Array.from({ length: count }, () => values[0]);

  const out: number[] = new Array(count);

  if (curve === "linear" || n === 2) {
    for (let k = 0; k < count; k++) {
      const t = (k / (count - 1)) * (n - 1);
      const i = Math.min(n - 2, Math.floor(t));
      const frac = t - i;
      out[k] = values[i] + (values[i + 1] - values[i]) * frac;
    }
    return out;
  }

  // Monotone tangents on uniform grid dx = 1
  const d: number[] = new Array(n - 1);
  for (let i = 0; i < n - 1; i++) {
    d[i] = values[i + 1] - values[i];
  }
  const m: number[] = new Array(n);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    }
  }

  for (let k = 0; k < count; k++) {
    const t = (k / (count - 1)) * (n - 1);
    const i = Math.min(n - 2, Math.floor(t));
    const s = t - i;
    const s2 = s * s;
    const s3 = s2 * s;
    const h00 = 2 * s3 - 3 * s2 + 1;
    const h10 = s3 - 2 * s2 + s;
    const h01 = -2 * s3 + 3 * s2;
    const h11 = s3 - s2;
    out[k] = h00 * values[i] + h10 * m[i] + h01 * values[i + 1] + h11 * m[i + 1];
  }

  return out;
}

const r2 = (v: number) => Math.round(v * 100) / 100;

export function samplesToPath(
  samples: readonly number[],
  x: (u: number) => number,
  y: (v: number) => number,
): string {
  const n = samples.length;
  if (n === 0) return "";
  let d = `M${r2(x(0))},${r2(y(samples[0]))}`;
  for (let i = 1; i < n; i++) {
    const u = n > 1 ? i / (n - 1) : 1;
    d += `L${r2(x(u))},${r2(y(samples[i]))}`;
  }
  return d;
}

export function samplesToArea(
  samples: readonly number[],
  x: (u: number) => number,
  y: (v: number) => number,
  baselineY: number,
): string {
  if (samples.length < 2) return "";
  return `${samplesToPath(samples, x, y)}L${r2(x(1))},${r2(baselineY)}L${r2(x(0))},${r2(baselineY)}Z`;
}

export function useMorphPath(
  target: { series: Record<string, readonly number[]>; domain: Domain },
  options: {
    onFrame: (frame: MorphFrame) => void;
    curve: Curve;
    transition: ValueAnimationTransition<number>;
    animate: boolean;
    samples: number;
  },
) {
  const { onFrame, curve, transition, animate: shouldAnimate, samples } = options;
  const onFrameRef = useRef(onFrame);
  onFrameRef.current = onFrame;

  const targetSampled = useMemo(() => {
    const sampled: Record<string, number[]> = {};
    for (const [key, vals] of Object.entries(target.series)) {
      sampled[key] = sampleValues(vals, samples, curve);
    }
    return { series: sampled, domain: target.domain };
  }, [target.series, target.domain, samples, curve]);

  const currentRef = useRef<{ series: Record<string, number[]>; domain: [number, number] }>({
    series: targetSampled.series,
    domain: [targetSampled.domain[0], targetSampled.domain[1]],
  });

  const isFirstRef = useRef(true);

  useEffect(() => {
    if (isFirstRef.current) {
      isFirstRef.current = false;
      currentRef.current = {
        series: targetSampled.series,
        domain: [targetSampled.domain[0], targetSampled.domain[1]],
      };
      onFrameRef.current(currentRef.current);
      return;
    }

    if (!shouldAnimate) {
      currentRef.current = {
        series: targetSampled.series,
        domain: [targetSampled.domain[0], targetSampled.domain[1]],
      };
      onFrameRef.current(currentRef.current);
      return;
    }

    // Snapshot starting frame resampled to matching length
    const fromSeries: Record<string, number[]> = {};
    for (const [key, toArr] of Object.entries(targetSampled.series)) {
      const prev = currentRef.current.series[key];
      fromSeries[key] =
        prev && prev.length === toArr.length
          ? prev.slice()
          : prev
            ? sampleValues(prev, toArr.length, "linear")
            : toArr.slice();
    }
    const fromDomain: [number, number] = [
      currentRef.current.domain[0],
      currentRef.current.domain[1],
    ];
    const toDomain = targetSampled.domain;

    const ctrl = animate(0, 1, {
      ...transition,
      onUpdate: (t) => {
        const nextSeries: Record<string, number[]> = {};
        for (const [key, toArr] of Object.entries(targetSampled.series)) {
          const fromArr = fromSeries[key];
          const blended = new Array<number>(toArr.length);
          for (let i = 0; i < toArr.length; i++) {
            blended[i] = fromArr[i] + (toArr[i] - fromArr[i]) * t;
          }
          nextSeries[key] = blended;
        }
        const nextDomain: [number, number] = [
          fromDomain[0] + (toDomain[0] - fromDomain[0]) * t,
          fromDomain[1] + (toDomain[1] - fromDomain[1]) * t,
        ];
        currentRef.current = { series: nextSeries, domain: nextDomain };
        onFrameRef.current(currentRef.current);
      },
    });

    return () => ctrl.stop();
  }, [targetSampled, shouldAnimate, transition]);

  const redraw = useCallback(() => {
    onFrameRef.current(currentRef.current);
  }, []);

  return useMemo(() => ({ redraw }), [redraw]);
}

// ─── Scrubbing & Tooltip ──────────────────────────────────────────────────────

export type ActiveStore = {
  get: () => number | null;
  set: (v: number | null) => void;
  subscribe: (fn: () => void) => () => void;
};

export function useActiveStore(): ActiveStore {
  const valueRef = useRef<number | null>(null);
  const listenersRef = useRef(new Set<() => void>());

  return useMemo(
    () => ({
      get: () => valueRef.current,
      set: (next: number | null) => {
        if (valueRef.current === next) return;
        valueRef.current = next;
        listenersRef.current.forEach((fn) => fn());
      },
      subscribe: (fn: () => void) => {
        listenersRef.current.add(fn);
        return () => {
          listenersRef.current.delete(fn);
        };
      },
    }),
    [],
  );
}

export function useChartScrub({
  count,
  store,
  xOf,
  indexAt,
  valueText,
  label,
  reduced,
  onActiveChange,
}: {
  count: number;
  store: ActiveStore;
  xOf: (i: number) => number;
  indexAt: (px: number) => number;
  valueText: (i: number) => string;
  label: string;
  reduced: boolean;
  onActiveChange?: (i: number | null) => void;
}) {
  const x = useMotionValue(0);
  const opacity = useMotionValue(0);
  const active = useSyncExternalStore(store.subscribe, store.get, () => null);

  const activate = useCallback(
    (index: number | null) => {
      if (index === null || count <= 0) {
        store.set(null);
        if (reduced) opacity.jump(0);
        else animate(opacity, 0, { duration: 0.14 });
        onActiveChange?.(null);
        return;
      }
      const clamped = Math.max(0, Math.min(count - 1, index));
      const targetX = xOf(clamped);
      const wasHidden = opacity.get() < 0.01;
      store.set(clamped);
      if (reduced || wasHidden) x.jump(targetX);
      else animate(x, targetX, snappy);
      if (reduced) opacity.jump(1);
      else animate(opacity, 1, { duration: 0.12 });
      onActiveChange?.(clamped);
    },
    [count, store, xOf, reduced, x, opacity, onActiveChange],
  );

  const updateFromPointer = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const px = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
      activate(indexAt(px));
    },
    [activate, indexAt],
  );

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (count <= 0) return;
      const cur = store.get() ?? count - 1;
      let next: number | null = null;
      if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = Math.max(0, cur - 1);
      else if (e.key === "ArrowRight" || e.key === "ArrowUp") next = Math.min(count - 1, cur + 1);
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = count - 1;
      else if (e.key === "Escape") {
        activate(null);
        return;
      }
      if (next === null) return;
      e.preventDefault();
      activate(next);
    },
    [count, store, activate],
  );

  const props = {
    role: "slider" as const,
    tabIndex: 0,
    "aria-label": label,
    "aria-valuemin": 0,
    "aria-valuemax": Math.max(0, count - 1),
    "aria-valuenow": active ?? Math.max(0, count - 1),
    "aria-valuetext": active !== null ? valueText(active) : valueText(Math.max(0, count - 1)),
    onPointerEnter: updateFromPointer,
    onPointerMove: updateFromPointer,
    onPointerDown: updateFromPointer,
    onPointerLeave: () => activate(null),
    onBlur: () => activate(null),
    onKeyDown,
  };

  return { x, opacity, props };
}

export function Crosshair({
  x,
  opacity,
  height,
}: {
  x: MotionValue<number>;
  opacity: MotionValue<number>;
  height: number;
}) {
  return (
    <motion.line
      x1={0}
      x2={0}
      y1={0}
      y2={height}
      stroke="var(--es-line)"
      strokeWidth={1}
      strokeDasharray="2 2"
      style={{ x, opacity }}
    />
  );
}

export function ChartTooltip({
  store,
  xOf,
  width,
  top = -38,
  reduced,
  className = "",
  children,
}: {
  store: ActiveStore;
  xOf: (i: number) => number;
  width: number;
  top?: number;
  reduced: boolean;
  className?: string;
  children: (index: number) => ReactNode;
}) {
  const index = useSyncExternalStore(store.subscribe, store.get, () => null);
  const tipRef = useRef<HTMLDivElement>(null);
  const [tipW, setTipW] = useState(110);

  useLayoutEffect(() => {
    if (tipRef.current) {
      setTipW(tipRef.current.offsetWidth);
    }
  }, [index]);

  if (index === null || width <= 0) return null;

  const rawX = xOf(index);
  const clampedX = Math.max(0, Math.min(Math.max(0, width - tipW), rawX - tipW / 2));

  return (
    <motion.div
      ref={tipRef}
      aria-hidden="true"
      initial={false}
      animate={{ x: clampedX, opacity: 1 }}
      transition={reduced ? { duration: 0 } : snappy}
      style={{ top }}
      className={`pointer-events-none absolute left-0 z-20 rounded-lg bg-(--es-surface) px-2.5 text-xs text-(--es-text) shadow-(--es-shadow-floating) ${className}`}
    >
      {children(index)}
    </motion.div>
  );
}
