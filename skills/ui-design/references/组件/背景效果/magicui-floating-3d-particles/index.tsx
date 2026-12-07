// 来源：https://magicui.design/r/floating-3d-particles.json（演示页 https://magicui.design/docs/components/floating-3d-particles） · 许可证：MIT（magicuidesign/magicui）
// 移植说明：完整保留原作伪 3D 极坐标透视投影、画家算法深度排序、DPR 适配、IntersectionObserver 离屏暂停与 prefers-reduced-motion 静态帧；提供四组色彩与景深预设切换。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Floating3DParticles } from "./floating-3d-particles";

const VARIANTS = [
  { key: "violet", label: "默认紫尘" },
  { key: "nebula", label: "深空星云" },
  { key: "amber", label: "强景深下坠" },
  { key: "light", label: "浅色轻雾" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const PRESETS: Record<
  Variant,
  {
    quantity: number;
    color: string;
    size: number;
    opacity: number;
    drift: number;
    depth: number;
    container: string;
    title: string;
    sub: string;
    meta: string;
  }
> = {
  violet: {
    quantity: 400,
    color: "#8B5CF6",
    size: 5,
    opacity: 0.3,
    drift: 0.8,
    depth: 0.5,
    container: "bg-[#09090f] border-violet-500/20",
    title: "text-white",
    sub: "text-violet-200/70",
    meta: "quantity 400 · depth 0.5 · drift +0.8",
  },
  nebula: {
    quantity: 520,
    color: "#38BDF8",
    size: 4,
    opacity: 0.42,
    drift: 0.5,
    depth: 0.85,
    container: "bg-[#050a14] border-sky-500/20",
    title: "text-sky-50",
    sub: "text-sky-200/70",
    meta: "quantity 520 · depth 0.85 · drift +0.5",
  },
  amber: {
    quantity: 320,
    color: "#F59E0B",
    size: 6,
    opacity: 0.38,
    drift: -1.1,
    depth: 0.95,
    container: "bg-[#110c07] border-amber-500/20",
    title: "text-amber-50",
    sub: "text-amber-200/70",
    meta: "quantity 320 · depth 0.95 · drift -1.1",
  },
  light: {
    quantity: 280,
    color: "#6366F1",
    size: 4.5,
    opacity: 0.28,
    drift: 0.6,
    depth: 0.4,
    container: "bg-white border-neutral-200 dark:bg-neutral-950 dark:border-neutral-800",
    title: "text-neutral-900 dark:text-white",
    sub: "text-neutral-500 dark:text-neutral-400",
    meta: "quantity 280 · depth 0.4 · drift +0.6",
  },
};

export default function MagicUiFloating3DParticlesDemo() {
  const [variant, setVariant] = useState<Variant>("violet");
  const p = PRESETS[variant];

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <div
        className={`relative flex h-[360px] w-full items-center justify-center overflow-hidden rounded-xl border ${p.container}`}
      >
        <Floating3DParticles
          quantity={p.quantity}
          color={p.color}
          size={p.size}
          opacity={p.opacity}
          drift={p.drift}
          depth={p.depth}
        />
        <div className="pointer-events-none relative z-10 flex flex-col items-center px-6 text-center select-none">
          <p className={`text-2xl font-semibold tracking-tight ${p.title}`}>
            Floating 3D Particles
          </p>
          <p className={`mt-1.5 text-xs ${p.sub}`}>
            零依赖 Canvas 2D 伪 3D 透视旋转与浮升粒子场
          </p>
          <code className={`mt-3 text-[11px] opacity-75 ${p.sub}`}>{p.meta}</code>
        </div>
      </div>
    </div>
  );
}
