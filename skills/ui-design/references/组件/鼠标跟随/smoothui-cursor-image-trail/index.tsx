// 来源: https://smoothui.dev/docs/components/cursor-image-trail | 许可证: MIT（https://github.com/educlopez/smoothui/blob/main/LICENSE）
// 移植说明: 原样保留 CursorImageTrail.tsx 的对象池复用、距离步长触发与速度比例缩放逻辑；演示相片使用内联 SVG data URI 艺术卡片确保单文件离线零外链破图，并用 VariantTabs 切换步长与尺寸预设。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import CursorImageTrail, { type CursorTrailImage } from "./CursorImageTrail";

function svgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const TRAIL_IMAGES: CursorTrailImage[] = [
  {
    alt: "Twilight Arch",
    src: svgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="55%" stop-color="#c026d3"/><stop offset="100%" stop-color="#fb923c"/></linearGradient></defs><rect width="240" height="240" fill="url(#g1)"/><circle cx="150" cy="86" r="40" fill="#fef3c7" opacity="0.92"/><path d="M0 165 Q80 120 150 155 T240 140 L240 240 L0 240 Z" fill="#0f172a" opacity="0.72"/><text x="18" y="218" fill="#ffffff" font-family="ui-monospace,monospace" font-size="13" opacity="0.85">01 / DUSK</text></svg>`
    ),
  },
  {
    alt: "Bauhaus Circle",
    src: svgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" fill="#f5efe6"/><circle cx="120" cy="112" r="64" fill="#dc2626"/><rect x="34" y="138" width="172" height="28" fill="#18181b"/><circle cx="84" cy="82" r="24" fill="#facc15"/><text x="18" y="218" fill="#18181b" font-family="ui-monospace,monospace" font-size="13">02 / FORM</text></svg>`
    ),
  },
  {
    alt: "Alpine Mist",
    src: svgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><defs><linearGradient id="g3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0ea5e9"/><stop offset="60%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#ecfeff"/></linearGradient></defs><rect width="240" height="240" fill="url(#g3)"/><polygon points="0,190 82,92 162,190" fill="#0f172a" opacity="0.82"/><polygon points="94,195 166,108 240,195" fill="#1e3a8a" opacity="0.72"/><rect y="182" width="240" height="58" fill="#0f172a"/><text x="18" y="218" fill="#e0f2fe" font-family="ui-monospace,monospace" font-size="13">03 / PEAK</text></svg>`
    ),
  },
  {
    alt: "Emerald Grid",
    src: svgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><defs><linearGradient id="g4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#064e3b"/><stop offset="100%" stop-color="#10b981"/></linearGradient></defs><rect width="240" height="240" fill="url(#g4)"/><g stroke="#a7f3d0" stroke-opacity="0.35" stroke-width="1.5"><line x1="0" y1="60" x2="240" y2="60"/><line x1="0" y1="120" x2="240" y2="120"/><line x1="0" y1="180" x2="240" y2="180"/><line x1="60" y1="0" x2="60" y2="240"/><line x1="120" y1="0" x2="120" y2="240"/><line x1="180" y1="0" x2="180" y2="240"/></g><circle cx="120" cy="116" r="46" fill="#ecfdf5" opacity="0.9"/><text x="18" y="218" fill="#ecfdf5" font-family="ui-monospace,monospace" font-size="13">04 / MESH</text></svg>`
    ),
  },
  {
    alt: "Terracotta Studio",
    src: svgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" fill="#fde6d2"/><path d="M52 192 V96 A68 68 0 0 1 188 96 V192 Z" fill="#c2410c"/><circle cx="120" cy="108" r="26" fill="#fff7ed"/><text x="18" y="218" fill="#7c2d12" font-family="ui-monospace,monospace" font-size="13">05 / ARCH</text></svg>`
    ),
  },
  {
    alt: "Cobalt Wave",
    src: svgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><defs><linearGradient id="g6" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1d4ed8"/><stop offset="100%" stop-color="#7c3aed"/></linearGradient></defs><rect width="240" height="240" fill="url(#g6)"/><path d="M0 100 C60 60, 120 140, 180 100 C210 80, 225 90, 240 100 L240 240 L0 240 Z" fill="#38bdf8" opacity="0.55"/><path d="M0 144 C70 110, 130 175, 240 132 L240 240 L0 240 Z" fill="#0f172a" opacity="0.65"/><text x="18" y="218" fill="#e0e7ff" font-family="ui-monospace,monospace" font-size="13">06 / TIDE</text></svg>`
    ),
  },
  {
    alt: "Solar Flare",
    src: svgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><defs><radialGradient id="g7" cx="50%" cy="45%" r="60%"><stop offset="0%" stop-color="#fef08a"/><stop offset="48%" stop-color="#f97316"/><stop offset="100%" stop-color="#431407"/></radialGradient></defs><rect width="240" height="240" fill="url(#g7)"/><circle cx="120" cy="108" r="52" fill="none" stroke="#fffbeb" stroke-width="2" opacity="0.65"/><circle cx="120" cy="108" r="24" fill="#fffbeb" opacity="0.9"/><text x="18" y="218" fill="#ffedd5" font-family="ui-monospace,monospace" font-size="13">07 / NOVA</text></svg>`
    ),
  },
  {
    alt: "Obsidian Monolith",
    src: svgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" fill="#111113"/><rect x="74" y="34" width="92" height="148" rx="10" fill="#27272a" stroke="#52525b" stroke-width="2"/><circle cx="120" cy="108" r="22" fill="#e4e4e7"/><text x="18" y="218" fill="#a1a1aa" font-family="ui-monospace,monospace" font-size="13">08 / MONO</text></svg>`
    ),
  },
];

const VARIANTS = [
  { key: "default", label: "标准画廊" },
  { key: "dense", label: "密集连拍" },
  { key: "editorial", label: "大幅海报" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const PRESETS: Record<
  Variant,
  { distance: number; imageSize: number; lifetime: number; poolSize: number; rotate: number }
> = {
  default: { distance: 72, imageSize: 108, lifetime: 950, poolSize: 12, rotate: 14 },
  dense: { distance: 42, imageSize: 88, lifetime: 1100, poolSize: 16, rotate: 20 },
  editorial: { distance: 105, imageSize: 136, lifetime: 1000, poolSize: 10, rotate: 8 },
};

export default function SmoothUICursorImageTrailDemo() {
  const [variant, setVariant] = useState<Variant>("default");
  const cfg = PRESETS[variant];

  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <span className="text-xs text-neutral-500 dark:text-neutral-400">
          每滑动 {cfg.distance}px 弹出一张倾斜卡片，速度越快缩放越大
        </span>
      </div>

      <CursorImageTrail
        key={variant}
        images={TRAIL_IMAGES}
        distance={cfg.distance}
        imageSize={cfg.imageSize}
        lifetime={cfg.lifetime}
        poolSize={cfg.poolSize}
        rotate={cfg.rotate}
        className="flex h-[340px] w-full flex-col items-center justify-center rounded-2xl border border-border bg-background shadow-sm"
      >
        <div className="pointer-events-none select-none px-6 text-center">
          <p className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
            Cursor Image Trail
          </p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
            在画布内滑动光标
          </p>
          <p className="mt-1.5 text-xs text-muted-foreground">
            沿轨迹依次绽放 8 张倾斜画廊卡片，停下后柔和淡出回收
          </p>
        </div>
      </CursorImageTrail>
    </div>
  );
}
