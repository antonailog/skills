// 来源：https://cojeev.com/ui/docs/image-masking/（https://cojeev.com/ui/r/image-masking.json），许可证：MIT（luv-jeri/cojeev-ui）
// 移植说明：完整移植 12 套原创数学剪影轮廓（signatureShapePaths），支持 CSS mask 与 SVG clip-path 双渲染模式及静止态切换；CSS 变量与类名前缀化防全局污染，内置高质感离线插画。

import { useMemo, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { ImageMasking } from "./image-masking";
import { signatureShapePaths, type SignatureShapeName } from "./signature-shapes";

type MaskMode = "mask" | "clip" | "still";

const MODE_TABS: readonly { key: MaskMode; label: string }[] = [
  { key: "mask", label: "CSS Mask" },
  { key: "clip", label: "SVG Clip-Path" },
  { key: "still", label: "静止态（无悬停缩放）" },
];

const SHAPE_OPTIONS: readonly { key: SignatureShapeName; label: string }[] = [
  { key: "clover-soft", label: "四叶草" },
  { key: "daisy-12", label: "十二瓣雏菊" },
  { key: "petal-7", label: "七瓣花" },
  { key: "aster-9", label: "九芒紫苑" },
  { key: "sunburst-24", label: "太阳星芒" },
  { key: "cloud-3", label: "三叶云" },
  { key: "pebble-soft", label: "鹅卵石" },
  { key: "pebble-tall", label: "竖石" },
  { key: "ribbon-soft", label: "柔带" },
  { key: "scalloped-square", label: "扇贝方" },
  { key: "cushion", label: "软垫" },
  { key: "seed-wing", label: "翅果" },
];

function createBotanicalArtwork(): string {
  if (typeof document === "undefined") return "";
  const size = 840;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Warm Mediterranean terracotta & golden hour backdrop
  const bg = ctx.createLinearGradient(0, 0, size, size);
  bg.addColorStop(0, "#fef3c7");
  bg.addColorStop(0.38, "#f59e0b");
  bg.addColorStop(0.72, "#c2410c");
  bg.addColorStop(1, "#431407");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Sunlit ceramic arch
  const arch = ctx.createLinearGradient(size * 0.15, size * 0.12, size * 0.85, size * 0.88);
  arch.addColorStop(0, "#fffbeb");
  arch.addColorStop(0.55, "#fde68a");
  arch.addColorStop(1, "#d97706");
  ctx.fillStyle = arch;
  ctx.beginPath();
  ctx.arc(size * 0.5, size * 0.44, size * 0.3, Math.PI, 0, false);
  ctx.lineTo(size * 0.8, size * 0.88);
  ctx.lineTo(size * 0.2, size * 0.88);
  ctx.closePath();
  ctx.fill();

  // Deep sage & olive botanical foliage silhouettes
  ctx.fillStyle = "#365314";
  const leaves: [number, number, number, number, number][] = [
    [size * 0.36, size * 0.64, 110, 44, -0.65],
    [size * 0.62, size * 0.62, 118, 46, 0.55],
    [size * 0.5, size * 0.46, 130, 52, -1.55],
    [size * 0.32, size * 0.48, 95, 38, -1.05],
    [size * 0.68, size * 0.47, 98, 40, 1.05],
  ];
  for (const [cx, cy, rx, ry, rot] of leaves) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Highlighted pastel rose / cream ceramic vessel in center
  const vase = ctx.createRadialGradient(size * 0.45, size * 0.56, 18, size * 0.5, size * 0.64, 155);
  vase.addColorStop(0, "#fdf2f8");
  vase.addColorStop(0.45, "#f0a4cc");
  vase.addColorStop(0.85, "#9d174d");
  vase.addColorStop(1, "#500724");
  ctx.fillStyle = vase;
  ctx.beginPath();
  ctx.arc(size * 0.5, size * 0.64, 132, 0, Math.PI * 2);
  ctx.fill();

  // Soft sunlit orb floating top-right
  const orb = ctx.createRadialGradient(size * 0.66, size * 0.25, 8, size * 0.68, size * 0.28, 72);
  orb.addColorStop(0, "#ffffff");
  orb.addColorStop(0.55, "#95bae8");
  orb.addColorStop(1, "#1e3a8a");
  ctx.fillStyle = orb;
  ctx.beginPath();
  ctx.arc(size * 0.68, size * 0.28, 66, 0, Math.PI * 2);
  ctx.fill();

  return canvas.toDataURL("image/png");
}

export default function CojeevImageMaskingDemo() {
  const [mode, setMode] = useState<MaskMode>("mask");
  const [shape, setShape] = useState<SignatureShapeName>("clover-soft");

  const imageSrc = useMemo(() => createBotanicalArtwork(), []);
  const activeShapeLabel = SHAPE_OPTIONS.find((item) => item.key === shape)?.label ?? shape;

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs items={MODE_TABS} value={mode} onChange={setMode} />
      </div>

      <div className="flex w-full justify-center py-1">
        <ImageMasking
          src={imageSrc}
          alt={`Cojeev ${shape} masked image`}
          shape={shape}
          method={mode === "clip" ? "clip" : "mask"}
          still={mode === "still"}
          caption={
            <span>
              当前轮廓：<strong className="font-medium text-foreground">{activeShapeLabel}</strong>
              （{shape}） · {mode === "clip" ? "SVG clipPath" : "CSS mask-image"}
              {mode === "still" ? " · 静止态" : " · 悬停微放大"}
            </span>
          }
        />
      </div>

      <div className="flex w-full max-w-[540px] flex-wrap justify-center gap-1.5">
        {SHAPE_OPTIONS.map((item) => {
          const selected = item.key === shape;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setShape(item.key)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                selected
                  ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900"
                  : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800",
              )}
            >
              <svg viewBox="0 0 100 100" className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true">
                <path d={signatureShapePaths[item.key]} />
              </svg>
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
