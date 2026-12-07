import * as React from "react";
import { cn } from "@/lib/utils";
import { getPalette, type AvatarMood, type AvatarShape } from "./types";

/* ---------------- Shared lightweight Canvas RAF clock ---------------- */

type TickListener = (now: number) => void;
const tickListeners = new Set<TickListener>();
let rafId: number | null = null;

function runLoop(now: number) {
  for (const fn of tickListeners) {
    fn(now);
  }
  if (tickListeners.size > 0) {
    rafId = window.requestAnimationFrame(runLoop);
  } else {
    rafId = null;
  }
}

function subscribeTicker(fn: TickListener) {
  tickListeners.add(fn);
  if (rafId === null && typeof window !== "undefined") {
    rafId = window.requestAnimationFrame(runLoop);
  }
  return () => {
    tickListeners.delete(fn);
    if (tickListeners.size === 0 && rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  };
}

/* ---------------- Paper grain texture (generated once) ---------------- */

let cachedGrainCanvas: HTMLCanvasElement | null = null;

function getGrainCanvas(): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  if (cachedGrainCanvas) return cachedGrainCanvas;
  const size = 96;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  if (!g) return null;
  const img = g.createImageData(size, size);
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < img.data.length; i += 4) {
    const v = rand() > 0.5 ? 255 : 0;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = Math.floor(rand() * 22);
  }
  g.putImageData(img, 0, 0);
  cachedGrainCanvas = c;
  return c;
}

/* ---------------- Shape paths (normalized to -1..1 space) ---------------- */

function traceShape(ctx: CanvasRenderingContext2D, shape: AvatarShape, r: number) {
  ctx.beginPath();
  switch (shape) {
    case "diamond": {
      const k = r * 0.96;
      const cr = r * 0.2;
      const pts: [number, number][] = [
        [0, -k],
        [k, 0],
        [0, k],
        [-k, 0],
      ];
      traceRoundedPoly(ctx, pts, cr);
      break;
    }
    case "shield": {
      const w = r * 0.84;
      const topY = -r * 0.72;
      const peakY = -r * 0.96;
      const midY = r * 0.14;
      const botY = r * 0.94;
      ctx.moveTo(0, peakY);
      ctx.quadraticCurveTo(w * 0.45, topY - r * 0.04, w, topY + r * 0.08);
      ctx.quadraticCurveTo(w * 1.04, midY, w * 0.76, r * 0.52);
      ctx.quadraticCurveTo(w * 0.44, r * 0.82, 0, botY);
      ctx.quadraticCurveTo(-w * 0.44, r * 0.82, -w * 0.76, r * 0.52);
      ctx.quadraticCurveTo(-w * 1.04, midY, -w, topY + r * 0.08);
      ctx.quadraticCurveTo(-w * 0.45, topY - r * 0.04, 0, peakY);
      ctx.closePath();
      break;
    }
    case "star": {
      const spikes = 5;
      const outer = r * 0.98;
      const inner = r * 0.62;
      const pts: [number, number][] = [];
      for (let i = 0; i < spikes * 2; i++) {
        const rad = i % 2 === 0 ? outer : inner;
        const a = (i * Math.PI) / spikes - Math.PI / 2;
        pts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
      }
      traceSmoothLoop(ctx, pts, 0.36);
      break;
    }
    case "cloud": {
      const w = r * 0.94;
      const h = r * 0.72;
      ctx.moveTo(-w * 0.56, h * 0.84);
      ctx.bezierCurveTo(-w * 1.06, h * 0.84, -w * 1.12, -h * 0.12, -w * 0.6, -h * 0.28);
      ctx.bezierCurveTo(-w * 0.64, -h * 0.96, -w * 0.02, -h * 1.18, w * 0.24, -h * 0.68);
      ctx.bezierCurveTo(w * 0.66, -h * 0.98, w * 1.14, -h * 0.36, w * 0.92, h * 0.18);
      ctx.bezierCurveTo(w * 1.08, h * 0.68, w * 0.68, h * 0.86, w * 0.34, h * 0.84);
      ctx.lineTo(-w * 0.56, h * 0.84);
      ctx.closePath();
      break;
    }
    case "heart": {
      const s = r * 0.92;
      ctx.moveTo(0, s * 0.92);
      ctx.bezierCurveTo(-s * 0.95, s * 0.32, -s * 1.18, -s * 0.52, -s * 0.54, -s * 0.82);
      ctx.bezierCurveTo(-s * 0.2, -s * 0.98, 0, -s * 0.68, 0, -s * 0.52);
      ctx.bezierCurveTo(0, -s * 0.68, s * 0.2, -s * 0.98, s * 0.54, -s * 0.82);
      ctx.bezierCurveTo(s * 1.18, -s * 0.52, s * 0.95, s * 0.32, 0, s * 0.92);
      ctx.closePath();
      break;
    }
    case "blob": {
      const s = r * 0.86;
      ctx.moveTo(-s * 0.18, -s * 0.94);
      ctx.bezierCurveTo(s * 0.66, -s * 1.02, s * 1.04, -s * 0.54, s * 0.94, s * 0.08);
      ctx.bezierCurveTo(s * 0.86, s * 0.72, s * 0.44, s * 0.98, -s * 0.12, s * 0.92);
      ctx.bezierCurveTo(-s * 0.78, s * 0.86, -s * 1.04, s * 0.34, -s * 0.92, -s * 0.24);
      ctx.bezierCurveTo(-s * 0.82, -s * 0.76, -s * 0.54, -s * 0.9, -s * 0.18, -s * 0.94);
      ctx.closePath();
      break;
    }
    case "toast": {
      const w = r * 0.84;
      const h = r * 0.76;
      const cr = r * 0.3;
      ctx.moveTo(-w + cr, -h);
      ctx.quadraticCurveTo(0, -h * 1.12, w - cr, -h);
      ctx.quadraticCurveTo(w, -h, w, -h + cr);
      ctx.lineTo(w * 0.96, h - cr);
      ctx.quadraticCurveTo(w * 0.96, h, w - cr, h);
      ctx.lineTo(-w + cr, h);
      ctx.quadraticCurveTo(-w * 0.96, h, -w * 0.96, h - cr);
      ctx.lineTo(-w, -h + cr);
      ctx.quadraticCurveTo(-w, -h, -w + cr, -h);
      ctx.closePath();
      break;
    }
    case "egg": {
      const s = r * 0.86;
      ctx.moveTo(0, -s * 1.02);
      ctx.bezierCurveTo(s * 0.62, -s * 1.02, s * 0.94, -s * 0.2, s * 0.88, s * 0.34);
      ctx.bezierCurveTo(s * 0.82, s * 0.82, s * 0.42, s * 0.98, 0, s * 0.98);
      ctx.bezierCurveTo(-s * 0.42, s * 0.98, -s * 0.82, s * 0.82, -s * 0.88, s * 0.34);
      ctx.bezierCurveTo(-s * 0.94, -s * 0.2, -s * 0.62, -s * 1.02, 0, -s * 1.02);
      ctx.closePath();
      break;
    }
  }
}

function traceRoundedPoly(
  ctx: CanvasRenderingContext2D,
  pts: [number, number][],
  radius: number,
) {
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];
    const v1x = prev[0] - curr[0];
    const v1y = prev[1] - curr[1];
    const len1 = Math.hypot(v1x, v1y) || 1;
    const v2x = next[0] - curr[0];
    const v2y = next[1] - curr[1];
    const len2 = Math.hypot(v2x, v2y) || 1;
    const d = Math.min(radius, len1 * 0.4, len2 * 0.4);
    const p1x = curr[0] + (v1x / len1) * d;
    const p1y = curr[1] + (v1y / len1) * d;
    const p2x = curr[0] + (v2x / len2) * d;
    const p2y = curr[1] + (v2y / len2) * d;
    if (i === 0) ctx.moveTo(p1x, p1y);
    else ctx.lineTo(p1x, p1y);
    ctx.quadraticCurveTo(curr[0], curr[1], p2x, p2y);
  }
  ctx.closePath();
}

function traceSmoothLoop(
  ctx: CanvasRenderingContext2D,
  pts: [number, number][],
  tension = 0.35,
) {
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    if (i === 0) ctx.moveTo(p1[0], p1[1]);
    const cp1x = p1[0] + ((p2[0] - p0[0]) / 6) * (tension * 3);
    const cp1y = p1[1] + ((p2[1] - p0[1]) / 6) * (tension * 3);
    const cp2x = p2[0] - ((p3[0] - p1[0]) / 6) * (tension * 3);
    const cp2y = p2[1] - ((p3[1] - p1[1]) / 6) * (tension * 3);
    ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2[0], p2[1]);
  }
  ctx.closePath();
}

/* ---------------- Face expression renderer ---------------- */

function drawCapsuleEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rot = 0,
) {
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.beginPath();
  if (ry <= rx * 1.12) {
    ctx.ellipse(0, 0, rx, Math.max(ry, 0.8), 0, 0, Math.PI * 2);
  } else {
    const h = Math.max(0, ry - rx);
    ctx.arc(0, -h, rx, Math.PI, 0, false);
    ctx.arc(0, h, rx, 0, Math.PI, false);
    ctx.closePath();
  }
  ctx.fill();
  ctx.restore();
}

function drawArcEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  curve: number,
  strokeW: number,
) {
  ctx.beginPath();
  ctx.lineWidth = strokeW;
  ctx.lineCap = "round";
  ctx.moveTo(x - w, y);
  ctx.quadraticCurveTo(x, y + curve, x + w, y);
  ctx.stroke();
}

function drawBrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  tilt: number,
  curve: number,
  strokeW: number,
) {
  ctx.beginPath();
  ctx.lineWidth = strokeW;
  ctx.lineCap = "round";
  ctx.moveTo(x - w, y - tilt);
  ctx.quadraticCurveTo(x, y + curve, x + w, y + tilt);
  ctx.stroke();
}

export function drawMoodFace(
  ctx: CanvasRenderingContext2D,
  mood: AvatarMood,
  scale: number,
  lookX: number,
  lookY: number,
  blink: number, // 0 = open, 1 = closed
  thinking: boolean,
) {
  const ink = "#17171c";
  const browColor = "#2d2c36";
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;

  const sep = scale * 0.21;
  const lx = -sep + lookX;
  const rx = sep + lookX;
  const cy = lookY;
  const sw = Math.max(1.4, scale * 0.072);
  const browSw = Math.max(1.2, scale * 0.058);

  // Blink squash factor
  const openY = Math.max(0.12, 1 - blink * 0.9);

  if (thinking) {
    // Upward curious look with one tall eye, one shorter eye & lifted brows
    drawCapsuleEye(ctx, lx, cy - scale * 0.04, scale * 0.092, scale * 0.145 * openY, -0.05);
    drawCapsuleEye(ctx, rx, cy - scale * 0.03, scale * 0.088, scale * 0.11 * openY, 0.05);
    ctx.strokeStyle = browColor;
    drawBrow(ctx, lx, cy - scale * 0.28, scale * 0.11, -scale * 0.025, -scale * 0.03, browSw);
    drawBrow(ctx, rx, cy - scale * 0.25, scale * 0.11, scale * 0.02, -scale * 0.03, browSw);
    return;
  }

  switch (mood) {
    case "neutral": {
      drawCapsuleEye(ctx, lx, cy, scale * 0.095, scale * 0.18 * openY);
      drawCapsuleEye(ctx, rx, cy, scale * 0.095, scale * 0.18 * openY);
      break;
    }
    case "happy": {
      drawArcEye(ctx, lx, cy + scale * 0.04, scale * 0.11, -scale * 0.16, sw);
      drawArcEye(ctx, rx, cy + scale * 0.04, scale * 0.11, -scale * 0.16, sw);
      break;
    }
    case "cheerful": {
      drawArcEye(ctx, lx, cy + scale * 0.06, scale * 0.11, -scale * 0.18, sw);
      drawArcEye(ctx, rx, cy + scale * 0.06, scale * 0.11, -scale * 0.18, sw);
      ctx.strokeStyle = browColor;
      drawBrow(ctx, lx, cy - scale * 0.16, scale * 0.12, 0, -scale * 0.04, browSw * 0.85);
      drawBrow(ctx, rx, cy - scale * 0.16, scale * 0.12, 0, -scale * 0.04, browSw * 0.85);
      break;
    }
    case "angry": {
      drawCapsuleEye(ctx, lx, cy + scale * 0.04, scale * 0.095, scale * 0.105 * openY);
      drawCapsuleEye(ctx, rx, cy + scale * 0.04, scale * 0.095, scale * 0.105 * openY);
      ctx.strokeStyle = browColor;
      drawBrow(ctx, lx, cy - scale * 0.14, scale * 0.13, scale * 0.06, 0, browSw);
      drawBrow(ctx, rx, cy - scale * 0.14, scale * 0.13, -scale * 0.06, 0, browSw);
      break;
    }
    case "curious": {
      // Matches screenshot 3 center avatar! Left taller capsule, right rounder dot, soft raised brows
      drawCapsuleEye(ctx, lx, cy + scale * 0.02, scale * 0.098, scale * 0.165 * openY, 0);
      drawCapsuleEye(ctx, rx, cy + scale * 0.03, scale * 0.098, scale * 0.105 * openY, 0);
      ctx.strokeStyle = browColor;
      drawBrow(ctx, lx, cy - scale * 0.24, scale * 0.11, -scale * 0.015, -scale * 0.03, browSw);
      drawBrow(ctx, rx, cy - scale * 0.19, scale * 0.11, scale * 0.02, -scale * 0.02, browSw);
      break;
    }
    case "wide": {
      drawCapsuleEye(ctx, lx, cy + scale * 0.04, scale * 0.105, scale * 0.24 * openY);
      drawCapsuleEye(ctx, rx, cy + scale * 0.04, scale * 0.105, scale * 0.24 * openY);
      ctx.strokeStyle = browColor;
      drawBrow(ctx, lx, cy - scale * 0.26, scale * 0.11, -scale * 0.02, -scale * 0.02, browSw * 0.85);
      drawBrow(ctx, rx, cy - scale * 0.26, scale * 0.11, scale * 0.02, -scale * 0.02, browSw * 0.85);
      break;
    }
    case "focused": {
      drawCapsuleEye(ctx, lx, cy + scale * 0.02, scale * 0.088, scale * 0.165 * openY, -0.08);
      drawCapsuleEye(ctx, rx, cy + scale * 0.02, scale * 0.088, scale * 0.13 * openY, -0.08);
      ctx.strokeStyle = browColor;
      drawBrow(ctx, lx, cy - scale * 0.22, scale * 0.1, -scale * 0.015, -scale * 0.015, browSw);
      drawBrow(ctx, rx, cy - scale * 0.2, scale * 0.1, scale * 0.01, -scale * 0.015, browSw);
      break;
    }
    case "wink": {
      drawCapsuleEye(ctx, lx, cy, scale * 0.09, scale * 0.2 * openY);
      drawArcEye(ctx, rx, cy + scale * 0.02, scale * 0.11, 0, sw * 1.15);
      break;
    }
    case "bored": {
      drawArcEye(ctx, lx, cy + scale * 0.02, scale * 0.1, 0, sw * 1.15);
      drawArcEye(ctx, rx, cy + scale * 0.02, scale * 0.1, 0, sw * 1.15);
      break;
    }
    case "worried": {
      drawCapsuleEye(ctx, lx, cy + scale * 0.06, scale * 0.088, scale * 0.095 * openY);
      drawCapsuleEye(ctx, rx, cy + scale * 0.06, scale * 0.088, scale * 0.095 * openY);
      ctx.strokeStyle = browColor;
      drawBrow(ctx, lx, cy - scale * 0.14, scale * 0.12, -scale * 0.055, -scale * 0.02, browSw);
      drawBrow(ctx, rx, cy - scale * 0.14, scale * 0.12, scale * 0.055, -scale * 0.02, browSw);
      break;
    }
    case "sad": {
      drawCapsuleEye(ctx, lx, cy + scale * 0.06, scale * 0.08, scale * 0.18 * openY);
      drawCapsuleEye(ctx, rx, cy + scale * 0.06, scale * 0.08, scale * 0.18 * openY);
      ctx.strokeStyle = browColor;
      drawBrow(ctx, lx, cy - scale * 0.2, scale * 0.11, -scale * 0.06, 0, browSw);
      drawBrow(ctx, rx, cy - scale * 0.2, scale * 0.11, scale * 0.06, 0, browSw);
      break;
    }
    case "skeptical": {
      drawArcEye(ctx, lx, cy + scale * 0.02, scale * 0.11, 0, sw * 1.15);
      drawCapsuleEye(ctx, rx, cy + scale * 0.03, scale * 0.105, scale * 0.115 * openY);
      ctx.strokeStyle = browColor;
      drawBrow(ctx, lx, cy - scale * 0.14, scale * 0.11, 0, 0, browSw * 0.85);
      drawBrow(ctx, rx, cy - scale * 0.18, scale * 0.11, 0, -scale * 0.02, browSw * 0.85);
      break;
    }
    case "squint": {
      drawCapsuleEye(ctx, lx, cy + scale * 0.05, scale * 0.12, scale * 0.078 * openY);
      drawCapsuleEye(ctx, rx, cy + scale * 0.05, scale * 0.12, scale * 0.078 * openY);
      ctx.strokeStyle = browColor;
      drawBrow(ctx, lx, cy - scale * 0.11, scale * 0.12, scale * 0.01, -scale * 0.02, browSw * 0.8);
      drawBrow(ctx, rx, cy - scale * 0.11, scale * 0.12, -scale * 0.01, -scale * 0.02, browSw * 0.8);
      break;
    }
    case "sleepy": {
      drawArcEye(ctx, lx, cy + scale * 0.02, scale * 0.11, -scale * 0.06, sw * 1.05);
      drawArcEye(ctx, rx, cy + scale * 0.02, scale * 0.11, -scale * 0.06, sw * 1.05);
      break;
    }
    case "calm": {
      drawCapsuleEye(ctx, lx, cy + scale * 0.02, scale * 0.078, scale * 0.13 * openY, -0.14);
      drawCapsuleEye(ctx, rx, cy + scale * 0.02, scale * 0.078, scale * 0.13 * openY, 0.08);
      break;
    }
    case "shy": {
      drawCapsuleEye(ctx, lx, cy + scale * 0.02, scale * 0.095, scale * 0.1 * openY);
      drawCapsuleEye(ctx, rx, cy + scale * 0.04, scale * 0.095, scale * 0.21 * openY, 0.14);
      ctx.strokeStyle = browColor;
      drawBrow(ctx, lx, cy - scale * 0.16, scale * 0.11, -scale * 0.03, -scale * 0.02, browSw);
      drawBrow(ctx, rx, cy - scale * 0.23, scale * 0.11, scale * 0.04, -scale * 0.02, browSw);
      break;
    }
  }
}

/* ---------------- PaperAvatar Component ---------------- */

export interface PaperAvatarProps {
  shape: AvatarShape;
  paletteId: string;
  mood: AvatarMood;
  size?: number;
  thinking?: boolean;
  hideFace?: boolean;
  interactive?: boolean;
  animate?: boolean;
  tilt?: number;
  seed?: number;
  className?: string;
}

export function PaperAvatar({
  shape,
  paletteId,
  mood,
  size = 48,
  thinking = false,
  hideFace = false,
  animate = true,
  tilt = 0,
  seed = 1,
  className,
}: PaperAvatarProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const propsRef = React.useRef({
    shape,
    paletteId,
    mood,
    size,
    thinking,
    hideFace,
    animate,
    tilt,
    seed,
  });
  propsRef.current = {
    shape,
    paletteId,
    mood,
    size,
    thinking,
    hideFace,
    animate,
    tilt,
    seed,
  };

  // Independent per-avatar eye & blink state
  const animState = React.useRef({
    lookX: 0,
    lookY: 0,
    targetX: 0,
    targetY: 0,
    nextLookAt: 0,
    nextBlinkAt: 0,
    blinkStart: -1,
    phase: ((seed * 1.6180339) % 1) * Math.PI * 2,
  });

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const render = (now: number) => {
      const {
        shape: curShape,
        paletteId: curPaletteId,
        mood: curMood,
        size: curSize,
        thinking: curThinking,
        animate: curAnimate,
        tilt: curTilt,
      } = propsRef.current;

      const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 2) : 1;
      const targetW = Math.round(curSize * dpr);
      const targetH = Math.round(curSize * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, curSize, curSize);

      const st = animState.current;
      const shouldMove = curAnimate && !reduced;

      let blink = 0;
      let bobY = 0;
      let swayRot = (curTilt * Math.PI) / 180;
      let foldShift = 1;

      if (shouldMove) {
        const t = now * 0.001 + st.phase;
        // Independent eye saccades
        if (curThinking) {
          st.targetX = Math.sin(t * 2.4) * curSize * 0.048;
          st.targetY = -curSize * 0.032 + Math.cos(t * 1.8) * curSize * 0.018;
          bobY = Math.sin(t * 4.2) * (curSize * 0.025);
          swayRot += Math.sin(t * 3.1) * 0.085;
          foldShift = 1 + Math.sin(t * 3.1) * 0.22;
        } else {
          if (now > st.nextLookAt) {
            const r1 = Math.sin(now * 0.013 + st.phase * 7.1);
            const r2 = Math.cos(now * 0.017 + st.phase * 5.3);
            st.targetX = r1 * curSize * 0.036;
            st.targetY = r2 * curSize * 0.024;
            st.nextLookAt = now + 1300 + Math.abs(Math.sin(now + st.phase)) * 2400;
          }
          bobY = Math.sin(t * 1.9) * (curSize * 0.012);
          swayRot += Math.sin(t * 1.2) * 0.024;
          foldShift = 1 + Math.sin(t * 1.5) * 0.08;
        }

        st.lookX += (st.targetX - st.lookX) * 0.12;
        st.lookY += (st.targetY - st.lookY) * 0.12;

        // Independent blinking
        if (st.nextBlinkAt === 0) {
          st.nextBlinkAt = now + 1200 + ((st.phase * 900) % 2400);
        }
        if (now >= st.nextBlinkAt && st.blinkStart < 0) {
          st.blinkStart = now;
        }
        if (st.blinkStart >= 0) {
          const elapsed = now - st.blinkStart;
          const dur = 155;
          if (elapsed < dur) {
            blink = Math.sin((elapsed / dur) * Math.PI);
          } else {
            st.blinkStart = -1;
            st.nextBlinkAt = now + 2200 + Math.abs(Math.cos(now * 0.007 + st.phase)) * 3200;
          }
        }
      } else {
        st.lookX = 0;
        st.lookY = 0;
      }

      const palette = getPalette(curPaletteId);
      const cx = curSize / 2;
      const cy = curSize / 2 + bobY;
      const radius = curSize * 0.41;

      // Soft ambient drop shadow on larger sizes
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(swayRot);

      // 1. Back folded paper layer (darker, slightly shifted bottom-right & rotated)
      ctx.save();
      const foldOffsetX = curSize * 0.042 * foldShift;
      const foldOffsetY = curSize * 0.044 * foldShift;
      ctx.translate(foldOffsetX, foldOffsetY);
      ctx.rotate(0.065 * foldShift);
      traceShape(ctx, curShape, radius * 0.99);
      if (palette.rainbow) {
        const bgGrad = ctx.createLinearGradient(-radius, -radius, radius, radius);
        bgGrad.addColorStop(0, "#7b6ef6");
        bgGrad.addColorStop(0.5, "#3b82f6");
        bgGrad.addColorStop(1, "#ec4899");
        ctx.fillStyle = bgGrad;
      } else {
        ctx.fillStyle = palette.fold;
      }
      ctx.fill();
      ctx.restore();

      // 2. Front paper face layer
      ctx.save();
      traceShape(ctx, curShape, radius);
      if (palette.rainbow) {
        const faceGrad = ctx.createLinearGradient(-radius, -radius, radius, radius);
        faceGrad.addColorStop(0, "#f9c6df");
        faceGrad.addColorStop(0.35, "#cde7ff");
        faceGrad.addColorStop(0.7, "#d6f5d6");
        faceGrad.addColorStop(1, "#d8c4ff");
        ctx.fillStyle = faceGrad;
      } else {
        const faceGrad = ctx.createLinearGradient(-radius, -radius, radius * 0.9, radius * 0.9);
        faceGrad.addColorStop(0, palette.highlight);
        faceGrad.addColorStop(0.32, palette.face);
        faceGrad.addColorStop(1, palette.face);
        ctx.fillStyle = faceGrad;
      }
      ctx.fill();

      // Clip inside front paper to add subtle paper grain texture + top edge highlight
      ctx.clip();
      const grain = getGrainCanvas();
      if (grain) {
        const pat = ctx.createPattern(grain, "repeat");
        if (pat) {
          ctx.globalAlpha = curSize >= 48 ? 0.55 : 0.35;
          ctx.fillStyle = pat;
          ctx.fillRect(-radius * 1.2, -radius * 1.2, radius * 2.4, radius * 2.4);
          ctx.globalAlpha = 1;
        }
      }

      // Subtle paper fold crease tint near bottom-right edge
      const edgeGrad = ctx.createLinearGradient(-radius * 0.3, -radius * 0.3, radius, radius);
      edgeGrad.addColorStop(0, "rgba(255,255,255,0.16)");
      edgeGrad.addColorStop(0.65, "rgba(255,255,255,0)");
      edgeGrad.addColorStop(1, "rgba(0,0,0,0.09)");
      ctx.fillStyle = edgeGrad;
      ctx.fillRect(-radius * 1.2, -radius * 1.2, radius * 2.4, radius * 2.4);
      ctx.restore();

      // Crisp hairline border on front layer
      traceShape(ctx, curShape, radius);
      ctx.strokeStyle = "rgba(0,0,0,0.06)";
      ctx.lineWidth = Math.max(0.75, curSize * 0.012);
      ctx.stroke();

      // 3. Animated eyes & brows
      if (!propsRef.current.hideFace) {
        drawMoodFace(ctx, curMood, radius * 1.05, st.lookX, st.lookY, blink, curThinking);
      }

      ctx.restore();
      ctx.restore();
    };

    // Draw immediately once so static/reduced-motion snapshots are crisp on frame 0
    render(performance.now());

    if (!animate || reduced) {
      return undefined;
    }

    return subscribeTicker(render);
  }, [animate, shape, paletteId, mood, size, thinking, hideFace, tilt, seed]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={cn("block shrink-0 select-none", className)}
      aria-hidden="true"
    />
  );
}
