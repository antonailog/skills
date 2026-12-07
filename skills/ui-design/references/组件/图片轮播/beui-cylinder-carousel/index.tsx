// 来源：https://beui.dev/r/cylinder-carousel.json，许可证：MIT (starc007/ui-components LICENSE)
// 移植说明：完整保留内壁凹柱（concave）与外壁凸弧（convex）透视投影、惯性拖拽甩动、滚轮与方向键步进及自动慢转；将 touch.ts 与 i18n.tsx 随组件拷入目录并改为相对导入，使用离线 SVG 视觉卡片保证零外链依赖。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { CylinderCarousel } from "./cylinder-carousel";

type CylinderVariant = "concave" | "convex";

const VARIANTS: readonly { key: CylinderVariant; label: string }[] = [
  { key: "concave", label: "凹面内壁（默认）" },
  { key: "convex", label: "凸面外弧" },
];

const SLIDES: { title: string; subtitle: string; bg: [string, string, string]; shape: string }[] = [
  {
    title: "Solstice",
    subtitle: "Warm Gradient",
    bg: ["#ff6b6b", "#f59e0b", "#fef08a"],
    shape: `<circle cx="135" cy="95" r="44" fill="#fff7ed" opacity="0.9"/><path d="M0 175 Q90 130 220 170 L220 220 L0 220 Z" fill="#7c2d12" opacity="0.5"/>`,
  },
  {
    title: "Glacier",
    subtitle: "Arctic Light",
    bg: ["#0f172a", "#0284c7", "#bae6fd"],
    shape: `<polygon points="0,220 82,92 160,220" fill="#0c4a6e" opacity="0.72"/><polygon points="88,220 156,112 220,220" fill="#e0f2fe" opacity="0.55"/>`,
  },
  {
    title: "Botanica",
    subtitle: "Moss & Mist",
    bg: ["#052e16", "#16a34a", "#bbf7d0"],
    shape: `<circle cx="72" cy="84" r="46" fill="#dcfce7" opacity="0.32"/><path d="M0 155 Q110 100 220 150 L220 220 L0 220 Z" fill="#064e3b" opacity="0.78"/>`,
  },
  {
    title: "Velvet",
    subtitle: "Nocturne Prism",
    bg: ["#1e1b4b", "#7c3aed", "#f472b6"],
    shape: `<circle cx="110" cy="110" r="62" fill="#0f0a1e" opacity="0.72"/><circle cx="102" cy="104" r="56" fill="none" stroke="#fbcfe8" stroke-width="3" opacity="0.8"/>`,
  },
  {
    title: "Terracotta",
    subtitle: "Desert Arch",
    bg: ["#431407", "#ea580c", "#fed7aa"],
    shape: `<path d="M52 220 L52 115 A58 58 0 0 1 168 115 L168 220 Z" fill="#1c1917" opacity="0.7"/><circle cx="110" cy="112" r="24" fill="#ffedd5" opacity="0.9"/>`,
  },
  {
    title: "Cobalt",
    subtitle: "Tidal Wave",
    bg: ["#172554", "#2563eb", "#67e8f9"],
    shape: `<path d="M-10 140 C65 75 155 190 230 95" fill="none" stroke="#ecfeff" stroke-width="18" stroke-linecap="round" opacity="0.82"/>`,
  },
  {
    title: "Rosewood",
    subtitle: "Petal Glow",
    bg: ["#4c0519", "#e11d48", "#fda4af"],
    shape: `<rect x="44" y="44" width="132" height="132" rx="66" fill="#fff1f2" opacity="0.22"/><circle cx="110" cy="110" r="34" fill="#ffe4e6" opacity="0.85"/>`,
  },
  {
    title: "Monolith",
    subtitle: "Slate Study",
    bg: ["#18181b", "#52525b", "#e4e4e7"],
    shape: `<rect x="74" y="38" width="72" height="182" rx="6" fill="#09090b" opacity="0.65"/><circle cx="146" cy="86" r="26" fill="#f4f4f5" opacity="0.9"/>`,
  },
];

function slideSvg(s: (typeof SLIDES)[number]) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${s.bg[0]}"/><stop offset="55%" stop-color="${s.bg[1]}"/><stop offset="100%" stop-color="${s.bg[2]}"/></linearGradient></defs><rect width="220" height="220" fill="url(#g)"/>${s.shape}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export default function BeuiCylinderCarouselDemo() {
  const [variant, setVariant] = useState<CylinderVariant>("concave");
  const [autoRotate, setAutoRotate] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const active = SLIDES[activeIndex] ?? SLIDES[0];

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <button
          type="button"
          onClick={() => setAutoRotate((v) => !v)}
          className={`cursor-pointer rounded-lg border px-3 py-1.5 text-[13px] font-medium transition-colors ${
            autoRotate
              ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900"
              : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
          }`}
        >
          {autoRotate ? "停止自动旋转" : "开启自动旋转"}
        </button>
      </div>

      <div className="w-full rounded-xl border border-border/60 bg-background/80 py-4 shadow-xs">
        <CylinderCarousel
          variant={variant}
          itemSize={164}
          visibleItems={5}
          minScale={0.52}
          height={224}
          snap
          autoRotate={autoRotate}
          autoRotateSpeed={0.45}
          onIndexChange={setActiveIndex}
        >
          {SLIDES.map((slide, idx) => (
            <div
              key={slide.title}
              className="relative h-full w-full overflow-hidden rounded-[26%] border border-white/25 shadow-lg"
            >
              <img
                src={slideSvg(slide)}
                alt={slide.title}
                draggable={false}
                className="pointer-events-none h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/25 to-transparent px-3 pt-5 pb-2.5 text-center text-white">
                <div className="truncate text-xs font-semibold leading-tight">{slide.title}</div>
                <div className="text-[10px] opacity-75">{String(idx + 1).padStart(2, "0")}</div>
              </div>
            </div>
          ))}
        </CylinderCarousel>
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">
          {String(activeIndex + 1).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")} · {active.title}
        </span>
        <span>·</span>
        <span>拖拽轻甩、滚轮或方向键旋转</span>
      </div>
    </div>
  );
}
