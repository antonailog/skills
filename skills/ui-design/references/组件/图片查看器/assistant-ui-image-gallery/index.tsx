// 来源：https://www.assistant-ui.com/elements/image-gallery | 许可证：MIT（assistant-ui/assistant-ui）
// 移植说明：完整移植原作 elements/image-gallery.tsx 及其附属 surfaces.ts、utils/href.ts（safeHref 协议校验）、utils/range.ts（clamp）；将共享灯箱弹层按卡片框内 absolute 渲染并把方向键/Esc 监听收束到 dialog 节点内避免跨 Demo 冲突；提供多图超量、双图、单图、断图兜底 4 个变体切换，图片采用离线高精 SVG。

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ImageGallery, type GalleryImage } from "./image-gallery";

function makeCardSvg(
  c1: string,
  c2: string,
  accent: string,
  shape: "arch" | "grid" | "peaks" | "rings" | "steps" | "wave" | "prism" | "sun",
) {
  let art = "";
  if (shape === "arch") {
    art = `<rect x="135" y="95" width="330" height="505" rx="165" fill="${accent}" opacity="0.28"/><rect x="210" y="180" width="180" height="420" rx="90" fill="${accent}" opacity="0.86"/><circle cx="300" cy="155" r="34" fill="#fff" opacity="0.9"/>`;
  } else if (shape === "grid") {
    art = `<rect x="70" y="80" width="210" height="210" rx="22" fill="rgba(255,255,255,0.16)"/><rect x="310" y="80" width="220" height="125" rx="22" fill="${accent}" opacity="0.9"/><rect x="310" y="235" width="220" height="285" rx="22" fill="rgba(10,14,24,0.38)"/><rect x="70" y="320" width="210" height="200" rx="22" fill="${accent}" opacity="0.5"/>`;
  } else if (shape === "peaks") {
    art = `<circle cx="430" cy="160" r="56" fill="#fff7ed" opacity="0.92"/><path d="M0 440 L150 250 L290 360 L440 210 L600 370 L600 600 L0 600 Z" fill="${accent}" opacity="0.72"/><path d="M0 510 L190 360 L370 480 L520 355 L600 430 L600 600 L0 600 Z" fill="rgba(12,18,30,0.68)"/>`;
  } else if (shape === "rings") {
    art = `<circle cx="300" cy="300" r="215" fill="none" stroke="${accent}" stroke-width="26" opacity="0.28"/><circle cx="300" cy="300" r="145" fill="none" stroke="#fff" stroke-width="18" opacity="0.55"/><circle cx="300" cy="300" r="76" fill="${accent}" opacity="0.95"/>`;
  } else if (shape === "steps") {
    art = `<rect x="85" y="370" width="85" height="150" rx="14" fill="${accent}" opacity="0.6"/><rect x="195" y="295" width="85" height="225" rx="14" fill="${accent}" opacity="0.78"/><rect x="305" y="210" width="85" height="310" rx="14" fill="#fff" opacity="0.82"/><rect x="415" y="125" width="85" height="395" rx="14" fill="${accent}" opacity="0.96"/>`;
  } else if (shape === "wave") {
    art = `<circle cx="445" cy="145" r="62" fill="${accent}" opacity="0.9"/><path d="M0 320 Q160 220 320 315 T600 280 L600 600 L0 600 Z" fill="rgba(255,255,255,0.22)"/><path d="M0 420 Q180 340 360 430 T600 390 L600 600 L0 600 Z" fill="rgba(10,12,24,0.58)"/>`;
  } else if (shape === "prism") {
    art = `<polygon points="300,90 505,470 95,470" fill="${accent}" opacity="0.88"/><polygon points="300,90 410,470 300,470" fill="#fff" opacity="0.34"/><circle cx="300" cy="355" r="54" fill="rgba(15,23,42,0.45)"/>`;
  } else {
    art = `<circle cx="300" cy="275" r="126" fill="${accent}" opacity="0.92"/><rect y="365" width="600" height="235" fill="rgba(15,23,42,0.55)"/><line x1="170" y1="415" x2="430" y2="415" stroke="#fff" stroke-opacity="0.55" stroke-width="6"/><line x1="210" y1="455" x2="390" y2="455" stroke="#fff" stroke-opacity="0.4" stroke-width="5"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="600" height="600" fill="url(#g)"/>${art}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const ALL_IMAGES: GalleryImage[] = [
  {
    id: "img-1",
    src: makeCardSvg("#0f172a", "#1d4ed8", "#93c5fd", "peaks"),
    alt: "Alpine ridge concept render",
    caption: "Alpine ridge concept render",
    source: { label: "unsplash.com", url: "https://unsplash.com" },
  },
  {
    id: "img-2",
    src: makeCardSvg("#3b0764", "#9333ea", "#f0abfc", "arch"),
    alt: "Editorial sandstone pavilion",
    caption: "Editorial sandstone pavilion",
    source: { label: "archdaily.com", url: "https://www.archdaily.com" },
  },
  {
    id: "img-3",
    src: makeCardSvg("#042f2e", "#0f766e", "#5eead4", "rings"),
    alt: "Radial acoustic hardware study",
    caption: "Radial acoustic study (unsafe href stripped)",
    source: { label: "untrusted-scheme.local", url: "javascript:alert(1)" },
  },
  {
    id: "img-4",
    src: makeCardSvg("#431407", "#c2410c", "#fde68a", "steps"),
    alt: "Modular chart composition",
    caption: "Modular chart composition",
    source: { label: "dribbble.com", url: "https://dribbble.com" },
  },
  {
    id: "img-5",
    src: makeCardSvg("#18181b", "#3f3f46", "#fbbf24", "grid"),
    alt: "Bento dashboard layout exploration",
    caption: "Bento dashboard exploration",
    source: { label: "assistant-ui.com", url: "https://www.assistant-ui.com" },
  },
  {
    id: "img-6",
    src: makeCardSvg("#4c0519", "#be123c", "#fda4af", "wave"),
    alt: "Solstice horizon gradient",
    caption: "Solstice horizon gradient",
    source: { label: "behance.net", url: "https://www.behance.net" },
  },
  {
    id: "img-7",
    src: makeCardSvg("#1e1b4b", "#4f46e5", "#a5b4fc", "prism"),
    alt: "Refractive prism study",
    caption: "Refractive prism study (+2 overflow item)",
    source: { label: "cosmos.so", url: "https://www.cosmos.so" },
  },
  {
    id: "img-8",
    src: makeCardSvg("#14532d", "#15803d", "#bbf7d0", "sun"),
    alt: "Equinox lake reflection",
    caption: "Equinox lake reflection (+2 overflow item)",
    source: { label: "are.na", url: "https://www.are.na" },
  },
];

const BROKEN_SET: GalleryImage[] = [
  ALL_IMAGES[0],
  {
    id: "img-broken",
    src: "data:image/svg+xml;charset=utf-8,invalid-svg-payload",
    alt: "Broken image placeholder demo",
    caption: "Unavailable remote asset",
    source: { label: "cdn.example.invalid", url: "https://example.com" },
  },
  ALL_IMAGES[2],
];

const VARIANTS = [
  { key: "multi", label: "多图 +2 角标" },
  { key: "pair", label: "双图" },
  { key: "single", label: "单图" },
  { key: "broken", label: "断图兜底" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function AssistantUIImageGalleryDemo() {
  const [variant, setVariant] = useState<Variant>("multi");
  const [stageEl, setStageEl] = useState<HTMLDivElement | null>(null);

  const images =
    variant === "multi"
      ? ALL_IMAGES
      : variant === "pair"
        ? ALL_IMAGES.slice(0, 2)
        : variant === "single"
          ? ALL_IMAGES.slice(0, 1)
          : BROKEN_SET;

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div
        ref={setStageEl}
        className="relative flex min-h-[420px] w-full flex-col justify-center overflow-hidden rounded-xl border border-border bg-background p-5"
      >
        <div className="mx-auto flex w-full max-w-md flex-col gap-3">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-foreground">
              <Sparkles className="size-3.5" />
            </span>
            <div className="min-w-0 flex-1 space-y-2.5">
              <p className="text-sm leading-relaxed text-foreground">
                {variant === "multi"
                  ? "已生成 8 张视觉参考图（默认展示 6 张，末格显示 +2 超量角标），点击任意一张进入共享灯箱："
                  : variant === "pair"
                    ? "以下为两组构图对比图，点击查看大图并可用键盘 ← / → 切换："
                    : variant === "single"
                      ? "单张附图展示态（灯箱内前后切图按钮自动禁用）："
                      : "含加载失败图片时的 ImageOffIcon 兜底占位（网格与灯箱内同步兜底）："}
              </p>
              <ImageGallery
                key={variant}
                images={images}
                maxVisible={6}
                portalContainer={stageEl}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
