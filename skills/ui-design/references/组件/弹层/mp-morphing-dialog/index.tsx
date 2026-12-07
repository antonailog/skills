// 来源：https://motion-primitives.com/docs/morphing-dialog | 许可证：MIT（ibelick/motion-primitives 仓库）
// 移植说明：完整保留 Motion Primitives MorphingDialog 的共享 layoutId 变身动效（卡片框、图片、标题、副标题同步形变）；Portal 改挂进预览卡片、fixed 改为 absolute、并跳过全局 body overflow-hidden；演示卡片插图改为内联 Data URI SVG 以保证离线单文件 HTML 可用。

import { useState } from "react";
import { PlusIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  MorphingDialog,
  MorphingDialogClose,
  MorphingDialogContainer,
  MorphingDialogContent,
  MorphingDialogDescription,
  MorphingDialogImage,
  MorphingDialogSubtitle,
  MorphingDialogTitle,
  MorphingDialogTrigger,
} from "./morphing-dialog";

const VARIANTS = [
  { key: "single", label: "经典单卡展开" },
  { key: "grid", label: "双卡画廊" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

// 内联 SVG data URI，离线单文件 HTML 零外链依赖
const LAMP_ART =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400">
  <defs>
    <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f5efe6"/>
      <stop offset="100%" stop-color="#dfd3c3"/>
    </linearGradient>
    <radialGradient id="glow1" cx="56%" cy="38%" r="42%">
      <stop offset="0%" stop-color="#fff7d6" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="#fff7d6" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="600" height="400" fill="url(#bg1)"/>
  <circle cx="340" cy="150" r="165" fill="url(#glow1)"/>
  <ellipse cx="300" cy="342" rx="120" ry="18" fill="#000" fill-opacity="0.1"/>
  <rect x="242" y="316" width="116" height="22" rx="11" fill="#2c2a29"/>
  <path d="M298 316 L244 196 L332 118" stroke="#3f3d3b" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <circle cx="244" cy="196" r="10" fill="#c79b5b"/>
  <path d="M312 104 L388 136 L362 184 L298 144 Z" fill="#2c2a29"/>
  <ellipse cx="375" cy="160" rx="13" ry="28" transform="rotate(27 375 160)" fill="#fff4c4"/>
</svg>`);

const TURNTABLE_ART =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400">
  <defs>
    <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#e9edf2"/>
      <stop offset="100%" stop-color="#cfd6df"/>
    </linearGradient>
  </defs>
  <rect width="600" height="400" fill="url(#bg2)"/>
  <rect x="118" y="88" width="364" height="230" rx="16" fill="#f8f9fa" stroke="#c3cad4" stroke-width="4"/>
  <rect x="118" y="88" width="24" height="230" rx="6" fill="#b4835a"/>
  <rect x="458" y="88" width="24" height="230" rx="6" fill="#b4835a"/>
  <circle cx="256" cy="204" r="82" fill="#1e2024"/>
  <circle cx="256" cy="204" r="62" fill="none" stroke="#34383f" stroke-width="2"/>
  <circle cx="256" cy="204" r="42" fill="none" stroke="#34383f" stroke-width="2"/>
  <circle cx="256" cy="204" r="22" fill="#d94e34"/>
  <circle cx="256" cy="204" r="5" fill="#f8f9fa"/>
  <line x1="364" y1="128" x2="314" y2="236" stroke="#646a73" stroke-width="7" stroke-linecap="round"/>
  <circle cx="364" cy="128" r="14" fill="#8b929d"/>
  <rect x="386" y="138" width="46" height="14" rx="4" fill="#d4d9e0"/>
  <rect x="386" y="164" width="46" height="14" rx="4" fill="#d4d9e0"/>
  <circle cx="409" cy="242" r="16" fill="#2b2f36"/>
</svg>`);

const ITEMS = [
  {
    id: "eb27",
    title: "EB27",
    subtitle: "Edouard Wilfrid Buquet",
    year: "1927 · Paris",
    image: LAMP_ART,
    summary:
      "Little is known about the life of Édouard-Wilfrid Buquet. He was born in France in 1866, but the time and place of his death is unfortunately a mystery.",
    detail:
      "Research conducted in the 1970s revealed that he'd designed the EB 27 double-arm desk lamp in 1925, handcrafting it from nickel-plated brass, aluminium and varnished wood.",
  },
  {
    id: "sk4",
    title: "SK 4 Phonosuper",
    subtitle: "Dieter Rams & Hans Gugelot",
    year: "1956 · Frankfurt",
    image: TURNTABLE_ART,
    summary:
      "Nicknamed Snow White's Coffin, the SK 4 replaced heavy timber cabinets with painted sheet metal, elm side panels, and an acrylic lid.",
    detail:
      "It established the visual vocabulary of functionalist consumer electronics that still shapes modern hardware and interface design.",
  },
];

function MorphingCard({
  item,
  container,
  compact = false,
}: {
  item: (typeof ITEMS)[number];
  container: HTMLDivElement | null;
  compact?: boolean;
}) {
  return (
    <MorphingDialog
      contained
      transition={{
        type: "spring",
        bounce: 0.05,
        duration: 0.25,
      }}
    >
      <MorphingDialogTrigger
        style={{ borderRadius: "12px" }}
        className={
          compact
            ? "flex w-full flex-col overflow-hidden border border-zinc-950/10 bg-white shadow-xs dark:border-zinc-50/10 dark:bg-zinc-900"
            : "flex w-full max-w-[270px] flex-col overflow-hidden border border-zinc-950/10 bg-white shadow-xs dark:border-zinc-50/10 dark:bg-zinc-900"
        }
      >
        <MorphingDialogImage
          src={item.image}
          alt={item.title}
          className={
            compact
              ? "h-36 w-full object-cover"
              : "h-48 w-full object-cover"
          }
        />
        <div className="flex grow flex-row items-end justify-between p-3">
          <div>
            <MorphingDialogTitle className="text-sm font-medium text-zinc-950 dark:text-zinc-50">
              {item.title}
            </MorphingDialogTitle>
            <MorphingDialogSubtitle className="text-xs text-zinc-600 dark:text-zinc-400">
              {item.subtitle}
            </MorphingDialogSubtitle>
          </div>
          <span
            aria-hidden
            className="relative ml-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-zinc-950/10 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 dark:border-zinc-50/10 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
          >
            <PlusIcon size={12} />
          </span>
        </div>
      </MorphingDialogTrigger>

      <MorphingDialogContainer container={container}>
        <MorphingDialogContent
          style={{ borderRadius: "20px" }}
          className="pointer-events-auto relative flex max-h-[410px] w-full max-w-[440px] flex-col overflow-hidden border border-zinc-950/10 bg-white shadow-xl dark:border-zinc-50/10 dark:bg-zinc-900"
        >
          <MorphingDialogImage
            src={item.image}
            alt={item.title}
            className="h-44 w-full shrink-0 object-cover"
          />
          <div className="overflow-y-auto p-5">
            <div className="flex items-baseline justify-between gap-2">
              <MorphingDialogTitle className="text-xl font-semibold text-zinc-950 dark:text-zinc-50">
                {item.title}
              </MorphingDialogTitle>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                {item.year}
              </span>
            </div>
            <MorphingDialogSubtitle className="text-sm text-zinc-600 dark:text-zinc-400">
              {item.subtitle}
            </MorphingDialogSubtitle>
            <MorphingDialogDescription
              disableLayoutAnimation
              variants={{
                initial: { opacity: 0, scale: 0.85, y: 40 },
                animate: { opacity: 1, scale: 1, y: 0 },
                exit: { opacity: 0, scale: 0.85, y: 40 },
              }}
            >
              <p className="mt-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                {item.summary}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                {item.detail}
              </p>
            </MorphingDialogDescription>
          </div>
          <MorphingDialogClose className="inline-flex size-8 items-center justify-center rounded-full bg-white/85 text-zinc-800 shadow-xs backdrop-blur-xs hover:bg-white dark:bg-zinc-900/85 dark:text-zinc-100" />
        </MorphingDialogContent>
      </MorphingDialogContainer>
    </MorphingDialog>
  );
}

export default function MpMorphingDialogDemo() {
  const [variant, setVariant] = useState<Variant>("single");
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div
        ref={setContainer}
        className="relative flex h-[450px] w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border bg-background p-6"
      >
        {variant === "single" ? (
          <MorphingCard item={ITEMS[0]} container={container} />
        ) : (
          <div className="grid w-full max-w-[460px] grid-cols-2 gap-4">
            {ITEMS.map((item) => (
              <MorphingCard
                key={item.id}
                item={item}
                container={container}
                compact
              />
            ))}
          </div>
        )}
        <p className="text-center text-xs text-muted-foreground">
          点击卡片体验共享元素原地展开变身，点遮罩 / 叉号 / Esc 原路缩回
        </p>
      </div>
    </div>
  );
}
