// 来源：https://www.kibo-ui.com/components/image-zoom | 许可证：MIT（shadcnblocks/kibo 封装层；底层依赖 react-medium-image-zoom 为 BSD-3-Clause）
// 移植改动：package.json 未安装 react-medium-image-zoom，在 rmiz-zoom.tsx 内以轻量 FLIP 原地展开遮罩近似实现（保留 Kibo UI 原版 data-rmiz-* Tailwind 覆盖类、毛玻璃遮罩、自定义 backdropClassName、滚动/Esc/点击缩回与受控模式），并将弹窗收敛在卡片框内避免 fixed 遮挡整页；内嵌高分辨率矢量配图保证离线单文件可用。

import { useRef, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { ImageZoom } from "./image-zoom";

type VariantKey = "default" | "backdrop" | "controlled";

const VARIANTS: readonly { key: VariantKey; label: string }[] = [
  { key: "default", label: "默认毛玻璃遮罩" },
  { key: "backdrop", label: "暗色定制遮罩" },
  { key: "controlled", label: "受控 isZoomed" },
];

const EDITORIAL_PHOTO = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" width="1200" height="720">
    <defs>
      <linearGradient id="kz-sky" x1="0" y1="0" x2="0.15" y2="1">
        <stop offset="0%" stop-color="#182747"/>
        <stop offset="48%" stop-color="#3a5ba0"/>
        <stop offset="78%" stop-color="#e59866"/>
        <stop offset="100%" stop-color="#f9e79f"/>
      </linearGradient>
      <linearGradient id="kz-hill1" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2b3a55"/>
        <stop offset="100%" stop-color="#111827"/>
      </linearGradient>
      <linearGradient id="kz-hill2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#475569"/>
        <stop offset="100%" stop-color="#1e293b"/>
      </linearGradient>
      <linearGradient id="kz-water" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#334155"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="720" fill="url(#kz-sky)"/>
    <circle cx="880" cy="210" r="68" fill="#fef3c7" opacity="0.92"/>
    <circle cx="880" cy="210" r="130" fill="#fde68a" opacity="0.22"/>
    <path d="M0 445 L170 285 L340 375 L560 220 L765 360 L960 270 L1200 355 L1200 500 L0 500 Z" fill="url(#kz-hill2)"/>
    <path d="M560 220 L628 296 L582 288 L560 315 L534 282 L505 298 Z" fill="#f8fafc" opacity="0.72"/>
    <path d="M0 495 L235 365 L455 445 L695 340 L945 435 L1200 380 L1200 520 L0 520 Z" fill="url(#kz-hill1)"/>
    <rect y="505" width="1200" height="215" fill="url(#kz-water)"/>
    <ellipse cx="880" cy="575" rx="180" ry="14" fill="#fde68a" opacity="0.28"/>
    <ellipse cx="880" cy="612" rx="115" ry="7" fill="#fef3c7" opacity="0.2"/>
    <g stroke="#e2e8f0" stroke-opacity="0.25" stroke-width="1">
      <line x1="60" y1="60" x2="180" y2="60"/>
      <line x1="60" y1="60" x2="60" y2="120"/>
      <line x1="1140" y1="660" x2="1020" y2="660"/>
      <line x1="1140" y1="660" x2="1140" y2="600"/>
    </g>
    <text x="76" y="92" fill="#f8fafc" fill-opacity="0.78" font-family="ui-monospace, SFMono-Regular, monospace" font-size="18" letter-spacing="2">PLATE 04 · ALPINE TWILIGHT · 35MM F/2.8</text>
    <text x="76" y="662" fill="#cbd5e1" fill-opacity="0.65" font-family="ui-monospace, SFMono-Regular, monospace" font-size="15">46.5422° N, 7.9821° E · ISO 100 · 1/250s</text>
  </svg>`,
)}`;

export default function KiboImageZoomDemo() {
  const [variant, setVariant] = useState<VariantKey>("default");
  const [controlledZoom, setControlledZoom] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);

  const handleVariantChange = (next: VariantKey) => {
    setControlledZoom(false);
    setVariant(next);
  };

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex w-full max-w-[560px] flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={handleVariantChange} />
        {variant === "controlled" && (
          <button
            type="button"
            onClick={() => setControlledZoom((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent"
          >
            {controlledZoom ? (
              <>
                <Minimize2 className="size-3.5" />
                外部控制：缩回
              </>
            ) : (
              <>
                <Maximize2 className="size-3.5" />
                外部控制：放大
              </>
            )}
          </button>
        )}
      </div>

      {/* 卡片内限定舞台，确保 Medium 风格放大遮罩收敛在演示框内 */}
      <div
        ref={frameRef}
        className="relative h-[430px] w-full max-w-[560px] overflow-hidden rounded-xl border border-border bg-background shadow-sm"
      >
        <article
          data-kibo-scroll-host=""
          className="h-full overflow-y-auto px-6 py-5 text-sm leading-relaxed text-foreground"
        >
          <p className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
            Field Notes · Editorial Inline Zoom
          </p>
          <h3 className="mt-1 text-base font-semibold tracking-tight">
            高海拔黄昏光线的色彩过渡与细节记录
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            点击下方配图即可原地平滑放大并虚化背景；再次点击、点击右上角关闭钮、按 Esc 或轻滚本文即可无缝缩回段落原位。
          </p>

          <figure className="my-4">
            <ImageZoom
              key={variant}
              portalContainerRef={frameRef}
              zoomMargin={24}
              isZoomed={variant === "controlled" ? controlledZoom : undefined}
              onZoomChange={variant === "controlled" ? setControlledZoom : undefined}
              backdropClassName={
                variant === "backdrop"
                  ? cn(
                      '[&_[data-rmiz-modal-overlay="visible"]]:bg-neutral-950/88',
                      '[&_[data-rmiz-modal-overlay="visible"]]:backdrop-blur-sm',
                    )
                  : undefined
              }
            >
              <img
                src={EDITORIAL_PHOTO}
                alt="Alpine twilight landscape plate"
                className="mx-auto aspect-[5/3] w-[72%] rounded-lg border border-border/60 object-cover shadow-xs"
              />
            </ImageZoom>
            <figcaption className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
              <span>图 1：点击图片原地放大查看焦平面与经纬度标尺</span>
              <span className="font-mono">
                {variant === "backdrop"
                  ? "backdrop: dark/88"
                  : variant === "controlled"
                    ? `isZoomed: ${controlledZoom ? "true" : "false"}`
                    : "backdrop: blur-md"}
              </span>
            </figcaption>
          </figure>

          <p className="text-xs leading-relaxed text-muted-foreground">
            Medium 风格查看器不引入多余的工具栏或缩略图条，让图文阅读流保持连贯：只有在读者主动点击配图时才进入沉浸审看，任何轻微滚动都会自然退回原文。
          </p>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            通过传入 <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px]">backdropClassName</code>{" "}
            可覆盖遮罩透明度与模糊半径，或在受控模式下绑定 <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px]">isZoomed</code> 与{" "}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px]">onZoomChange</code> 与外部控件联动。
          </p>
        </article>
      </div>
    </div>
  );
}
