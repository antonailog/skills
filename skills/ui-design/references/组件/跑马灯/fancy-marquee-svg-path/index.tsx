// 来源: https://www.fancycomponents.dev/docs/components/blocks/marquee-along-svg-path (https://fancycomponents.dev/r/marquee-along-svg-path.json) | 许可证: MIT (danielpetho/fancy)
// 移植改动: 将原本在 .map() 中直接调用的 Motion Hook 抽离为 MarqueePathItem 子组件以符合 React Rules of Hooks；补充 ResizeObserver 与安全释放 pointerCapture；默认使用离线 SVG 视觉海报卡片，并通过 VariantTabs 切换波浪轨、8字景深环与滚速联动轨。

import { useRef, useState } from "react";
import { ArrowLeftRight, Eye, EyeOff } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import MarqueeAlongSvgPath from "./marquee-along-svg-path";

interface CardArt {
  id: string;
  label: string;
  svg: string;
}

function toDataUri(svg: string) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const CARDS: CardArt[] = [
  {
    id: "c1",
    label: "01 SUNSET",
    svg: toDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff6b4a"/><stop offset="60%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient></defs><rect width="160" height="160" fill="url(#a)"/><circle cx="80" cy="68" r="34" fill="#fef3c7" opacity="0.92"/><path d="M0 106 Q40 90 80 106 T160 106 L160 160 L0 160 Z" fill="#1e1b4b" opacity="0.85"/></svg>`,
    ),
  },
  {
    id: "c2",
    label: "02 BAUHAUS",
    svg: toDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><rect width="160" height="160" fill="#f4efe6"/><rect x="16" y="16" width="60" height="128" fill="#e63946"/><circle cx="110" cy="62" r="34" fill="#1d3557"/><polygon points="78,144 146,144 112,92" fill="#ffb703"/></svg>`,
    ),
  },
  {
    id: "c3",
    label: "03 COBALT",
    svg: toDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><defs><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#1e3a8a"/></linearGradient></defs><rect width="160" height="160" fill="url(#c)"/><path d="M0 98 C45 66 95 126 160 80 L160 160 L0 160 Z" fill="#38bdf8" opacity="0.6"/><circle cx="120" cy="40" r="16" fill="#e0f2fe"/></svg>`,
    ),
  },
  {
    id: "c4",
    label: "04 EMERALD",
    svg: toDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><rect width="160" height="160" fill="#064e3b"/><circle cx="48" cy="80" r="44" fill="#10b981" opacity="0.5"/><circle cx="112" cy="80" r="44" fill="#a7f3d0" opacity="0.65"/><line x1="0" y1="80" x2="160" y2="80" stroke="#ecfdf5" stroke-width="2" stroke-dasharray="5 5"/></svg>`,
    ),
  },
  {
    id: "c5",
    label: "05 PRISM",
    svg: toDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><defs><linearGradient id="e" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3b0764"/><stop offset="50%" stop-color="#9333ea"/><stop offset="100%" stop-color="#ec4899"/></linearGradient></defs><rect width="160" height="160" fill="url(#e)"/><polygon points="80,22 134,132 26,132" fill="none" stroke="#fdf4ff" stroke-width="3"/><polygon points="80,48 116,120 44,120" fill="#f5d0fe" opacity="0.3"/></svg>`,
    ),
  },
  {
    id: "c6",
    label: "06 MONO",
    svg: toDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><rect width="160" height="160" fill="#18181b"/><rect x="24" y="26" width="30" height="108" rx="4" fill="#fafafa"/><rect x="64" y="42" width="30" height="92" rx="4" fill="#a1a1aa"/><rect x="104" y="60" width="36" height="74" rx="4" fill="#f97316"/></svg>`,
    ),
  },
];

// Smooth cubic wave across 640x320 coordinate space
const WAVE_PATH =
  "M -60 190 C 80 55, 200 55, 320 165 C 440 275, 560 275, 700 135";

// Closed figure-8 / infinity loop where rolling z-index shows depth crossovers
const LOOP_PATH =
  "M 320 160 C 320 65, 540 65, 540 160 C 540 255, 320 255, 320 160 C 320 65, 100 65, 100 160 C 100 255, 320 255, 320 160 Z";

// Sweeping arch for scroll-velocity demo
const ARCH_PATH = "M -50 245 Q 320 15 690 245";

const VARIANTS = [
  { key: "wave", label: "波浪路径" },
  { key: "loop", label: "8字景深环" },
  { key: "scroll", label: "滚速联动轨" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

function PosterCard({ card }: { card: CardArt }) {
  return (
    <div className="group relative h-[76px] w-[76px] overflow-hidden rounded-xl border border-black/15 bg-card shadow-md transition-transform duration-300 hover:scale-110 dark:border-white/15">
      <img
        src={card.svg}
        alt={card.label}
        draggable={false}
        className="h-full w-full object-cover"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-1.5 py-1 text-center font-mono text-[9px] font-medium tracking-wider text-white">
        {card.label}
      </div>
    </div>
  );
}

function ScrollPathShowcase({
  showPath,
  direction,
}: {
  showPath: boolean;
  direction: "normal" | "reverse";
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={scrollRef}
      className="relative h-[320px] w-full overflow-y-auto rounded-xl border bg-background"
    >
      <div className="relative h-[780px] w-full">
        <div className="sticky top-0 flex h-[320px] w-full flex-col items-center justify-center overflow-hidden">
          <p className="pointer-events-none absolute top-3 z-20 rounded-full border bg-background/85 px-3 py-1 text-[11px] text-muted-foreground backdrop-blur-xs">
            在框内上下滚轮滑动，卡片将沿拱形路径加速并反转方向
          </p>
          <MarqueeAlongSvgPath
            path={ARCH_PATH}
            viewBox="0 0 640 320"
            className="h-full w-full text-foreground"
            baseVelocity={7}
            direction={direction}
            repeat={2}
            slowdownOnHover
            slowDownFactor={0.18}
            draggable
            dragAwareDirection
            dragSensitivity={0.18}
            grabCursor
            useScrollVelocity
            scrollAwareDirection
            scrollContainer={scrollRef}
            showPath={showPath}
            enableRollingZIndex
            responsive
          >
            {CARDS.map((card) => (
              <PosterCard key={card.id} card={card} />
            ))}
          </MarqueeAlongSvgPath>
        </div>
      </div>
    </div>
  );
}

export default function FancyMarqueeSvgPathDemo() {
  const [variant, setVariant] = useState<VariantKey>("wave");
  const [showPath, setShowPath] = useState(true);
  const [direction, setDirection] = useState<"normal" | "reverse">("normal");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setShowPath((s) => !s)}
          >
            {showPath ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
            路径线
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              setDirection((d) => (d === "normal" ? "reverse" : "normal"))
            }
          >
            <ArrowLeftRight className="size-3.5" />
            {direction === "normal" ? "正向" : "反向"}
          </Button>
        </div>
      </div>

      {variant === "wave" && (
        <div className="relative h-[320px] w-full overflow-hidden rounded-xl border bg-background">
          <MarqueeAlongSvgPath
            key="wave"
            path={WAVE_PATH}
            viewBox="0 0 640 320"
            className="h-full w-full text-foreground"
            baseVelocity={8}
            direction={direction}
            repeat={2}
            slowdownOnHover
            slowDownFactor={0.15}
            draggable
            dragAwareDirection
            dragSensitivity={0.18}
            grabCursor
            showPath={showPath}
            enableRollingZIndex
            responsive
          >
            {CARDS.map((card) => (
              <PosterCard key={card.id} card={card} />
            ))}
          </MarqueeAlongSvgPath>
        </div>
      )}

      {variant === "loop" && (
        <div className="relative h-[320px] w-full overflow-hidden rounded-xl border bg-background">
          <MarqueeAlongSvgPath
            key="loop"
            path={LOOP_PATH}
            viewBox="0 0 640 320"
            className="h-full w-full text-foreground"
            baseVelocity={6.5}
            direction={direction}
            repeat={2}
            slowdownOnHover
            slowDownFactor={0.15}
            draggable
            dragAwareDirection
            dragSensitivity={0.16}
            grabCursor
            showPath={showPath}
            enableRollingZIndex
            zIndexBase={2}
            zIndexRange={20}
            responsive
          >
            {CARDS.map((card) => (
              <PosterCard key={card.id} card={card} />
            ))}
          </MarqueeAlongSvgPath>
        </div>
      )}

      {variant === "scroll" && (
        <ScrollPathShowcase showPath={showPath} direction={direction} />
      )}

      <p className="text-center text-xs text-muted-foreground">
        按住轨道左右拖甩可惯性滑动并反转方向 · 悬停卡片平滑减速 · 沿路径切线自动旋转与动态 z-index 层叠
      </p>
    </div>
  );
}
