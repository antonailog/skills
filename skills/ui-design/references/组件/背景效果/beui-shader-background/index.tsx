// 来源：https://beui.dev/components/motion/shader-background | 许可证：MIT（beUI 封装）+ Apache-2.0（@paper-design/shaders-react）
// 移植说明：完整保留原作 ShaderBackground 封装与 21 种 Paper Shaders 变体；Demo 提供常用变体标签、全部 21 种下拉切换及静止定格开关。

import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  SHADER_BACKGROUND_VARIANTS,
  ShaderBackground,
  type ShaderBackgroundVariant,
} from "./shader-background";

const FEATURED_VARIANTS = [
  { key: "mesh-gradient", label: "Mesh" },
  { key: "grain-gradient", label: "Grain" },
  { key: "warp", label: "Warp" },
  { key: "god-rays", label: "GodRays" },
  { key: "neuro-noise", label: "Neuro" },
  { key: "voronoi", label: "Voronoi" },
] as const;

const STATIC_VARIANTS = new Set<ShaderBackgroundVariant>(["dot-grid", "waves"]);

// Water 着色器需要底图输入，提供轻量内联 SVG 渐变纹理避免空纹理
const WATER_FALLBACK_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f2942"/><stop offset="50%" stop-color="#1e5f8a"/><stop offset="100%" stop-color="#38bdf8"/></linearGradient></defs><rect width="512" height="512" fill="url(#g)"/><circle cx="180" cy="180" r="110" fill="#7dd3fc" fill-opacity="0.35"/><circle cx="360" cy="340" r="140" fill="#0ea5e9" fill-opacity="0.3"/></svg>`,
  );

export default function BeuiShaderBackgroundDemo() {
  const [variant, setVariant] = useState<ShaderBackgroundVariant>("mesh-gradient");
  const [frozen, setFrozen] = useState(false);

  const isStatic = STATIC_VARIANTS.has(variant);

  const renderShader = () => {
    if (variant === "water") {
      return (
        <ShaderBackground
          key={variant}
          variant="water"
          image={WATER_FALLBACK_IMAGE}
          fit="cover"
          scale={1.2}
          speed={frozen ? 0 : 1}
        />
      );
    }
    if (isStatic) {
      return <ShaderBackground key={variant} variant={variant as "dot-grid" | "waves"} />;
    }
    return (
      <ShaderBackground
        key={variant}
        variant={variant}
        speed={frozen ? 0 : undefined}
      />
    );
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={FEATURED_VARIANTS}
          value={variant}
          onChange={(k) => setVariant(k)}
        />
        <div className="flex items-center gap-2">
          <select
            aria-label="全部 21 种着色器变体"
            value={variant}
            onChange={(e) => setVariant(e.target.value as ShaderBackgroundVariant)}
            className="h-8 rounded-lg border border-neutral-300 bg-white px-2.5 text-xs font-medium text-neutral-700 outline-none focus:border-neutral-500 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
          >
            {SHADER_BACKGROUND_VARIANTS.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={isStatic}
            onClick={() => setFrozen((prev) => !prev)}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-2.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            {frozen ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
            {frozen ? "继续" : "定格"}
          </button>
        </div>
      </div>

      <div className="relative h-[380px] w-full overflow-hidden rounded-xl border border-neutral-200/80 bg-neutral-950 shadow-sm dark:border-neutral-800">
        {renderShader()}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
          <div className="rounded-xl border border-white/15 bg-black/30 px-5 py-3.5 text-white backdrop-blur-md">
            <p className="font-mono text-[11px] tracking-widest text-white/75 uppercase">
              variant=&quot;{variant}&quot;
            </p>
            <h4 className="mt-1 text-xl font-semibold tracking-tight">
              Paper Shaders Background
            </h4>
            <p className="mt-1 text-xs text-white/80">
              {isStatic
                ? "静态着色器纹理 · 共 21 种 WebGL 变体"
                : frozen
                  ? "已定格（speed=0 · 对应 reduced-motion 行为）"
                  : "实时 WebGL 渲染 · 支持 21 种变体一键切换"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
