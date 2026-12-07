// 来源：https://shadcnspace.com/components/shine-border（https://shadcnspace.com/r/shine-border-06.json），许可证：MIT（shadcnspace/shadcnspace）
// 移植说明：完整抽出 FocusFrameBorder 包裹单张摄影作品图并演示不同对焦色与呼吸周期，同时保留原作 FocusCard 变体供对照；将内联 style 移至前缀化 CSS。

import { useMemo, useState } from "react";
import { Crosshair } from "lucide-react";
import { Badge } from "@/ui/badge";
import { VariantTabs } from "@/lib/variant-tabs";
import { FocusFrameBorder } from "./focus-frame-border";

type FocusVariant = "blue" | "emerald" | "amber" | "card";

const VARIANTS: readonly { key: FocusVariant; label: string }[] = [
  { key: "blue", label: "摄影取景（蓝）" },
  { key: "emerald", label: "快速锁定（绿）" },
  { key: "amber", label: "慢速呼吸（琥珀）" },
  { key: "card", label: "原作卡片" },
];

const VARIANT_SETTINGS: Record<
  Exclude<FocusVariant, "card">,
  { color: string; duration: number; status: string; meta: string }
> = {
  blue: {
    color: "#3b82f6",
    duration: 2.4,
    status: "AF-C TRACKING",
    meta: "50mm · f/1.8 · 1/1250s · ISO 100",
  },
  emerald: {
    color: "#10b981",
    duration: 1.5,
    status: "FOCUS LOCKED",
    meta: "85mm · f/1.4 · 1/2000s · ISO 160",
  },
  amber: {
    color: "#f59e0b",
    duration: 3.4,
    status: "MANUAL PEAKING",
    meta: "35mm · f/2.8 · 1/400s · ISO 400",
  },
};

function createViewfinderPhoto(): string {
  if (typeof document === "undefined") return "";
  const w = 960;
  const h = 600;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Golden-hour misty alpine dusk
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#0f172a");
  sky.addColorStop(0.38, "#1e293b");
  sky.addColorStop(0.68, "#9a3412");
  sky.addColorStop(0.86, "#f59e0b");
  sky.addColorStop(1, "#1c1917");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Soft telephoto bokeh glow near focal center
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.56, 20, w * 0.5, h * 0.56, 260);
  glow.addColorStop(0, "rgba(254, 243, 199, 0.85)");
  glow.addColorStop(0.45, "rgba(251, 146, 60, 0.35)");
  glow.addColorStop(1, "rgba(15, 23, 42, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Layered misty mountain ridges
  ctx.fillStyle = "#292524";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.7);
  ctx.lineTo(w * 0.22, h * 0.48);
  ctx.lineTo(w * 0.45, h * 0.6);
  ctx.lineTo(w * 0.72, h * 0.42);
  ctx.lineTo(w, h * 0.58);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Crisp silhouette subject (watchtower/lighthouse on crest)
  ctx.fillStyle = "#0c0a09";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.86);
  ctx.lineTo(w * 0.34, h * 0.68);
  ctx.lineTo(w * 0.64, h * 0.76);
  ctx.lineTo(w, h * 0.64);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Sharp focal subject silhouette in center
  ctx.fillStyle = "#09090b";
  ctx.fillRect(w * 0.485, h * 0.44, 28, 175);
  ctx.beginPath();
  ctx.moveTo(w * 0.475, h * 0.44);
  ctx.lineTo(w * 0.5, h * 0.39);
  ctx.lineTo(w * 0.525, h * 0.44);
  ctx.closePath();
  ctx.fill();

  // Warm beacon light inside focal tower
  const beacon = ctx.createRadialGradient(w * 0.499, h * 0.465, 2, w * 0.499, h * 0.465, 36);
  beacon.addColorStop(0, "#ffffff");
  beacon.addColorStop(0.3, "#fde047");
  beacon.addColorStop(1, "rgba(253, 224, 71, 0)");
  ctx.fillStyle = beacon;
  ctx.beginPath();
  ctx.arc(w * 0.499, h * 0.465, 36, 0, Math.PI * 2);
  ctx.fill();

  return canvas.toDataURL("image/png");
}

export default function ShadcnSpaceFocusLockBorderDemo() {
  const [variant, setVariant] = useState<FocusVariant>("blue");
  const photoSrc = useMemo(() => createViewfinderPhoto(), []);

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      </div>

      {variant === "card" ? (
        <FocusFrameBorder
          duration={2.4}
          color="#3b82f6"
          className="w-full max-w-sm"
        >
          <div className="flex flex-col items-center gap-3 p-10 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
              <Crosshair className="size-6 text-primary" />
            </div>
            <Badge variant="secondary">Focus Frame</Badge>
            <h3 className="text-lg font-semibold text-foreground">
              Locked into focus
            </h3>
            <p className="max-w-60 text-sm text-muted-foreground">
              Corner brackets pulse in sequence like a camera locking focus.
            </p>
          </div>
        </FocusFrameBorder>
      ) : (
        <FocusFrameBorder
          duration={VARIANT_SETTINGS[variant].duration}
          color={VARIANT_SETTINGS[variant].color}
          className="w-full max-w-[500px]"
        >
          <div className="relative aspect-[16/10] w-full bg-neutral-950">
            <img
              src={photoSrc}
              alt="Dusk mountain watchtower viewfinder shot"
              className="block size-full object-cover"
            />
            {/* Minimal viewfinder center reticle */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="relative size-10">
                <span className="absolute top-1/2 left-0 h-px w-2.5 -translate-y-1/2 bg-white/70" />
                <span className="absolute top-1/2 right-0 h-px w-2.5 -translate-y-1/2 bg-white/70" />
                <span className="absolute top-0 left-1/2 h-2.5 w-px -translate-x-1/2 bg-white/70" />
                <span className="absolute bottom-0 left-1/2 h-2.5 w-px -translate-x-1/2 bg-white/70" />
                <span
                  className="absolute top-1/2 left-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{ backgroundColor: VARIANT_SETTINGS[variant].color }}
                />
              </div>
            </div>
            {/* Viewfinder HUD strip */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/80 via-black/30 to-transparent px-4 py-3 font-mono text-[11px] text-white/90">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: VARIANT_SETTINGS[variant].color }}
                />
                {VARIANT_SETTINGS[variant].status}
              </span>
              <span className="text-white/75">{VARIANT_SETTINGS[variant].meta}</span>
            </div>
          </div>
        </FocusFrameBorder>
      )}

      <p className="text-xs text-muted-foreground">
        四角发光对焦括号按 0s / 0.3s / 0.6s / 0.9s 错峰脉动呼吸，支持自定义颜色与呼吸周期
      </p>
    </div>
  );
}
