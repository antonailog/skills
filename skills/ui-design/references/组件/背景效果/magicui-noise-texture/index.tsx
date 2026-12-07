// 来源：https://magicui.design/r/noise-texture.json（演示页 https://magicui.design/docs/components/noise-texture） · 许可证：MIT（magicuidesign/magicui）
// 移植说明：完整保留原作 73 行纯 SVG feTurbulence 滤镜组件；Demo 提供多种底色预设、开关对比以及 frequency / slope / noiseOpacity 参数微调，便于肉眼观察颗粒质感。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { NoiseTexture } from "./noise-texture";

const VARIANTS = [
  { key: "gradient", label: "柔和渐变" },
  { key: "paper", label: "暖纸质感" },
  { key: "film", label: "深色胶片" },
  { key: "custom", label: "参数调节" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const PRESETS: Record<
  Exclude<Variant, "custom">,
  {
    bgStyle: React.CSSProperties;
    textClass: string;
    subClass: string;
    frequency: number;
    octaves: number;
    slope: number;
    noiseOpacity: number;
    svgOpacityClass: string;
    caption: string;
  }
> = {
  gradient: {
    bgStyle: {
      background:
        "radial-gradient(circle at 20% 20%, #f9a8d4 0%, #c084fc 38%, #4f46e5 78%, #1e1b4b 100%)",
    },
    textClass: "text-white",
    subClass: "text-white/80",
    frequency: 0.45,
    octaves: 6,
    slope: 0.28,
    noiseOpacity: 0.8,
    svgOpacityClass: "opacity-70 mix-blend-overlay",
    caption: "叠加在顺滑渐变上消除 8-bit 断层并赋予细腻颗粒",
  },
  paper: {
    bgStyle: {
      background: "linear-gradient(145deg, #f7f3eb 0%, #ebe3d3 100%)",
    },
    textClass: "text-stone-900",
    subClass: "text-stone-600",
    frequency: 0.78,
    octaves: 5,
    slope: 0.35,
    noiseOpacity: 0.85,
    svgOpacityClass: "opacity-65 mix-blend-multiply",
    caption: "细密高频颗粒叠加米白底色，呈现温和的印刷纸感",
  },
  film: {
    bgStyle: {
      background:
        "radial-gradient(ellipse at 70% 15%, #334155 0%, #0f172a 55%, #020617 100%)",
    },
    textClass: "text-slate-100",
    subClass: "text-slate-300/75",
    frequency: 0.55,
    octaves: 6,
    slope: 0.42,
    noiseOpacity: 0.9,
    svgOpacityClass: "opacity-80 mix-blend-soft-light",
    caption: "暗色表面上的 35mm 胶片颗粒，层次感更沉稳",
  },
};

export default function MagicuiNoiseTextureDemo() {
  const [variant, setVariant] = useState<Variant>("gradient");
  const [enabled, setEnabled] = useState(true);
  const [frequency, setFrequency] = useState(0.55);
  const [slope, setSlope] = useState(0.35);
  const [noiseOpacity, setNoiseOpacity] = useState(0.85);

  const isCustom = variant === "custom";
  const preset = isCustom ? PRESETS.gradient : PRESETS[variant];

  const activeFreq = isCustom ? frequency : preset.frequency;
  const activeSlope = isCustom ? slope : preset.slope;
  const activeOpacity = isCustom ? noiseOpacity : preset.noiseOpacity;

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex w-full flex-wrap items-center justify-center gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <button
          type="button"
          onClick={() => setEnabled((v) => !v)}
          className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
            enabled
              ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900"
              : "border-neutral-300 bg-white text-neutral-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
          }`}
        >
          {enabled ? "噪点：开" : "噪点：关（原底色）"}
        </button>
      </div>

      <div
        className="relative flex h-[310px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-black/10 p-6 text-center dark:border-white/10"
        style={preset.bgStyle}
      >
        {enabled && (
          <NoiseTexture
            frequency={activeFreq}
            octaves={preset.octaves}
            slope={activeSlope}
            noiseOpacity={activeOpacity}
            className={preset.svgOpacityClass}
          />
        )}
        <div className="relative z-10 max-w-sm space-y-2">
          <span
            className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide ${
              variant === "paper"
                ? "border-stone-400/50 bg-white/40 text-stone-700"
                : "border-white/25 bg-black/15 text-white/90"
            }`}
          >
            SVG feTurbulence · 0 JS Loop
          </span>
          <h3 className={`text-2xl font-semibold tracking-tight ${preset.textClass}`}>
            Noise Texture
          </h3>
          <p className={`text-xs leading-relaxed ${preset.subClass}`}>
            {preset.caption}
          </p>
          <p className={`font-mono text-[11px] ${preset.subClass}`}>
            frequency={activeFreq.toFixed(2)} · slope={activeSlope.toFixed(2)} · opacity=
            {activeOpacity.toFixed(2)}
          </p>
        </div>
      </div>

      {isCustom && (
        <div className="grid w-full grid-cols-3 gap-3 rounded-xl border border-neutral-200 bg-white p-3 text-xs dark:border-neutral-800 dark:bg-neutral-900">
          <label className="flex flex-col gap-1">
            <span className="flex justify-between text-neutral-500">
              <span>颗粒细度</span>
              <span className="font-mono">{frequency.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min={0.1}
              max={1.2}
              step={0.05}
              value={frequency}
              onChange={(e) => setFrequency(Number(e.target.value))}
              className="accent-neutral-900 dark:accent-white"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="flex justify-between text-neutral-500">
              <span>反差 slope</span>
              <span className="font-mono">{slope.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min={0.05}
              max={0.8}
              step={0.05}
              value={slope}
              onChange={(e) => setSlope(Number(e.target.value))}
              className="accent-neutral-900 dark:accent-white"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="flex justify-between text-neutral-500">
              <span>透明度</span>
              <span className="font-mono">{noiseOpacity.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={noiseOpacity}
              onChange={(e) => setNoiseOpacity(Number(e.target.value))}
              className="accent-neutral-900 dark:accent-white"
            />
          </label>
        </div>
      )}
    </div>
  );
}
