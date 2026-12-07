// 来源：https://furin.dev/components/masonry-reveal（https://furin.dev/r/masonry-reveal.json），许可证 MIT
// 移植：零第三方依赖，完整保留原作 6 种 Canvas 程序化艺术画风、阅读序逐块弹入与高光闪现；
// 新增 scrollRoot 使 IntersectionObserver 支持迷你应用框滚动容器，并提供多列预设、重播弹入与 Seed 切换。
import { useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { MasonryReveal, type MasonryItem } from "./MasonryReveal";

const VARIANTS = [
  { key: "wide4", label: "4 列宽幅展墙" },
  { key: "classic3", label: "3 列原作比例" },
  { key: "dense5", label: "5 列高密度墙" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const WIDE_ITEMS: MasonryItem[] = [
  { title: "Aurora", subtitle: "Series 01 · Orbes", ratio: 0.85 },
  { title: "Tide", subtitle: "Series 02 · Arcos", ratio: 1.15 },
  { title: "Amber", subtitle: "Series 03 · Sol", ratio: 1.25 },
  { title: "Haze", subtitle: "Series 04 · Cintas", ratio: 0.78 },
  { title: "Cobalt", subtitle: "Series 05 · Bauhaus", ratio: 1.32 },
  { title: "Dune", subtitle: "Series 06 · Anillos", ratio: 1.18 },
  { title: "Aether", subtitle: "Series 07 · Orbes", ratio: 0.82 },
  { title: "Solstice", subtitle: "Series 08 · Arcos", ratio: 1.05 },
  { title: "Mirage", subtitle: "Series 09 · Sol", ratio: 0.74 },
  { title: "Vesper", subtitle: "Series 10 · Cintas", ratio: 1.22 },
  { title: "Kinetik", subtitle: "Series 11 · Bauhaus", ratio: 0.92 },
  { title: "Nocturne", subtitle: "Series 12 · Anillos", ratio: 1.1 },
];

const DENSE_ITEMS: MasonryItem[] = [
  ...WIDE_ITEMS,
  { title: "Lumen", subtitle: "Series 13 · Orbes", ratio: 0.88 },
  { title: "Ochre", subtitle: "Series 14 · Arcos", ratio: 1.16 },
  { title: "Zenith", subtitle: "Series 15 · Sol", ratio: 0.8 },
];

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("wide4");
  const [seed, setSeed] = useState(0);
  const [replayKey, setReplayKey] = useState(0);
  const [scrollEl, setScrollEl] = useState<HTMLDivElement | null>(null);

  const columns = variant === "classic3" ? 3 : variant === "dense5" ? 5 : 4;
  const items =
    variant === "classic3"
      ? undefined
      : variant === "dense5"
        ? DENSE_ITEMS
        : WIDE_ITEMS;

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
          >
            <RotateCcw className="size-3.5" />
            重播弹入
          </button>
          <button
            type="button"
            onClick={() => setSeed((s) => s + 1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
          >
            <Sparkles className="size-3.5" />
            换一批画作 (Seed {seed})
          </button>
        </div>
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-[#0b0d12]">
        <div ref={setScrollEl} className="h-full overflow-y-auto px-6 py-6">
          <div className="mx-auto flex w-full flex-col items-center">
            <div className="mb-4 flex w-full max-w-5xl items-center justify-between text-xs text-neutral-400">
              <span>悬停任意作品可放大并浮现标题 · 零外部依赖 Canvas 艺术生成</span>
              <span>{columns} 列瀑布流</span>
            </div>
            <MasonryReveal
              key={`${variant}-${replayKey}`}
              items={items}
              columns={columns}
              gap={variant === "dense5" ? 10 : 12}
              radius={14}
              stagger={85}
              seed={seed}
              scrollRoot={scrollEl}
              style={
                variant === "classic3"
                  ? { width: "min(560px, 100%)" }
                  : { width: "100%", maxWidth: "1120px" }
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}
