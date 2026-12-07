import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export type MagneticShape = "lines" | "dots";
export type MagneticLayout = "clusters" | "full";

export interface MagneticDotsProps {
  /** Element glyph: compass dashes pointing at cursor, or dots leaning toward cursor */
  shape?: MagneticShape;
  /** Signature 3x3 circular clusters (matching Bencho preview) or full-bleed background field */
  layout?: MagneticLayout;
  /** Magnetic attraction strength (0-100, default 50) */
  pull?: number;
  /** Cursor influence radius (0-100, default 50) */
  radius?: number;
  /** Spring stiffness / snap-back response (0-100, default 50) */
  spring?: number;
  /** Cell spacing in px (default 14 for clusters, 18 for full grid) */
  spacing?: number;
  className?: string;
}

interface GridNode {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  vAngle: number;
  influence: number;
}

/** 7x7 rasterized circle mask matching Bencho's 3x3 circular cluster silhouette */
const CLUSTER_MASK = [
  [0, 0, 1, 1, 1, 0, 0],
  [0, 1, 1, 1, 1, 1, 0],
  [1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1],
  [0, 1, 1, 1, 1, 1, 0],
  [0, 0, 1, 1, 1, 0, 0],
];

/** Shortest signed angle delta for a symmetric dash (period = PI) */
function shortestDashDelta(current: number, target: number): number {
  let diff = (target - current) % Math.PI;
  if (diff > Math.PI / 2) diff -= Math.PI;
  if (diff < -Math.PI / 2) diff += Math.PI;
  return diff;
}

export function MagneticDots({
  shape = "lines",
  layout = "clusters",
  pull = 50,
  radius = 50,
  spring = 50,
  spacing = 14,
  className,
}: MagneticDotsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const configRef = useRef({ shape, layout, pull, radius, spring, spacing });
  configRef.current = { shape, layout, pull, radius, spring, spacing };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let nodes: GridNode[] = [];
    let rafId = 0;
    let lastTs = 0;
    let isVisible = true;
    let pointerActive = false;
    let pointerX = -9999;
    let pointerY = -9999;
    let pulseX = -9999;
    let pulseY = -9999;
    let pulseStrength = 0;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    let prefersReduced = reducedMotionQuery.matches;

    const getPalette = () => {
      const isDark = document.documentElement.classList.contains("dark");
      return isDark
        ? {
            bg: "#111113",
            rest: [232, 232, 236] as const,
            active: [255, 255, 255] as const,
          }
        : {
            bg: "#f5f5f5",
            rest: [24, 24, 27] as const,
            active: [9, 9, 11] as const,
          };
    };

    const rebuildGrid = () => {
      const { layout: curLayout, spacing: curSpacing } = configRef.current;
      const nextNodes: GridNode[] = [];

      if (curLayout === "clusters") {
        // 3x3 tiled 7x7 circular clusters => 21x21 lattice centered in box
        const count = 21;
        const maxSide = Math.min(width, height) * 0.78;
        const step = Math.min(curSpacing, maxSide / (count - 1));
        const gridW = (count - 1) * step;
        const gridH = (count - 1) * step;
        const startX = (width - gridW) / 2;
        const startY = (height - gridH) / 2;

        for (let gy = 0; gy < 3; gy++) {
          for (let gx = 0; gx < 3; gx++) {
            for (let r = 0; r < 7; r++) {
              for (let c = 0; c < 7; c++) {
                if (!CLUSTER_MASK[r][c]) continue;
                const col = gx * 7 + c;
                const row = gy * 7 + r;
                const hx = startX + col * step;
                const hy = startY + row * step;
                nextNodes.push({
                  homeX: hx,
                  homeY: hy,
                  x: hx,
                  y: hy,
                  vx: 0,
                  vy: 0,
                  angle: 0,
                  vAngle: 0,
                  influence: 0,
                });
              }
            }
          }
        }
      } else {
        // Full-bleed rectangular field
        const step = Math.max(12, curSpacing + 4);
        const pad = step * 0.9;
        const cols = Math.max(2, Math.floor((width - pad * 2) / step) + 1);
        const rows = Math.max(2, Math.floor((height - pad * 2) / step) + 1);
        const offsetX = (width - (cols - 1) * step) / 2;
        const offsetY = (height - (rows - 1) * step) / 2;

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const hx = offsetX + c * step;
            const hy = offsetY + r * step;
            nextNodes.push({
              homeX: hx,
              homeY: hy,
              x: hx,
              y: hy,
              vx: 0,
              vy: 0,
              angle: 0,
              vAngle: 0,
              influence: 0,
            });
          }
        }
      }

      nodes = nextNodes;
    };

    const drawFrame = () => {
      const { shape: curShape, spacing: curSpacing, layout: curLayout } =
        configRef.current;
      const palette = getPalette();

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, width, height);

      // Visual scale matched to Bencho's crisp minimal stroke weight
      const baseStep =
        curLayout === "clusters"
          ? Math.min(curSpacing, (Math.min(width, height) * 0.78) / 20)
          : Math.max(12, curSpacing + 4);

      if (curShape === "lines") {
        const halfLen = Math.max(2.6, Math.min(baseStep * 0.31, 5.2));
        const lineWidth = Math.max(1.35, Math.min(baseStep * 0.115, 1.9));
        ctx.lineCap = "round";

        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const inf = n.influence;
          const alpha = 0.82 + inf * 0.18;
          const r = Math.round(
            palette.rest[0] + (palette.active[0] - palette.rest[0]) * inf,
          );
          const g = Math.round(
            palette.rest[1] + (palette.active[1] - palette.rest[1]) * inf,
          );
          const b = Math.round(
            palette.rest[2] + (palette.active[2] - palette.rest[2]) * inf,
          );

          const len = halfLen * (1 + inf * 0.24);
          const cosA = Math.cos(n.angle);
          const sinA = Math.sin(n.angle);

          ctx.strokeStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
          ctx.lineWidth = lineWidth * (1 + inf * 0.18);
          ctx.beginPath();
          ctx.moveTo(n.x - cosA * len, n.y - sinA * len);
          ctx.lineTo(n.x + cosA * len, n.y + sinA * len);
          ctx.stroke();
        }
      } else {
        const baseRadius = Math.max(1.5, Math.min(baseStep * 0.155, 2.7));
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const inf = n.influence;
          const alpha = 0.78 + inf * 0.22;
          const r = Math.round(
            palette.rest[0] + (palette.active[0] - palette.rest[0]) * inf,
          );
          const g = Math.round(
            palette.rest[1] + (palette.active[1] - palette.rest[1]) * inf,
          );
          const b = Math.round(
            palette.rest[2] + (palette.active[2] - palette.rest[2]) * inf,
          );

          ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(n.x, n.y, baseRadius * (1 + inf * 0.36), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    };

    const stepPhysics = (dt: number): boolean => {
      const {
        pull: curPull,
        radius: curRadius,
        spring: curSpring,
        shape: curShape,
        spacing: curSpacing,
        layout: curLayout,
      } = configRef.current;

      const baseStep =
        curLayout === "clusters"
          ? Math.min(curSpacing, (Math.min(width, height) * 0.78) / 20)
          : Math.max(12, curSpacing + 4);
      const reachPx = 48 + curRadius * 1.95; // ~145px at radius=50
      const maxPullPx = 2.5 + curPull * 0.22; // ~13.5px at pull=50
      // Stiffness and damping tuned for Bencho's crisp yet supple spring return
      const stiffness = 95 + curSpring * 3.4;
      const damping = 13 + curSpring * 0.16;
      const angStiffness = 120 + curSpring * 3.8;
      const angDamping = 15 + curSpring * 0.17;

      if (pulseStrength > 0.001) {
        pulseStrength *= Math.exp(-7.5 * dt);
      } else {
        pulseStrength = 0;
      }

      let active = pulseStrength > 0.001;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        let targetX = n.homeX;
        let targetY = n.homeY;
        let targetAngle = 0;
        let targetInf = 0;

        if (pointerActive && curPull > 0 && curRadius > 0) {
          const dx = pointerX - n.homeX;
          const dy = pointerY - n.homeY;
          const dist = Math.hypot(dx, dy);

          if (dist < reachPx) {
            const norm = 1 - dist / reachPx;
            // Smooth cubic falloff for liquid edge entry
            const smooth = norm * norm * (3 - 2 * norm);
            targetInf = smooth;

            if (dist > 0.5) {
              // Taper pull smoothly near the cursor core so dashes/dots never collide into a knot
              const nearTaper = Math.min(1, dist / (baseStep * 1.75));
              const pullMag = Math.min(
                dist * 0.34,
                maxPullPx * smooth * nearTaper,
              );
              targetX = n.homeX + (dx / dist) * pullMag;
              targetY = n.homeY + (dy / dist) * pullMag;
            }

            if (curShape === "lines" && dist > 2) {
              const rawAngle = Math.atan2(dy, dx);
              // Blend toward cursor angle smoothly as node enters field
              const deltaToCursor = shortestDashDelta(0, rawAngle);
              targetAngle = deltaToCursor * Math.min(1, smooth * 1.35);
            }
          }
        }

        // Click pulse briefly gives an outward ripple kick
        if (pulseStrength > 0.001) {
          const pdx = n.homeX - pulseX;
          const pdy = n.homeY - pulseY;
          const pdist = Math.hypot(pdx, pdy);
          if (pdist > 1 && pdist < reachPx * 1.25) {
            const pNorm = 1 - pdist / (reachPx * 1.25);
            const kick = pNorm * pNorm * pulseStrength * 14;
            targetX += (pdx / pdist) * kick;
            targetY += (pdy / pdist) * kick;
            targetInf = Math.max(targetInf, pNorm * pulseStrength);
          }
        }

        if (prefersReduced) {
          n.x = targetX;
          n.y = targetY;
          n.angle = targetAngle;
          n.influence = targetInf;
          n.vx = 0;
          n.vy = 0;
          n.vAngle = 0;
          continue;
        }

        const ax = (targetX - n.x) * stiffness - n.vx * damping;
        const ay = (targetY - n.y) * stiffness - n.vy * damping;
        n.vx += ax * dt;
        n.vy += ay * dt;
        n.x += n.vx * dt;
        n.y += n.vy * dt;

        const aDiff = shortestDashDelta(n.angle, targetAngle);
        const aAcc = aDiff * angStiffness - n.vAngle * angDamping;
        n.vAngle += aAcc * dt;
        n.angle += n.vAngle * dt;

        n.influence += (targetInf - n.influence) * Math.min(1, dt * 14);

        if (
          Math.abs(n.x - targetX) > 0.04 ||
          Math.abs(n.y - targetY) > 0.04 ||
          Math.abs(n.vx) > 0.04 ||
          Math.abs(n.vy) > 0.04 ||
          Math.abs(aDiff) > 0.002 ||
          Math.abs(n.vAngle) > 0.002 ||
          Math.abs(n.influence - targetInf) > 0.004
        ) {
          active = true;
        } else {
          n.x = targetX;
          n.y = targetY;
          n.angle = targetAngle;
          n.vx = 0;
          n.vy = 0;
          n.vAngle = 0;
          n.influence = targetInf;
        }
      }

      return active;
    };

    const wake = () => {
      if (!rafId && isVisible) {
        lastTs = 0;
        rafId = requestAnimationFrame(loop);
      }
    };

    const loop = (ts: number) => {
      rafId = 0;
      if (!isVisible) return;
      const dt = lastTs > 0 ? Math.min((ts - lastTs) / 1000, 0.04) : 1 / 60;
      lastTs = ts;
      const keepGoing = stepPhysics(dt);
      drawFrame();
      if (keepGoing || pointerActive) {
        rafId = requestAnimationFrame(loop);
      }
    };

    const syncSize = () => {
      const rect = container.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      rebuildGrid();
      drawFrame();
    };

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      pointerX = clientX - rect.left;
      pointerY = clientY - rect.top;
      pointerActive = true;
      wake();
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pulseX = e.clientX - rect.left;
      pulseY = e.clientY - rect.top;
      pulseStrength = 1;
      updatePointer(e.clientX, e.clientY);
    };

    const onPointerLeave = () => {
      pointerActive = false;
      wake();
    };

    syncSize();

    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("pointerleave", onPointerLeave);

    const ro = new ResizeObserver(() => syncSize());
    ro.observe(container);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          drawFrame();
          if (pointerActive) wake();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0 },
    );
    io.observe(container);

    const mo = new MutationObserver(() => drawFrame());
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const onMotionChange = (e: MediaQueryListEvent) => {
      prefersReduced = e.matches;
      wake();
    };
    reducedMotionQuery.addEventListener("change", onMotionChange);

    // Expose hook so config changes immediately re-layout/redraw
    (
      canvas as HTMLCanvasElement & { __syncMagnetic?: (rebuild: boolean) => void }
    ).__syncMagnetic = (rebuild: boolean) => {
      if (rebuild) rebuildGrid();
      wake();
      drawFrame();
    };

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointerleave", onPointerLeave);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      reducedMotionQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current as
      | (HTMLCanvasElement & { __syncMagnetic?: (rebuild: boolean) => void })
      | null;
    canvas?.__syncMagnetic?.(true);
  }, [layout, spacing]);

  useEffect(() => {
    const canvas = canvasRef.current as
      | (HTMLCanvasElement & { __syncMagnetic?: (rebuild: boolean) => void })
      | null;
    canvas?.__syncMagnetic?.(false);
  }, [shape, pull, radius, spring]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative h-full w-full cursor-crosshair overflow-hidden select-none",
        className,
      )}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="block h-full w-full"
      />
    </div>
  );
}
