// 自建仿制：参考 https://transitions.dev/detail.html?t=image-generation-placeholder，不是原作代码
// 说明：按原站双态实拍与现场交互观察自建实现，还原居中极简圆角方框、26×26 细密点阵噪点静置/呼吸唤醒与平滑显影过渡，以及 Play → Reveal → Reset 单按钮节奏。

import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { getTransitionsArtworks } from "./artwork";

type Phase = "idle" | "waking" | "revealed";
type DemoMode = "manual" | "auto";

const MODE_TABS: readonly { key: DemoMode; label: string }[] = [
  { key: "manual", label: "手动单步" },
  { key: "auto", label: "自动演进" },
];

const GRID_SIZE = 27;

interface DotSeed {
  col: number;
  row: number;
  baseAlpha: number;
  speed: number;
  phase: number;
  freqX: number;
  freqY: number;
  distFromCenter: number;
}

function buildDotSeeds(): DotSeed[] {
  const seeds: DotSeed[] = [];
  const half = (GRID_SIZE - 1) / 2;
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      const idx = row * GRID_SIZE + col;
      // Deterministic pseudo-random distribution matching the organic sparse stipple in transitions.dev
      const hash1 = Math.abs(Math.sin(idx * 12.9898 + 78.233) * 43758.5453) % 1;
      const hash2 = Math.abs(Math.sin(idx * 39.3468 + 11.135) * 24634.6345) % 1;
      const hash3 = Math.abs(Math.sin(idx * 73.156 + 47.91) * 19191.191) % 1;
      const dx = (col - half) / half;
      const dy = (row - half) / half;
      const distFromCenter = Math.hypot(dx, dy);

      seeds.push({
        col,
        row,
        baseAlpha: hash1 < 0.34 ? 0.04 : hash1 < 0.76 ? 0.16 + hash2 * 0.24 : 0.42 + hash2 * 0.34,
        speed: 1.6 + hash2 * 2.8,
        phase: hash3 * Math.PI * 2,
        freqX: 0.22 + hash1 * 0.15,
        freqY: 0.18 + hash2 * 0.18,
        distFromCenter,
      });
    }
  }
  return seeds;
}

function DotNoiseCanvas({ phase }: { phase: Phase }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const seeds = useMemo(() => buildDotSeeds(), []);
  const phaseRef = useRef<Phase>(phase);
  const wakeEnergyRef = useRef(0);
  const revealProgressRef = useRef(0);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const renderFrame = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      elapsed += dt;

      const cur = phaseRef.current;
      const targetEnergy = cur === "waking" ? 1 : 0;
      const targetReveal = cur === "revealed" ? 1 : 0;

      // Smooth damped interpolation for waking energy and reveal fade-out
      wakeEnergyRef.current += (targetEnergy - wakeEnergyRef.current) * Math.min(1, dt * 5.2);
      revealProgressRef.current += (targetReveal - revealProgressRef.current) * Math.min(1, dt * 6.5);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = 224;
      if (canvas.width !== size * dpr || canvas.height !== size * dpr) {
        canvas.width = size * dpr;
        canvas.height = size * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, size, size);

      const isDark = document.documentElement.classList.contains("dark");
      const bgFill = isDark ? "#1a1a1d" : "#f2f2f3";
      const dotRgb = isDark ? "214, 214, 222" : "112, 112, 118";

      const reveal = revealProgressRef.current;
      const bgAlpha = Math.max(0, 1 - reveal * 1.15);

      if (bgAlpha > 0.005) {
        ctx.fillStyle = bgFill;
        ctx.globalAlpha = bgAlpha;
        ctx.fillRect(0, 0, size, size);
      }

      const padding = 8;
      const inner = size - padding * 2;
      const step = inner / (GRID_SIZE - 1);
      const energy = wakeEnergyRef.current;

      for (let i = 0; i < seeds.length; i++) {
        const s = seeds[i];
        // Radial convergence dissolve when revealing
        const cellFade = Math.max(0, 1 - Math.max(0, reveal * 1.45 - (1 - s.distFromCenter) * 0.35));
        if (cellFade <= 0.01) continue;

        let alpha = s.baseAlpha;
        let dotSize = 2.4;

        if (energy > 0.004) {
          // Organic breathing wave + sparkling shimmer when awakened
          const wave =
            Math.sin(elapsed * s.speed + s.phase) * 0.5 +
            Math.sin(elapsed * 2.1 + s.col * s.freqX + s.row * s.freqY) * 0.5;
          const sparkle = Math.pow(Math.max(0, Math.sin(elapsed * (s.speed * 1.35) + s.phase * 1.7)), 3);
          const dynamicAlpha = Math.min(0.88, Math.max(0.05, 0.14 + (wave * 0.5 + 0.5) * 0.36 + sparkle * 0.34));
          alpha = s.baseAlpha * (1 - energy) + dynamicAlpha * energy;
          dotSize = 2.4 + energy * (sparkle * 0.75 + wave * 0.22);
        }

        // Gentle inward gather during reveal
        const pull = reveal * 4.5 * (1 - cellFade);
        const cx = padding + s.col * step + (size / 2 - (padding + s.col * step)) * (pull / size);
        const cy = padding + s.row * step + (size / 2 - (padding + s.row * step)) * (pull / size);

        ctx.globalAlpha = Math.max(0, Math.min(1, alpha * cellFade));
        ctx.fillStyle = `rgb(${dotRgb})`;
        const halfDot = dotSize * 0.5;
        ctx.beginPath();
        ctx.roundRect(cx - halfDot, cy - halfDot, dotSize, dotSize, 0.85);
        ctx.fill();
      }

      ctx.restore();

      const stillSettling =
        cur === "waking" ||
        Math.abs(targetEnergy - wakeEnergyRef.current) > 0.003 ||
        Math.abs(targetReveal - revealProgressRef.current) > 0.003;

      if (stillSettling) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, seeds]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

export default function TransitionsImageGenerationPlaceholderDemo() {
  const artworks = useMemo(() => getTransitionsArtworks(), []);
  const [mode, setMode] = useState<DemoMode>("manual");
  const [phase, setPhase] = useState<Phase>("waking");
  const [artIndex, setArtIndex] = useState(0);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    clearTimers();
    if (mode !== "auto") return;

    const runCycle = () => {
      setPhase("idle");
      const t1 = window.setTimeout(() => setPhase("waking"), 750);
      const t2 = window.setTimeout(() => setPhase("revealed"), 2750);
      const t3 = window.setTimeout(() => {
        setArtIndex((i) => (i + 1) % Math.max(1, artworks.length));
        runCycle();
      }, 5050);
      timersRef.current = [t1, t2, t3];
    };

    runCycle();
    return clearTimers;
  }, [mode, artworks.length]);

  const handlePrimaryClick = () => {
    if (mode === "auto") setMode("manual");
    clearTimers();
    if (phase === "idle") {
      setPhase("waking");
    } else if (phase === "waking") {
      setPhase("revealed");
    } else {
      setPhase("idle");
      setArtIndex((i) => (i + 1) % Math.max(1, artworks.length));
    }
  };

  const handleReplay = () => {
    setMode("manual");
    clearTimers();
    setPhase("idle");
    const t1 = window.setTimeout(() => setPhase("waking"), 420);
    const t2 = window.setTimeout(() => setPhase("revealed"), 2200);
    timersRef.current = [t1, t2];
  };

  const buttonLabel = phase === "idle" ? "Play" : phase === "waking" ? "Reveal" : "Reset";
  const currentArtwork = artworks[artIndex];
  const isRevealed = phase === "revealed";

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs items={MODE_TABS} value={mode} onChange={setMode} />
        <button
          type="button"
          onClick={handleReplay}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3.5" />
          重放显影
        </button>
      </div>

      {/* Minimal transitions.dev stage */}
      <div className="relative flex w-full flex-col items-center justify-center rounded-2xl border border-neutral-200/80 bg-white px-6 py-11 shadow-xs dark:border-neutral-800 dark:bg-neutral-950">
        <span className="pointer-events-none absolute top-3.5 right-3.5 rounded-full border border-blue-200/80 bg-blue-50/70 px-2.5 py-0.5 text-[11px] font-medium text-blue-600 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-400">
          {phase === "idle" ? "Idle" : phase === "waking" ? "Noise Awake" : "Revealed"}
        </span>

        {/* 224x224 square frame */}
        <div className="relative size-[224px] overflow-hidden rounded-[22px] bg-[#f2f2f3] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.04)] dark:bg-[#1a1a1d] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]">
          {currentArtwork && (
            <img
              src={currentArtwork.dataUrl}
              alt={currentArtwork.label}
              draggable={false}
              className={
                isRevealed
                  ? "h-full w-full object-cover opacity-100 scale-100 [filter:blur(0)] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  : "h-full w-full object-cover opacity-0 scale-[1.06] [filter:blur(14px)] transition-all duration-500 ease-out"
              }
            />
          )}
          <DotNoiseCanvas phase={phase} />
        </div>

        {/* Single centered pill button matching transitions.dev */}
        <button
          type="button"
          onClick={handlePrimaryClick}
          className="mt-7 inline-flex h-10 min-w-[92px] cursor-pointer items-center justify-center rounded-full bg-[#ebebed] px-5 text-[14px] font-medium text-neutral-900 transition-all duration-150 hover:bg-[#e1e1e5] active:scale-[0.97] dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
        >
          {buttonLabel}
        </button>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        点击下方按钮依次体验 <span className="font-medium text-foreground">Play</span>（点阵静置）→{" "}
        <span className="font-medium text-foreground">Reveal</span>（噪点唤醒显影）→{" "}
        <span className="font-medium text-foreground">Reset</span>（重置换图）
      </p>
    </div>
  );
}
