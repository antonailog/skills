"use client";

// ---------------------------------------------------------------------------
// ShearerAdvance — a "loading more rows" strip for an infinite-scroll or
// virtualised list, built on real longwall coal-mining mechanics rather than
// an invented spinner shape.
// ---------------------------------------------------------------------------

import { useEffect, useLayoutEffect, useRef, useState } from "react";

const N_SUPPORTS = 7;
const LEG_MS = 2400; // time for one traverse of the face, one direction
const CYCLE_MS = LEG_MS * 2; // full back-and-forth pass
const DRUM_REV_MS = 620; // one drum revolution
const CONVEYOR_CYCLE_MS = 900; // time for the AFC dash pattern to repeat
const BUMP_WINDOW = 0.22;
const DY_MAX = 4; // px a support's cap drops off the roof while advancing
const DX_MAX = 2.5; // px a support noses forward while advancing
const STATIC_TIME_MS = 1650; // reduced-motion freeze frame, mid-leg, staggered supports

function triangleWave(t: number, period: number): number {
  const x = (t % period) / period;
  return x < 0.5 ? x * 2 : 2 - x * 2;
}

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

interface Frame {
  u: number; // 0-1 shearer position along the face
  drumDeg: number;
  conveyorOffset: number;
  supports: { dx: number; dy: number }[]; // length N_SUPPORTS
}

function supportOffset(n: number, stepSign: number): { dx: number; dy: number } {
  if (n <= 0 || n >= 1) return { dx: 0, dy: 0 };
  if (n < 1 / 3) {
    return { dx: 0, dy: DY_MAX * smoothstep(n / (1 / 3)) };
  }
  if (n < 2 / 3) {
    return {
      dx: DX_MAX * stepSign * smoothstep((n - 1 / 3) / (1 / 3)),
      dy: DY_MAX,
    };
  }
  const local = (n - 2 / 3) / (1 / 3);
  return {
    dx: DX_MAX * stepSign * (1 - smoothstep(local)),
    dy: DY_MAX * (1 - smoothstep(local)),
  };
}

function computeFrame(tMs: number): Frame {
  const inRightLeg = tMs % CYCLE_MS < LEG_MS;
  const u = triangleWave(tMs, CYCLE_MS);
  const legProgress = inRightLeg ? u : 1 - u;
  const stepSign = inRightLeg ? 1 : -1;

  const supports = Array.from({ length: N_SUPPORTS }, (_, i) => {
    const p = (i + 0.5) / N_SUPPORTS;
    const crossFrac = inRightLeg ? p : 1 - p;
    const d = legProgress - crossFrac;
    if (Math.abs(d) > BUMP_WINDOW) return { dx: 0, dy: 0 };
    const n = (d + BUMP_WINDOW) / (2 * BUMP_WINDOW);
    return supportOffset(n, stepSign);
  });

  return {
    u,
    drumDeg: ((tMs / DRUM_REV_MS) * 360) % 360,
    conveyorOffset: ((tMs / CONVEYOR_CYCLE_MS) * -16) % 8,
    supports,
  };
}

function getGeometry(w: number, h: number) {
  const margin = Math.max(12, h * 0.35);
  const faceLeft = margin;
  const faceWidth = Math.max(0, w - margin * 2);
  const bodyW = Math.min(26, faceWidth * 0.2);
  return { margin, faceLeft, faceWidth, bodyW };
}

const PARKED_FRAME: Frame = {
  u: 1,
  drumDeg: 0,
  conveyorOffset: 0,
  supports: Array.from({ length: N_SUPPORTS }, () => ({ dx: 0, dy: 0 })),
};

export interface ShearerAdvanceProps {
  /** true while more rows are being fetched; the face keeps working while true. Default true. */
  loading?: boolean;
  /** true once the list has no more rows; parks the machine and stops the conveyor. Default false. */
  exhausted?: boolean;
  /** accessible label override; defaults to a message describing loading/exhausted state. */
  "aria-label"?: string;
  /** strip height in px. Default 40. */
  height?: number;
  className?: string;
}

export function ShearerAdvance({
  loading = true,
  exhausted = false,
  "aria-label": ariaLabel,
  height = 40,
  className = "",
}: ShearerAdvanceProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const shearerRef = useRef<SVGGElement>(null);
  const drumARef = useRef<SVGGElement>(null);
  const drumBRef = useRef<SVGGElement>(null);
  const conveyorRef = useRef<SVGLineElement>(null);
  const supportOuterRefs = useRef<(SVGGElement | null)[]>([]);
  const supportPropRefs = useRef<(SVGLineElement | null)[]>([]);
  const supportCapRefs = useRef<(SVGLineElement | null)[]>([]);

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w) setWidth(w);
    });
    ro.observe(el);
    setWidth(el.getBoundingClientRect().width);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const active = loading && !exhausted && !reducedMotion;
  const roofY = Math.max(4, height * 0.12);
  const conveyorY = height - 6;

  const paint = (frame: Frame, w: number) => {
    const { faceLeft, faceWidth, bodyW } = getGeometry(w, height);
    const cx = faceLeft + frame.u * faceWidth;

    if (shearerRef.current) {
      shearerRef.current.style.transform = `translateX(${(cx - bodyW / 2).toFixed(2)}px)`;
    }
    if (drumARef.current)
      drumARef.current.style.transform = `rotate(${frame.drumDeg}deg)`;
    if (drumBRef.current)
      drumBRef.current.style.transform = `rotate(${(-frame.drumDeg).toFixed(2)}deg)`;
    if (conveyorRef.current)
      conveyorRef.current.style.strokeDashoffset = `${frame.conveyorOffset}`;

    for (let i = 0; i < N_SUPPORTS; i++) {
      const outer = supportOuterRefs.current[i];
      const prop = supportPropRefs.current[i];
      const cap = supportCapRefs.current[i];
      const s = frame.supports[i];
      const y = roofY + s.dy;
      if (outer) outer.style.transform = `translateX(${s.dx.toFixed(2)}px)`;
      if (prop) prop.setAttribute("y1", y.toFixed(2));
      if (cap) {
        cap.setAttribute("y1", y.toFixed(2));
        cap.setAttribute("y2", y.toFixed(2));
      }
    }
  };

  useEffect(() => {
    if (width <= 0 || active) return;
    paint(exhausted ? PARKED_FRAME : computeFrame(STATIC_TIME_MS), width);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, exhausted, width, height]);

  useEffect(() => {
    if (!active || width <= 0) return;
    const root = rootRef.current;
    if (!root) return;

    let raf = 0;
    let running = true;
    const start = performance.now();

    const tick = (now: number) => {
      if (!running) return;
      paint(computeFrame(now - start), width);
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        if (visible && !document.hidden) {
          if (!raf) raf = requestAnimationFrame(tick);
        } else if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { threshold: 0 },
    );
    io.observe(root);

    const onVisibility = () => {
      if (document.hidden && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (!document.hidden && !raf) {
        raf = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    raf = requestAnimationFrame(tick);

    return () => {
      running = false;
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      if (raf) cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, width, height]);

  const statusText =
    ariaLabel ?? (exhausted ? "No more rows to load" : "Loading more rows");

  const capW = 8;
  const propBottom = height - 6;

  return (
    <div
      ref={rootRef}
      role="status"
      aria-busy={loading && !exhausted}
      aria-label={statusText}
      className={`w-full select-none ${className}`}
      style={{ height }}
    >
      <span className="sr-only">{statusText}</span>
      {width > 0 && (
        <svg
          data-shearer-advance-svg
          width={width}
          height={height}
          aria-hidden
          className="block overflow-visible"
        >
          <line
            x1={4}
            y1={roofY}
            x2={width - 4}
            y2={roofY}
            stroke="var(--border)"
            strokeWidth={1}
          />

          <line
            ref={conveyorRef}
            x1={4}
            y1={conveyorY}
            x2={width - 4}
            y2={conveyorY}
            stroke="var(--foreground)"
            strokeWidth={1.5}
            strokeDasharray="2 6"
            strokeLinecap="round"
          />

          {Array.from({ length: N_SUPPORTS }, (_, i) => {
            const { faceLeft, faceWidth } = getGeometry(width, height);
            const p = (i + 0.5) / N_SUPPORTS;
            const sx = faceLeft + p * faceWidth;
            return (
              <g
                key={i}
                ref={(el) => {
                  supportOuterRefs.current[i] = el;
                }}
              >
                <line
                  ref={(el) => {
                    supportPropRefs.current[i] = el;
                  }}
                  x1={sx}
                  y1={roofY}
                  x2={sx}
                  y2={propBottom}
                  stroke="var(--nsui-sa-muted)"
                  strokeWidth={1.25}
                />
                <line
                  ref={(el) => {
                    supportCapRefs.current[i] = el;
                  }}
                  x1={sx - capW / 2}
                  y1={roofY}
                  x2={sx + capW / 2}
                  y2={roofY}
                  stroke="var(--foreground)"
                  strokeWidth={2}
                  strokeLinecap="round"
                />
              </g>
            );
          })}

          <g ref={shearerRef}>
            {(() => {
              const { bodyW } = getGeometry(width, height);
              const drumBX = bodyW - 3;
              return (
                <>
                  <rect
                    x={0}
                    y={height / 2 - 5}
                    width={bodyW}
                    height={10}
                    rx={2}
                    fill="var(--background)"
                    stroke="var(--foreground)"
                    strokeWidth={1.5}
                  />
                  <g ref={drumARef} style={{ transformOrigin: "3px center" }}>
                    <circle
                      cx={3}
                      cy={height / 2}
                      r={5}
                      fill="var(--background)"
                      stroke="var(--foreground)"
                      strokeWidth={1.5}
                    />
                    <line
                      x1={3}
                      y1={height / 2}
                      x2={7.5}
                      y2={height / 2}
                      stroke="var(--foreground)"
                      strokeWidth={1.25}
                    />
                  </g>
                  <g
                    ref={drumBRef}
                    style={{ transformOrigin: `${drumBX}px center` }}
                  >
                    <circle
                      cx={drumBX}
                      cy={height / 2}
                      r={5}
                      fill="var(--background)"
                      stroke="var(--foreground)"
                      strokeWidth={1.5}
                    />
                    <line
                      x1={drumBX}
                      y1={height / 2}
                      x2={drumBX + 4.5}
                      y2={height / 2}
                      stroke="var(--foreground)"
                      strokeWidth={1.25}
                    />
                  </g>
                </>
              );
            })()}
          </g>

          {exhausted && (
            <line
              x1={width - 4}
              y1={roofY}
              x2={width - 4}
              y2={conveyorY}
              stroke="var(--nsui-sa-muted)"
              strokeWidth={2}
            />
          )}
        </svg>
      )}
    </div>
  );
}
