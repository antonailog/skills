// 来源: https://www.kibo-ui.com/components/marquee | 许可证: MIT (shadcnblocks/kibo)
// 移植说明: 保留 Kibo UI 原生 Marquee / MarqueeContent / MarqueeFade / MarqueeItem 复合原语与 react-fast-marquee 底层，MarqueeFade 增加 pointer-events-none 避免遮挡边缘悬停

import { useState } from "react";
import {
  IconBrandFigma,
  IconBrandFramer,
  IconBrandGithub,
  IconBrandNextjs,
  IconBrandOpenai,
  IconBrandReact,
  IconBrandStripe,
  IconBrandSupabase,
  IconBrandTailwind,
  IconBrandVercel,
} from "@tabler/icons-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { Marquee, MarqueeContent, MarqueeFade, MarqueeItem } from "./marquee";

const TILES = [
  { label: "01", name: "React", color: "#0ea5e9", bg: "#e0f2fe", darkBg: "#0c4a6e" },
  { label: "02", name: "Next.js", color: "#171717", bg: "#f5f5f5", darkBg: "#262626" },
  { label: "03", name: "Tailwind", color: "#06b6d4", bg: "#cffafe", darkBg: "#164e63" },
  { label: "04", name: "Figma", color: "#f97316", bg: "#ffedd5", darkBg: "#7c2d12" },
  { label: "05", name: "Stripe", color: "#6366f1", bg: "#e0e7ff", darkBg: "#312e81" },
  { label: "06", name: "Supabase", color: "#10b981", bg: "#d1fae5", darkBg: "#064e3b" },
  { label: "07", name: "Vercel", color: "#52525b", bg: "#f4f4f5", darkBg: "#27272a" },
  { label: "08", name: "OpenAI", color: "#8b5cf6", bg: "#ede9fe", darkBg: "#4c1d95" },
];

const BRAND_PILLS = [
  { name: "React", Icon: IconBrandReact, accent: "text-sky-500" },
  { name: "Next.js", Icon: IconBrandNextjs, accent: "text-foreground" },
  { name: "Tailwind CSS", Icon: IconBrandTailwind, accent: "text-cyan-500" },
  { name: "Figma", Icon: IconBrandFigma, accent: "text-orange-500" },
  { name: "Stripe", Icon: IconBrandStripe, accent: "text-indigo-500" },
  { name: "Supabase", Icon: IconBrandSupabase, accent: "text-emerald-500" },
  { name: "Vercel", Icon: IconBrandVercel, accent: "text-foreground" },
  { name: "GitHub", Icon: IconBrandGithub, accent: "text-foreground" },
  { name: "Framer", Icon: IconBrandFramer, accent: "text-blue-500" },
  { name: "OpenAI", Icon: IconBrandOpenai, accent: "text-violet-500" },
];

const VARIANTS = [
  { key: "default", label: "默认羽化（Kibo 原样）" },
  { key: "dual", label: "双行反向品牌带" },
  { key: "controls", label: "变速与启停控制" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

export default function KiboMarqueeDemo() {
  const [variant, setVariant] = useState<VariantKey>("default");
  const [speed, setSpeed] = useState(50);
  const [direction, setDirection] = useState<"left" | "right">("left");
  const [playing, setPlaying] = useState(true);
  const [showFade, setShowFade] = useState(true);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <span className="text-xs text-muted-foreground">
          autoFill 自动铺满 · 悬停暂停
        </span>
      </div>

      {variant === "default" && (
        <div className="flex w-full items-center justify-center rounded-xl border bg-background py-10">
          <Marquee>
            <MarqueeFade side="left" />
            <MarqueeFade side="right" />
            <MarqueeContent>
              {TILES.map((tile) => (
                <MarqueeItem key={tile.label} className="h-24 w-24">
                  <div
                    className="flex h-full w-full flex-col items-center justify-center rounded-full border border-border/70 bg-secondary/70 transition-transform duration-200 hover:scale-105"
                  >
                    <span
                      className="font-mono text-lg font-bold"
                      style={{ color: tile.color }}
                    >
                      {tile.label}
                    </span>
                    <span className="mt-0.5 text-[11px] font-medium text-muted-foreground">
                      {tile.name}
                    </span>
                  </div>
                </MarqueeItem>
              ))}
            </MarqueeContent>
          </Marquee>
        </div>
      )}

      {variant === "dual" && (
        <div className="flex w-full flex-col gap-3 rounded-xl border bg-background py-7">
          <Marquee>
            <MarqueeFade side="left" />
            <MarqueeFade side="right" />
            <MarqueeContent speed={40} direction="left">
              {BRAND_PILLS.map(({ name, Icon, accent }) => (
                <MarqueeItem key={name}>
                  <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium text-card-foreground shadow-2xs">
                    <Icon className={cn("size-4", accent)} stroke={1.8} />
                    <span>{name}</span>
                  </div>
                </MarqueeItem>
              ))}
            </MarqueeContent>
          </Marquee>

          <Marquee>
            <MarqueeFade side="left" />
            <MarqueeFade side="right" />
            <MarqueeContent speed={40} direction="right">
              {BRAND_PILLS.slice()
                .reverse()
                .map(({ name, Icon, accent }) => (
                  <MarqueeItem key={name}>
                    <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium text-card-foreground shadow-2xs">
                      <Icon className={cn("size-4", accent)} stroke={1.8} />
                      <span>{name}</span>
                    </div>
                  </MarqueeItem>
                ))}
            </MarqueeContent>
          </Marquee>
        </div>
      )}

      {variant === "controls" && (
        <div className="flex w-full flex-col gap-3 rounded-xl border bg-background p-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="cursor-pointer rounded-md border border-border bg-secondary px-2.5 py-1 font-medium text-secondary-foreground hover:bg-accent"
            >
              {playing ? "暂停" : "播放"}
            </button>
            <button
              type="button"
              onClick={() =>
                setDirection((d) => (d === "left" ? "right" : "left"))
              }
              className="cursor-pointer rounded-md border border-border bg-secondary px-2.5 py-1 font-medium text-secondary-foreground hover:bg-accent"
            >
              方向：{direction === "left" ? "向左 ←" : "向右 →"}
            </button>
            <button
              type="button"
              onClick={() => setShowFade((f) => !f)}
              className="cursor-pointer rounded-md border border-border bg-secondary px-2.5 py-1 font-medium text-secondary-foreground hover:bg-accent"
            >
              边缘羽化：{showFade ? "开" : "关"}
            </button>
            <div className="ml-auto flex items-center gap-1">
              {[25, 50, 100].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setSpeed(v)}
                  className={cn(
                    "cursor-pointer rounded-md px-2 py-1 font-mono transition-colors",
                    speed === v
                      ? "bg-primary text-primary-foreground"
                      : "border border-border text-muted-foreground hover:bg-accent",
                  )}
                >
                  {v}px/s
                </button>
              ))}
            </div>
          </div>

          <div className="py-5">
            <Marquee>
              {showFade && <MarqueeFade side="left" />}
              {showFade && <MarqueeFade side="right" />}
              <MarqueeContent
                play={playing}
                speed={speed}
                direction={direction}
                pauseOnHover
              >
                {BRAND_PILLS.map(({ name, Icon, accent }) => (
                  <MarqueeItem key={name}>
                    <div className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-card-foreground">
                      <Icon className={cn("size-4", accent)} stroke={1.8} />
                      <span>{name}</span>
                    </div>
                  </MarqueeItem>
                ))}
              </MarqueeContent>
            </Marquee>
          </div>
        </div>
      )}
    </div>
  );
}
