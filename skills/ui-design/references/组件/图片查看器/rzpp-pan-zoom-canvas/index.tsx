// 来源：https://bettertyped.github.io/react-zoom-pan-pinch/?path=/docs/basic-image--docs | 许可证：MIT（BetterTyped/react-zoom-pan-pinch 仓库 LICENSE）
// 移植改动：package.json 未安装 react-zoom-pan-pinch，改用已安装的 @use-gesture/react + motion/react 近似实现 TransformWrapper / TransformComponent，并照原作 mini-map.tsx 的坐标与 SVG evenodd 遮罩算法移植 MiniMap 鹰眼窗口；提供「鹰眼定位画布」与「无限点阵自由画布」双变体，内嵌高细节建筑蓝图矢量图便于审看缩放与平移定位。

import { useState } from "react";
import { LocateFixed, Maximize2, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { MiniMap, TransformComponent, TransformWrapper } from "./pan-zoom-canvas";

type VariantKey = "minimap" | "infinite";

const VARIANTS: readonly { key: VariantKey; label: string }[] = [
  { key: "minimap", label: "边界约束 + MiniMap 鹰眼" },
  { key: "infinite", label: "无限点阵自由画布" },
];

const BLUEPRINT_IMG = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640" width="960" height="640">
    <defs>
      <pattern id="rz-grid-sm" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#38bdf8" stroke-opacity="0.12" stroke-width="0.8"/>
      </pattern>
      <pattern id="rz-grid-lg" width="100" height="100" patternUnits="userSpaceOnUse">
        <rect width="100" height="100" fill="url(#rz-grid-sm)"/>
        <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#38bdf8" stroke-opacity="0.28" stroke-width="1.2"/>
      </pattern>
    </defs>
    <rect width="960" height="640" fill="#0a192f"/>
    <rect width="960" height="640" fill="url(#rz-grid-lg)"/>
    <!-- Outer architectural shell -->
    <rect x="70" y="68" width="820" height="480" fill="#0f2544" fill-opacity="0.65" stroke="#7dd3fc" stroke-width="2.5"/>
    <!-- Rooms & walls -->
    <rect x="70" y="68" width="310" height="240" fill="none" stroke="#bae6fd" stroke-width="2"/>
    <rect x="380" y="68" width="250" height="190" fill="none" stroke="#bae6fd" stroke-width="2"/>
    <rect x="630" y="68" width="260" height="240" fill="none" stroke="#bae6fd" stroke-width="2"/>
    <rect x="70" y="308" width="240" height="240" fill="none" stroke="#bae6fd" stroke-width="2"/>
    <rect x="310" y="308" width="320" height="240" fill="none" stroke="#bae6fd" stroke-width="2"/>
    <rect x="630" y="308" width="260" height="240" fill="none" stroke="#bae6fd" stroke-width="2"/>
    <!-- Central circular atrium -->
    <circle cx="470" cy="428" r="76" fill="#0ea5e9" fill-opacity="0.12" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6 4"/>
    <circle cx="470" cy="428" r="36" fill="none" stroke="#e0f2fe" stroke-width="1.5"/>
    <!-- Door swing arcs -->
    <path d="M 380 258 A 42 42 0 0 1 422 300" fill="none" stroke="#fbbf24" stroke-width="1.5"/>
    <path d="M 630 220 A 38 38 0 0 0 668 258" fill="none" stroke="#fbbf24" stroke-width="1.5"/>
    <path d="M 310 380 A 40 40 0 0 1 350 420" fill="none" stroke="#fbbf24" stroke-width="1.5"/>
    <!-- Equipment / layout details -->
    <g stroke="#93c5fd" stroke-width="1.2" fill="#1e3a5f" fill-opacity="0.55">
      <rect x="110" y="112" width="110" height="58" rx="4"/>
      <rect x="242" y="112" width="102" height="58" rx="4"/>
      <rect x="110" y="200" width="234" height="68" rx="4"/>
      <rect x="668" y="112" width="184" height="72" rx="4"/>
      <rect x="668" y="206" width="84" height="68" rx="4"/>
      <rect x="768" y="206" width="84" height="68" rx="4"/>
      <rect x="106" y="346" width="168" height="162" rx="4"/>
      <rect x="668" y="352" width="184" height="156" rx="4"/>
    </g>
    <!-- Dimension lines -->
    <g stroke="#34d399" stroke-width="1.2" fill="#34d399" font-family="ui-monospace, monospace" font-size="13">
      <line x1="70" y1="42" x2="890" y2="42"/>
      <line x1="70" y1="34" x2="70" y2="50"/>
      <line x1="890" y1="34" x2="890" y2="50"/>
      <text x="480" y="36" text-anchor="middle">41,000 mm · TOTAL SPAN</text>
      <line x1="38" y1="68" x2="38" y2="548"/>
      <text x="30" y="314" text-anchor="middle" transform="rotate(-90 30 314)">24,000 mm · DEPTH</text>
    </g>
    <!-- Crisp labels visible when zooming in -->
    <g fill="#e0f2fe" font-family="ui-monospace, monospace" font-weight="600">
      <text x="116" y="146" font-size="14">STUDIO A-01</text>
      <text x="250" y="146" font-size="14">OPTICS LAB</text>
      <text x="116" y="240" font-size="15">ARCHIVE GALLERY · 142 m²</text>
      <text x="424" y="166" font-size="15">MAIN FOYER</text>
      <text x="424" y="186" font-size="11" fill="#7dd3fc">ELEV +0.00m · NORTH ENTRY</text>
      <text x="680" y="152" font-size="14">PRINT DARKROOM</text>
      <text x="680" y="246" font-size="12">BAY 01</text>
      <text x="780" y="246" font-size="12">BAY 02</text>
      <text x="122" y="424" font-size="14">FABRICATION</text>
      <text x="122" y="446" font-size="11" fill="#7dd3fc">CLEARANCE 4.2m</text>
      <text x="470" y="424" text-anchor="middle" font-size="14">ATRIUM</text>
      <text x="470" y="442" text-anchor="middle" font-size="11" fill="#7dd3fc">Ø 7.6m SKYLIGHT</text>
      <text x="684" y="430" font-size="14">REVIEW LOUNGE</text>
      <text x="684" y="452" font-size="11" fill="#7dd3fc">ACOUSTIC ZONE C</text>
    </g>
    <!-- Title block -->
    <rect x="70" y="566" width="820" height="44" fill="#071324" stroke="#38bdf8" stroke-opacity="0.5"/>
    <text x="90" y="593" fill="#bae6fd" font-family="ui-monospace, monospace" font-size="13" letter-spacing="1.5">DWG NO. RZPP-2026-04 · PAVILION FLOOR PLAN · SCALE 1:100</text>
    <text x="870" y="593" text-anchor="end" fill="#38bdf8" font-family="ui-monospace, monospace" font-size="12">REV 04 · APPROVED</text>
  </svg>`,
)}`;

export default function RzppPanZoomCanvasDemo() {
  const [variant, setVariant] = useState<VariantKey>("minimap");
  const isInfinite = variant === "infinite";

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="relative h-[420px] w-full max-w-[600px] overflow-hidden rounded-xl border border-border bg-[#071120] shadow-sm">
        <TransformWrapper
          key={variant}
          initialScale={0.62}
          minScale={0.45}
          maxScale={4.5}
          limitToBounds={!isInfinite}
          centerOnInit
        >
          {({ state, zoomIn, zoomOut, resetTransform, centerView }) => (
            <>
              <TransformComponent infinite={isInfinite}>
                <img
                  src={BLUEPRINT_IMG}
                  alt="Pavilion architectural floor plan blueprint"
                  width={960}
                  height={640}
                  draggable={false}
                  className="block max-w-none rounded-sm shadow-2xl"
                />
              </TransformComponent>

              {/* 顶部悬浮工具栏 */}
              <div className="absolute top-3 left-3 z-20 flex items-center gap-1 rounded-lg border border-white/15 bg-slate-950/82 p-1 text-slate-100 shadow-lg backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => zoomIn()}
                  aria-label="放大"
                  title="放大"
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-white/15"
                >
                  <ZoomIn className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => zoomOut()}
                  aria-label="缩小"
                  title="缩小"
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-white/15"
                >
                  <ZoomOut className="size-3.5" />
                </button>
                <div className="mx-0.5 h-4 w-px bg-white/15" />
                <button
                  type="button"
                  onClick={() => centerView(1)}
                  aria-label="1:1 居中"
                  title="1:1 原尺寸居中"
                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-[11px] font-medium transition-colors hover:bg-white/15"
                >
                  <LocateFixed className="size-3.5" />
                  1:1
                </button>
                <button
                  type="button"
                  onClick={() => resetTransform()}
                  aria-label="重置视图"
                  title="重置适配视图"
                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-[11px] font-medium transition-colors hover:bg-white/15"
                >
                  <RotateCcw className="size-3.5" />
                  重置
                </button>
                <div className="mx-0.5 h-4 w-px bg-white/15" />
                <span className="px-2 font-mono text-[11px] text-sky-300 tabular-nums">
                  {Math.round(state.scale * 100)}%
                </span>
              </div>

              {/* 右上角提示 */}
              <div className="pointer-events-none absolute top-3 right-3 z-20 hidden items-center gap-1.5 rounded-md border border-white/10 bg-slate-950/70 px-2.5 py-1 text-[11px] text-slate-300 backdrop-blur-sm sm:flex">
                <Maximize2 className="size-3 text-sky-400" />
                滚轮缩放 · 拖拽平移 · 双击放大
              </div>

              {/* 底部坐标状态 */}
              <div className="pointer-events-none absolute bottom-3 left-3 z-20 rounded-md border border-white/10 bg-slate-950/75 px-2 py-1 font-mono text-[10px] text-slate-300 tabular-nums backdrop-blur-sm">
                X {Math.round(state.positionX)} · Y {Math.round(state.positionY)}
              </div>

              {/* 右下角 MiniMap 鹰眼窗口 */}
              <div className="absolute right-3 bottom-3 z-20">
                <MiniMap width={156} height={104} borderColor="#38bdf8">
                  <img
                    src={BLUEPRINT_IMG}
                    alt=""
                    width={960}
                    height={640}
                    draggable={false}
                    className="block max-w-none"
                  />
                </MiniMap>
              </div>
            </>
          )}
        </TransformWrapper>
      </div>
    </div>
  );
}
