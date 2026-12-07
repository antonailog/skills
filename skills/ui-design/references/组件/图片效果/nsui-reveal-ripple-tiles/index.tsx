// 来源：https://design.helpmarq.com/components/reveal-ripple-tiles（https://design.helpmarq.com/r/reveal-ripple-tiles.json），许可证：MIT（nikolas-sapa/ns-ui）
// 移植说明：完整保留原作 2D 高度场水波物理模拟瓦片揭示（弹簧弹出 + 垂直压扁 + 湿玻璃折射）；提供摄影图揭示、原作轨道生成图、细腻瓦片与待触发遮蔽态四个切换，支持一键重播与点击激波。

import { useMemo, useRef, useState } from "react";
import { RotateCcw, Waves } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { RippleUnfold } from "./ripple-unfold";

type RipplePreset = "photo" | "orbital" | "fine" | "closed";

const PRESETS: readonly { key: RipplePreset; label: string }[] = [
  { key: "photo", label: "摄影图揭示" },
  { key: "orbital", label: "原作轨道图" },
  { key: "fine", label: "细瓦片折射" },
  { key: "closed", label: "遮蔽态（移入触发）" },
];

function createCoastalArchitectureArtwork(): string {
  if (typeof document === "undefined") return "";
  const w = 960;
  const h = 600;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Coastal sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
  sky.addColorStop(0, "#0c4a6e");
  sky.addColorStop(0.45, "#0284c7");
  sky.addColorStop(0.85, "#7dd3fc");
  sky.addColorStop(1, "#fef3c7");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.65);

  // Calm ocean surface with reflected horizon
  const sea = ctx.createLinearGradient(0, h * 0.65, 0, h);
  sea.addColorStop(0, "#0369a1");
  sea.addColorStop(0.5, "#0f172a");
  sea.addColorStop(1, "#020617");
  ctx.fillStyle = sea;
  ctx.fillRect(0, h * 0.65, w, h * 0.35);

  // Sun reflection shimmer lines on water
  for (let i = 0; i < 14; i++) {
    const y = h * 0.67 + i * 13;
    const halfW = 130 - i * 6 + Math.sin(i * 1.9) * 18;
    ctx.fillStyle = `rgba(254, 240, 138, ${0.42 - i * 0.024})`;
    ctx.fillRect(w * 0.68 - halfW, y, halfW * 2, 3);
  }

  // Sun disc above horizon
  const sun = ctx.createRadialGradient(w * 0.68, h * 0.44, 12, w * 0.68, h * 0.44, 110);
  sun.addColorStop(0, "#fffbeb");
  sun.addColorStop(0.4, "#fde047");
  sun.addColorStop(1, "rgba(253, 224, 71, 0)");
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(w * 0.68, h * 0.44, 110, 0, Math.PI * 2);
  ctx.fill();

  // Minimalist geometric concrete pavilion on left
  const wall = ctx.createLinearGradient(w * 0.08, h * 0.16, w * 0.46, h * 0.78);
  wall.addColorStop(0, "#f8fafc");
  wall.addColorStop(0.6, "#cbd5e1");
  wall.addColorStop(1, "#475569");
  ctx.fillStyle = wall;
  ctx.beginPath();
  ctx.moveTo(w * 0.06, h * 0.72);
  ctx.lineTo(w * 0.06, h * 0.2);
  ctx.lineTo(w * 0.48, h * 0.28);
  ctx.lineTo(w * 0.48, h * 0.72);
  ctx.closePath();
  ctx.fill();

  // Deep shadow opening in pavilion
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(w * 0.16, h * 0.36, w * 0.2, h * 0.36);

  // Diagonal architectural canopy overhang
  ctx.fillStyle = "#e2e8f0";
  ctx.fillRect(w * 0.04, h * 0.18, w * 0.5, 16);

  // Crisp grid coordinates
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  ctx.font = "600 18px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText("WAVE FIELD / PAVILION 03", 36, 48);

  return canvas.toDataURL("image/png");
}

export default function NsuiRevealRippleTilesDemo() {
  const [preset, setPreset] = useState<RipplePreset>("photo");
  const [replayKey, setReplayKey] = useState(0);
  const frameRef = useRef<HTMLDivElement>(null);

  const imageSrc = useMemo(() => createCoastalArchitectureArtwork(), []);

  const stirWater = () => {
    const target = frameRef.current?.firstElementChild;
    if (!target) return;
    const rect = target.getBoundingClientRect();
    target.dispatchEvent(
      new PointerEvent("pointerdown", {
        clientX: rect.left + rect.width * 0.5,
        clientY: rect.top + rect.height * 0.5,
        bubbles: true,
      }),
    );
  };

  return (
    <div className="flex w-full flex-col items-center gap-3.5">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={PRESETS}
          value={preset}
          onChange={(next) => {
            setPreset(next);
            setReplayKey((k) => k + 1);
          }}
        />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={stirWater}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <Waves className="h-3.5 w-3.5" />
            中心激波
          </button>
          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            重新揭示
          </button>
        </div>
      </div>

      <div
        ref={frameRef}
        className="w-full max-w-[540px] cursor-pointer overflow-hidden rounded-xl border border-neutral-200 bg-[#fafafa] shadow-md dark:border-neutral-800 dark:bg-[#171717]"
      >
        <RippleUnfold
          key={`${preset}-${replayKey}`}
          src={preset === "orbital" ? undefined : imageSrc}
          tileSize={preset === "fine" ? 20 : 32}
          threshold={preset === "fine" ? 0.08 : 0.12}
          refraction={preset === "fine" ? 10 : 7}
          impulse={preset === "fine" ? 0.45 : 0.38}
          autoTrigger={preset !== "closed"}
          className="aspect-[16/10]"
          aria-label="Ripple wave tile reveal artwork"
        />
      </div>

      <p className="text-xs text-muted-foreground">
        {preset === "closed"
          ? "瓦片遮蔽态：将光标移入或点击画面任意位置，水波将从落点扩散并逐块翻开图片"
          : preset === "orbital"
            ? "原作无 src 时的内置轨道生成图（随深浅主题动态取色），揭开后移动光标继续扰动水面折射"
            : "二维高度场水波扫过画幅弹出瓦片；完全揭示后移动鼠标或点击仍可激起湿玻璃水波折射"}
      </p>
    </div>
  );
}
