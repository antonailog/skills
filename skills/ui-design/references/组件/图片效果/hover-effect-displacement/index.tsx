// 来源：https://github.com/robin-dela/hover-effect（hover-effect.js），许可证：MIT（Robin Delaporte）
// 移植说明：完整移植 Three.js ShaderMaterial 位移贴图液态融变着色器、GSAP expo.out 补间与 next/previous API；补齐 React 卸载 dispose 与 ResizeObserver 自适应；内联 3 种离线灰度位移贴图与双主图以脱离外链依赖。

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { createHoverEffect, type HoverEffectInstance } from "./hover-effect";
import { createDisplacementMap, createEditorialImages, type DisplacementKey } from "./textures";

const PRESETS: readonly { key: DisplacementKey; label: string }[] = [
  { key: "clouds", label: "液态云雾" },
  { key: "stripes", label: "拉丝条纹" },
  { key: "ripples", label: "涟漪波纹" },
];

const PRESET_CONFIG: Record<DisplacementKey, { intensity: number; angle: number; speedIn: number; speedOut: number }> = {
  clouds: { intensity: 0.45, angle: Math.PI / 4, speedIn: 1.4, speedOut: 1.1 },
  stripes: { intensity: 0.35, angle: Math.PI / 8, speedIn: 1.2, speedOut: 1.0 },
  ripples: { intensity: 0.55, angle: Math.PI / 3, speedIn: 1.5, speedOut: 1.2 },
};

export default function HoverEffectDisplacementDemo() {
  const [preset, setPreset] = useState<DisplacementKey>("clouds");
  const [isSecond, setIsSecond] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<HoverEffectInstance | null>(null);

  const images = useMemo(() => createEditorialImages(), []);
  const dispMaps = useMemo(
    () => ({
      clouds: createDisplacementMap("clouds"),
      stripes: createDisplacementMap("stripes"),
      ripples: createDisplacementMap("ripples"),
    }),
    [],
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !images.image1 || !images.image2) return;
    setIsSecond(false);
    const cfg = PRESET_CONFIG[preset];
    const effect = createHoverEffect({
      parent: el,
      image1: images.image1,
      image2: images.image2,
      displacementImage: dispMaps[preset],
      imagesRatio: 640 / 960,
      intensity: cfg.intensity,
      angle: cfg.angle,
      speedIn: cfg.speedIn,
      speedOut: cfg.speedOut,
      easing: "expo.out",
      onStateChange: setIsSecond,
    });
    instanceRef.current = effect;
    return () => {
      effect.dispose();
      instanceRef.current = null;
    };
  }, [preset, images, dispMaps]);

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs items={PRESETS} value={preset} onChange={setPreset} />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => instanceRef.current?.previous()}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            图一
          </button>
          <button
            type="button"
            onClick={() => instanceRef.current?.next()}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            图二
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="relative aspect-[3/2] w-full max-w-[540px] overflow-hidden rounded-xl border border-neutral-200 bg-neutral-950 shadow-md dark:border-neutral-800">
        <div ref={containerRef} className="h-full w-full cursor-pointer" />
        <div className="pointer-events-none absolute right-3 bottom-3 rounded-full bg-black/55 px-2.5 py-1 font-mono text-[11px] text-white/90 backdrop-blur-sm">
          {isSecond ? "IMAGE 02 · HOVERED" : "IMAGE 01 · IDLE"}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        将鼠标移入画面触发 WebGL 位移贴图液态切图，或点右上角调用 next / previous
      </p>
    </div>
  );
}
