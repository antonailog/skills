// 来源：https://magicui.design/docs/components/lens | 许可证：MIT（magicuidesign/magicui 仓库 LICENSE.md）
// 移植改动：零改动保留原作 132 行 Lens 组件（lens.tsx）；演示复刻 Magic UI 官方卡片布局，用 VariantTabs 提供「悬停跟随」「默认焦点停驻」「静态坐标聚焦」三种官方模式，并采用内嵌高细节晨曦山谷风景矢量图保证离线单文件可用。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Lens } from "./lens";

type VariantKey = "hover" | "defaultPos" | "static";

const VARIANTS: readonly { key: VariantKey; label: string }[] = [
  { key: "hover", label: "悬停跟随放大" },
  { key: "defaultPos", label: "默认焦点停驻" },
  { key: "static", label: "静态固定坐标" },
];

const STATIC_POINTS = [
  { label: "晨光峰顶", x: 165, y: 112 },
  { label: "湖心倒影", x: 255, y: 196 },
  { label: "林间木屋", x: 96, y: 178 },
] as const;

const MOUNTAIN_HERO = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
    <defs>
      <linearGradient id="ml-sky" x1="0" y1="0" x2="0.1" y2="1">
        <stop offset="0%" stop-color="#0c1445"/>
        <stop offset="38%" stop-color="#2b3a80"/>
        <stop offset="70%" stop-color="#d97757"/>
        <stop offset="100%" stop-color="#fde68a"/>
      </linearGradient>
      <radialGradient id="ml-sun" cx="62%" cy="46%" r="32%">
        <stop offset="0%" stop-color="#fffbeb" stop-opacity="0.95"/>
        <stop offset="45%" stop-color="#fbbf24" stop-opacity="0.4"/>
        <stop offset="100%" stop-color="#fbbf24" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="ml-far" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3b4d7c"/>
        <stop offset="100%" stop-color="#1e293b"/>
      </linearGradient>
      <linearGradient id="ml-mid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1e293b"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
      <linearGradient id="ml-lake" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#334155"/>
        <stop offset="100%" stop-color="#090d16"/>
      </linearGradient>
    </defs>
    <rect width="800" height="500" fill="url(#ml-sky)"/>
    <rect width="800" height="500" fill="url(#ml-sun)"/>
    <!-- Crisp stars -->
    <g fill="#ffffff" opacity="0.75">
      <circle cx="96" cy="64" r="1.5"/>
      <circle cx="188" cy="48" r="1.2"/>
      <circle cx="312" cy="72" r="1.8"/>
      <circle cx="640" cy="54" r="1.4"/>
      <circle cx="718" cy="96" r="1.6"/>
    </g>
    <!-- Sun disc -->
    <circle cx="496" cy="228" r="34" fill="#fffbeb" opacity="0.95"/>
    <!-- Far snow-capped range -->
    <path d="M0 306 L110 198 L215 262 L352 138 L470 245 L610 166 L728 238 L800 202 L800 340 L0 340 Z" fill="url(#ml-far)"/>
    <path d="M352 138 L398 192 L366 184 L350 208 L332 182 L308 196 Z" fill="#fef3c7" opacity="0.88"/>
    <path d="M610 166 L645 204 L622 198 L608 214 L592 194 Z" fill="#fde68a" opacity="0.72"/>
    <!-- Mid ridge with cabin detail -->
    <path d="M0 348 L142 268 L290 326 L444 274 L632 332 L800 282 L800 370 L0 370 Z" fill="url(#ml-mid)"/>
    <!-- Tiny pine trees & glowing cabin on left ridge -->
    <g fill="#0b1220">
      <polygon points="122,316 130,290 138,316"/>
      <polygon points="136,318 145,286 154,318"/>
      <polygon points="196,326 205,296 214,326"/>
      <polygon points="212,330 220,304 228,330"/>
    </g>
    <g transform="translate(158, 294)">
      <polygon points="0,12 16,0 32,12" fill="#7c2d12"/>
      <rect x="4" y="12" width="24" height="16" fill="#451a03"/>
      <rect x="10" y="16" width="6" height="6" fill="#fde047"/>
      <rect x="20" y="16" width="5" height="12" fill="#f59e0b"/>
    </g>
    <!-- Lake & shimmer reflections -->
    <rect y="362" width="800" height="138" fill="url(#ml-lake)"/>
    <ellipse cx="496" cy="396" rx="110" ry="9" fill="#fde68a" opacity="0.45"/>
    <ellipse cx="496" cy="422" rx="76" ry="5" fill="#fbbf24" opacity="0.32"/>
    <ellipse cx="496" cy="446" rx="46" ry="3.5" fill="#fef3c7" opacity="0.25"/>
    <text x="28" y="476" fill="#cbd5e1" fill-opacity="0.72" font-family="ui-monospace, monospace" font-size="12" letter-spacing="1.8">MAGIC UI LENS · RADIAL MASK ZOOM · 2.0×</text>
  </svg>`,
)}`;

export default function MagicUiLensDemo() {
  const [variant, setVariant] = useState<VariantKey>("hover");
  const [pointIdx, setPointIdx] = useState(0);
  const [zoomFactor, setZoomFactor] = useState(2);

  const staticPoint = STATIC_POINTS[pointIdx];

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="w-full max-w-[400px] rounded-2xl border border-border bg-card p-3 text-card-foreground shadow-sm">
        <Lens
          key={`${variant}-${zoomFactor}`}
          zoomFactor={zoomFactor}
          lensSize={150}
          isStatic={variant === "static"}
          position={variant === "static" ? { x: staticPoint.x, y: staticPoint.y } : undefined}
          defaultPosition={variant === "defaultPos" ? { x: 185, y: 112 } : undefined}
          ariaLabel="Zoom Area"
        >
          <img
            src={MOUNTAIN_HERO}
            alt="Alpine sunrise landscape with mountain cabin"
            width={500}
            height={312}
            draggable={false}
            className="block aspect-[16/10] w-full object-cover select-none"
          />
        </Lens>

        <div className="px-1.5 pt-3.5 pb-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold tracking-tight">Gold Hour Over the Ridge</h3>
            <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
              {zoomFactor.toFixed(1)}×
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {variant === "hover" && "将鼠标移入画面任意区域即可展开圆形径向遮罩放大镜，按 Esc 可快速收起。"}
            {variant === "defaultPos" && "初始默认停驻在雪峰焦点（defaultPosition），鼠标移入后无缝接管跟随。"}
            {variant === "static" && "静态固定坐标模式（isStatic），点击下方预设坐标切换放大锚点。"}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
            {variant === "static" ? (
              <div className="flex flex-wrap gap-1.5">
                {STATIC_POINTS.map((pt, i) => (
                  <button
                    key={pt.label}
                    type="button"
                    onClick={() => setPointIdx(i)}
                    className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      i === pointIdx
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground hover:bg-accent"
                    }`}
                  >
                    {pt.label}
                  </button>
                ))}
              </div>
            ) : (
              <span className="text-[11px] text-muted-foreground">放大倍率</span>
            )}

            <div className="flex items-center gap-1">
              {[1.5, 2, 2.5].map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setZoomFactor(z)}
                  className={`cursor-pointer rounded-md px-2 py-1 font-mono text-[11px] transition-colors ${
                    zoomFactor === z
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-secondary-foreground hover:bg-accent"
                  }`}
                >
                  {z}×
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
