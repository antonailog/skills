// 自建仿制：参考 https://mizzle.saddy.me/docs/components/ai/image-generation，不是原作代码
// 说明：按原站双态实拍与现场交互观察自建实现，还原 21×14 圆角方块阵波浪占位、左下角流光阶段胶囊（Composing the scene / Adding detail / Finishing touches）、采色逐格膨胀融合成图与 Raised/Inset/Flat 表面质感。

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Grid3x3, Pause, Play, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { getMizzleArtworks, type MizzleArtwork } from "./artwork";
import "./mizzle-image-generation.css";

type PatternKind = "wave" | "ripple" | "spiral" | "diagonal";
type SurfaceLook = "raised" | "inset" | "flat";
type StageMode = "generating" | "revealing" | "frozen-mid" | "complete";

const LOOK_TABS: readonly { key: SurfaceLook; label: string }[] = [
  { key: "raised", label: "Raised" },
  { key: "inset", label: "Inset" },
  { key: "flat", label: "Flat" },
];

const PATTERNS: readonly { key: PatternKind; label: string }[] = [
  { key: "wave", label: "Wave" },
  { key: "ripple", label: "Ripple" },
  { key: "spiral", label: "Spiral" },
  { key: "diagonal", label: "Diagonal" },
];

const STAGE_CAPTIONS = [
  "Composing the scene",
  "Adding detail",
  "Finishing touches",
] as const;

const COLS = 21;
const ROWS = 14;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function MizzleTileCanvas({
  artwork,
  pattern,
  stage,
  revealStartedAt,
  frozenProgress,
  onRevealComplete,
}: {
  artwork: MizzleArtwork | undefined;
  pattern: PatternKind;
  stage: StageMode;
  revealStartedAt: number;
  frozenProgress: number;
  onRevealComplete: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const completedRef = useRef(false);

  // Precompute cell metadata (distance from off-center reveal focus + subtle organic jitter)
  const cells = useMemo(() => {
    const list: {
      col: number;
      row: number;
      nx: number;
      ny: number;
      revealDelay: number;
    }[] = [];
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const nx = col / (COLS - 1);
        const ny = row / (ROWS - 1);
        // Wavefront radiates organically from center-right (0.54, 0.48), normalized 0..1 across corners
        const dist = Math.hypot((nx - 0.54) * 1.15, (ny - 0.48) * 1.0) / 0.82;
        const jitter = (Math.abs(Math.sin((row * COLS + col) * 12.9898) * 43758.5453) % 1) * 0.14;
        list.push({
          col,
          row,
          nx,
          ny,
          revealDelay: clamp01(dist * 0.86 + jitter),
        });
      }
    }
    return list;
  }, []);

  useEffect(() => {
    completedRef.current = false;
  }, [revealStartedAt, stage]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;

    const draw = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = 462;
      const h = 308;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      const isDark = document.documentElement.classList.contains("dark");
      const bg = isDark ? "#191b1f" : "#eceef1";
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      if (stage === "complete" && artwork) {
        ctx.drawImage(artwork.canvas, 0, 0, w, h);
        ctx.restore();
        return;
      }

      const cellW = w / COLS;
      const cellH = h / ROWS;
      const tSec = now * 0.001;

      const globalReveal =
        stage === "frozen-mid"
          ? frozenProgress
          : stage === "revealing"
            ? clamp01((now - revealStartedAt) / 1550)
            : 0;

      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        const cx = (c.col + 0.5) * cellW;
        const cy = (c.row + 0.5) * cellH;

        // Compute pattern wave intensity [0..1]
        let wave = 0;
        if (pattern === "wave") {
          const ridge1 = Math.sin(c.nx * 5.6 - tSec * 2.4 + Math.cos(c.ny * 4.2 + tSec * 1.4));
          const ridge2 = Math.cos(c.ny * 5.0 - tSec * 1.8 - c.nx * 2.6);
          wave = clamp01((ridge1 * 0.55 + ridge2 * 0.45 + 1) * 0.5);
        } else if (pattern === "ripple") {
          const dist = Math.hypot((c.nx - 0.5) * 1.5, c.ny - 0.5);
          wave = clamp01((Math.sin(dist * 11 - tSec * 3.8) + 1) * 0.5);
        } else if (pattern === "spiral") {
          const dx = c.nx - 0.5;
          const dy = c.ny - 0.5;
          const angle = Math.atan2(dy, dx);
          const dist = Math.hypot(dx * 1.4, dy);
          wave = clamp01((Math.sin(angle * 2 + dist * 10 - tSec * 3.2) + 1) * 0.5);
        } else {
          wave = clamp01((Math.sin((c.nx + c.ny) * 7 - tSec * 3.4) + 1) * 0.5);
        }

        // Emphasis curve so wave peaks stand out cleanly like Mizzle's placeholder
        const peak = Math.pow(wave, 2.1);

        // Two-stage per-cell transition matching Mizzle's signature look:
        // 1) colorP: tile fills with its clipped real-image slice early so outer rounded squares already show colors
        // 2) swellP: inner tiles swell from rounded squares to full-bleed fused patches outward along the wavefront
        const colorP =
          globalReveal <= 0
            ? 0
            : clamp01((globalReveal * 2.2 - c.revealDelay * 0.52) / 0.36);
        const swellRaw =
          globalReveal <= 0
            ? 0
            : clamp01((globalReveal * 1.48 - c.revealDelay * 0.94) / 0.36);
        const swellP = easeOutCubic(swellRaw);

        // Tile dimensions swell smoothly from rounded square (~0.70) to seamless full-bleed cell (1.045)
        const waitScale = 0.5 + peak * 0.32;
        const colorTileScale = 0.68 + peak * 0.08;
        const baseScale = waitScale * (1 - colorP) + colorTileScale * colorP;
        const scale =
          globalReveal <= 0
            ? waitScale
            : baseScale * (1 - swellP) + 1.048 * swellP;

        const tileW = cellW * scale;
        const tileH = cellH * scale;
        const x = cx - tileW * 0.5;
        const y = cy - tileH * 0.5;

        const baseRadius = Math.min(tileW, tileH) * 0.3;
        const radius = Math.max(0, baseRadius * (1 - clamp01((swellP - 0.35) / 0.58)));

        // Draw waiting neutral gray tile (fades out once artwork patch fills in)
        const grayAlpha = 1 - clamp01(colorP * 1.25);
        if (grayAlpha > 0.01) {
          const shade = isDark
            ? Math.round(44 + peak * 68)
            : Math.round(212 - peak * 78);
          ctx.fillStyle = `rgba(${shade}, ${shade + 2}, ${shade + 5}, ${grayAlpha})`;
          ctx.beginPath();
          ctx.roundRect(x, y, tileW, tileH, radius);
          ctx.fill();
        }

        // Draw clipped real-image patch swelling inside the tile (Mizzle's signature look!)
        if (artwork && colorP > 0.01) {
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(x, y, tileW, tileH, radius);
          ctx.clip();
          ctx.globalAlpha = clamp01(colorP * 1.15);
          ctx.drawImage(artwork.canvas, 0, 0, w, h);
          ctx.restore();
        }
      }

      ctx.restore();

      if (stage === "revealing" && globalReveal >= 1) {
        if (!completedRef.current) {
          completedRef.current = true;
          onRevealComplete();
        }
        return;
      }

      if (stage === "generating" || stage === "revealing") {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [artwork, cells, frozenProgress, onRevealComplete, pattern, revealStartedAt, stage]);

  return (
    <canvas
      ref={canvasRef}
      className="block h-full w-full"
      aria-label={artwork ? `AI image generation: ${artwork.title}` : "AI image generation"}
    />
  );
}

export default function MizzleImageGenerationDemo() {
  const artworks = useMemo(() => getMizzleArtworks(), []);
  const [look, setLook] = useState<SurfaceLook>("raised");
  const [patternIndex, setPatternIndex] = useState(0);
  const [artworkIndex, setArtworkIndex] = useState(0);
  const [stage, setStage] = useState<StageMode>("generating");
  const [captionIndex, setCaptionIndex] = useState(0);
  const [revealStartedAt, setRevealStartedAt] = useState(0);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const startCycle = (nextArtIdx?: number) => {
    clearTimers();
    if (typeof nextArtIdx === "number") setArtworkIndex(nextArtIdx);
    setStage("generating");
    setCaptionIndex(0);

    const t1 = window.setTimeout(() => setCaptionIndex(1), 1050);
    const t2 = window.setTimeout(() => setCaptionIndex(2), 2100);
    const t3 = window.setTimeout(() => {
      setRevealStartedAt(performance.now());
      setStage("revealing");
    }, 2850);
    timersRef.current = [t1, t2, t3];
  };

  useEffect(() => {
    startCycle();
    return clearTimers;
  }, []);

  const currentPattern = PATTERNS[patternIndex];
  const currentArtwork = artworks[artworkIndex];

  const surfaceClass =
    look === "raised"
      ? "border border-neutral-200/90 shadow-[0_10px_28px_-10px_rgba(15,23,42,0.18),0_2px_6px_rgba(15,23,42,0.06)] dark:border-neutral-700/80 dark:shadow-[0_12px_28px_-10px_rgba(0,0,0,0.65)]"
      : look === "inset"
        ? "border border-neutral-300/80 p-1.5 bg-neutral-200/70 shadow-[inset_0_2px_6px_rgba(15,23,42,0.12)] dark:border-neutral-700 dark:bg-neutral-900 dark:shadow-[inset_0_2px_8px_rgba(0,0,0,0.6)]"
        : "border border-neutral-200/80 shadow-none dark:border-neutral-800";

  const handleToggleFreeze = () => {
    clearTimers();
    if (stage === "frozen-mid") {
      setRevealStartedAt(performance.now() - 800);
      setStage("revealing");
    } else {
      setStage("frozen-mid");
    }
  };

  const cycleArtwork = (delta: number) => {
    const next = (artworkIndex + delta + artworks.length) % Math.max(1, artworks.length);
    startCycle(next);
  };

  const cyclePattern = () => {
    setPatternIndex((i) => (i + 1) % PATTERNS.length);
    if (stage === "complete" || stage === "frozen-mid") {
      startCycle();
    }
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs items={LOOK_TABS} value={look} onChange={setLook} />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggleFreeze}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium shadow-xs transition-colors",
              stage === "frozen-mid"
                ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                : "border-border bg-background text-foreground hover:bg-muted",
            )}
          >
            {stage === "frozen-mid" ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
            {stage === "frozen-mid" ? "继续融合" : "定格融合瞬间"}
          </button>
          <button
            type="button"
            onClick={() => startCycle()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
          >
            <RotateCcw className="size-3.5" />
            重放
          </button>
        </div>
      </div>

      {/* Mizzle minimalist stage */}
      <div className="flex w-full flex-col items-center rounded-2xl border border-neutral-200/75 bg-[#f7f8fa] px-5 pt-7 pb-5 dark:border-neutral-800 dark:bg-neutral-950">
        <div className={cn("w-full max-w-[462px] rounded-[22px] transition-all duration-300", surfaceClass)}>
          <div className="relative aspect-[3/2] w-full overflow-hidden rounded-[18px]">
            <MizzleTileCanvas
              artwork={currentArtwork}
              pattern={currentPattern.key}
              stage={stage}
              revealStartedAt={revealStartedAt}
              frozenProgress={0.48}
              onRevealComplete={() => setStage("complete")}
            />

            {/* Bottom-left frosted stage pill */}
            <div
              className={cn(
                "pointer-events-none absolute bottom-3 left-3 transition-all duration-400",
                stage === "generating"
                  ? "translate-y-0 opacity-100"
                  : "translate-y-1.5 opacity-0",
              )}
            >
              <div className="inline-flex items-center rounded-full bg-white/92 px-3 py-1 text-[12px] font-medium shadow-xs backdrop-blur-sm dark:bg-neutral-900/90">
                <span className="mizzle-image-generation-shimmer-text">
                  {STAGE_CAPTIONS[captionIndex]}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Mizzle-style bottom floating dock */}
        <div className="mt-5 inline-flex items-center gap-1 rounded-full border border-neutral-200/90 bg-[#eceef1]/90 px-2 py-1 text-xs text-neutral-700 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
          <button
            type="button"
            aria-label="Previous artwork"
            onClick={() => cycleArtwork(-1)}
            className="inline-flex size-6 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-black/5 dark:hover:bg-white/10"
          >
            <ChevronLeft className="size-3.5" />
          </button>
          <span className="min-w-[106px] px-1.5 text-center font-medium text-neutral-900 dark:text-neutral-100">
            {currentArtwork?.title ?? "Default"}{" "}
            <span className="font-normal text-neutral-500 tabular-nums">
              {artworkIndex + 1}/{Math.max(1, artworks.length)}
            </span>
          </span>
          <button
            type="button"
            aria-label="Next artwork"
            onClick={() => cycleArtwork(1)}
            className="inline-flex size-6 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-black/5 dark:hover:bg-white/10"
          >
            <ChevronRight className="size-3.5" />
          </button>

          <span className="mx-1 h-3.5 w-px bg-neutral-300 dark:bg-neutral-700" />

          <button
            type="button"
            onClick={cyclePattern}
            title="Switch loading pattern"
            className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/10"
          >
            <Grid3x3 className="size-3.5" />
            {currentPattern.label}
          </button>

          <button
            type="button"
            aria-label="Replay reveal"
            onClick={() => startCycle()}
            className="inline-flex size-6 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-black/5 dark:hover:bg-white/10"
          >
            <RotateCcw className="size-3.5" />
          </button>
        </div>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        等待期按几何图案波浪律动并轮播流光胶囊；成图到达时每格采样对应图像切片并膨胀融合为完整画面
      </p>
    </div>
  );
}
