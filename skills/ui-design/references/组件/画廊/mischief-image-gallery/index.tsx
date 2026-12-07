// 来源：https://ui.tinkererslabs.com/docs/components/image-gallery/（image-gallery / image-grid / lightbox），许可证 MIT
// 移植：完整保留 Grid / Masonry 双布局切换与基于 @base-ui/react/dialog 的无障碍灯箱（前后切换、计数、下载与键盘导航）；
// 为 Lightbox 新增 portalContainer + 非模态适配，使灯箱浮层限定在 1500×560 迷你应用框内；图片为不同宽高比的离线 SVG 构图。
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  ImageGallery,
  type ImageGalleryItem,
  type ImageGalleryLayout,
} from "./image-gallery";

const VARIANTS = [
  { key: "grid", label: "Grid 等比网格" },
  { key: "masonry", label: "Masonry 瀑布流" },
  { key: "empty", label: "空数据态" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

function makePhotoSvg(
  w: number,
  h: number,
  colors: [string, string, string],
  accent: string,
  shape: "ridge" | "arch" | "horizon" | "frames",
): string {
  let content = "";
  if (shape === "ridge") {
    content = `
      <circle cx="${w * 0.72}" cy="${h * 0.28}" r="${Math.min(w, h) * 0.14}" fill="${accent}" opacity="0.9"/>
      <path d="M0 ${h * 0.72} L${w * 0.34} ${h * 0.38} L${w * 0.64} ${h * 0.66} L${w * 0.88} ${h * 0.44} L${w} ${h * 0.62} L${w} ${h} L0 ${h} Z" fill="${colors[0]}" opacity="0.82"/>
    `;
  } else if (shape === "arch") {
    const r = Math.min(w, h) * 0.28;
    content = `
      <path d="M${w * 0.5 - r} ${h} L${w * 0.5 - r} ${h * 0.48} A${r} ${r} 0 0 1 ${w * 0.5 + r} ${h * 0.48} L${w * 0.5 + r} ${h} Z" fill="${accent}" opacity="0.88"/>
      <circle cx="${w * 0.5}" cy="${h * 0.34}" r="${r * 0.36}" fill="#ffffff" opacity="0.8"/>
    `;
  } else if (shape === "horizon") {
    content = `
      <circle cx="${w * 0.5}" cy="${h * 0.44}" r="${Math.min(w, h) * 0.24}" fill="${accent}" opacity="0.92"/>
      <rect x="0" y="${h * 0.54}" width="${w}" height="${h * 0.46}" fill="${colors[0]}" opacity="0.7"/>
      <line x1="${w * 0.2}" y1="${h * 0.65}" x2="${w * 0.8}" y2="${h * 0.65}" stroke="#ffffff" stroke-width="4" opacity="0.45"/>
      <line x1="${w * 0.3}" y1="${h * 0.76}" x2="${w * 0.7}" y2="${h * 0.76}" stroke="#ffffff" stroke-width="3" opacity="0.3"/>
    `;
  } else {
    content = `
      <rect x="${w * 0.14}" y="${h * 0.16}" width="${w * 0.34}" height="${h * 0.64}" rx="12" fill="${accent}" opacity="0.85"/>
      <rect x="${w * 0.52}" y="${h * 0.28}" width="${w * 0.34}" height="${h * 0.52}" rx="12" fill="${colors[0]}" opacity="0.72"/>
    `;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${colors[0]}"/><stop offset="55%" stop-color="${colors[1]}"/><stop offset="100%" stop-color="${colors[2]}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#bg)"/>${content}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const GALLERY_IMAGES: ImageGalleryItem[] = [
  {
    id: "kyoto-dusk",
    alt: "Kyoto Dusk Pavilion",
    caption: "Kyoto Dusk Pavilion",
    description: "Shot at blue hour along the cedar veranda · 35mm f/2",
    width: 600,
    height: 820,
    src: makePhotoSvg(600, 820, ["#172554", "#3b82f6", "#bfdbfe"], "#fde68a", "arch"),
  },
  {
    id: "atacama-ridge",
    alt: "Atacama Ridge",
    caption: "Atacama Ridge",
    description: "High-desert wind lines at sunset · 85mm f/4",
    width: 800,
    height: 520,
    src: makePhotoSvg(800, 520, ["#431407", "#c2410c", "#fdba74"], "#fef3c7", "ridge"),
  },
  {
    id: "oslo-harbor",
    alt: "Oslo Winter Harbor",
    caption: "Oslo Winter Harbor",
    description: "Still water and Nordic twilight · 50mm f/1.8",
    width: 640,
    height: 640,
    src: makePhotoSvg(640, 640, ["#082f49", "#0284c7", "#7dd3fc"], "#f8fafc", "horizon"),
  },
  {
    id: "concrete-atrium",
    alt: "Concrete Atrium",
    caption: "Concrete Atrium",
    description: "Brutalist gallery skylight study · 24mm f/5.6",
    width: 600,
    height: 780,
    src: makePhotoSvg(600, 780, ["#18181b", "#52525b", "#d4d4d8"], "#fafafa", "frames"),
  },
  {
    id: "moss-valley",
    alt: "Moss Valley Fog",
    caption: "Moss Valley Fog",
    description: "Morning mist over volcanic hills · 70mm f/2.8",
    width: 800,
    height: 500,
    src: makePhotoSvg(800, 500, ["#052e16", "#15803d", "#86efac"], "#ecfccb", "ridge"),
  },
  {
    id: "violet-solstice",
    alt: "Violet Solstice",
    caption: "Violet Solstice",
    description: "Horizon glow over calm bay · 50mm f/2.2",
    width: 640,
    height: 760,
    src: makePhotoSvg(640, 760, ["#2e1065", "#7c3aed", "#ddd6fe"], "#fbcfe8", "horizon"),
  },
  {
    id: "ochre-colonnade",
    alt: "Ochre Colonnade",
    caption: "Ochre Colonnade",
    description: "Afternoon shadows across sandstone arches · 40mm f/4",
    width: 760,
    height: 520,
    src: makePhotoSvg(760, 520, ["#451a03", "#d97706", "#fde68a"], "#fffbeb", "arch"),
  },
  {
    id: "crimson-gallery",
    alt: "Crimson Study",
    caption: "Crimson Study",
    description: "Architectural facade under low sun · 28mm f/3.2",
    width: 640,
    height: 620,
    src: makePhotoSvg(640, 620, ["#4c0519", "#be123c", "#fda4af"], "#ffe4e6", "frames"),
  },
  {
    id: "teal-cove",
    alt: "Emerald Cove",
    caption: "Emerald Cove",
    description: "Aerial coastline contours · 35mm f/5.6",
    width: 780,
    height: 540,
    src: makePhotoSvg(780, 540, ["#042f2e", "#0f766e", "#5eead4"], "#ccfbf1", "ridge"),
  },
].map((item) => ({ ...item, downloadUrl: item.src }));

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("grid");
  const [portalEl, setPortalEl] = useState<HTMLDivElement | null>(null);

  const layout: ImageGalleryLayout = variant === "masonry" ? "masonry" : "grid";

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <div
        ref={setPortalEl}
        className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background"
      >
        <div className="h-full overflow-y-auto px-6 py-5">
          <div className="mx-auto max-w-5xl">
            <ImageGallery
              title="Field Notes Archive"
              images={variant === "empty" ? [] : GALLERY_IMAGES}
              layout={layout}
              onLayoutChange={(next) => setVariant(next)}
              portalContainer={portalEl}
              emptyState="No photographs in this collection yet."
            />
          </div>
        </div>
      </div>
    </div>
  );
}
