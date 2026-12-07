// 来源：https://diceui.com/docs/components/base/compare-slider (sadmann7/diceui) | 许可证：MIT
// 移植改动：完整保留基于 @base-ui/react 与 @base-ui/utils 的组合式原语、水平/垂直双向、drag/hover 双模式与 ARIA 键盘步进（方向键/Shift/PageUp/PageDown/Home/End）；原作 IconPlaceholder 替换为 lucide-react 同名箭头图标，setPointerCapture 加容错保护，提供四种组合变体切换与受控状态同步演示。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  CompareSlider,
  CompareSliderAfter,
  CompareSliderBefore,
  CompareSliderHandle,
  CompareSliderLabel,
} from "./compare-slider";

type ModeKey = "h-drag" | "h-hover" | "v-drag" | "controlled";

const MODES: readonly { key: ModeKey; label: string }[] = [
  { key: "h-drag", label: "水平拖拽" },
  { key: "h-hover", label: "悬停跟随" },
  { key: "v-drag", label: "垂直分割" },
  { key: "controlled", label: "受控状态" },
];

const svgToDataUrl = (svg: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;

const SCENE_RAW = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600" width="960" height="600">
  <defs>
    <linearGradient id="bwSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#c4c8cf"/>
      <stop offset="65%" stop-color="#e3e6ea"/>
      <stop offset="100%" stop-color="#f1f3f5"/>
    </linearGradient>
    <linearGradient id="bwSea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#8d939d"/>
      <stop offset="100%" stop-color="#4c515a"/>
    </linearGradient>
  </defs>
  <rect width="960" height="600" fill="url(#bwSky)"/>
  <circle cx="720" cy="145" r="56" fill="#f7f8fa"/>
  <path d="M0 365 Q170 250 340 330 T690 295 T960 350 L960 440 L0 440 Z" fill="#a2a7b0"/>
  <path d="M0 415 Q240 310 470 390 T960 365 L960 450 L0 450 Z" fill="#777c85"/>
  <!-- Lighthouse -->
  <g transform="translate(260, 175)">
    <polygon points="34,25 56,25 68,225 22,225" fill="#d9dce0" stroke="#5d626b" stroke-width="2"/>
    <rect x="28" y="65" width="34" height="28" fill="#6b707a"/>
    <rect x="25" y="130" width="40" height="30" fill="#6b707a"/>
    <rect x="30" y="6" width="30" height="22" rx="3" fill="#4f545c"/>
    <polygon points="45,-12 66,6 24,6" fill="#3b3f46"/>
  </g>
  <rect x="0" y="425" width="960" height="175" fill="url(#bwSea)"/>
  <g stroke="#d5d8de" stroke-opacity="0.45" stroke-width="3" stroke-linecap="round">
    <line x1="620" y1="455" x2="820" y2="455"/>
    <line x1="655" y1="485" x2="795" y2="485"/>
    <line x1="680" y1="515" x2="765" y2="515"/>
  </g>
</svg>
`);

const SCENE_GRADED = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600" width="960" height="600">
  <defs>
    <linearGradient id="coSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1d3866"/>
      <stop offset="52%" stop-color="#d46858"/>
      <stop offset="100%" stop-color="#f9c27a"/>
    </linearGradient>
    <radialGradient id="coSun" cx="75%" cy="24%" r="28%">
      <stop offset="0%" stop-color="#fff8dc" stop-opacity="1"/>
      <stop offset="45%" stop-color="#ffb86c" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#d46858" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="coSea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#29486b"/>
      <stop offset="100%" stop-color="#121e33"/>
    </linearGradient>
  </defs>
  <rect width="960" height="600" fill="url(#coSky)"/>
  <circle cx="720" cy="145" r="220" fill="url(#coSun)"/>
  <circle cx="720" cy="145" r="56" fill="#fff7d6"/>
  <path d="M0 365 Q170 250 340 330 T690 295 T960 350 L960 440 L0 440 Z" fill="#5e4b73"/>
  <path d="M0 415 Q240 310 470 390 T960 365 L960 450 L0 450 Z" fill="#2d3b4e"/>
  <!-- Lighthouse -->
  <g transform="translate(260, 175)">
    <polygon points="34,25 56,25 68,225 22,225" fill="#fff7ed" stroke="#452726" stroke-width="2"/>
    <rect x="28" y="65" width="34" height="28" fill="#d9463e"/>
    <rect x="25" y="130" width="40" height="30" fill="#d9463e"/>
    <rect x="30" y="6" width="30" height="22" rx="3" fill="#ffe082"/>
    <polygon points="45,-12 66,6 24,6" fill="#b7322c"/>
  </g>
  <rect x="0" y="425" width="960" height="175" fill="url(#coSea)"/>
  <g stroke="#ffd08a" stroke-opacity="0.72" stroke-width="3" stroke-linecap="round">
    <line x1="620" y1="455" x2="820" y2="455"/>
    <line x1="655" y1="485" x2="795" y2="485"/>
    <line x1="680" y1="515" x2="765" y2="515"/>
  </g>
</svg>
`);

export default function DiceUiCompareSliderDemo() {
  const [mode, setMode] = useState<ModeKey>("h-drag");
  const [controlledVal, setControlledVal] = useState(50);

  const orientation = mode === "v-drag" ? "vertical" : "horizontal";
  const interaction = mode === "h-hover" ? "hover" : "drag";
  const isControlled = mode === "controlled";

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs items={MODES} value={mode} onChange={setMode} />
        <span className="text-xs text-neutral-500 dark:text-neutral-400">
          {interaction === "hover"
            ? "移动鼠标自动跟随"
            : "支持拖拽及方向键 / Home / End"}
        </span>
      </div>

      <CompareSlider
        key={mode}
        className="h-[320px] w-full max-w-[560px] rounded-xl border border-border shadow-sm"
        orientation={orientation}
        interaction={interaction}
        defaultValue={50}
        value={isControlled ? controlledVal : undefined}
        onValueChange={isControlled ? (v) => setControlledVal(Math.round(v)) : undefined}
      >
        <CompareSliderBefore>
          <img
            src={SCENE_RAW}
            alt="Original monochrome"
            className="size-full object-cover"
            draggable={false}
          />
        </CompareSliderBefore>
        <CompareSliderAfter>
          <img
            src={SCENE_GRADED}
            alt="Color graded"
            className="size-full object-cover"
            draggable={false}
          />
        </CompareSliderAfter>
        {/* Place labels directly on root so they stay readable on the corresponding side */}
        <CompareSliderLabel side="before">After · 调色</CompareSliderLabel>
        <CompareSliderLabel side="after">Before · 原片</CompareSliderLabel>
        <CompareSliderHandle />
      </CompareSlider>

      {isControlled && (
        <div className="flex w-full max-w-[560px] flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white/80 px-4 py-2.5 text-xs dark:border-neutral-800 dark:bg-neutral-900/80">
          <div className="flex items-center gap-1.5">
            {[0, 25, 50, 75, 100].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setControlledVal(preset)}
                className={
                  controlledVal === preset
                    ? "cursor-pointer rounded-md bg-neutral-900 px-2 py-1 font-mono text-white dark:bg-white dark:text-neutral-900"
                    : "cursor-pointer rounded-md border border-neutral-300 px-2 py-1 font-mono text-neutral-600 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                }
              >
                {preset}%
              </button>
            ))}
          </div>
          <label className="flex flex-1 items-center gap-2">
            <input
              type="range"
              min={0}
              max={100}
              value={controlledVal}
              onChange={(e) => setControlledVal(Number(e.target.value))}
              className="w-full accent-neutral-900 dark:accent-white"
            />
            <span className="w-10 text-right font-mono font-medium text-neutral-800 dark:text-neutral-200">
              {controlledVal}%
            </span>
          </label>
        </div>
      )}
    </div>
  );
}
