// 来源：https://magicui.design/docs/components/pixel-image（https://magicui.design/r/pixel-image.json），许可证：MIT（magicuidesign/magicui）
// 移植说明：完整保留 clip-path 网格切片错落淡入与灰度转全彩过渡；用双 rAF 确保挂载/重放时首帧从透明开始过渡，为切片 img 补齐 h-full w-full 防止非等比图留白，并内联高对比度离线 PNG 插画消除外链依赖。

import { useMemo, useState } from "react";
import { RotateCcw, Palette } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { PixelImage, type PredefinedGridKey } from "./PixelImage";

const GRIDS: readonly { key: PredefinedGridKey; label: string }[] = [
  { key: "6x4", label: "6×4 经典" },
  { key: "8x8", label: "8×8 精细" },
  { key: "8x3", label: "8×3 宽格" },
  { key: "4x6", label: "4×6 竖格" },
];

function createRetroSunsetArtwork(): string {
  if (typeof document === "undefined") return "";
  const s = 768;
  const canvas = document.createElement("canvas");
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const sky = ctx.createLinearGradient(0, 0, 0, s * 0.62);
  sky.addColorStop(0, "#120c2b");
  sky.addColorStop(0.35, "#4c1d95");
  sky.addColorStop(0.7, "#ec4899");
  sky.addColorStop(1, "#fb923c");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, s, s);

  const glow = ctx.createRadialGradient(s * 0.5, s * 0.42, 20, s * 0.5, s * 0.42, s * 0.42);
  glow.addColorStop(0, "rgba(254, 240, 138, 0.95)");
  glow.addColorStop(0.45, "rgba(251, 146, 60, 0.45)");
  glow.addColorStop(1, "rgba(236, 72, 153, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, s, s);

  const sun = ctx.createLinearGradient(0, s * 0.22, 0, s * 0.56);
  sun.addColorStop(0, "#fef08a");
  sun.addColorStop(0.55, "#f97316");
  sun.addColorStop(1, "#e11d48");
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(s * 0.5, s * 0.42, s * 0.19, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(18, 12, 43, 0.72)";
  for (let i = 0; i < 6; i++) {
    const y = s * 0.43 + i * 20;
    ctx.fillRect(s * 0.28, y, s * 0.44, 4 + i * 1.4);
  }

  ctx.fillStyle = "#1e1b4b";
  ctx.beginPath();
  ctx.moveTo(0, s * 0.64);
  ctx.lineTo(s * 0.17, s * 0.44);
  ctx.lineTo(s * 0.34, s * 0.58);
  ctx.lineTo(s * 0.52, s * 0.48);
  ctx.lineTo(s * 0.72, s * 0.39);
  ctx.lineTo(s * 0.9, s * 0.54);
  ctx.lineTo(s, s * 0.49);
  ctx.lineTo(s, s);
  ctx.lineTo(0, s);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#312e81";
  ctx.beginPath();
  ctx.moveTo(s * 0.72, s * 0.39);
  ctx.lineTo(s * 0.83, s * 0.56);
  ctx.lineTo(s * 0.64, s * 0.59);
  ctx.closePath();
  ctx.fill();

  const sea = ctx.createLinearGradient(0, s * 0.62, 0, s);
  sea.addColorStop(0, "#0f172a");
  sea.addColorStop(0.45, "#0d9488");
  sea.addColorStop(1, "#042f2e");
  ctx.fillStyle = sea;
  ctx.fillRect(0, s * 0.62, s, s * 0.38);

  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const w = s * (0.38 - t * 0.24);
    const y = s * 0.64 + i * 15;
    ctx.fillStyle = i % 2 === 0 ? "rgba(253, 224, 71, 0.78)" : "rgba(244, 114, 182, 0.62)";
    ctx.fillRect(s * 0.5 - w / 2, y, w, 4.5);
  }

  ctx.fillStyle = "rgba(255,255,255,0.85)";
  const stars = [
    [95, 78, 2.5], [160, 130, 1.8], [240, 62, 2.2], [530, 84, 2.4],
    [618, 136, 2], [682, 68, 2.6], [390, 48, 1.8], [130, 210, 1.6], [645, 220, 1.8],
  ];
  for (const [x, y, r] of stars) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas.toDataURL("image/png");
}

export default function MagicUiPixelImageDemo() {
  const [grid, setGrid] = useState<PredefinedGridKey>("6x4");
  const [grayscaleAnimation, setGrayscaleAnimation] = useState(true);
  const [replayKey, setReplayKey] = useState(0);

  const artworkSrc = useMemo(() => createRetroSunsetArtwork(), []);

  const handleGridChange = (next: PredefinedGridKey) => {
    setGrid(next);
    setReplayKey((k) => k + 1);
  };

  const handleToggleGrayscale = () => {
    setGrayscaleAnimation((v) => !v);
    setReplayKey((k) => k + 1);
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs items={GRIDS} value={grid} onChange={handleGridChange} />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggleGrayscale}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <Palette className="h-3.5 w-3.5" />
            {grayscaleAnimation ? "灰度→全彩" : "直接全彩"}
          </button>
          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            重放显影
          </button>
        </div>
      </div>

      <div className="flex items-center justify-center py-1">
        <PixelImage
          key={`${grid}-${grayscaleAnimation ? "gs" : "color"}-${replayKey}`}
          src={artworkSrc}
          grid={grid}
          grayscaleAnimation={grayscaleAnimation}
        />
      </div>
    </div>
  );
}
