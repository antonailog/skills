// 自建仿制：参考 https://uibrik.com/components/siri-orb，不是原作代码
// 说明：按原站玻璃拟态双色螺旋 Siri 球视觉与 Customize 参数面板自建，支持待机/聆听/思考/说话四态、
// 3 种舞台背景（夜幕沙丘/纯黑/浅色）以及 Speed / Twist / Dispersion 实时调节。

import { useState } from "react";
import { motion } from "motion/react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { SiriOrbCanvas, type SiriOrbMode } from "./siri-orb-canvas";

type BackdropKey = "photo" | "dark" | "light";

const MODE_TABS: readonly { key: SiriOrbMode; label: string }[] = [
  { key: "idle", label: "静息" },
  { key: "listening", label: "聆听" },
  { key: "thinking", label: "思考" },
  { key: "speaking", label: "说话" },
];

const BACKDROPS: readonly { key: BackdropKey; label: string }[] = [
  { key: "photo", label: "夜幕沙丘" },
  { key: "dark", label: "深邃纯黑" },
  { key: "light", label: "柔和浅灰" },
];

const COLOR_PRESETS: readonly {
  name: string;
  colors: readonly [string, string, string, string, string, string];
}[] = [
  {
    name: "Siri 光谱（默认）",
    colors: ["#ff2a1f", "#ff8020", "#fff8eb", "#40e6cc", "#3373ff", "#9e61ff"],
  },
  {
    name: "极光青蓝",
    colors: ["#22d3ee", "#38bdf8", "#f0f9ff", "#34d399", "#6366f1", "#a855f7"],
  },
  {
    name: "日落琥珀",
    colors: ["#ef4444", "#f97316", "#fef3c7", "#fb7185", "#e879f9", "#8b5cf6"],
  },
];

export default function UibrikSiriOrbDemo() {
  const [mode, setMode] = useState<SiriOrbMode>("listening");
  const [backdrop, setBackdrop] = useState<BackdropKey>("photo");
  const [presetIdx, setPresetIdx] = useState(0);
  const [speed, setSpeed] = useState(1.5);
  const [twist, setTwist] = useState(1.0);
  const [dispersion, setDispersion] = useState(3.0);

  const preset = COLOR_PRESETS[presetIdx]!;

  const toggleListening = () => {
    setMode((prev) => (prev === "listening" ? "idle" : "listening"));
  };

  return (
    <div className="mx-auto flex w-full max-w-[500px] flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          ariaLabel="Siri 球语音状态"
          items={MODE_TABS}
          value={mode}
          onChange={setMode}
        />
        <div className="inline-flex items-center gap-1 rounded-lg border border-border/80 bg-muted/40 p-0.5">
          {BACKDROPS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setBackdrop(item.key)}
              className={cn(
                "cursor-pointer rounded-md px-2 py-1 text-[11px] font-medium transition-colors",
                backdrop === item.key
                  ? "bg-background text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 预览画布：默认复现原站夜幕沙丘背景，突出下半球玻璃通透折射 */}
      <button
        type="button"
        onClick={toggleListening}
        aria-label={`Siri 光球，当前为 ${mode}，点击切换聆听态`}
        className={cn(
          "group relative flex h-[300px] w-full cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-border/70 transition-colors select-none",
          backdrop === "dark" && "bg-[#090a0e]",
          backdrop === "light" && "bg-[#eceef2] dark:bg-[#1c1f26]",
          backdrop === "photo" && "bg-[#111c2d]",
        )}
      >
        {backdrop === "photo" && (
          <svg
            viewBox="0 0 600 360"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="uibrik-siri-orb-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0b1526" />
                <stop offset="48%" stopColor="#263850" />
                <stop offset="100%" stopColor="#3c4d63" />
              </linearGradient>
              <linearGradient id="uibrik-siri-orb-dune1" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1b2a3e" />
                <stop offset="55%" stopColor="#35475e" />
                <stop offset="100%" stopColor="#4c5d72" />
              </linearGradient>
              <linearGradient id="uibrik-siri-orb-dune2" x1="0" y1="0" x2="1" y2="0.8">
                <stop offset="0%" stopColor="#121e2e" />
                <stop offset="50%" stopColor="#1b2a3f" />
                <stop offset="100%" stopColor="#2b3d52" />
              </linearGradient>
            </defs>
            <rect width="600" height="360" fill="url(#uibrik-siri-orb-sky)" />
            <ellipse cx="420" cy="70" rx="180" ry="48" fill="#5e728b" opacity="0.16" />
            <path
              d="M0 245 Q175 185 335 162 Q470 198 600 250 L600 360 L0 360 Z"
              fill="url(#uibrik-siri-orb-dune1)"
            />
            <path
              d="M0 278 Q195 210 315 268 Q455 322 600 288 L600 360 L0 360 Z"
              fill="url(#uibrik-siri-orb-dune2)"
            />
          </svg>
        )}

        <motion.div
          animate={{
            scale:
              mode === "speaking"
                ? 1.05
                : mode === "listening"
                  ? 1.02
                  : mode === "thinking"
                    ? 0.97
                    : 1,
          }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: "spring", stiffness: 280, damping: 24 }}
          className="relative z-10 flex items-center justify-center rounded-full shadow-[0_18px_42px_rgba(0,0,0,0.45)]"
        >
          <SiriOrbCanvas
            size={212}
            mode={mode}
            colors={preset.colors}
            speed={speed}
            twist={twist}
            dispersion={dispersion}
            glassOpacity={backdrop === "light" ? 0.56 : 0.4}
            className="block rounded-full"
          />
        </motion.div>

        <span
          className={cn(
            "pointer-events-none absolute right-3 bottom-2.5 z-10 rounded-full px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-xs",
            backdrop === "light"
              ? "bg-black/8 text-neutral-600 dark:bg-white/10 dark:text-neutral-300"
              : "bg-white/10 text-white/75",
          )}
        >
          点击光球切换 Listening
        </span>
      </button>

      {/* 原站 Customize 风格参数区 */}
      <div className="flex w-full flex-col gap-3 rounded-xl border border-border/70 bg-muted/35 p-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-medium text-muted-foreground">Colors</span>
          <div className="flex flex-wrap items-center gap-1.5">
            {COLOR_PRESETS.map((p, idx) => (
              <button
                key={p.name}
                type="button"
                onClick={() => setPresetIdx(idx)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors",
                  presetIdx === idx
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-muted-foreground hover:text-foreground",
                )}
              >
                <span className="inline-flex -space-x-1">
                  {p.colors.slice(0, 4).map((hex) => (
                    <span
                      key={hex}
                      className="size-2.5 rounded-full ring-1 ring-white/70 dark:ring-black/50"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </span>
                <span>{p.name.split("（")[0]}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <label className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-muted-foreground">Speed</span>
              <span className="font-mono tabular-nums text-foreground">
                {speed.toFixed(1)}×
              </span>
            </div>
            <input
              type="range"
              min={0.4}
              max={3.0}
              step={0.1}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-neutral-900 dark:accent-neutral-100"
            />
          </label>

          <label className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-muted-foreground">Twist</span>
              <span className="font-mono tabular-nums text-foreground">
                {twist.toFixed(1)}
              </span>
            </div>
            <input
              type="range"
              min={0.3}
              max={2.4}
              step={0.1}
              value={twist}
              onChange={(e) => setTwist(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-neutral-900 dark:accent-neutral-100"
            />
          </label>

          <label className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-muted-foreground">Dispersion</span>
              <span className="font-mono tabular-nums text-foreground">
                {dispersion.toFixed(1)}×
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={4.5}
              step={0.1}
              value={dispersion}
              onChange={(e) => setDispersion(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-neutral-900 dark:accent-neutral-100"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
