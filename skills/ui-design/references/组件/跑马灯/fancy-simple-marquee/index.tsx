// 来源: https://www.fancycomponents.dev/docs/components/blocks/simple-marquee | 许可证: MIT (danielpetho/fancy)
// 移植说明: 保留原 Motion useAnimationFrame 引擎（悬停平滑减速、可拖拽抓甩反转、滚速叠加、水平/垂直四向）；修复松手时恢复 grab 光标与安全释放 pointer capture；画廊卡片采用离线可用的内联 SVG 视觉海报

import { useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import SimpleMarquee from "./simple-marquee";

interface Artwork {
  id: string;
  title: string;
  series: string;
  svg: string;
}

function toDataUri(svg: string) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const ARTWORKS: Artwork[] = [
  {
    id: "art-1",
    title: "Solaris Horizon",
    series: "01 / PRINT",
    svg: toDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff6b4a"/><stop offset="55%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient></defs><rect width="320" height="240" fill="url(#g1)"/><circle cx="160" cy="112" r="54" fill="#fef3c7" opacity="0.92"/><rect y="146" width="320" height="94" fill="#0f172a" opacity="0.58"/><path d="M0 156 Q80 132 160 156 T320 156 L320 240 L0 240 Z" fill="#1e1b4b" opacity="0.82"/></svg>`,
    ),
  },
  {
    id: "art-2",
    title: "Bauhaus Grid IV",
    series: "02 / FORM",
    svg: toDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"><rect width="320" height="240" fill="#f4efe6"/><rect x="24" y="24" width="120" height="192" fill="#e63946"/><circle cx="218" cy="96" r="64" fill="#1d3557"/><polygon points="150,216 296,216 223,130" fill="#ffb703"/><rect x="128" y="24" width="18" height="192" fill="#111827"/></svg>`,
    ),
  },
  {
    id: "art-3",
    title: "Cobalt Dune",
    series: "03 / FIELD",
    svg: toDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"><defs><linearGradient id="g3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#1e3a8a"/></linearGradient></defs><rect width="320" height="240" fill="url(#g3)"/><path d="M0 140 C90 95 190 185 320 118 L320 240 L0 240 Z" fill="#38bdf8" opacity="0.55"/><path d="M0 175 C110 135 215 210 320 155 L320 240 L0 240 Z" fill="#0f172a" opacity="0.72"/><circle cx="250" cy="54" r="22" fill="#e0f2fe"/></svg>`,
    ),
  },
  {
    id: "art-4",
    title: "Kinetic Emerald",
    series: "04 / MOTION",
    svg: toDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"><rect width="320" height="240" fill="#064e3b"/><circle cx="80" cy="120" r="78" fill="#10b981" opacity="0.45"/><circle cx="160" cy="120" r="78" fill="#34d399" opacity="0.5"/><circle cx="240" cy="120" r="78" fill="#a7f3d0" opacity="0.65"/><line x1="0" y1="120" x2="320" y2="120" stroke="#ecfdf5" stroke-width="2" stroke-dasharray="6 6"/></svg>`,
    ),
  },
  {
    id: "art-5",
    title: "Velvet Prism",
    series: "05 / OPTIC",
    svg: toDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"><defs><linearGradient id="g5" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3b0764"/><stop offset="50%" stop-color="#9333ea"/><stop offset="100%" stop-color="#ec4899"/></linearGradient></defs><rect width="320" height="240" fill="url(#g5)"/><polygon points="160,28 262,208 58,208" fill="none" stroke="#fdf4ff" stroke-width="3"/><polygon points="160,64 232,190 88,190" fill="#f5d0fe" opacity="0.28"/></svg>`,
    ),
  },
  {
    id: "art-6",
    title: "Monolith No. 9",
    series: "06 / ARCHIVE",
    svg: toDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"><rect width="320" height="240" fill="#18181b"/><rect x="44" y="34" width="54" height="172" rx="4" fill="#fafafa"/><rect x="114" y="58" width="54" height="148" rx="4" fill="#a1a1aa"/><rect x="184" y="84" width="92" height="122" rx="4" fill="#f97316"/></svg>`,
    ),
  },
];

const VARIANTS = [
  { key: "gallery", label: "双向画廊（悬停减速+拖甩）" },
  { key: "vertical", label: "垂直双向画廊" },
  { key: "scroll", label: "滚速联动容器" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

function GalleryItem({ art, compact }: { art: Artwork; compact?: boolean }) {
  return (
    <div
      className={
        compact
          ? "group relative my-2 h-32 w-44 overflow-hidden rounded-lg border border-border/60 bg-muted shadow-xs"
          : "group relative mx-2 h-32 w-48 overflow-hidden rounded-xl border border-border/60 bg-muted shadow-xs"
      }
    >
      <img
        src={art.svg}
        alt={art.title}
        draggable={false}
        className="h-full w-full object-cover transition-transform duration-300 ease-in-out group-hover:scale-108"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-3 py-2 text-white">
        <p className="font-mono text-[10px] tracking-wider text-white/75">
          {art.series}
        </p>
        <p className="text-xs font-medium">{art.title}</p>
      </div>
    </div>
  );
}

function ScrollVelocityShowcase() {
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={scrollRef}
      className="relative h-[320px] w-full overflow-y-auto rounded-xl border bg-background"
    >
      <div className="flex h-[760px] flex-col justify-between">
        <div className="sticky top-0 flex h-[320px] flex-col justify-center gap-3 overflow-hidden py-4">
          <p className="px-4 text-center text-xs font-medium text-muted-foreground">
            在框内上下滚轮滑动，观察轨道随滚速叠加并反转方向
          </p>
          <SimpleMarquee
            className="w-full"
            baseVelocity={7}
            repeat={3}
            direction="left"
            slowdownOnHover
            slowDownFactor={0.15}
            useScrollVelocity
            scrollAwareDirection
            scrollContainer={scrollRef}
            draggable
            grabCursor
          >
            {ARTWORKS.map((art) => (
              <GalleryItem key={art.id} art={art} />
            ))}
          </SimpleMarquee>
          <SimpleMarquee
            className="w-full"
            baseVelocity={7}
            repeat={3}
            direction="right"
            slowdownOnHover
            slowDownFactor={0.15}
            useScrollVelocity
            scrollAwareDirection
            scrollContainer={scrollRef}
            draggable
            grabCursor
          >
            {ARTWORKS.slice()
              .reverse()
              .map((art) => (
                <GalleryItem key={art.id} art={art} />
              ))}
          </SimpleMarquee>
        </div>
      </div>
    </div>
  );
}

export default function FancySimpleMarqueeDemo() {
  const [variant, setVariant] = useState<VariantKey>("gallery");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <span className="text-xs text-muted-foreground">
          悬停平滑减速 · 按住左右拖甩可反转方向
        </span>
      </div>

      {variant === "gallery" && (
        <div className="relative flex w-full flex-col gap-3 overflow-hidden rounded-xl border bg-background py-5">
          <SimpleMarquee
            className="w-full"
            baseVelocity={8}
            repeat={3}
            direction="left"
            slowdownOnHover
            slowDownFactor={0.12}
            slowDownSpringConfig={{ damping: 50, stiffness: 300 }}
            draggable
            dragAwareDirection
            dragSensitivity={0.16}
            dragVelocityDecay={0.95}
            grabCursor
          >
            {ARTWORKS.map((art) => (
              <GalleryItem key={art.id} art={art} />
            ))}
          </SimpleMarquee>

          <SimpleMarquee
            className="w-full"
            baseVelocity={8}
            repeat={3}
            direction="right"
            slowdownOnHover
            slowDownFactor={0.12}
            slowDownSpringConfig={{ damping: 50, stiffness: 300 }}
            draggable
            dragAwareDirection
            dragSensitivity={0.16}
            dragVelocityDecay={0.95}
            grabCursor
          >
            {ARTWORKS.slice()
              .reverse()
              .map((art) => (
                <GalleryItem key={art.id} art={art} />
              ))}
          </SimpleMarquee>
        </div>
      )}

      {variant === "vertical" && (
        <div className="relative flex h-[320px] w-full items-center justify-center gap-4 overflow-hidden rounded-xl border bg-background px-4">
          <SimpleMarquee
            className="h-full"
            baseVelocity={9}
            repeat={3}
            direction="up"
            slowdownOnHover
            slowDownFactor={0.12}
            draggable
            dragAngle={90}
            dragAwareDirection
            dragSensitivity={0.18}
            grabCursor
          >
            {ARTWORKS.map((art) => (
              <GalleryItem key={art.id} art={art} compact />
            ))}
          </SimpleMarquee>
          <SimpleMarquee
            className="h-full"
            baseVelocity={9}
            repeat={3}
            direction="down"
            slowdownOnHover
            slowDownFactor={0.12}
            draggable
            dragAngle={90}
            dragAwareDirection
            dragSensitivity={0.18}
            grabCursor
          >
            {ARTWORKS.slice()
              .reverse()
              .map((art) => (
                <GalleryItem key={art.id} art={art} compact />
              ))}
          </SimpleMarquee>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-background to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-background to-transparent" />
        </div>
      )}

      {variant === "scroll" && <ScrollVelocityShowcase />}
    </div>
  );
}
