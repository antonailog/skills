// 来源：https://uselayouts.com/docs/components/dynamic-grid-gallery | 许可证：MIT (https://github.com/iurvish/uselayouts/blob/main/LICENSE)
// 移植修改：完整保留 3×2 纯 CSS Grid 行列轨道联动扩张（1.95fr vs 0.9fr）、平滑贝塞尔过渡与微幅暗角消退；适配 1500×560 布局类迷你应用框，顶部提供原作默认锐角与圆角强扩张两组参数切换。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";

export interface GalleryItem {
  id: string | number;
  src: string;
  alt?: string;
  title?: string;
}

export interface DynamicGridGalleryProps {
  items?: GalleryItem[];
  gap?: number;
  expandFactor?: number;
  rounded?: string;
  className?: string;
}

export const DEFAULT_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 1,
    title: "Dune Crests",
    src: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?q=80&w=1400&auto=format&fit=crop",
    alt: "Sculptural desert sand dunes with dramatic warm golden shadows",
  },
  {
    id: 2,
    title: "Canyon Glow",
    src: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?q=80&w=1400&auto=format&fit=crop",
    alt: "Smooth flowing sandstone slot canyon with rich terracotta tones",
  },
  {
    id: 3,
    title: "Golden Monolith",
    src: "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?q=80&w=1400&auto=format&fit=crop",
    alt: "Towering desert rock formations in golden hour sunset light",
  },
  {
    id: 4,
    title: "Terracotta Ridges",
    src: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=1400&auto=format&fit=crop",
    alt: "Vast desert canyon highway framed by warm red rock formations",
  },
  {
    id: 5,
    title: "Sahara Solitude",
    src: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=1400&auto=format&fit=crop",
    alt: "Minimalist undulating sand dunes with deep warm contrast",
  },
  {
    id: 6,
    title: "Sedona Sunset",
    src: "https://images.unsplash.com/photo-1473580044384-7ba9967e16a0?q=80&w=1400&auto=format&fit=crop",
    alt: "Warm amber horizon across rugged desert cliffs and plateau",
  },
];

export function DynamicGridGallery({
  items = DEFAULT_GALLERY_ITEMS,
  gap = 10.1,
  expandFactor = 1.95,
  rounded = "rounded-none",
  className = "",
}: DynamicGridGalleryProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const getGridTemplate = () => {
    const cols = 3;
    const rows = 2;

    if (hoveredIndex === null) {
      return {
        gridTemplateColumns: "1fr 1fr 1fr",
        gridTemplateRows: "1fr 1fr",
      };
    }

    const hoveredRow = Math.floor(hoveredIndex / cols);
    const hoveredCol = hoveredIndex % cols;

    const rowTemplates = Array.from({ length: rows }, (_, r) =>
      r === hoveredRow ? `${expandFactor}fr` : "0.9fr",
    ).join(" ");

    const colTemplates = Array.from({ length: cols }, (_, c) =>
      c === hoveredCol ? `${expandFactor}fr` : "0.9fr",
    ).join(" ");

    return {
      gridTemplateColumns: colTemplates,
      gridTemplateRows: rowTemplates,
    };
  };

  const gridStyles = getGridTemplate();

  return (
    <div
      className={`relative h-full min-h-0 w-full select-none ${className}`}
      onMouseLeave={() => setHoveredIndex(null)}
    >
      <div
        className="grid h-full w-full transition-[grid-template-columns,grid-template-rows] duration-500 ease-[cubic-bezier(0.25,1,0.5,1)]"
        style={{
          gridTemplateColumns: gridStyles.gridTemplateColumns,
          gridTemplateRows: gridStyles.gridTemplateRows,
          gap: `${gap}px`,
        }}
      >
        {items.slice(0, 6).map((item, index) => {
          const isHovered = hoveredIndex === index;

          return (
            <div
              key={item.id || index}
              onMouseEnter={() => setHoveredIndex(index)}
              className={`group relative h-full w-full cursor-pointer select-none overflow-hidden bg-neutral-900 ${rounded}`}
            >
              <img
                src={item.src}
                alt={item.alt || item.title || ""}
                loading={index < 3 ? "eager" : "lazy"}
                className="absolute inset-0 h-full w-full object-cover object-center filter brightness-[0.98] contrast-[1.04] transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div
                className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-black/10 transition-opacity duration-300 ${
                  isHovered ? "opacity-0" : "opacity-40"
                }`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

const PRESETS = [
  { key: "default", label: "原作默认 (锐角 · 1.95×)" },
  { key: "dramatic", label: "圆角强扩张 (2.6×)" },
] as const;

type PresetKey = (typeof PRESETS)[number]["key"];

export default function UseLayoutsDynamicGridDemo() {
  const [preset, setPreset] = useState<PresetKey>("default");

  return (
    <div className="relative flex h-[560px] w-full flex-col gap-3 overflow-hidden rounded-xl border bg-background p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={PRESETS} value={preset} onChange={setPreset} />
        <span className="text-xs text-muted-foreground">
          悬停任意图块，同步扩张其所在行与列轨道占比
        </span>
      </div>

      <div className="min-h-0 flex-1">
        <DynamicGridGallery
          expandFactor={preset === "dramatic" ? 2.6 : 1.95}
          rounded={preset === "dramatic" ? "rounded-xl" : "rounded-none"}
          gap={preset === "dramatic" ? 12 : 10.1}
        />
      </div>
    </div>
  );
}
