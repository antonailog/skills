import * as React from "react";
import { MousePointer2, Pointer } from "lucide-react";
import { cn } from "@/lib/utils";
import "./guided-pointer.css";

export interface GuidedPointerPoint {
  id: string;
  /** Normalized horizontal position in [0, 1] across the stage area. */
  x: number;
  /** Normalized vertical position in [0, 1] across the stage area. */
  y: number;
  /** Play a brief arrival tap and expanding halo ring upon reaching this point. */
  click?: boolean;
  /** Hold the pointer slightly pressed (scaled to 0.92) at this point. */
  pressed?: boolean;
}

const bounded = (value: number, fallback: number, min: number, max: number) =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;

function resolvePointerPoint(
  points: readonly GuidedPointerPoint[],
  activeId?: string,
): GuidedPointerPoint | undefined {
  const valid = points.filter(
    (p) => Number.isFinite(p.x) && Number.isFinite(p.y),
  );
  const found =
    activeId === undefined
      ? valid[0]
      : valid.find((p) => p.id === activeId);
  if (!found) return undefined;
  return {
    ...found,
    x: bounded(found.x, 0, 0, 1),
    y: bounded(found.y, 0, 0, 1),
  };
}

/** Cubic-bezier evaluator for self-contained motion lanes */
function cubicBezier(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): (t: number) => number {
  const sampleX = (u: number) =>
    ((1 - 3 * x2 + 3 * x1) * u + (3 * x2 - 6 * x1)) * u * u + 3 * x1 * u;
  const sampleY = (u: number) =>
    ((1 - 3 * y2 + 3 * y1) * u + (3 * y2 - 6 * y1)) * u * u + 3 * y1 * u;
  const sampleSlopeX = (u: number) =>
    3 * (1 - 3 * x2 + 3 * x1) * u * u + 2 * (3 * x2 - 6 * x1) * u + 3 * x1;

  return (t: number) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let u = t;
    for (let i = 0; i < 6; i++) {
      const err = sampleX(u) - t;
      const slope = sampleSlopeX(u);
      if (Math.abs(err) < 1e-5 || Math.abs(slope) < 1e-6) break;
      u -= err / slope;
    }
    return sampleY(Math.min(1, Math.max(0, u)));
  };
}

const motionTokens = {
  duration: {
    quick: 0.14,
  },
  ease: {
    enter: [0.22, 1, 0.36, 1] as const,
    settle: [0.2, 0, 0, 1] as const,
  },
};

interface MotionLane {
  to: (
    target: number,
    options: { duration: number; ease: readonly number[] | "linear" },
    onComplete?: () => void,
  ) => void;
  jump: (value: number) => void;
  stop: () => void;
  dispose: () => void;
}

function createMotionLane(
  initial: number,
  onUpdate: (value: number) => void,
): MotionLane {
  let value = initial;
  let rafId: number | null = null;

  const stop = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  return {
    stop,
    dispose: stop,
    jump(next: number) {
      stop();
      value = next;
      onUpdate(value);
    },
    to(target, options, onComplete) {
      stop();
      const durationMs = Math.max(0, options.duration * 1000);
      if (durationMs === 0) {
        value = target;
        onUpdate(value);
        onComplete?.();
        return;
      }
      const from = value;
      const startTime = performance.now();
      const easeFn =
        options.ease === "linear"
          ? (t: number) => t
          : cubicBezier(
              options.ease[0] ?? 0.22,
              options.ease[1] ?? 1,
              options.ease[2] ?? 0.36,
              options.ease[3] ?? 1,
            );

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const raw = Math.min(1, elapsed / durationMs);
        value = from + (target - from) * easeFn(raw);
        onUpdate(value);
        if (raw < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = null;
          onComplete?.();
        }
      };

      rafId = requestAnimationFrame(tick);
    },
  };
}

function useGuidanceMotion(hostRef: React.RefObject<HTMLDivElement | null>) {
  const [quiet, setQuiet] = React.useState(false);
  const [inView, setInView] = React.useState(true);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setQuiet(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setQuiet(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  React.useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hostRef]);

  return { quiet, enabled: true, inView };
}

function assignMotionRef<T>(ref: React.Ref<T> | undefined, node: T | null) {
  if (!ref) return;
  if (typeof ref === "function") {
    ref(node);
  } else {
    (ref as React.MutableRefObject<T | null>).current = node;
  }
}

export type GuidedPointerProps = Omit<
  React.ComponentProps<"div">,
  "children" | "role" | "tabIndex"
> & {
  points: readonly GuidedPointerPoint[];
  /** Omit to use the first valid point. An unknown ID hides the pointer. */
  activeId?: string;
  /** Milliseconds per move, capped at two seconds. */
  duration?: number;
  /** Change to repeat a finite arrival cue at the current waypoint. */
  replayKey?: string | number;
  glyph?: "arrow" | "hand";
  /** Glyph size in pixels. Coordinates use the stage area minus this size. */
  size?: number;
};

type PointerEngine = {
  retarget: (
    point: GuidedPointerPoint,
    duration: number,
    animate: boolean,
    replay: boolean,
  ) => void;
  hide: () => void;
};

/** Decorative guidance; caller controls select waypoints and own all real actions. */
export function GuidedPointer({
  points,
  activeId,
  duration = 640,
  replayKey = 0,
  glyph = "arrow",
  size = 28,
  className,
  style,
  ref,
  ...props
}: GuidedPointerProps) {
  const host = React.useRef<HTMLDivElement>(null);
  const mark = React.useRef<HTMLSpanElement>(null);
  const glyphHost = React.useRef<HTMLSpanElement>(null);
  const ring = React.useRef<HTMLSpanElement>(null);
  const engine = React.useRef<PointerEngine | null>(null);

  const attach = React.useCallback(
    (node: HTMLDivElement | null) => {
      host.current = node;
      assignMotionRef(ref, node);
    },
    [ref],
  );

  const { quiet, enabled, inView } = useGuidanceMotion(host);
  const target = resolvePointerPoint(points, activeId);
  const safeSize = bounded(size, 28, 12, 64);
  const travelTime = bounded(duration, 640, 0, 2000);
  const request = JSON.stringify([
    target?.id,
    target?.x,
    target?.y,
    target?.click,
    target?.pressed,
    replayKey,
  ]);
  const targetId = target?.id;
  const targetX = target?.x;
  const targetY = target?.y;
  const targetClick = target?.click;
  const targetPressed = target?.pressed;
  const consumed = React.useRef("");

  React.useEffect(() => {
    const element = host.current;
    const marker = mark.current;
    const icon = glyphHost.current;
    const halo = ring.current;
    if (!element || !marker || !icon || !halo) return;

    let current = { x: 0, y: 0 };
    let start = current;
    let destination = current;
    let first = true;
    let pressure = 1;
    let pulse = 1;

    const paintPosition = () => {
      marker.style.transform = `translate3d(${current.x * Math.max(0, element.clientWidth - safeSize)}px, ${current.y * Math.max(0, element.clientHeight - safeSize)}px, 0)`;
      marker.dataset.x = String(current.x);
      marker.dataset.y = String(current.y);
    };

    const paintFeedback = () => {
      const tap = Math.sin(Math.PI * Math.min(1, pulse / 0.42));
      icon.style.transform = `scale(${pressure * (1 - 0.09 * tap)})`;
      halo.style.opacity = String(
        pulse >= 1 ? 0 : 0.44 * Math.sin(Math.PI * pulse),
      );
      halo.style.transform = `translate(-50%, -50%) scale(${0.45 + pulse * 1.3})`;
    };

    const travel = createMotionLane(1, (progress) => {
      current = {
        x: start.x + (destination.x - start.x) * progress,
        y: start.y + (destination.y - start.y) * progress,
      };
      paintPosition();
    });

    const press = createMotionLane(1, (value) => {
      pressure = value;
      paintFeedback();
    });

    const arrival = createMotionLane(1, (value) => {
      pulse = value;
      paintFeedback();
    });

    const resize = new ResizeObserver(paintPosition);
    resize.observe(element);

    engine.current = {
      hide() {
        travel.stop();
        arrival.jump(1);
        press.jump(1);
        marker.style.visibility = "hidden";
        element.dataset.state = "empty";
        first = true;
      },
      retarget(point, milliseconds, animate, replay) {
        marker.style.visibility = "visible";
        arrival.jump(1);
        start = first ? point : current;
        destination = point;
        first = false;
        press.to(point.pressed ? 0.92 : 1, {
          duration: animate ? motionTokens.duration.quick : 0,
          ease: [...motionTokens.ease.settle],
        });
        const finish = () => {
          if (animate && replay && point.click) {
            element.dataset.state = "pulsing";
            arrival.jump(0);
            arrival.to(1, { duration: 0.54, ease: "linear" }, () => {
              element.dataset.state = "still";
            });
          } else {
            element.dataset.state = "still";
          }
        };
        if (!animate || milliseconds === 0) {
          current = point;
          start = point;
          travel.jump(1);
          finish();
          return;
        }
        element.dataset.state = "moving";
        travel.jump(0);
        travel.to(
          1,
          { duration: milliseconds / 1000, ease: [...motionTokens.ease.enter] },
          finish,
        );
      },
    };

    return () => {
      resize.disconnect();
      travel.dispose();
      press.dispose();
      arrival.dispose();
      engine.current = null;
    };
  }, [safeSize]);

  React.useEffect(() => {
    const driver = engine.current;
    if (!driver) return;
    if (
      targetId === undefined ||
      targetX === undefined ||
      targetY === undefined
    ) {
      driver.hide();
      consumed.current = request;
      return;
    }
    const animate = !quiet && enabled && inView;
    const replay = animate && consumed.current !== request;
    consumed.current = request;
    driver.retarget(
      {
        id: targetId,
        x: targetX,
        y: targetY,
        click: targetClick,
        pressed: targetPressed,
      },
      travelTime,
      replay,
      replay,
    );
  }, [
    request,
    targetId,
    targetX,
    targetY,
    targetClick,
    targetPressed,
    enabled,
    inView,
    quiet,
    travelTime,
    safeSize,
  ]);

  return (
    <div
      {...props}
      ref={attach}
      aria-hidden="true"
      inert
      data-slot="guided-pointer"
      data-glyph={glyph}
      data-quiet={quiet || undefined}
      className={cn("cojeev-guided-pointer", className)}
      style={
        {
          ...style,
          "--cojeev-guided-pointer-size": `${safeSize}px`,
          pointerEvents: "none",
        } as React.CSSProperties
      }
    >
      <span
        ref={mark}
        data-slot="guided-pointer-position"
        className="cojeev-guided-pointer__position"
        style={{ visibility: target ? "visible" : "hidden" }}
      >
        <span
          ref={ring}
          data-slot="guided-pointer-ring"
          className="cojeev-guided-pointer__ring"
        />
        <span
          ref={glyphHost}
          data-slot="guided-pointer-glyph"
          className="cojeev-guided-pointer__glyph"
        >
          {glyph === "hand" ? (
            <Pointer className="cojeev-guided-pointer__icon" />
          ) : (
            <MousePointer2 className="cojeev-guided-pointer__icon" />
          )}
        </span>
      </span>
    </div>
  );
}
