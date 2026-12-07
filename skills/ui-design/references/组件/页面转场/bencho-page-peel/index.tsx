// 自建仿制：参考 https://bencho.dev/blocks/page-peel，不是原作代码
// 物理折角拖拽揭页转场：基于真实垂直平分线几何裁切与反射背面卷曲高光阴影，右上角静息微卷、悬停微扬，按住拖拽连续揭开露出底层下一页，松手按 Reach 阈值与 Bounce 弹簧参数决定回弹或完成翻页，内置 Web Audio 拟真纸张声效与 Bencho 风格右侧参数面板。

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Play, RotateCcw, Square } from "lucide-react";
import { cn } from "@/lib/utils";
import { PEEL_PAGES } from "./artwork";

const CARD_W = 280;
const CARD_H = 350;
const CARD_DIAG = Math.hypot(CARD_W, CARD_H);

interface Vec2 {
  x: number;
  y: number;
}

interface PeelGeometry {
  frontClip: string;
  flapPath: string;
  creaseA: Vec2;
  creaseB: Vec2;
  tip: Vec2;
  normal: Vec2;
  dist: number;
  gradStart: Vec2;
  gradEnd: Vec2;
  underShadowStart: Vec2;
  underShadowEnd: Vec2;
  underShadowPoly: string;
  progress: number;
}

function clipPolygonHalfPlane(
  poly: Vec2[],
  mx: number,
  my: number,
  ux: number,
  uy: number,
  keepPositive: boolean,
): Vec2[] {
  if (poly.length === 0) return [];
  const out: Vec2[] = [];
  const evalDist = (p: Vec2) => (p.x - mx) * ux + (p.y - my) * uy;

  for (let i = 0; i < poly.length; i++) {
    const curr = poly[i];
    const next = poly[(i + 1) % poly.length];
    const dCurr = evalDist(curr);
    const dNext = evalDist(next);
    const currIn = keepPositive ? dCurr >= -1e-4 : dCurr <= 1e-4;
    const nextIn = keepPositive ? dNext >= -1e-4 : dNext <= 1e-4;

    if (currIn) out.push(curr);
    if (currIn !== nextIn) {
      const denom = dCurr - dNext;
      if (Math.abs(denom) > 1e-6) {
        const t = dCurr / denom;
        out.push({
          x: curr.x + t * (next.x - curr.x),
          y: curr.y + t * (next.y - curr.y),
        });
      }
    }
  }
  return out;
}

function computePeelGeometry(tipX: number, tipY: number): PeelGeometry | null {
  const cx = CARD_W;
  const cy = 0;
  const dx = cx - tipX;
  const dy = cy - tipY;
  const dist = Math.hypot(dx, dy);
  if (dist < 1.5) return null;

  const ux = dx / dist;
  const uy = dy / dist;
  const mx = (cx + tipX) / 2;
  const my = (cy + tipY) / 2;

  const rect: Vec2[] = [
    { x: 0, y: 0 },
    { x: CARD_W, y: 0 },
    { x: CARD_W, y: CARD_H },
    { x: 0, y: CARD_H },
  ];

  const frontPoly = clipPolygonHalfPlane(rect, mx, my, ux, uy, false);
  const peeledPoly = clipPolygonHalfPlane(rect, mx, my, ux, uy, true);
  if (peeledPoly.length < 3 || frontPoly.length < 3) return null;

  // Find crease endpoints on fold line
  const evalDist = (p: Vec2) => (p.x - mx) * ux + (p.y - my) * uy;
  const onLine = peeledPoly.filter((p) => Math.abs(evalDist(p)) < 0.75);
  const creaseA = onLine[0] ?? peeledPoly[0];
  const creaseB = onLine[onLine.length - 1] ?? peeledPoly[peeledPoly.length - 1];

  // Reflect peeled corner polygon across fold line L
  const reflected = peeledPoly.map((p) => {
    const s = evalDist(p);
    return {
      x: p.x - 2 * s * ux,
      y: p.y - 2 * s * uy,
    };
  });

  // Build rounded-corner SVG path for curled back-face flap (softening the reflected card corner)
  const buildRoundedFlapPath = (pts: Vec2[]): string => {
    const n = pts.length;
    if (n < 3) return "";
    const segs: string[] = [];
    for (let i = 0; i < n; i++) {
      const prev = pts[(i - 1 + n) % n];
      const curr = pts[i];
      const next = pts[(i + 1) % n];
      // Round corners that are NOT on the fold crease (i.e. reflected card corners)
      const isCreaseVert = Math.abs(evalDist(peeledPoly[i])) < 0.75;
      if (isCreaseVert) {
        segs.push(`${i === 0 ? "M" : "L"} ${curr.x.toFixed(2)} ${curr.y.toFixed(2)}`);
      } else {
        const dPrev = Math.hypot(prev.x - curr.x, prev.y - curr.y);
        const dNext = Math.hypot(next.x - curr.x, next.y - curr.y);
        const radius = Math.min(20, dPrev * 0.44, dNext * 0.44);
        const pIn = {
          x: curr.x + ((prev.x - curr.x) / (dPrev || 1)) * radius,
          y: curr.y + ((prev.y - curr.y) / (dPrev || 1)) * radius,
        };
        const pOut = {
          x: curr.x + ((next.x - curr.x) / (dNext || 1)) * radius,
          y: curr.y + ((next.y - curr.y) / (dNext || 1)) * radius,
        };
        segs.push(`${i === 0 ? "M" : "L"} ${pIn.x.toFixed(2)} ${pIn.y.toFixed(2)}`);
        segs.push(`Q ${curr.x.toFixed(2)} ${curr.y.toFixed(2)} ${pOut.x.toFixed(2)} ${pOut.y.toFixed(2)}`);
      }
    }
    return segs.join(" ") + " Z";
  };

  const flapPath = buildRoundedFlapPath(reflected);

  const frontClip = `polygon(${frontPoly
    .map((p) => `${p.x.toFixed(2)}px ${p.y.toFixed(2)}px`)
    .join(", ")})`;

  const underShadowPoly = peeledPoly
    .map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`)
    .join(" ");

  // Gradient axis across flap from fold crease toward curled tip
  const creaseMid: Vec2 = {
    x: (creaseA.x + creaseB.x) / 2,
    y: (creaseA.y + creaseB.y) / 2,
  };
  const flapDepth = Math.max(22, dist * 0.55);
  const gradStart = creaseMid;
  const gradEnd: Vec2 = {
    x: creaseMid.x - ux * flapDepth,
    y: creaseMid.y - uy * flapDepth,
  };

  // Cast shadow on underneath page extending from fold line into peeled area
  const shadowSpan = Math.min(72, 18 + dist * 0.2);
  const underShadowStart = creaseMid;
  const underShadowEnd: Vec2 = {
    x: creaseMid.x + ux * shadowSpan,
    y: creaseMid.y + uy * shadowSpan,
  };

  const progress = Math.min(1, dist / (CARD_DIAG * 0.92));

  return {
    frontClip,
    flapPath,
    creaseA,
    creaseB,
    tip: { x: tipX, y: tipY },
    normal: { x: ux, y: uy },
    dist,
    gradStart,
    gradEnd,
    underShadowStart,
    underShadowEnd,
    underShadowPoly,
    progress,
  };
}

function clampDragPoint(rawX: number, rawY: number): Vec2 {
  let x = Math.min(CARD_W - 6, rawX);
  let y = Math.max(6, Math.min(CARD_H + 30, rawY));

  // Physical left-spine hinge constraint relative to top-left corner (0, 0)
  const dTopLeft = Math.hypot(x, y);
  const maxTopLeft = CARD_W * 1.02;
  if (dTopLeft > maxTopLeft) {
    const scale = maxTopLeft / dTopLeft;
    x *= scale;
    y *= scale;
  }

  // Physical bottom-left corner constraint relative to (0, CARD_H)
  const dBotLeft = Math.hypot(x, y - CARD_H);
  const maxBotLeft = CARD_DIAG * 1.02;
  if (dBotLeft > maxBotLeft) {
    const scale = maxBotLeft / dBotLeft;
    x = x * scale;
    y = CARD_H + (y - CARD_H) * scale;
  }

  return { x, y };
}

class PaperAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private lastRustle = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        void this.ctx.resume();
      }
      if (!this.noiseBuf && this.ctx) {
        const len = Math.floor(this.ctx.sampleRate * 0.35);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        for (let i = 0; i < len; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.997 * b0 + white * 0.029;
          b1 = 0.985 * b1 + white * 0.032;
          b2 = 0.95 * b2 + white * 0.048;
          data[i] = (b0 + b1 + b2 + white * 0.08) * 1.6;
        }
        this.noiseBuf = buf;
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  playRustle(speed: number, volumePct: number) {
    if (volumePct <= 0) return;
    const nowMs = performance.now();
    if (nowMs - this.lastRustle < 55) return;
    this.lastRustle = nowMs;

    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuf) return;

    try {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = Math.min(3400, 1400 + speed * 45);
      filter.Q.value = 1.6;

      const gain = ctx.createGain();
      const peak = Math.min(0.12, (0.02 + speed * 0.0022) * (volumePct / 100));
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now, Math.random() * 0.15, 0.11);
    } catch {
      // Ignore audio failures in restricted environments
    }
  }

  playSnap(isTurn: boolean, volumePct: number) {
    if (volumePct <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuf) return;

    try {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = isTurn ? 1950 : 2500;
      filter.Q.value = isTurn ? 1.1 : 2.1;

      const gain = ctx.createGain();
      const peak = (isTurn ? 0.16 : 0.09) * (volumePct / 100);
      const dur = isTurn ? 0.24 : 0.13;
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now, 0, dur + 0.02);
    } catch {
      // Ignore audio failures
    }
  }
}

function PillSlider({
  label,
  value,
  min,
  max,
  displayValue,
  dark,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  displayValue: string;
  dark: boolean;
  onChange: (next: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = useCallback(
    (clientX: number) => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const raw = min + ratio * (max - min);
      onChange(Math.round(raw));
    },
    [min, max, onChange],
  );

  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      onPointerDown={(e) => {
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        updateFromClientX(e.clientX);
      }}
      onPointerUp={(e) => {
        if (draggingRef.current) {
          draggingRef.current = false;
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      }}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 5 : 1;
        if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
          e.preventDefault();
          onChange(Math.max(min, value - step));
        } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
          e.preventDefault();
          onChange(Math.min(max, value + step));
        }
      }}
      className={cn(
        "relative flex h-9 w-full cursor-ew-resize items-center justify-between overflow-hidden rounded-[10px] px-3 text-[12.5px] select-none",
        dark ? "bg-neutral-800/80 text-neutral-200" : "bg-neutral-100 text-neutral-700",
      )}
    >
      {/* Filled left progress track */}
      <div
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 rounded-l-[10px]",
          dark ? "bg-neutral-700/90" : "bg-neutral-200/90",
        )}
        style={{ width: `${pct}%` }}
      >
        <div
          className={cn(
            "absolute top-1/2 right-1.5 h-3.5 w-[2px] -translate-y-1/2 rounded-full",
            dark ? "bg-neutral-400" : "bg-neutral-400/90",
          )}
        />
      </div>

      <span className={cn("relative z-10 font-medium", dark ? "text-neutral-300" : "text-neutral-600")}>
        {label}
      </span>
      <span
        className={cn(
          "relative z-10 font-mono text-[12px] font-medium tabular-nums",
          dark ? "text-neutral-100" : "text-neutral-900",
        )}
      >
        {displayValue}
      </span>
    </div>
  );
}

export default function BenchoPagePeelDemo() {
  const uid = useId().replace(/:/g, "");
  const [fillMode, setFillMode] = useState<"light" | "dark">("light");
  const [fillMenuOpen, setFillMenuOpen] = useState(false);
  const [bounce, setBounce] = useState(50);
  const [curl, setCurl] = useState(36);
  const [reach, setReach] = useState(50);
  const [volume, setVolume] = useState(100);
  const [pageIdx, setPageIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [tip, setTip] = useState<Vec2>({ x: CARD_W - 36, y: 36 });

  const cardRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<PaperAudioEngine | null>(null);
  const draggingRef = useRef(false);
  const hoveringCornerRef = useRef(false);
  const turningRef = useRef(false);

  // Spring animation state (mutable refs for 60/120fps rAF loop without React churn)
  const posRef = useRef<Vec2>({ x: CARD_W - 36, y: 36 });
  const velRef = useRef<Vec2>({ x: 0, y: 0 });
  const targetRef = useRef<Vec2>({ x: CARD_W - 36, y: 36 });
  const lastDragPtRef = useRef<Vec2>({ x: CARD_W - 36, y: 36 });
  const rafRef = useRef<number>(0);
  const autoTimerRef = useRef<number | null>(null);

  const dark = fillMode === "dark";
  const currentPage = PEEL_PAGES[pageIdx];
  const nextPage = PEEL_PAGES[(pageIdx + 1) % PEEL_PAGES.length];

  const getAudio = () => {
    if (!audioRef.current) {
      audioRef.current = new PaperAudioEngine();
    }
    return audioRef.current;
  };

  // Sync resting target when curl slider changes
  useEffect(() => {
    if (!draggingRef.current && !turningRef.current && !isAutoPlaying) {
      const rest = hoveringCornerRef.current ? Math.min(82, curl * 1.38) : curl;
      targetRef.current = { x: CARD_W - rest, y: rest };
    }
  }, [curl, isAutoPlaying]);

  // Continuous spring physics loop
  useEffect(() => {
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;

      if (!draggingRef.current) {
        // Bounce (0..100) maps to spring damping ratio (0 = firm 0.96, 100 = lively 0.42)
        const stiffness = turningRef.current ? 150 : 210 + bounce * 1.4;
        const dampingRatio = turningRef.current ? 0.92 : 0.94 - (bounce / 100) * 0.48;
        const damping = 2 * dampingRatio * Math.sqrt(stiffness);

        const fx = (targetRef.current.x - posRef.current.x) * stiffness - velRef.current.x * damping;
        const fy = (targetRef.current.y - posRef.current.y) * stiffness - velRef.current.y * damping;

        velRef.current.x += fx * dt;
        velRef.current.y += fy * dt;
        posRef.current.x += velRef.current.x * dt;
        posRef.current.y += velRef.current.y * dt;

        // Check if turn animation has cleared the card
        if (turningRef.current && posRef.current.x < -CARD_W * 0.85) {
          turningRef.current = false;
          setPageIdx((prev) => (prev + 1) % PEEL_PAGES.length);
          // Reset new top page cleanly from flat corner to resting curl
          posRef.current = { x: CARD_W - 2, y: 2 };
          velRef.current = { x: -40, y: 40 };
          targetRef.current = { x: CARD_W - curl, y: curl };
        }

        const dx = Math.abs(posRef.current.x - targetRef.current.x);
        const dy = Math.abs(posRef.current.y - targetRef.current.y);
        const speed = Math.hypot(velRef.current.x, velRef.current.y);
        if (dx > 0.08 || dy > 0.08 || speed > 0.4 || turningRef.current) {
          setTip({ x: posRef.current.x, y: posRef.current.y });
        }
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafRef.current);
  }, [bounce, curl]);

  // Clean up auto-play timer on unmount
  useEffect(() => {
    return () => {
      if (autoTimerRef.current !== null) {
        window.cancelAnimationFrame(autoTimerRef.current);
      }
    };
  }, []);

  const toLocalPoint = (clientX: number, clientY: number): Vec2 => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return { x: CARD_W - curl, y: curl };
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isAutoPlaying || turningRef.current) return;
    const local = toLocalPoint(e.clientX, e.clientY);

    if (draggingRef.current) {
      const clamped = clampDragPoint(local.x, local.y);
      const stepSpeed = Math.hypot(
        clamped.x - lastDragPtRef.current.x,
        clamped.y - lastDragPtRef.current.y,
      );
      lastDragPtRef.current = clamped;
      posRef.current = clamped;
      targetRef.current = clamped;
      velRef.current = { x: 0, y: 0 };
      setTip(clamped);
      if (stepSpeed > 2.5) {
        getAudio().playRustle(stepSpeed, volume);
      }
      return;
    }

    // Hover lift when pointer nears top-right corner
    const nearCorner = local.x > CARD_W * 0.55 && local.y < CARD_H * 0.45;
    if (nearCorner !== hoveringCornerRef.current) {
      hoveringCornerRef.current = nearCorner;
      const rest = nearCorner ? Math.min(82, curl * 1.42) : curl;
      targetRef.current = { x: CARD_W - rest, y: rest };
    }
  };

  const handleCardPointerLeave = () => {
    if (draggingRef.current || isAutoPlaying || turningRef.current) return;
    hoveringCornerRef.current = false;
    targetRef.current = { x: CARD_W - curl, y: curl };
  };

  const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (turningRef.current) return;
    if (isAutoPlaying) {
      setIsAutoPlaying(false);
      if (autoTimerRef.current !== null) {
        window.cancelAnimationFrame(autoTimerRef.current);
        autoTimerRef.current = null;
      }
    }
    const local = toLocalPoint(e.clientX, e.clientY);
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);

    const clamped = clampDragPoint(
      Math.min(local.x, CARD_W - Math.max(18, curl * 0.8)),
      Math.max(local.y, Math.max(18, curl * 0.8)),
    );
    posRef.current = clamped;
    targetRef.current = clamped;
    lastDragPtRef.current = clamped;
    velRef.current = { x: 0, y: 0 };
    setTip(clamped);
    getAudio().playRustle(8, volume);
  };

  const handleCardPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }

    const dist = Math.hypot(CARD_W - posRef.current.x, posRef.current.y);
    const progressPct = (dist / (CARD_DIAG * 0.92)) * 100;

    if (progressPct >= reach) {
      turningRef.current = true;
      targetRef.current = { x: -CARD_W * 1.05, y: CARD_H * 0.62 };
      getAudio().playSnap(true, volume);
    } else {
      turningRef.current = false;
      targetRef.current = { x: CARD_W - curl, y: curl };
      getAudio().playSnap(false, volume);
    }
  };

  const runAutoPeel = () => {
    if (isAutoPlaying) {
      setIsAutoPlaying(false);
      if (autoTimerRef.current !== null) {
        window.cancelAnimationFrame(autoTimerRef.current);
        autoTimerRef.current = null;
      }
      targetRef.current = { x: CARD_W - curl, y: curl };
      return;
    }

    setIsAutoPlaying(true);
    turningRef.current = false;
    const startMs = performance.now();
    const dragDuration = 950;
    const startPt: Vec2 = { x: CARD_W - curl, y: curl };
    const endPt: Vec2 = { x: 26, y: 248 };

    const step = (now: number) => {
      const elapsed = now - startMs;
      const t = Math.min(1, elapsed / dragDuration);
      // Smooth ease-in-out curve
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const nextPt = clampDragPoint(
        startPt.x + (endPt.x - startPt.x) * ease,
        startPt.y + (endPt.y - startPt.y) * ease,
      );
      posRef.current = nextPt;
      targetRef.current = nextPt;
      setTip(nextPt);

      if (t < 1) {
        autoTimerRef.current = window.requestAnimationFrame(step);
      } else {
        autoTimerRef.current = null;
        setIsAutoPlaying(false);
        turningRef.current = true;
        targetRef.current = { x: -CARD_W * 1.05, y: CARD_H * 0.62 };
        getAudio().playSnap(true, volume);
      }
    };

    autoTimerRef.current = window.requestAnimationFrame(step);
  };

  const handleReset = () => {
    if (autoTimerRef.current !== null) {
      window.cancelAnimationFrame(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    setIsAutoPlaying(false);
    turningRef.current = false;
    setPageIdx(0);
    setBounce(50);
    setCurl(36);
    setReach(50);
    setVolume(100);
    targetRef.current = { x: CARD_W - 36, y: 36 };
  };

  const geom = computePeelGeometry(tip.x, tip.y);
  const progressPct = geom ? Math.round(geom.progress * 100) : 0;
  const reachedThreshold = progressPct >= reach;

  return (
    <div
      className={cn(
        "relative flex h-[560px] w-full overflow-hidden rounded-xl border select-none transition-colors duration-200",
        dark ? "border-neutral-800 bg-[#141416] text-neutral-100" : "border-neutral-200 bg-[#f4f4f5] text-neutral-900",
      )}
    >
      {/* Left Interactive Peel Stage */}
      <div
        className={cn(
          "relative flex flex-1 flex-col items-center justify-center overflow-hidden transition-colors duration-200",
          dark ? "bg-[#111113]" : "bg-[#f4f4f5]",
        )}
      >
        {/* Top-left subtle status badge */}
        <div
          className={cn(
            "pointer-events-none absolute top-4 left-4 flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-medium",
            dark
              ? "border-neutral-800 bg-neutral-900/80 text-neutral-400"
              : "border-neutral-200/80 bg-white/85 text-neutral-500",
          )}
        >
          <span>
            Page {currentPage.plate} / 0{PEEL_PAGES.length}
          </span>
          <span className="opacity-35">·</span>
          <span>{currentPage.title}</span>
          {progressPct > 18 && (
            <>
              <span className="opacity-35">·</span>
              <span className={reachedThreshold ? "text-emerald-600 dark:text-emerald-400" : ""}>
                {reachedThreshold ? "Release to turn" : `${progressPct}%`}
              </span>
            </>
          )}
        </div>

        {/* Interactive Peel Card Stack */}
        <div
          ref={cardRef}
          onPointerMove={handleCardPointerMove}
          onPointerLeave={handleCardPointerLeave}
          onPointerDown={handleCardPointerDown}
          onPointerUp={handleCardPointerUp}
          onPointerCancel={handleCardPointerUp}
          style={{ width: CARD_W, height: CARD_H }}
          className="relative cursor-grab touch-none active:cursor-grabbing"
          aria-label="Drag the top-right corner down-left to peel the page"
        >
          {/* Ambient stack shadow */}
          <div
            className={cn(
              "pointer-events-none absolute inset-0 rounded-[20px] transition-shadow",
              dark
                ? "shadow-[0_20px_50px_rgba(0,0,0,0.55)]"
                : "shadow-[0_14px_40px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)]",
            )}
          />

          {/* Layer 1: Underneath Next Page */}
          <div
            className={cn(
              "absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-[20px] border transition-colors duration-200",
              dark ? "border-neutral-800 bg-[#18181b]" : "border-neutral-200/90 bg-[#fafafa]",
            )}
          >
            {nextPage.renderArtwork(dark)}
            <div
              className={cn(
                "mt-2 font-mono text-[10px] tracking-[0.18em] uppercase",
                dark ? "text-neutral-500" : "text-neutral-400",
              )}
            >
              {nextPage.subtitle}
            </div>
          </div>

          {/* Layer 1b: Cast fold shadow onto underneath revealed corner */}
          {geom && (
            <svg
              width={CARD_W}
              height={CARD_H}
              viewBox={`0 0 ${CARD_W} ${CARD_H}`}
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-[20px]"
            >
              <defs>
                <linearGradient
                  id={`bpp-under-${uid}`}
                  gradientUnits="userSpaceOnUse"
                  x1={geom.underShadowStart.x}
                  y1={geom.underShadowStart.y}
                  x2={geom.underShadowEnd.x}
                  y2={geom.underShadowEnd.y}
                >
                  <stop offset="0%" stopColor="#000000" stopOpacity={dark ? 0.45 : 0.16} />
                  <stop offset="45%" stopColor="#000000" stopOpacity={dark ? 0.16 : 0.05} />
                  <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                </linearGradient>
              </defs>
              <polygon points={geom.underShadowPoly} fill={`url(#bpp-under-${uid})`} />
            </svg>
          )}

          {/* Layer 2: Top Current Page (clipped along real fold crease) */}
          <div
            className={cn(
              "absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-[20px] border transition-colors duration-200",
              dark ? "border-neutral-800 bg-[#202024]" : "border-neutral-200/70 bg-white",
            )}
            style={geom ? { clipPath: geom.frontClip } : undefined}
          >
            {currentPage.renderArtwork(dark)}
            <div
              className={cn(
                "mt-2 font-mono text-[10px] tracking-[0.18em] uppercase",
                dark ? "text-neutral-500" : "text-neutral-400",
              )}
            >
              {currentPage.subtitle}
            </div>
          </div>

          {/* Layer 3: Curled Back-Face Flap (reflected polygon + cylindrical shading + drop shadow) */}
          {geom && (
            <svg
              width={CARD_W}
              height={CARD_H}
              viewBox={`0 0 ${CARD_W} ${CARD_H}`}
              className="pointer-events-none absolute inset-0 overflow-visible"
            >
              <defs>
                <filter id={`bpp-shadow-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
                  <feDropShadow
                    dx={-geom.normal.x * 4}
                    dy={-geom.normal.y * 4 + 2}
                    stdDeviation={Math.min(14, 3 + geom.dist * 0.035)}
                    floodColor="#000000"
                    floodOpacity={dark ? 0.55 : 0.16}
                  />
                </filter>

                <linearGradient
                  id={`bpp-flap-${uid}`}
                  gradientUnits="userSpaceOnUse"
                  x1={geom.gradStart.x}
                  y1={geom.gradStart.y}
                  x2={geom.gradEnd.x}
                  y2={geom.gradEnd.y}
                >
                  {dark ? (
                    <>
                      <stop offset="0%" stopColor="#141417" />
                      <stop offset="22%" stopColor="#35353c" />
                      <stop offset="48%" stopColor="#46464f" />
                      <stop offset="78%" stopColor="#28282e" />
                      <stop offset="100%" stopColor="#212126" />
                    </>
                  ) : (
                    <>
                      <stop offset="0%" stopColor="#d4d4d8" />
                      <stop offset="18%" stopColor="#ececef" />
                      <stop offset="42%" stopColor="#ffffff" />
                      <stop offset="78%" stopColor="#f3f3f5" />
                      <stop offset="100%" stopColor="#e5e5e8" />
                    </>
                  )}
                </linearGradient>

                <clipPath id={`bpp-card-clip-${uid}`}>
                  <rect x="-260" y="-40" width={CARD_W + 300} height={CARD_H + 120} />
                </clipPath>
              </defs>

              <g clipPath={`url(#bpp-card-clip-${uid})`}>
                {/* Curled flap body */}
                <path
                  d={geom.flapPath}
                  fill={`url(#bpp-flap-${uid})`}
                  stroke={dark ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.08)"}
                  strokeWidth="0.9"
                  strokeLinejoin="round"
                  filter={`url(#bpp-shadow-${uid})`}
                />
                {/* Crisp subtle specular ridge along crease */}
                <line
                  x1={geom.creaseA.x}
                  y1={geom.creaseA.y}
                  x2={geom.creaseB.x}
                  y2={geom.creaseB.y}
                  stroke={dark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.06)"}
                  strokeWidth="1"
                />
              </g>
            </svg>
          )}
        </div>

        {/* Bottom hint */}
        <p
          className={cn(
            "pointer-events-none absolute bottom-4 left-4 text-[11px]",
            dark ? "text-neutral-500" : "text-neutral-400",
          )}
        >
          Drag top-right corner to peel · Release past {reach}% to flip
        </p>

        {/* Bottom-right circular Play / Reset buttons (matching Bencho stage controls) */}
        <div className="absolute right-4 bottom-4 flex items-center gap-2">
          <button
            type="button"
            onClick={runAutoPeel}
            aria-label={isAutoPlaying ? "Stop demo peel" : "Play demo peel"}
            title={isAutoPlaying ? "Stop" : "Auto-peel demo"}
            className={cn(
              "inline-flex size-9 cursor-pointer items-center justify-center rounded-full border shadow-xs transition-all active:scale-95",
              dark
                ? "border-neutral-700 bg-neutral-800 text-neutral-100 hover:bg-neutral-700"
                : "border-neutral-200 bg-white text-neutral-800 hover:bg-neutral-50",
            )}
          >
            {isAutoPlaying ? (
              <Square className="size-3.5 fill-current" />
            ) : (
              <Play className="ml-0.5 size-3.5 fill-current" />
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset peel parameters"
            title="Reset parameters"
            className={cn(
              "inline-flex size-9 cursor-pointer items-center justify-center rounded-full border shadow-xs transition-all active:scale-95",
              dark
                ? "border-neutral-700 bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
                : "border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50",
            )}
          >
            <RotateCcw className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Right Parameter Inspector Panel (Bencho Style) */}
      <aside
        className={cn(
          "relative flex w-[268px] shrink-0 flex-col justify-between border-l p-4 transition-colors duration-200",
          dark ? "border-neutral-800 bg-[#18181b]" : "border-neutral-200/80 bg-white",
        )}
      >
        <div className="flex flex-col gap-2.5">
          <div className="mb-1 flex items-center justify-between px-0.5">
            <h3 className="text-[15px] font-semibold tracking-tight">Page peel</h3>
            <span
              className={cn(
                "rounded-md px-1.5 py-0.5 font-mono text-[10px]",
                dark ? "bg-neutral-800 text-neutral-400" : "bg-neutral-100 text-neutral-500",
              )}
            >
              {pageIdx + 1}/{PEEL_PAGES.length}
            </span>
          </div>

          {/* Fill Dropdown (Light / Dark) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setFillMenuOpen((v) => !v)}
              className={cn(
                "flex h-9 w-full cursor-pointer items-center justify-between rounded-[10px] px-3 text-[12.5px] transition-colors",
                dark
                  ? "bg-neutral-800/80 text-neutral-300 hover:bg-neutral-800"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200/60",
              )}
            >
              <span className="font-medium">Fill</span>
              <span
                className={cn(
                  "inline-flex items-center gap-1 font-medium",
                  dark ? "text-neutral-100" : "text-neutral-900",
                )}
              >
                {dark ? "Dark" : "Light"}
                <ChevronDown
                  className={cn("size-3.5 transition-transform", fillMenuOpen && "rotate-180")}
                />
              </span>
            </button>

            {fillMenuOpen && (
              <div
                className={cn(
                  "absolute inset-x-0 top-10 z-30 rounded-[10px] border p-1 shadow-lg",
                  dark ? "border-neutral-700 bg-neutral-900" : "border-neutral-200 bg-white",
                )}
              >
                {(["light", "dark"] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setFillMode(opt);
                      setFillMenuOpen(false);
                    }}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12.5px] font-medium capitalize",
                      dark ? "hover:bg-neutral-800" : "hover:bg-neutral-100",
                      fillMode === opt
                        ? dark
                          ? "text-white"
                          : "text-neutral-900"
                        : dark
                          ? "text-neutral-400"
                          : "text-neutral-500",
                    )}
                  >
                    <span>{opt}</span>
                    {fillMode === opt && <span className="text-[11px]">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          <PillSlider
            label="Bounce"
            value={bounce}
            min={0}
            max={100}
            displayValue={`${bounce}`}
            dark={dark}
            onChange={setBounce}
          />
          <PillSlider
            label="Curl"
            value={curl}
            min={12}
            max={72}
            displayValue={`${curl}px`}
            dark={dark}
            onChange={setCurl}
          />
          <PillSlider
            label="Reach"
            value={reach}
            min={25}
            max={85}
            displayValue={`${reach}%`}
            dark={dark}
            onChange={setReach}
          />
          <PillSlider
            label="Volume"
            value={volume}
            min={0}
            max={100}
            displayValue={`${volume}%`}
            dark={dark}
            onChange={setVolume}
          />
        </div>

        {/* Bottom quick turn button */}
        <button
          type="button"
          onClick={runAutoPeel}
          className={cn(
            "flex h-10 w-full cursor-pointer items-center justify-center rounded-full text-[13px] font-medium transition-opacity hover:opacity-90 active:scale-[0.99]",
            dark ? "bg-white text-neutral-950" : "bg-neutral-950 text-white",
          )}
        >
          {isAutoPlaying ? "Peeling…" : "Turn page"}
        </button>
      </aside>
    </div>
  );
}
