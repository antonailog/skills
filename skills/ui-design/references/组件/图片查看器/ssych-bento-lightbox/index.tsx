// 来源：https://ssych.com/library | 许可证：MIT（savvasicevs/ssych-ui）
// 移植说明：完整移植原作 interactive-bento-gallery.tsx、mac-os-dock.tsx 与 control-classes.ts（4 列不规则 Bento 拖拽换位网格、共享模态灯箱、底部 macOS Dock 物理放大缩略条与 ⌘K 命令菜单）；将弹层与 Dock 的 fixed 改为卡片框内 absolute，修复浅色模式下深色遮罩文字对比度，默认提供清晰图片模式并保留原作模糊色场（Ambient Blur）变体对照，素材采用离线高精 SVG。

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  InteractiveBentoGallery,
  type MediaItemType,
} from "./interactive-bento-gallery";

const VARIANTS = [
  { key: "crisp", label: "清晰图片查看" },
  { key: "ambient", label: "原作氛围色场" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

function makeArtwork(
  c0: string,
  c1: string,
  c2: string,
  accent: string,
  motif: "dashboard" | "wave" | "rings" | "cards" | "arch" | "bars",
): string {
  let body = "";
  if (motif === "dashboard") {
    body = `
      <rect x="64" y="54" width="672" height="392" rx="18" fill="rgba(10,14,24,0.56)" stroke="rgba(255,255,255,0.16)"/>
      <rect x="92" y="84" width="180" height="22" rx="6" fill="${accent}" opacity="0.88"/>
      <rect x="92" y="130" width="290" height="140" rx="12" fill="rgba(255,255,255,0.08)"/>
      <path d="M110 245 Q175 170 240 212 T360 162" fill="none" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>
      <rect x="404" y="130" width="304" height="140" rx="12" fill="rgba(255,255,255,0.08)"/>
      <circle cx="486" cy="200" r="42" fill="none" stroke="${c2}" stroke-width="14" stroke-dasharray="180 90"/>
      <rect x="556" y="176" width="120" height="14" rx="7" fill="rgba(255,255,255,0.5)"/>
      <rect x="556" y="206" width="88" height="12" rx="6" fill="rgba(255,255,255,0.28)"/>
      <rect x="92" y="294" width="616" height="120" rx="12" fill="rgba(255,255,255,0.06)"/>
    `;
  } else if (motif === "wave") {
    body = `
      <circle cx="580" cy="140" r="76" fill="${accent}" opacity="0.9"/>
      <path d="M0 290 Q200 180 410 280 T800 240 L800 500 L0 500 Z" fill="${c2}" opacity="0.55"/>
      <path d="M0 365 Q230 280 470 375 T800 330 L800 500 L0 500 Z" fill="${c0}" opacity="0.85"/>
    `;
  } else if (motif === "rings") {
    body = `
      <circle cx="400" cy="250" r="185" fill="none" stroke="${accent}" stroke-width="20" opacity="0.28"/>
      <circle cx="400" cy="250" r="128" fill="none" stroke="${c2}" stroke-width="16" opacity="0.62"/>
      <circle cx="400" cy="250" r="72" fill="${accent}" opacity="0.92"/>
    `;
  } else if (motif === "cards") {
    body = `
      <rect x="110" y="96" width="240" height="308" rx="20" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.2)"/>
      <rect x="380" y="64" width="310" height="164" rx="20" fill="${accent}" opacity="0.85"/>
      <rect x="380" y="252" width="310" height="152" rx="20" fill="rgba(10,12,20,0.45)" stroke="rgba(255,255,255,0.16)"/>
      <circle cx="230" cy="214" r="56" fill="${c2}" opacity="0.85"/>
    `;
  } else if (motif === "arch") {
    body = `
      <rect x="210" y="70" width="380" height="430" rx="190" fill="${c2}" opacity="0.34"/>
      <rect x="290" y="160" width="220" height="340" rx="110" fill="${accent}" opacity="0.88"/>
      <circle cx="400" cy="140" r="36" fill="#ffffff" opacity="0.85"/>
    `;
  } else {
    body = `
      <rect x="130" y="230" width="76" height="190" rx="14" fill="${c2}" opacity="0.72"/>
      <rect x="240" y="140" width="76" height="280" rx="14" fill="${accent}" opacity="0.9"/>
      <rect x="350" y="185" width="76" height="235" rx="14" fill="#ffffff" opacity="0.78"/>
      <rect x="460" y="96" width="76" height="324" rx="14" fill="${accent}" opacity="0.95"/>
      <rect x="570" y="164" width="76" height="256" rx="14" fill="${c2}" opacity="0.8"/>
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c0}"/><stop offset="55%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="800" height="500" fill="url(#bg)"/>${body}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const RAW_ITEMS = [
  {
    id: 1,
    title: "Telemetry Workspace",
    desc: "Real-time analytics canvas with glass surfaces and adaptive density.",
    span: "sm:col-span-2 row-span-2",
    url: makeArtwork("#0f172a", "#1d4ed8", "#60a5fa", "#93c5fd", "dashboard"),
  },
  {
    id: 2,
    title: "Solstice Waves",
    desc: "Generative ocean horizon study rendered with layered light.",
    span: "sm:col-span-1 row-span-2",
    url: makeArtwork("#2e1065", "#7c3aed", "#c4b5fd", "#f9a8d4", "wave"),
  },
  {
    id: 3,
    title: "Orbital Dial",
    desc: "Precision radial gauge crafted for audio & motion hardware.",
    span: "sm:col-span-1 row-span-1",
    url: makeArtwork("#042f2e", "#0f766e", "#5eead4", "#ccfbf1", "rings"),
  },
  {
    id: 4,
    title: "Signal Bars",
    desc: "Latency distribution visualizer for global edge nodes.",
    span: "sm:col-span-1 row-span-1",
    url: makeArtwork("#431407", "#c2410c", "#fb923c", "#fde68a", "bars"),
  },
  {
    id: 5,
    title: "Modular System",
    desc: "Component tokens and adaptive card architecture.",
    span: "sm:col-span-2 row-span-2",
    url: makeArtwork("#18181b", "#3f3f46", "#a1a1aa", "#f59e0b", "cards"),
  },
  {
    id: 6,
    title: "Sandstone Arch",
    desc: "Editorial brand campaign with warm mineral gradients.",
    span: "sm:col-span-2 row-span-2",
    url: makeArtwork("#4c0519", "#be123c", "#fb7185", "#fecdd3", "arch"),
  },
];

export default function SsychBentoLightboxDemo() {
  const [variant, setVariant] = useState<Variant>("crisp");
  const [resetKey, setResetKey] = useState(0);

  const items = useMemo<MediaItemType[]>(
    () =>
      RAW_ITEMS.map((item) => ({
        ...item,
        type: variant === "ambient" ? "ambient" : "image",
      })),
    [variant],
  );

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <button
          type="button"
          onClick={() => setResetKey((k) => k + 1)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3.5" />
          重置顺序
        </button>
      </div>

      <div className="relative h-[520px] w-full overflow-hidden rounded-xl border border-border bg-background">
        <InteractiveBentoGallery
          key={`${variant}-${resetKey}`}
          title="Interactive Bento Gallery"
          description="拖拽砖块重排顺序 · 点击打开灯箱并用底部 macOS Dock 放大缩略条切换"
          mediaItems={items}
        />
      </div>
    </div>
  );
}
