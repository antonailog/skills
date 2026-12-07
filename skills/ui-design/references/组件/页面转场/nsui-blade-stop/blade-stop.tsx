// https://design.helpmarq.com/components/blade-stop | License: MIT (nikolas-sapa/ns-ui)
// Port note: extended parseColor with a 1x1 canvas probe so Tailwind v4 oklch() theme variables resolve accurately in both light and dark modes, and reads scoped --nsui-blade-stop-muted token.

import { useEffect, useId, useRef } from "react";

export interface BladeStopProps {
  /** true drives the iris closed (page covered), false drives it open. */
  active?: boolean;
  /** Number of leaves. @default 9 */
  leaves?: number;
  /** Nominal one-way travel in ms. The spring/inertia constants are derived from it. @default 900 */
  duration?: number;
  /** Fired once the aperture first reaches zero — the moment to swap routes. */
  onCovered?: () => void;
  /** Fired once the leaves are fully clear of the viewport again. */
  onRevealed?: () => void;
  /** Freeze on a composed still frame without unmounting. */
  paused?: boolean;
  /** Rendered under the shutter. */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

type RGB = [number, number, number];

let colorProbeCtx: CanvasRenderingContext2D | null = null;
function getColorProbe() {
  if (typeof document === "undefined") return null;
  if (!colorProbeCtx) {
    const c = document.createElement("canvas");
    c.width = 1;
    c.height = 1;
    colorProbeCtx = c.getContext("2d", { willReadFrequently: true });
  }
  return colorProbeCtx;
}

function parseColor(raw: string): RGB | null {
  const s = raw.trim();
  if (!s) return null;
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);
  if (hex) {
    let h = hex[1];
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    const n = parseInt(h, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  const fn = /^rgba?\(([^)]+)\)$/i.exec(s);
  if (fn) {
    const parts = fn[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat);
    if (parts.length >= 3) return [parts[0] / 255, parts[1] / 255, parts[2] / 255];
  }
  const probe = getColorProbe();
  if (probe) {
    probe.clearRect(0, 0, 1, 1);
    probe.fillStyle = "#000000";
    probe.fillStyle = s;
    probe.fillRect(0, 0, 1, 1);
    const data = probe.getImageData(0, 0, 1, 1).data;
    return [data[0] / 255, data[1] / 255, data[2] / 255];
  }
  return null;
}

function mixRGB(a: RGB, b: RGB, t: number): RGB {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

function luminance([r, g, b]: RGB): number {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function css([r, g, b]: RGB, alpha = 1): string {
  const q = (x: number) => Math.round(Math.min(1, Math.max(0, x)) * 255);
  return alpha >= 1
    ? `rgb(${q(r)}, ${q(g)}, ${q(b)})`
    : `rgba(${q(r)}, ${q(g)}, ${q(b)}, ${alpha})`;
}

const PIVOT_R = 1.3;
const CRANK_L = 0.72;
const EDGE_R = 0.8;
const OUTER_R = 2.7;
const PLATE_SPAN = 1.9;
const OVERCLOSE = 0.1;
const FRAME_K = 0.88;
const CORNER = 1 / FRAME_K;

function aperture(phi: number): number {
  const d2 =
    PIVOT_R * PIVOT_R +
    CRANK_L * CRANK_L +
    2 * PIVOT_R * CRANK_L * Math.cos(phi);
  return Math.sqrt(d2) - EDGE_R;
}

function solvePhiClosed(): number {
  let lo = 0;
  let hi = Math.PI;
  for (let i = 0; i < 48; i++) {
    const mid = (lo + hi) / 2;
    if (aperture(mid) > -OVERCLOSE) lo = mid;
    else hi = mid;
  }
  return hi;
}

const PHI_CLOSED = solvePhiClosed();
const STATIC_FRACTION = 0.72;

export function BladeStop({
  active = false,
  leaves = 9,
  duration = 900,
  onCovered,
  onRevealed,
  paused = false,
  children,
  className = "",
  style,
}: BladeStopProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const uid = useId();

  const activeRef = useRef(active);
  activeRef.current = active;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const coveredCb = useRef(onCovered);
  coveredCb.current = onCovered;
  const revealedCb = useRef(onRevealed);
  revealedCb.current = onRevealed;
  const wakeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let raf = 0;
    let running = false;
    let staticMode = false;
    let disposed = false;
    let cssW = 0;
    let cssH = 0;
    let dpr = 1;
    let lastMs = performance.now();

    let phi = active ? PHI_CLOSED : 0;
    let vel = 0;
    let firedCovered = active;
    let firedRevealed = !active;

    const slop: number[] = [];
    const buildSlop = (n: number) => {
      slop.length = 0;
      for (let i = 0; i < n; i++) {
        slop.push(Math.sin(i * 12.9898) * 0.0075);
      }
    };
    buildSlop(Math.max(3, Math.round(leaves)));

    let plateLo: RGB = [0.05, 0.05, 0.05];
    let plateHi: RGB = [0.3, 0.3, 0.3];
    let edge: RGB = [0.6, 0.6, 0.6];
    let shade: RGB = [0, 0, 0];

    const readColors = () => {
      const rootCs = getComputedStyle(document.documentElement);
      const wrapCs = getComputedStyle(wrap);
      const bg = parseColor(rootCs.getPropertyValue("--background")) ?? [1, 1, 1];
      const fg =
        parseColor(rootCs.getPropertyValue("--foreground")) ?? [0.09, 0.09, 0.09];
      const muted =
        parseColor(wrapCs.getPropertyValue("--nsui-blade-stop-muted")) ??
        parseColor(rootCs.getPropertyValue("--ns-muted")) ??
        parseColor(rootCs.getPropertyValue("--muted-foreground")) ?? [
          0.55, 0.55, 0.55,
        ];
      const border =
        parseColor(rootCs.getPropertyValue("--border")) ?? [0.18, 0.18, 0.18];
      const black: RGB = [0, 0, 0];

      if (luminance(bg) < 0.5) {
        plateLo = mixRGB(border, bg, 0.28);
        plateHi = mixRGB(muted, fg, 0.34);
        edge = mixRGB(fg, muted, 0.2);
        shade = mixRGB(bg, black, 0.9);
      } else {
        plateLo = mixRGB(fg, muted, 0.22);
        plateHi = mixRGB(muted, bg, 0.42);
        edge = mixRGB(bg, muted, 0.18);
        shade = mixRGB(fg, black, 0.45);
      }
    };
    readColors();

    const SAMPLES = 26;
    const inner: { x: number; y: number; r: number }[] = [];
    const leafPath = (
      cx: number,
      cy: number,
      C: { x: number; y: number },
      R: number,
      ox = 0,
      oy = 0,
    ) => {
      const d = Math.hypot(C.x, C.y);
      const thC = Math.atan2(C.y, C.x);
      const rb = EDGE_R * R;
      const wMax = d > rb ? Math.asin(Math.min(1, rb / d)) : Math.PI;
      const half = Math.min(
        wMax,
        (PLATE_SPAN * Math.PI) / Math.max(3, Math.round(leaves)),
      );
      inner.length = 0;
      for (let k = 0; k <= SAMPLES; k++) {
        const psi = thC - half + (2 * half * k) / SAMPLES;
        const del = psi - thC;
        const s = d * Math.sin(del);
        const disc = rb * rb - s * s;
        const r = Math.max(
          0,
          d * Math.cos(del) - (disc > 0 ? Math.sqrt(disc) : 0),
        );
        inner.push({
          x: cx + ox + Math.cos(psi) * r,
          y: cy + oy + Math.sin(psi) * r,
          r,
        });
      }
      ctx.beginPath();
      ctx.moveTo(inner[0].x, inner[0].y);
      for (let k = 1; k <= SAMPLES; k++) ctx.lineTo(inner[k].x, inner[k].y);
      for (let k = SAMPLES; k >= 0; k--) {
        const psi = thC - half + (2 * half * k) / SAMPLES;
        ctx.lineTo(
          cx + ox + Math.cos(psi) * OUTER_R * R,
          cy + oy + Math.sin(psi) * OUTER_R * R,
        );
      }
      ctx.closePath();
    };

    const draw = () => {
      if (cssW < 2 || cssH < 2) return;
      const n = Math.max(3, Math.round(leaves));
      const cx = cssW / 2;
      const cy = cssH / 2;
      const R = Math.hypot(cssW, cssH) * 0.5 * FRAME_K;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      const p = staticMode ? PHI_CLOSED * STATIC_FRACTION : phi;
      if (p <= 1e-4) return;

      const lightAngle = -2.2;
      const lx = Math.cos(lightAngle);
      const ly = Math.sin(lightAngle);

      ctx.lineJoin = "round";
      for (let i = 0; i < n; i++) {
        const theta = (i / n) * Math.PI * 2;
        const arm = theta + p + slop[i % slop.length] * (p / PHI_CLOSED);
        const px = Math.cos(theta) * PIVOT_R * R;
        const py = Math.sin(theta) * PIVOT_R * R;
        const C = {
          x: px + Math.cos(arm) * CRANK_L * R,
          y: py + Math.sin(arm) * CRANK_L * R,
        };

        const facing = 0.5 + 0.5 * Math.cos(arm - lightAngle);
        const v = 0.08 + 0.84 * facing;

        leafPath(cx, cy, C, R, -R * 0.012, -R * 0.009);
        ctx.fillStyle = css(shade, 0.5);
        ctx.fill();

        leafPath(cx, cy, C, R);
        const g = ctx.createLinearGradient(
          cx + lx * R * 1.3,
          cy + ly * R * 1.3,
          cx - lx * R * 1.3,
          cy - ly * R * 1.3,
        );
        g.addColorStop(0, css(mixRGB(plateLo, plateHi, Math.min(1, v + 0.16))));
        g.addColorStop(1, css(mixRGB(plateLo, plateHi, Math.max(0, v - 0.16))));
        ctx.fillStyle = g;
        ctx.fill();

        ctx.beginPath();
        let pen = false;
        for (let k = 0; k <= SAMPLES; k++) {
          const q = inner[k];
          if (q.r <= R * 0.004) {
            pen = false;
            continue;
          }
          if (pen) ctx.lineTo(q.x, q.y);
          else ctx.moveTo(q.x, q.y);
          pen = true;
        }
        ctx.lineWidth = Math.max(1, R * 0.0022);
        ctx.strokeStyle = css(edge, 0.34 + 0.5 * facing);
        ctx.stroke();
      }
    };

    const RESTITUTION = 0.12;
    const step = (dt: number) => {
      const target = activeRef.current ? PHI_CLOSED : 0;
      const omega = (3.4 * 1000) / Math.max(120, duration);
      const zeta = activeRef.current ? 0.72 : 0.86;
      vel += (-omega * omega * (phi - target) - 2 * zeta * omega * vel) * dt;
      phi += vel * dt;

      if (phi >= PHI_CLOSED) {
        phi = PHI_CLOSED;
        if (vel > 0) vel = -vel * RESTITUTION;
      } else if (phi <= 0) {
        phi = 0;
        if (vel < 0) vel = -vel * RESTITUTION;
      }

      const a = aperture(phi);
      if (activeRef.current) {
        firedRevealed = false;
        if (!firedCovered && a <= 0) {
          firedCovered = true;
          coveredCb.current?.();
        }
      } else {
        firedCovered = false;
        if (!firedRevealed && a >= CORNER) {
          firedRevealed = true;
          revealedCb.current?.();
        }
      }
    };

    const settled = () =>
      Math.abs(vel) < 2e-3 &&
      Math.abs(phi - (activeRef.current ? PHI_CLOSED : 0)) < 1e-3;

    const loop = (nowMs: number) => {
      const dt = Math.min(0.05, Math.max(0, (nowMs - lastMs) / 1000));
      lastMs = nowMs;
      let remaining = dt;
      while (remaining > 1e-6) {
        const h = Math.min(1 / 240, remaining);
        step(h);
        remaining -= h;
      }
      draw();
      if (settled()) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(loop);
    };

    const wake = () => {
      if (running || disposed || staticMode) return;
      running = true;
      lastMs = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const sleep = () => {
      cancelAnimationFrame(raf);
      running = false;
    };
    wakeRef.current = wake;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      cssW = rect.width;
      cssH = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.round(cssW * dpr);
      const ph = Math.round(cssH * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      draw();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = mq.matches;
    const applyMode = () => {
      if (reduced || pausedRef.current) {
        staticMode = true;
        sleep();
        draw();
      } else {
        staticMode = false;
        draw();
        wake();
      }
    };
    const onMq = () => {
      reduced = mq.matches;
      applyMode();
    };
    mq.addEventListener("change", onMq);

    let onScreen = true;
    const io = new IntersectionObserver(
      (entries) => {
        onScreen = entries.some((en) => en.isIntersecting);
        if (!onScreen) sleep();
        else if (!staticMode && !document.hidden) wake();
      },
      { threshold: 0 },
    );
    io.observe(wrap);

    const onVis = () => {
      if (document.hidden) sleep();
      else if (!staticMode && onScreen) wake();
    };
    document.addEventListener("visibilitychange", onVis);

    let lastPolledPaused = pausedRef.current;
    let poll = 0;
    const tick = () => {
      if (pausedRef.current !== lastPolledPaused) {
        lastPolledPaused = pausedRef.current;
        applyMode();
      }
      poll = window.setTimeout(tick, 140);
    };
    tick();

    const themeObserver = new MutationObserver(() => {
      readColors();
      draw();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    applyMode();

    return () => {
      disposed = true;
      wakeRef.current = null;
      ro.disconnect();
      io.disconnect();
      mq.removeEventListener("change", onMq);
      document.removeEventListener("visibilitychange", onVis);
      themeObserver.disconnect();
      window.clearTimeout(poll);
      sleep();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaves, duration]);

  useEffect(() => {
    wakeRef.current?.();
  }, [active]);

  return (
    <div
      ref={wrapRef}
      data-blade-stop={uid}
      className={`nsui-blade-stop-root relative isolate h-full w-full overflow-hidden bg-background ${className}`}
      style={style}
    >
      {children ? <div className="absolute inset-0">{children}</div> : null}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] block"
      />
    </div>
  );
}

BladeStop.displayName = "BladeStop";
