// 来源：https://ui.cuelark.com/components/flip-grid（https://ui.cuelark.com/r/flip-grid.json + flip-grid-demo.json + motion.ts），许可证 MIT
// 移植：完整保留 <FlipGrid> / <FlipGridItem> 的 GSAP Flip 状态快照、absoluteOnLeave 退场缩放、延迟入场缩放与容器高度缓动，以及 Cuelark motionScale（Off / Default / Expressive）与 CustomEase「cue」曲线；
// 封装了基于 radix-ui ToggleGroup + GSAP 滑块与 cuePing 的分段筛选器；以 VariantTabs 提供「画廊摄影图墙」与「原作组件网格」两种演示，并支持排序与洗牌重排。
import * as React from "react";
import { ArrowDownAZ, RotateCcw, Shuffle, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { FlipGrid, FlipGridItem } from "./flip-grid";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";
import "./cuelark-flip-grid.css";

const VARIANTS = [
  { key: "gallery", label: "摄影图墙筛选" },
  { key: "original", label: "原作极简示例" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];
type MotionPreset = "0" | "1" | "1.5";
type SortMode = "default" | "az" | "shuffle";

interface GalleryItem {
  id: string;
  title: string;
  category: "architecture" | "nature" | "minimal" | "light";
  categoryLabel: string;
  meta: string;
  palette: [string, string, string];
  accent: string;
  motif: "arch" | "ridge" | "prism" | "rings" | "steps" | "horizon";
}

function createArtworkUri(item: GalleryItem): string {
  const [c0, c1, c2] = item.palette;
  const accent = item.accent;
  let shapes = "";

  switch (item.motif) {
    case "arch":
      shapes = `
        <rect x="64" y="42" width="192" height="198" rx="96" fill="${accent}" opacity="0.22"/>
        <path d="M96 240 V126 A64 64 0 0 1 224 126 V240 Z" fill="${c0}" opacity="0.82"/>
        <circle cx="160" cy="116" r="28" fill="${accent}" opacity="0.92"/>
      `;
      break;
    case "ridge":
      shapes = `
        <circle cx="242" cy="68" r="30" fill="${accent}" opacity="0.9"/>
        <path d="M0 184 L88 106 L168 166 L246 112 L320 158 L320 240 L0 240 Z" fill="${c0}" opacity="0.78"/>
        <path d="M0 206 L112 146 L218 194 L320 156 L320 240 L0 240 Z" fill="${c0}" opacity="0.92"/>
      `;
      break;
    case "prism":
      shapes = `
        <polygon points="160,34 268,204 52,204" fill="${accent}" opacity="0.28"/>
        <polygon points="160,64 238,196 82,196" fill="${c0}" opacity="0.76"/>
        <line x1="160" y1="34" x2="160" y2="204" stroke="${accent}" stroke-width="2" opacity="0.85"/>
      `;
      break;
    case "rings":
      shapes = `
        <circle cx="160" cy="120" r="82" fill="none" stroke="${accent}" stroke-width="2" opacity="0.35"/>
        <circle cx="160" cy="120" r="56" fill="none" stroke="${accent}" stroke-width="3" opacity="0.65"/>
        <circle cx="160" cy="120" r="28" fill="${accent}" opacity="0.9"/>
      `;
      break;
    case "steps":
      shapes = `
        <rect x="34" y="156" width="68" height="84" fill="${c0}" opacity="0.72"/>
        <rect x="102" y="114" width="68" height="126" fill="${c0}" opacity="0.84"/>
        <rect x="170" y="72" width="68" height="168" fill="${c0}" opacity="0.94"/>
        <rect x="238" y="42" width="48" height="198" fill="${accent}" opacity="0.86"/>
      `;
      break;
    case "horizon":
      shapes = `
        <circle cx="160" cy="112" r="44" fill="${accent}" opacity="0.9"/>
        <rect x="0" y="132" width="320" height="108" fill="${c0}" opacity="0.78"/>
        <line x1="58" y1="158" x2="262" y2="158" stroke="#ffffff" stroke-width="2.5" opacity="0.45"/>
        <line x1="94" y1="178" x2="226" y2="178" stroke="#ffffff" stroke-width="2" opacity="0.3"/>
      `;
      break;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240" width="320" height="240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c0}"/><stop offset="55%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="320" height="240" fill="url(#g)"/>${shapes}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const GALLERY_ITEMS: (GalleryItem & { src: string })[] = (
  [
    {
      id: "kyoto-colonnade",
      title: "Kyoto Colonnade",
      category: "architecture",
      categoryLabel: "Architecture",
      meta: "35mm · f/2.0",
      palette: ["#1e1b4b", "#4338ca", "#a5b4fc"],
      accent: "#fde68a",
      motif: "arch",
    },
    {
      id: "atacama-crest",
      title: "Atacama Crest",
      category: "nature",
      categoryLabel: "Nature",
      meta: "85mm · f/4.0",
      palette: ["#431407", "#c2410c", "#fdba74"],
      accent: "#fef3c7",
      motif: "ridge",
    },
    {
      id: "monolith-steps",
      title: "Monolith Steps",
      category: "minimal",
      categoryLabel: "Minimal",
      meta: "50mm · f/5.6",
      palette: ["#18181b", "#52525b", "#d4d4d8"],
      accent: "#f4f4f5",
      motif: "steps",
    },
    {
      id: "prism-atrium",
      title: "Prism Atrium",
      category: "light",
      categoryLabel: "Light",
      meta: "28mm · f/2.8",
      palette: ["#311042", "#7e22ce", "#d8b4fe"],
      accent: "#fbcfe8",
      motif: "prism",
    },
    {
      id: "nordic-fjord",
      title: "Nordic Fjord",
      category: "nature",
      categoryLabel: "Nature",
      meta: "40mm · f/2.2",
      palette: ["#082f49", "#0284c7", "#7dd3fc"],
      accent: "#f0f9ff",
      motif: "horizon",
    },
    {
      id: "concrete-vault",
      title: "Concrete Vault",
      category: "architecture",
      categoryLabel: "Architecture",
      meta: "24mm · f/4.0",
      palette: ["#0f172a", "#334155", "#94a3b8"],
      accent: "#e2e8f0",
      motif: "arch",
    },
    {
      id: "solar-rings",
      title: "Solar Rings",
      category: "light",
      categoryLabel: "Light",
      meta: "50mm · f/1.4",
      palette: ["#4c0519", "#be123c", "#fda4af"],
      accent: "#fef08a",
      motif: "rings",
    },
    {
      id: "cedar-mist",
      title: "Cedar Mist",
      category: "nature",
      categoryLabel: "Nature",
      meta: "70mm · f/2.8",
      palette: ["#052e16", "#15803d", "#86efac"],
      accent: "#ecfccb",
      motif: "ridge",
    },
    {
      id: "chalk-terrace",
      title: "Chalk Terrace",
      category: "minimal",
      categoryLabel: "Minimal",
      meta: "35mm · f/8.0",
      palette: ["#292524", "#78716c", "#e7e5e4"],
      accent: "#fafaf9",
      motif: "steps",
    },
    {
      id: "amber-solstice",
      title: "Amber Solstice",
      category: "light",
      categoryLabel: "Light",
      meta: "50mm · f/1.8",
      palette: ["#451a03", "#d97706", "#fde68a"],
      accent: "#fffbeb",
      motif: "horizon",
    },
    {
      id: "cantilever-bay",
      title: "Cantilever Bay",
      category: "architecture",
      categoryLabel: "Architecture",
      meta: "28mm · f/5.6",
      palette: ["#042f2e", "#0f766e", "#5eead4"],
      accent: "#ccfbf1",
      motif: "prism",
    },
    {
      id: "still-aperture",
      title: "Still Aperture",
      category: "minimal",
      categoryLabel: "Minimal",
      meta: "50mm · f/2.0",
      palette: ["#1e293b", "#475569", "#cbd5e1"],
      accent: "#93c5fd",
      motif: "rings",
    },
  ] satisfies GalleryItem[]
).map((item) => ({ ...item, src: createArtworkUri(item) }));

const GALLERY_FILTERS = [
  { key: "all", label: "All" },
  { key: "architecture", label: "Architecture" },
  { key: "nature", label: "Nature" },
  { key: "minimal", label: "Minimal" },
  { key: "light", label: "Light" },
] as const;

const ORIGINAL_ITEMS = [
  { id: "button", name: "Button", kind: "actions" },
  { id: "dialog", name: "Dialog", kind: "overlays" },
  { id: "input", name: "Input", kind: "forms" },
  { id: "tooltip", name: "Tooltip", kind: "overlays" },
  { id: "switch", name: "Switch", kind: "forms" },
  { id: "copy", name: "Copy", kind: "actions" },
  { id: "select", name: "Select", kind: "forms" },
  { id: "sheet", name: "Sheet", kind: "overlays" },
] as const;

const ORIGINAL_FILTERS = ["all", "actions", "forms", "overlays"] as const;

function shuffleArray<T>(list: readonly T[], seed: number): T[] {
  const arr = [...list];
  let s = seed;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function Demo() {
  const [variant, setVariant] = React.useState<Variant>("gallery");
  const [motionPreset, setMotionPreset] = React.useState<MotionPreset>("1");

  // Gallery mode state
  const [galleryFilter, setGalleryFilter] = React.useState<string>("all");
  const [gallerySort, setGallerySort] = React.useState<SortMode>("default");
  const [gallerySeed, setGallerySeed] = React.useState(1);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);

  // Original Cuelark demo state
  const [origFilter, setOrigFilter] = React.useState<string>("all");
  const [origSort, setOrigSort] = React.useState<SortMode>("default");
  const [origSeed, setOrigSeed] = React.useState(1);

  const orderedGallery = React.useMemo(() => {
    if (gallerySort === "az") {
      return [...GALLERY_ITEMS].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (gallerySort === "shuffle") {
      return shuffleArray(GALLERY_ITEMS, gallerySeed);
    }
    return GALLERY_ITEMS;
  }, [gallerySort, gallerySeed]);

  const orderedOriginal = React.useMemo(() => {
    if (origSort === "az") {
      return [...ORIGINAL_ITEMS].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (origSort === "shuffle") {
      return shuffleArray(ORIGINAL_ITEMS, origSeed);
    }
    return ORIGINAL_ITEMS;
  }, [origSort, origSeed]);

  const visibleGalleryCount =
    galleryFilter === "all"
      ? GALLERY_ITEMS.length
      : GALLERY_ITEMS.filter((i) => i.category === galleryFilter).length;

  const visibleOrigCount =
    origFilter === "all"
      ? ORIGINAL_ITEMS.length
      : ORIGINAL_ITEMS.filter((i) => i.kind === origFilter).length;

  const activeSort = variant === "gallery" ? gallerySort : origSort;

  const handleSortAZ = () => {
    if (variant === "gallery") {
      setGallerySort((prev) => (prev === "az" ? "default" : "az"));
    } else {
      setOrigSort((prev) => (prev === "az" ? "default" : "az"));
    }
  };

  const handleShuffle = () => {
    if (variant === "gallery") {
      setGallerySort("shuffle");
      setGallerySeed((s) => s + 1);
    } else {
      setOrigSort("shuffle");
      setOrigSeed((s) => s + 1);
    }
  };

  const handleReset = () => {
    if (variant === "gallery") {
      setGalleryFilter("all");
      setGallerySort("default");
      setSelectedId(null);
    } else {
      setOrigFilter("all");
      setOrigSort("default");
    }
  };

  const galleryLayoutKey = `${galleryFilter}-${gallerySort}-${gallerySeed}`;
  const origLayoutKey = `${origFilter}-${origSort}-${origSeed}`;

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Sparkles className="size-3.5" />
          <span>--cl-motion:</span>
          <div
            role="group"
            aria-label="Motion scale"
            className="inline-flex rounded-lg border border-border bg-background p-0.5"
          >
            {(
              [
                { value: "0", label: "Off (0)" },
                { value: "1", label: "Default (1)" },
                { value: "1.5", label: "Expressive (1.5)" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setMotionPreset(opt.value)}
                className={cn(
                  "cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  motionPreset === opt.value
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        style={
          {
            "--cuelark-flip-grid-motion": motionPreset,
          } as React.CSSProperties
        }
        className="cuelark-flip-grid-scope relative h-[560px] w-full overflow-hidden rounded-xl border border-border bg-background"
      >
        <div className="flex h-full flex-col">
          {/* Mini-app header bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card/70 px-5 py-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex size-6 items-center justify-center rounded-md bg-primary/12 text-xs font-semibold text-primary">
                FG
              </span>
              <div className="flex items-baseline gap-2">
                <h3 className="text-sm font-semibold tracking-tight text-foreground">
                  {variant === "gallery"
                    ? "Cuelark Flip Grid · Visual Archive"
                    : "Cuelark Flip Grid · Registry Demo"}
                </h3>
                <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground">
                  {variant === "gallery"
                    ? `${visibleGalleryCount} / ${GALLERY_ITEMS.length}`
                    : `${visibleOrigCount} / ${ORIGINAL_ITEMS.length}`}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleSortAZ}
                className={cn(
                  "cuelark-flip-grid-shadow-control inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors",
                  activeSort === "az"
                    ? "border-primary/40 bg-primary/10 text-primary"
                    : "border-border bg-card text-foreground hover:bg-accent",
                )}
              >
                <ArrowDownAZ className="size-3.5" />
                A–Z 排序
              </button>
              <button
                type="button"
                onClick={handleShuffle}
                className={cn(
                  "cuelark-flip-grid-shadow-control inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors",
                  activeSort === "shuffle"
                    ? "border-primary/40 bg-primary/10 text-primary"
                    : "border-border bg-card text-foreground hover:bg-accent",
                )}
              >
                <Shuffle className="size-3.5" />
                随机洗牌
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-transparent px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                aria-label="重置筛选与排序"
              >
                <RotateCcw className="size-3.5" />
                重置
              </button>
            </div>
          </div>

          {/* Main scrollable body */}
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
            {variant === "gallery" ? (
              <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <ToggleGroup
                    type="single"
                    value={galleryFilter}
                    onValueChange={(v) => v && setGalleryFilter(v)}
                    aria-label="Filter gallery"
                  >
                    {GALLERY_FILTERS.map((f) => {
                      const count =
                        f.key === "all"
                          ? GALLERY_ITEMS.length
                          : GALLERY_ITEMS.filter((i) => i.category === f.key)
                              .length;
                      return (
                        <ToggleGroupItem key={f.key} value={f.key}>
                          <span>{f.label}</span>
                          <span className="text-[10px] tabular-nums opacity-65">
                            {count}
                          </span>
                        </ToggleGroupItem>
                      );
                    })}
                  </ToggleGroup>
                  <span className="text-xs text-muted-foreground">
                    GSAP Flip · absoluteOnLeave + stagger 15ms
                  </span>
                </div>

                <FlipGrid
                  layoutKey={galleryLayoutKey}
                  className="grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
                >
                  {orderedGallery.map((item) => {
                    const isHidden =
                      galleryFilter !== "all" &&
                      item.category !== galleryFilter;
                    const isSelected = selectedId === item.id;
                    return (
                      <FlipGridItem
                        key={item.id}
                        id={`cuelark-flip-gallery-${item.id}`}
                        hidden={isHidden}
                        onClick={() =>
                          setSelectedId((prev) =>
                            prev === item.id ? null : item.id,
                          )
                        }
                        className={cn(
                          "cuelark-flip-grid-shadow-control group cursor-pointer overflow-hidden rounded-xl border bg-card transition-colors",
                          isSelected
                            ? "border-primary ring-2 ring-primary/30"
                            : "border-border hover:border-input",
                        )}
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                          <img
                            src={item.src}
                            alt={item.title}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <span className="absolute top-2 left-2 rounded-md bg-black/55 px-2 py-0.5 text-[10px] font-medium tracking-wide text-white backdrop-blur-xs">
                            {item.categoryLabel}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                          <span className="truncate text-xs font-medium text-card-foreground">
                            {item.title}
                          </span>
                          <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                            {item.meta}
                          </span>
                        </div>
                      </FlipGridItem>
                    );
                  })}
                </FlipGrid>

                {/* Bottom anchor to make FlipGrid smooth container height easing visible */}
                <div className="flex items-center justify-between rounded-lg border border-dashed border-border/90 bg-card/50 px-4 py-2.5 text-xs text-muted-foreground">
                  <span>
                    {selectedId
                      ? `已选中作品：${GALLERY_ITEMS.find((i) => i.id === selectedId)?.title ?? selectedId}（再次点击取消）`
                      : "容器底部锚点条：筛选行数变化时 FlipGrid 会同步缓动自身高度，下方内容不跳变"}
                  </span>
                  <span className="font-mono text-[11px] opacity-80">
                    ease: cue · 500ms
                  </span>
                </div>
              </div>
            ) : (
              <div className="mx-auto flex h-full w-full max-w-md flex-col justify-center gap-5 py-4">
                <ToggleGroup
                  type="single"
                  value={origFilter}
                  onValueChange={(v) => v && setOrigFilter(v)}
                  className="w-full"
                  aria-label="Filter components"
                >
                  {ORIGINAL_FILTERS.map((f) => (
                    <ToggleGroupItem
                      key={f}
                      value={f}
                      className="flex-1 capitalize"
                    >
                      {f}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>

                <FlipGrid layoutKey={origLayoutKey} className="grid-cols-4">
                  {orderedOriginal.map((i) => (
                    <FlipGridItem
                      key={i.id}
                      id={`cuelark-flip-${i.id}`}
                      hidden={origFilter !== "all" && i.kind !== origFilter}
                      className="cuelark-flip-grid-shadow-control grid aspect-square place-items-center rounded-xl border border-border bg-card text-xs font-medium text-card-foreground"
                    >
                      {i.name}
                    </FlipGridItem>
                  ))}
                </FlipGrid>

                <p className="text-center text-xs text-muted-foreground">
                  还原原作 flip-grid-demo.tsx（8 个组件方格 + 4 项分段控制 + 高度缓动）
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
