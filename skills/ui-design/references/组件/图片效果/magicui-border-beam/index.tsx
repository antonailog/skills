// 来源：https://magicui.design/docs/components/border-beam（https://magicui.design/r/border-beam.json），许可证：MIT（magicuidesign/magicui）
// 移植说明：原样保留 BorderBeam 核心组件，套用于圆角单图画框演示单束巡航、双束反向对流、翡翠疾速流光与宽幅慢扫四种状态，内置高对比度离线视觉作品图。

import { useMemo, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { BorderBeam } from "./border-beam";

type BeamVariant = "single" | "dual" | "neon" | "wide";

const VARIANTS: readonly { key: BeamVariant; label: string }[] = [
  { key: "single", label: "单束巡航" },
  { key: "dual", label: "双束反向对流" },
  { key: "neon", label: "疾速霓虹" },
  { key: "wide", label: "宽幅描边" },
];

function createAlpineShowcaseArtwork(): string {
  if (typeof document === "undefined") return "";
  const w = 960;
  const h = 600;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Deep twilight sky
  const sky = ctx.createLinearGradient(0, 0, w, h);
  sky.addColorStop(0, "#090717");
  sky.addColorStop(0.45, "#1e1b4b");
  sky.addColorStop(0.8, "#4c1d95");
  sky.addColorStop(1, "#0f172a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Glowing aurora band
  const aurora = ctx.createRadialGradient(w * 0.56, h * 0.34, 24, w * 0.56, h * 0.34, 340);
  aurora.addColorStop(0, "rgba(251, 191, 36, 0.55)");
  aurora.addColorStop(0.35, "rgba(192, 132, 252, 0.42)");
  aurora.addColorStop(0.72, "rgba(56, 189, 248, 0.18)");
  aurora.addColorStop(1, "rgba(15, 23, 42, 0)");
  ctx.fillStyle = aurora;
  ctx.fillRect(0, 0, w, h);

  // Distant mountain ridge
  ctx.fillStyle = "#1e1b4b";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.72);
  ctx.lineTo(w * 0.18, h * 0.48);
  ctx.lineTo(w * 0.36, h * 0.62);
  ctx.lineTo(w * 0.58, h * 0.36);
  ctx.lineTo(w * 0.78, h * 0.56);
  ctx.lineTo(w, h * 0.42);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Foreground dramatic peak with rim light
  const ridgeGrad = ctx.createLinearGradient(0, h * 0.46, 0, h);
  ridgeGrad.addColorStop(0, "#312e81");
  ridgeGrad.addColorStop(0.5, "#111827");
  ridgeGrad.addColorStop(1, "#030712");
  ctx.fillStyle = ridgeGrad;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.84);
  ctx.lineTo(w * 0.28, h * 0.54);
  ctx.lineTo(w * 0.52, h * 0.76);
  ctx.lineTo(w * 0.8, h * 0.5);
  ctx.lineTo(w, h * 0.7);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Subtle starfield
  ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
  const stars: [number, number, number][] = [
    [120, 90, 2],
    [240, 140, 1.5],
    [350, 72, 2.2],
    [490, 118, 1.5],
    [680, 86, 2.4],
    [820, 134, 1.8],
    [760, 210, 1.4],
    [180, 220, 1.4],
    [605, 165, 1.8],
  ];
  for (const [sx, sy, sr] of stars) {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Luminous crescent moon
  ctx.fillStyle = "#fef3c7";
  ctx.beginPath();
  ctx.arc(w * 0.24, h * 0.26, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#141030";
  ctx.beginPath();
  ctx.arc(w * 0.252, h * 0.248, 24, 0, Math.PI * 2);
  ctx.fill();

  return canvas.toDataURL("image/png");
}

export default function MagicUiBorderBeamDemo() {
  const [variant, setVariant] = useState<BeamVariant>("single");
  const imageSrc = useMemo(() => createAlpineShowcaseArtwork(), []);

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      </div>

      <div className="relative w-full max-w-[500px] overflow-hidden rounded-2xl border border-neutral-200/80 bg-neutral-950 p-1.5 shadow-xl dark:border-neutral-800">
        <div className="relative overflow-hidden rounded-[12px]">
          <img
            src={imageSrc}
            alt="Twilight mountain ridge under glowing sky"
            className="block aspect-[16/10] w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/80 via-black/30 to-transparent px-4 py-3.5 text-white">
            <div>
              <p className="text-[11px] font-medium tracking-wider text-white/70 uppercase">
                Magic UI · Border Beam
              </p>
              <p className="text-sm font-semibold">Aurora Ridge Showcase</p>
            </div>
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-mono text-[11px] text-white/90 backdrop-blur-xs">
              {variant === "single"
                ? "1 BEAM · 6s"
                : variant === "dual"
                  ? "2 BEAMS · REVERSE"
                  : variant === "neon"
                    ? "NEON · 3.5s"
                    : "3PX · 9s"}
            </span>
          </div>
        </div>

        {variant === "single" && (
          <BorderBeam
            size={140}
            duration={6}
            borderWidth={2}
            colorFrom="#ffaa40"
            colorTo="#9c40ff"
          />
        )}

        {variant === "dual" && (
          <>
            <BorderBeam
              size={150}
              duration={6}
              borderWidth={2}
              colorFrom="#38bdf8"
              colorTo="#818cf8"
            />
            <BorderBeam
              size={150}
              duration={6}
              delay={3}
              reverse
              borderWidth={2}
              colorFrom="#fb7185"
              colorTo="#fbbf24"
            />
          </>
        )}

        {variant === "neon" && (
          <BorderBeam
            size={170}
            duration={3.5}
            borderWidth={2.5}
            colorFrom="#34d399"
            colorTo="#22d3ee"
          />
        )}

        {variant === "wide" && (
          <BorderBeam
            size={240}
            duration={9}
            borderWidth={3}
            colorFrom="#f43f5e"
            colorTo="#f59e0b"
          />
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        基于 CSS <code className="font-mono text-foreground">offset-path: rect()</code> 与{" "}
        <code className="font-mono text-foreground">mask-intersect</code> 精确贴合任意圆角画框描边
      </p>
    </div>
  );
}
