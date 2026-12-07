// 来源：https://design.helpmarq.com/components/compare-crack-seam (nikolas-sapa/ns-ui) | 许可证：MIT
// 移植改动：完整保留 Poisson-disc Voronoi 裂缝算法、阻尼弹簧 rAF 渲染循环、高速拖拽分叉微裂纹生长/愈合与释放高光扫过；扩展 parseColor 以兼容 Tailwind v4 的 oklch() --foreground 变量，自定义主题变量加 nccs- 前缀并用 bg-(--变量) 语法；补充预设参数切换与一键快扫裂纹演示按钮。

import { useRef, useState } from "react";
import { Zap } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { CrackCompare, type CrackCompareHandle } from "./crack-compare";

type PresetKey = "default" | "sharp" | "sensitive";

const PRESETS: readonly {
  key: PresetKey;
  label: string;
  seedCount: number;
  jag: number;
  spawnVelocity: number;
}[] = [
  { key: "default", label: "原作均衡", seedCount: 140, jag: 18, spawnVelocity: 600 },
  { key: "sharp", label: "粗犷裂谷", seedCount: 85, jag: 28, spawnVelocity: 450 },
  { key: "sensitive", label: "高敏碎裂", seedCount: 200, jag: 16, spawnVelocity: 280 },
];

const svgToDataUrl = (svg: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;

const WIREFRAME_LAYER = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
  <defs>
    <pattern id="bpGrid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#94a3b8" stroke-opacity="0.22" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="800" height="500" fill="#f5f5f4"/>
  <rect width="800" height="500" fill="url(#bpGrid)"/>
  <!-- Architectural pavilion wireframe -->
  <g stroke="#334155" fill="none" stroke-width="1.6">
    <polygon points="140,360 400,130 660,360" fill="#e2e8f0" fill-opacity="0.45"/>
    <line x1="400" y1="130" x2="400" y2="410" stroke-dasharray="5 5" stroke-opacity="0.6"/>
    <rect x="200" y="255" width="400" height="155" fill="#ffffff" fill-opacity="0.55"/>
    <line x1="200" y1="330" x2="600" y2="330"/>
    <line x1="300" y1="255" x2="300" y2="410"/>
    <line x1="500" y1="255" x2="500" y2="410"/>
    <circle cx="400" cy="200" r="34" stroke-dasharray="4 3"/>
    <line x1="80" y1="410" x2="720" y2="410" stroke-width="2"/>
  </g>
  <g fill="#475569" font-family="ui-monospace, monospace" font-size="11">
    <text x="24" y="34">DRAFT / WIREFRAME</text>
    <text x="24" y="52" opacity="0.65">GRID 32px · SCALE 1:100</text>
  </g>
</svg>
`);

const RENDER_LAYER = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
  <defs>
    <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#090d16"/>
      <stop offset="55%" stop-color="#182338"/>
      <stop offset="100%" stop-color="#2b2d42"/>
    </linearGradient>
    <radialGradient id="pavGlow" cx="50%" cy="62%" r="42%">
      <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.48"/>
      <stop offset="60%" stop-color="#f97316" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#090d16" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="roofGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#334155"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
  </defs>
  <rect width="800" height="500" fill="url(#nightSky)"/>
  <rect width="800" height="500" fill="url(#pavGlow)"/>
  <!-- Architectural pavilion lit render -->
  <polygon points="140,360 400,130 660,360" fill="url(#roofGrad)" stroke="#64748b" stroke-width="1.5"/>
  <rect x="200" y="255" width="400" height="155" fill="#1e293b"/>
  <!-- Warm illuminated glass bays -->
  <rect x="214" y="268" width="76" height="54" fill="#fde68a" opacity="0.9"/>
  <rect x="312" y="268" width="176" height="54" fill="#fcd34d" opacity="0.95"/>
  <rect x="510" y="268" width="76" height="54" fill="#fde68a" opacity="0.88"/>
  <rect x="214" y="338" width="76" height="62" fill="#f59e0b" opacity="0.72"/>
  <rect x="312" y="338" width="176" height="62" fill="#fbbf24" opacity="0.82"/>
  <rect x="510" y="338" width="76" height="62" fill="#f59e0b" opacity="0.72"/>
  <circle cx="400" cy="200" r="34" fill="#fef3c7" opacity="0.92"/>
  <rect x="0" y="410" width="800" height="90" fill="#0b1120"/>
  <ellipse cx="400" cy="436" rx="220" ry="18" fill="#fbbf24" opacity="0.22"/>
  <g fill="#cbd5e1" font-family="ui-monospace, monospace" font-size="11" text-anchor="end">
    <text x="776" y="34">FINAL / RAYTRACED</text>
    <text x="776" y="52" opacity="0.65">DUSK LIGHTING · 3200K</text>
  </g>
</svg>
`);

export default function NsuiCompareCrackSeamDemo() {
  const [presetKey, setPresetKey] = useState<PresetKey>("default");
  const [pct, setPct] = useState(50);
  const crackRef = useRef<CrackCompareHandle>(null);
  const sweepToggle = useRef(false);

  const preset = PRESETS.find((p) => p.key === presetKey) ?? PRESETS[0];

  const triggerFastCrack = () => {
    sweepToggle.current = !sweepToggle.current;
    crackRef.current?.sweepTo(sweepToggle.current ? 0.82 : 0.22, true);
  };

  return (
    <div className="nccs-root flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={PRESETS.map(({ key, label }) => ({ key, label }))}
          value={presetKey}
          onChange={setPresetKey}
        />
        <button
          type="button"
          onClick={triggerFastCrack}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
        >
          <Zap className="size-3.5" />
          快拖触发裂纹
        </button>
      </div>

      <CrackCompare
        key={preset.key}
        ref={crackRef}
        className="max-w-[560px]"
        initial={0.5}
        seedCount={preset.seedCount}
        jag={preset.jag}
        spawnVelocity={preset.spawnVelocity}
        onChange={(v) => setPct(Math.round(v * 100))}
        before={
          <img
            src={WIREFRAME_LAYER}
            alt="Architectural wireframe"
            className="size-full object-cover"
            draggable={false}
          />
        }
        after={
          <img
            src={RENDER_LAYER}
            alt="Architectural dusk render"
            className="size-full object-cover"
            draggable={false}
          />
        }
      />

      <p className="text-xs text-neutral-500 dark:text-neutral-400">
        慢拖保持精细锯齿，快速拖动把手将沿 Voronoi 裂缝生长微裂纹并在松手时闪过高光（当前 {pct}%）
      </p>
    </div>
  );
}
