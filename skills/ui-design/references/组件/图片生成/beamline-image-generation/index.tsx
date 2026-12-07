// 自建仿制：参考 https://beamline.io/components/image-generation，不是原作代码
// 说明：按原站实拍双态及现场交互观察自建实现，还原品牌色调呼吸像素场、左下角 Generating image 百分比胶囊与底边细线进度条、5×5 粗像素块阶梯锐化 / 顶部扫显 / 淡入三变体、宽幅未知进度态、安全拒绝态以及 Generate again 交互。

import { useEffect, useMemo, useRef, useState } from "react";
import { Image as ImageIcon, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { getBeamlineArtworks, type BeamlineArtwork } from "./artwork";
import "./beamline-image-generation.css";

type RevealVariant = "pixels" | "sweep" | "fade" | "wide" | "refused";
type LookKey = "prism" | "blueprint" | "glow" | "pop";
type GenStatus = "generating" | "sharpening" | "ready" | "error";

const VARIANT_TABS: readonly { key: RevealVariant; label: string }[] = [
  { key: "pixels", label: "像素锐化" },
  { key: "sweep", label: "顶部扫显" },
  { key: "fade", label: "柔和淡入" },
  { key: "wide", label: "宽幅未知" },
  { key: "refused", label: "拒绝态" },
];

const LOOKS: readonly {
  key: LookKey;
  label: string;
  rgb: [number, number, number];
  barClass: string;
  swatchClass: string;
}[] = [
  { key: "prism", label: "Prism", rgb: [218, 222, 230], barClass: "bg-white/90", swatchClass: "bg-neutral-300" },
  { key: "blueprint", label: "Blueprint", rgb: [96, 165, 250], barClass: "bg-blue-400", swatchClass: "bg-blue-400" },
  { key: "glow", label: "Glow", rgb: [167, 139, 250], barClass: "bg-violet-400", swatchClass: "bg-violet-400" },
  { key: "pop", label: "Pop", rgb: [251, 146, 60], barClass: "bg-orange-400", swatchClass: "bg-orange-400" },
];

// Pixel sharpening ladder observed on beamline.io: starts as 5x5 mosaic blocks, then steps up to crisp photo
const SHARPEN_STEPS = [5, 9, 16, 30, 56] as const;

interface PixelCell {
  col: number;
  row: number;
  speed: number;
  phase: number;
  weight: number;
}

function buildPixelCells(cols: number, rows: number): PixelCell[] {
  const cells: PixelCell[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const idx = row * cols + col;
      const h1 = Math.abs(Math.sin(idx * 12.9898 + 4.1414) * 43758.5453) % 1;
      const h2 = Math.abs(Math.sin(idx * 78.233 + 19.31) * 24634.6345) % 1;
      const h3 = Math.abs(Math.sin(idx * 37.719 + 91.7) * 19191.191) % 1;
      cells.push({
        col,
        row,
        speed: 1.1 + h1 * 2.2,
        phase: h2 * Math.PI * 2,
        weight: h3,
      });
    }
  }
  return cells;
}

function BreathingPixelField({
  cols,
  rows,
  rgb,
  progress,
  frozen,
}: {
  cols: number;
  rows: number;
  rgb: [number, number, number];
  progress: number;
  frozen: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cells = useMemo(() => buildPixelCells(cols, rows), [cols, rows]);
  const progressRef = useRef(progress);
  progressRef.current = progress;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const startTs = performance.now();

    const draw = (ts: number) => {
      const t = frozen ? 1.8 : (ts - startTs) * 0.001;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));

      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = "#111113";
      ctx.fillRect(0, 0, w, h);

      const gap = 3;
      const pad = 5;
      const cellW = (w - pad * 2 - gap * (cols - 1)) / cols;
      const cellH = (h - pad * 2 - gap * (rows - 1)) / rows;
      const pNorm = progressRef.current / 100;

      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        // Coherent breathing clusters + independent shimmer matching Beamline's pixel field
        const cluster = Math.sin(c.col * 0.34 + t * 0.9) * Math.cos(c.row * 0.34 - t * 0.75);
        const pulse = Math.sin(t * c.speed + c.phase);
        const combined = cluster * 0.42 + pulse * 0.58;

        // Quantized lightness stops (dim base -> mid -> bright highlight)
        let alpha = 0.055;
        if (combined > 0.58 - pNorm * 0.12 && c.weight > 0.34) {
          alpha = frozen ? 0.22 : 0.42 + pNorm * 0.24;
        } else if (combined > 0.14 && c.weight > 0.28) {
          alpha = frozen ? 0.12 : 0.2 + pNorm * 0.12;
        } else if (c.weight > 0.52) {
          alpha = 0.095;
        }

        const x = pad + c.col * (cellW + gap);
        const y = pad + c.row * (cellH + gap);
        ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
        ctx.beginPath();
        ctx.roundRect(x, y, cellW, cellH, Math.min(2.6, cellW * 0.25));
        ctx.fill();
      }

      ctx.restore();

      if (!frozen) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [cells, cols, frozen, rgb, rows]);

  return <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />;
}

function PixelMosaicOverlay({
  artwork,
  gridBlocks,
}: {
  artwork: BeamlineArtwork;
  gridBlocks: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 320;
    const h = 320;
    canvas.width = w;
    canvas.height = h;

    // Downscale onto a tiny offscreen canvas, then draw back with nearest-neighbor crispness
    const tiny = document.createElement("canvas");
    tiny.width = gridBlocks;
    tiny.height = gridBlocks;
    const tCtx = tiny.getContext("2d");
    if (!tCtx) return;
    tCtx.drawImage(artwork.canvas, 0, 0, gridBlocks, gridBlocks);

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tiny, 0, 0, gridBlocks, gridBlocks, 0, 0, w, h);
  }, [artwork, gridBlocks]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="h-full w-full object-cover"
      style={{ imageRendering: "pixelated" }}
    />
  );
}

export default function BeamlineImageGenerationDemo() {
  const artworks = useMemo(() => getBeamlineArtworks(), []);
  const [variant, setVariant] = useState<RevealVariant>("pixels");
  const [lookKey, setLookKey] = useState<LookKey>("prism");
  const [artIndex, setArtIndex] = useState(0);
  const [status, setStatus] = useState<GenStatus>("generating");
  const [progress, setProgress] = useState(0);
  const [sharpenStep, setSharpenStep] = useState(0);
  const [sweepPct, setSweepPct] = useState(0);
  const [hovered, setHovered] = useState(false);

  const timersRef = useRef<number[]>([]);
  const rafRef = useRef<number | null>(null);

  const stopAll = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const runGeneration = (targetVariant: RevealVariant, nextArtIdx?: number) => {
    stopAll();
    if (typeof nextArtIdx === "number") setArtIndex(nextArtIdx);
    setProgress(0);
    setSharpenStep(0);
    setSweepPct(0);

    if (targetVariant === "refused") {
      setStatus("error");
      return;
    }

    setStatus("generating");

    if (targetVariant === "wide") {
      // Indeterminate generation: resolves after 2.6s into ready image
      const t = window.setTimeout(() => {
        setStatus("ready");
      }, 2600);
      timersRef.current = [t];
      return;
    }

    const durationMs = 2300;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      // Slight organic ease so percentage climbs realistically like model inference steps
      const eased = t < 0.7 ? t * 1.05 : 0.735 + ((t - 0.7) / 0.3) * 0.265;
      const pct = Math.min(100, Math.round(eased * 100));
      setProgress(pct);

      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        if (targetVariant === "pixels") {
          setStatus("sharpening");
          setSharpenStep(0);
          const steps = SHARPEN_STEPS.map((_, idx) =>
            window.setTimeout(() => {
              setSharpenStep(idx);
            }, idx * 145),
          );
          const doneTimer = window.setTimeout(() => {
            setStatus("ready");
          }, SHARPEN_STEPS.length * 145 + 60);
          timersRef.current = [...steps, doneTimer];
        } else if (targetVariant === "sweep") {
          setStatus("sharpening");
          const sweepStart = performance.now();
          const sweepTick = (sNow: number) => {
            const st = Math.min(1, (sNow - sweepStart) / 720);
            const easedSweep = 1 - Math.pow(1 - st, 3);
            setSweepPct(easedSweep * 100);
            if (st < 1) {
              rafRef.current = window.requestAnimationFrame(sweepTick);
            } else {
              setStatus("ready");
            }
          };
          rafRef.current = window.requestAnimationFrame(sweepTick);
        } else {
          // fade variant
          setStatus("ready");
        }
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  useEffect(() => {
    runGeneration(variant);
    return stopAll;
  }, [variant]);

  const currentLook = LOOKS.find((l) => l.key === lookKey) ?? LOOKS[0];
  const currentArtwork = artworks[artIndex];
  const isWide = variant === "wide";
  const isReady = status === "ready";
  const isError = status === "error";

  const handleGenerateAgain = () => {
    const nextIdx = (artIndex + 1) % Math.max(1, artworks.length);
    if (variant === "refused") {
      setVariant("pixels");
      setArtIndex(nextIdx);
    } else {
      runGeneration(variant, nextIdx);
    }
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANT_TABS} value={variant} onChange={setVariant} />

        {/* Beamline Looks accent swatches */}
        <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-background p-1 shadow-xs">
          {LOOKS.map((look) => {
            const active = look.key === lookKey;
            return (
              <button
                key={look.key}
                type="button"
                onClick={() => setLookKey(look.key)}
                title={`Look: ${look.label}`}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors",
                  active
                    ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-950"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span className={cn("size-2 rounded-full", look.swatchClass)} />
                <span className="hidden sm:inline">{look.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Beamline dark stage matching beamline.io */}
      <div className="flex w-full flex-col items-center justify-center rounded-2xl border border-neutral-800/90 bg-[#09090b] px-5 py-8 shadow-sm">
        <figure
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className={cn(
            "relative overflow-hidden rounded-[20px] border border-white/[0.08] bg-[#111113] shadow-[0_12px_36px_rgba(0,0,0,0.55)] transition-all duration-300",
            isWide ? "aspect-video w-full max-w-[440px]" : "size-[276px]",
          )}
        >
          {/* Base layer: breathing brand-hued pixel field */}
          <div className="absolute inset-0">
            <BreathingPixelField
              cols={isWide ? 34 : 22}
              rows={isWide ? 19 : 22}
              rgb={currentLook.rgb}
              progress={isWide ? 50 : progress}
              frozen={isError}
            />
          </div>

          {/* Pixels sharpen coarse mosaic overlay */}
          {variant === "pixels" && status === "sharpening" && currentArtwork && (
            <div className="absolute inset-0">
              <PixelMosaicOverlay
                artwork={currentArtwork}
                gridBlocks={SHARPEN_STEPS[sharpenStep]}
              />
            </div>
          )}

          {/* Sweep reveal layer */}
          {variant === "sweep" && (status === "sharpening" || isReady) && currentArtwork && (
            <div
              className="absolute inset-0"
              style={{
                clipPath: `inset(0 0 ${isReady ? 0 : Math.max(0, 100 - sweepPct)}% 0)`,
              }}
            >
              <img
                src={currentArtwork.dataUrl}
                alt={currentArtwork.prompt}
                draggable={false}
                className="h-full w-full object-cover"
              />
              {!isReady && (
                <div
                  className="pointer-events-none absolute right-0 left-0 h-[2px] bg-white/85 shadow-[0_0_16px_3px_rgba(255,255,255,0.65)]"
                  style={{ top: `${sweepPct}%` }}
                />
              )}
            </div>
          )}

          {/* Final crisp image for pixels, fade, wide */}
          {variant !== "sweep" && currentArtwork && (
            <img
              src={currentArtwork.dataUrl}
              alt={currentArtwork.prompt}
              draggable={false}
              className={cn(
                "absolute inset-0 h-full w-full object-cover transition-all",
                isReady
                  ? variant === "fade"
                    ? "opacity-100 [filter:blur(0)] duration-700 ease-out"
                    : "opacity-100 [filter:blur(0)] duration-200 ease-out"
                  : variant === "fade"
                    ? "opacity-0 [filter:blur(10px)] duration-300"
                    : "pointer-events-none opacity-0 duration-150",
              )}
            />
          )}

          {/* Refused / Error state overlay */}
          {isError && (
            <div
              role="alert"
              className="absolute inset-0 flex flex-col items-center justify-center bg-black/55 px-6 text-center backdrop-blur-[2px]"
            >
              <div className="mb-2.5 flex size-9 items-center justify-center rounded-full border border-red-400/25 bg-red-500/15 text-red-400">
                <ShieldAlert className="size-4" />
              </div>
              <p className="text-[13px] font-medium text-neutral-100">Generation refused</p>
              <p className="mt-1 text-[11px] leading-relaxed text-neutral-400">
                This prompt triggered a safety policy check. Rephrase and try again.
              </p>
            </div>
          )}

          {/* Hover prompt caption pill once ready */}
          {isReady && currentArtwork && (
            <div
              className={cn(
                "pointer-events-none absolute top-2.5 right-2.5 left-2.5 transition-all duration-200",
                hovered ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0",
              )}
            >
              <div className="truncate rounded-full border border-white/10 bg-black/65 px-3 py-1 text-[11px] text-neutral-200 backdrop-blur-md">
                {currentArtwork.prompt}
              </div>
            </div>
          )}

          {/* Corner status pill (bottom-left) */}
          {!isError && (
            <div
              aria-live="polite"
              className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/62 px-2.5 py-1 text-[12px] font-medium text-neutral-200 backdrop-blur-md"
            >
              <ImageIcon className="size-3.5 text-neutral-300" />
              {status === "generating" ? (
                isWide ? (
                  <span>Generating 4 variations...</span>
                ) : (
                  <>
                    <span>Generating image</span>
                    <span className="ml-0.5 font-normal text-neutral-400 tabular-nums">
                      {progress}%
                    </span>
                  </>
                )
              ) : (
                <span>Ready</span>
              )}
            </div>
          )}

          {/* Hairline progress bar hugging the bottom edge */}
          {status === "generating" && (
            <div className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2.5px] overflow-hidden bg-white/10">
              {isWide ? (
                <div
                  className={cn(
                    "beamline-image-generation-indeterminate-bar h-full rounded-full",
                    currentLook.barClass,
                  )}
                />
              ) : (
                <div
                  className={cn("h-full transition-[width] duration-100 ease-linear", currentLook.barClass)}
                  style={{ width: `${progress}%` }}
                />
              )}
            </div>
          )}
        </figure>

        {/* Centered "Generate again" button underneath the frame */}
        <button
          type="button"
          onClick={handleGenerateAgain}
          className="mt-4 cursor-pointer rounded-md px-3 py-1.5 text-[13px] font-medium text-neutral-300 transition-colors hover:bg-white/[0.06] hover:text-white active:scale-[0.98]"
        >
          {isError ? "Try again" : "Generate again"}
        </button>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        支持像素块 5×5 阶梯锐化 / 顶部扫显 / 淡入三变体、宽幅未知进度条、拒绝态与多套 Look 色调
      </p>
    </div>
  );
}
