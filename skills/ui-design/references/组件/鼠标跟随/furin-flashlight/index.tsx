// 自建仿制：参考 https://furin.dev/components/flashlight/，不是原作代码
// 实现说明：以暗影环境层 + 柔边径向遮罩揭示层 + 暖光光晕叠加层 + rAF 二阶弹簧开光与跟手物理学还原 Furin Pro Flashlight；完整还原原站暗室点阵场景（FILE 07 · SEALED、坐标、What the darkness keeps、档案列表与 LEVEL -3 徽章）及全部 7 项 Live Controls 调优参数。

import { useState } from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { FurinFlashlight } from "./flashlight";

const VARIANTS = [
  { key: "default", label: "默认暖光巡游" },
  { key: "manual", label: "纯暗室手动开灯" },
  { key: "cold", label: "冷月强光（隐光标）" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

interface FlashlightConfig {
  radius: number;
  color: string;
  ambient: number;
  glow: number;
  flicker: boolean;
  hideCursor: boolean;
  autoplay: boolean;
}

const PRESETS: Record<Variant, FlashlightConfig> = {
  default: {
    radius: 130,
    color: "#FFE2A8",
    ambient: 0.05,
    glow: 1,
    flicker: true,
    hideCursor: false,
    autoplay: true,
  },
  manual: {
    radius: 145,
    color: "#FFD994",
    ambient: 0.03,
    glow: 1.15,
    flicker: true,
    hideCursor: false,
    autoplay: false,
  },
  cold: {
    radius: 170,
    color: "#CFE8FF",
    ambient: 0.04,
    glow: 1.1,
    flicker: false,
    hideCursor: true,
    autoplay: true,
  },
};

const COLOR_SWATCHES = [
  { hex: "#FFE2A8", label: "暖白" },
  { hex: "#FFB36B", label: "琥珀" },
  { hex: "#CFE8FF", label: "冷月" },
  { hex: "#B7F5C9", label: "夜视" },
] as const;

function VaultScene() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between p-5 text-[#f4efe6] sm:p-6">
      {/* 顶栏：编号与坐标 */}
      <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#d9d2c5]/85">
        <span>FILE 07 · SEALED</span>
        <span>N 25.6866° &nbsp;W 100.3161°</span>
      </div>

      {/* 中央主标题与副标题 */}
      <div className="flex flex-col items-center text-center">
        <h2 className="text-[28px] leading-tight font-semibold tracking-[-0.03em] text-[#fffaf0] sm:text-[34px]">
          What the darkness keeps
        </h2>
        <p className="mt-2 text-xs tracking-wide text-[#c8c0b2] sm:text-[13px]">
          Only what you light up exists.
        </p>
      </div>

      {/* 底栏：左下档案清单 + 右下 LEVEL -3 徽章 */}
      <div className="flex items-end justify-between gap-4">
        <ul className="space-y-1 text-[11px] leading-relaxed text-[#d7cfc2]">
          <li className="flex items-center gap-2.5">
            <span className="font-mono text-[10px] text-[#a9a091]">01</span>
            <span>Vault map</span>
          </li>
          <li className="flex items-center gap-2.5">
            <span className="font-mono text-[10px] text-[#a9a091]">02</span>
            <span>Master key</span>
          </li>
          <li className="flex items-center gap-2.5">
            <span className="font-mono text-[10px] text-[#a9a091]">03</span>
            <span>Unopened letters</span>
          </li>
        </ul>

        <div className="rounded-lg border border-white/15 bg-white/[0.02] px-3.5 py-2 text-left">
          <div className="font-mono text-[9px] tracking-[0.18em] text-[#b4ab9d]">LEVEL</div>
          <div className="mt-0.5 text-xl leading-none font-semibold tracking-tight text-[#f7f1e5]">
            −3
          </div>
          <div className="mt-1 text-[9px] tracking-wide text-[#9e9688]">Restricted access</div>
        </div>
      </div>
    </div>
  );
}

export default function FurinFlashlightDemo() {
  const [variant, setVariant] = useState<Variant>("default");
  const [cfg, setCfg] = useState<FlashlightConfig>(PRESETS.default);
  const [showControls, setShowControls] = useState(false);
  const [restartKey, setRestartKey] = useState(0);

  const handleVariantChange = (v: Variant) => {
    setVariant(v);
    setCfg(PRESETS[v]);
    setRestartKey((k) => k + 1);
  };

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex w-full max-w-[600px] flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={handleVariantChange} />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setRestartKey((k) => k + 1)}
            title="重放开光弹簧动画"
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-neutral-300 bg-white px-2.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <RotateCcw className="size-3.5" />
            重放
          </button>
          <button
            type="button"
            aria-expanded={showControls}
            onClick={() => setShowControls((v) => !v)}
            className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
              showControls
                ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900"
                : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            }`}
          >
            <SlidersHorizontal className="size-3.5" />
            参数 (7)
          </button>
        </div>
      </div>

      {/* 主探照暗室画布 */}
      <FurinFlashlight
        radius={cfg.radius}
        color={cfg.color}
        ambient={cfg.ambient}
        glow={cfg.glow}
        flicker={cfg.flicker}
        hideCursor={cfg.hideCursor}
        autoplay={cfg.autoplay}
        restartKey={restartKey}
        className="h-[340px] w-full max-w-[600px] shadow-xl"
      >
        <VaultScene />
      </FurinFlashlight>

      {/* 还原原站底部的 7 项 Live Controls */}
      {showControls && (
        <div className="w-full max-w-[600px] rounded-xl border border-neutral-200 bg-white p-3.5 text-xs text-neutral-700 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-medium text-neutral-900 dark:text-neutral-100">
              Live controls
            </span>
            <button
              type="button"
              onClick={() => setCfg(PRESETS[variant])}
              className="cursor-pointer text-[11px] text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100"
            >
              Reset
            </button>
          </div>

          <div className="grid grid-cols-1 gap-x-5 gap-y-3 sm:grid-cols-3">
            {/* radius */}
            <label className="flex flex-col gap-1">
              <span className="flex items-center justify-between font-mono text-[11px]">
                <span>radius</span>
                <span className="text-neutral-500">{cfg.radius}</span>
              </span>
              <input
                type="range"
                min={60}
                max={240}
                step={5}
                value={cfg.radius}
                onChange={(e) => setCfg((c) => ({ ...c, radius: Number(e.target.value) }))}
                className="accent-neutral-900 dark:accent-white"
              />
            </label>

            {/* color */}
            <div className="flex flex-col gap-1">
              <span className="flex items-center justify-between font-mono text-[11px]">
                <span>color</span>
                <span className="text-neutral-500">{cfg.color}</span>
              </span>
              <div className="flex items-center gap-1.5 pt-0.5">
                {COLOR_SWATCHES.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    title={sw.label}
                    aria-label={`选择光色 ${sw.label}`}
                    onClick={() => setCfg((c) => ({ ...c, color: sw.hex }))}
                    className={`size-5 cursor-pointer rounded-full border transition-transform ${
                      cfg.color.toUpperCase() === sw.hex
                        ? "scale-110 border-neutral-900 ring-2 ring-neutral-900/20 dark:border-white"
                        : "border-neutral-300 dark:border-neutral-600"
                    }`}
                    style={{ backgroundColor: sw.hex }}
                  />
                ))}
              </div>
            </div>

            {/* ambient */}
            <label className="flex flex-col gap-1">
              <span className="flex items-center justify-between font-mono text-[11px]">
                <span>ambient</span>
                <span className="text-neutral-500">{cfg.ambient.toFixed(2)}</span>
              </span>
              <input
                type="range"
                min={0}
                max={0.25}
                step={0.01}
                value={cfg.ambient}
                onChange={(e) => setCfg((c) => ({ ...c, ambient: Number(e.target.value) }))}
                className="accent-neutral-900 dark:accent-white"
              />
            </label>

            {/* glow */}
            <label className="flex flex-col gap-1">
              <span className="flex items-center justify-between font-mono text-[11px]">
                <span>glow</span>
                <span className="text-neutral-500">{cfg.glow.toFixed(2)}</span>
              </span>
              <input
                type="range"
                min={0}
                max={2}
                step={0.05}
                value={cfg.glow}
                onChange={(e) => setCfg((c) => ({ ...c, glow: Number(e.target.value) }))}
                className="accent-neutral-900 dark:accent-white"
              />
            </label>

            {/* flicker */}
            <label className="flex cursor-pointer items-center justify-between gap-2 pt-1 font-mono text-[11px]">
              <span>flicker</span>
              <input
                type="checkbox"
                checked={cfg.flicker}
                onChange={(e) => setCfg((c) => ({ ...c, flicker: e.target.checked }))}
                className="size-4 accent-neutral-900 dark:accent-white"
              />
            </label>

            {/* hideCursor */}
            <label className="flex cursor-pointer items-center justify-between gap-2 pt-1 font-mono text-[11px]">
              <span>hideCursor</span>
              <input
                type="checkbox"
                checked={cfg.hideCursor}
                onChange={(e) => setCfg((c) => ({ ...c, hideCursor: e.target.checked }))}
                className="size-4 accent-neutral-900 dark:accent-white"
              />
            </label>

            {/* autoplay */}
            <label className="flex cursor-pointer items-center justify-between gap-2 pt-1 font-mono text-[11px]">
              <span>autoplay</span>
              <input
                type="checkbox"
                checked={cfg.autoplay}
                onChange={(e) => setCfg((c) => ({ ...c, autoplay: e.target.checked }))}
                className="size-4 accent-neutral-900 dark:accent-white"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
