// 来源：https://beui.dev/components/blocks/infinite-masonry（https://beui.dev/r/infinite-masonry.json），许可证 MIT
// 移植：完整保留 @tanstack/react-virtual 多列虚拟化、ResizeObserver 动态测高、触底分页、加载骨架、空态与错态重试；
// 将 ease.ts 与 i18n.tsx 拷入本目录并改为相对导入，使用离线生成的变高 SVG 摄影卡片数据集。
import { useCallback, useEffect, useRef, useState } from "react";
import { Heart, Plus, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { InfiniteMasonry } from "./infinite-masonry";

const VARIANTS = [
  { key: "feed", label: "虚拟滚动无限加载" },
  { key: "loading", label: "加载中骨架态" },
  { key: "error", label: "异常重试态" },
  { key: "empty", label: "空数据态" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

interface FeedCard {
  id: number;
  title: string;
  tag: string;
  author: string;
  aspectHeight: number;
  caption: string;
  likes: number;
  imageUrl: string;
}

const PALETTES: [string, string, string][] = [
  ["#172554", "#2563eb", "#93c5fd"],
  ["#3b0764", "#9333ea", "#f0abfc"],
  ["#064e3b", "#059669", "#6ee7b7"],
  ["#431407", "#ea580c", "#fdba74"],
  ["#1e293b", "#475569", "#cbd5e1"],
  ["#4c0519", "#e11d48", "#fda4af"],
  ["#134e4a", "#0d9488", "#99f6e4"],
  ["#451a03", "#d97706", "#fde68a"],
];

const TITLES = [
  "Morning Mist Over Kyoto",
  "Concrete Courtyard Study",
  "Salt Flat Twilight",
  "Nordic Timber Cabin",
  "Glass Atrium Light",
  "Desert Ridge Shadows",
  "Pacific Fog Line",
  "Ceramic Vessel Series",
  "Alpine Cable Station",
  "Subway Tile Geometry",
  "Botanical Conservatory",
  "Harbor Cranes at Dusk",
];

const TAGS = ["Architecture", "Landscape", "Editorial", "Minimal", "Still Life", "Travel"];
const AUTHORS = ["Hana Sato", "Lukas Weber", "Mina Park", "Theo Laurent", "Nora Lin", "Soren Lind"];
const HEIGHTS = [148, 210, 172, 248, 136, 196, 224, 160];

function makeCardSvg(index: number, height: number): string {
  const [c0, c1, c2] = PALETTES[index % PALETTES.length];
  const w = 320;
  const variant = index % 4;
  let shapes = "";
  if (variant === 0) {
    shapes = `
      <circle cx="${w * 0.72}" cy="${height * 0.28}" r="${Math.min(w, height) * 0.22}" fill="${c2}" opacity="0.85"/>
      <path d="M0 ${height * 0.78} L${w * 0.35} ${height * 0.42} L${w * 0.7} ${height * 0.72} L${w} ${height * 0.48} L${w} ${height} L0 ${height} Z" fill="${c0}" opacity="0.78"/>
    `;
  } else if (variant === 1) {
    shapes = `
      <rect x="${w * 0.18}" y="${height * 0.16}" width="${w * 0.64}" height="${height * 0.84}" rx="${w * 0.32}" fill="${c2}" opacity="0.32"/>
      <circle cx="${w * 0.5}" cy="${height * 0.46}" r="${Math.min(w, height) * 0.18}" fill="#fff" opacity="0.82"/>
    `;
  } else if (variant === 2) {
    shapes = `
      <path d="M0 ${height * 0.52} Q${w * 0.3} ${height * 0.34} ${w * 0.62} ${height * 0.56} T${w} ${height * 0.48} L${w} ${height} L0 ${height} Z" fill="${c2}" opacity="0.5"/>
      <path d="M0 ${height * 0.72} Q${w * 0.35} ${height * 0.58} ${w * 0.68} ${height * 0.78} T${w} ${height * 0.68} L${w} ${height} L0 ${height} Z" fill="${c0}" opacity="0.82"/>
    `;
  } else {
    shapes = `
      <rect x="${w * 0.2}" y="${height * 0.2}" width="${w * 0.24}" height="${height * 0.64}" rx="10" fill="${c2}" opacity="0.72"/>
      <rect x="${w * 0.5}" y="${height * 0.34}" width="${w * 0.28}" height="${height * 0.5}" rx="10" fill="${c0}" opacity="0.65"/>
      <circle cx="${w * 0.66}" cy="${height * 0.22}" r="14" fill="#fff" opacity="0.8"/>
    `;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${height}" width="${w}" height="${height}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c0}"/><stop offset="60%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="${w}" height="${height}" fill="url(#g)"/>${shapes}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function buildBatch(startIndex: number, count: number): FeedCard[] {
  return Array.from({ length: count }, (_, offset) => {
    const idx = startIndex + offset;
    const aspectHeight = HEIGHTS[idx % HEIGHTS.length];
    return {
      id: idx + 1,
      title: `${TITLES[idx % TITLES.length]} #${String(idx + 1).padStart(2, "0")}`,
      tag: TAGS[idx % TAGS.length],
      author: AUTHORS[idx % AUTHORS.length],
      aspectHeight,
      caption:
        idx % 3 === 0
          ? "Measured dynamically by ResizeObserver as cards enter the virtualized viewport."
          : "Variable-height editorial frame with lazy batch pagination.",
      likes: 42 + ((idx * 17) % 240),
      imageUrl: makeCardSvg(idx, aspectHeight),
    };
  });
}

const MAX_ITEMS = 84;
const PAGE_SIZE = 12;

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("feed");
  const [items, setItems] = useState<FeedCard[]>(() => buildBatch(0, 24));
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [likedIds, setLikedIds] = useState<Set<number>>(() => new Set());
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleLoadMore = useCallback(() => {
    if (variant !== "feed" || loading || items.length >= MAX_ITEMS) return;
    setLoading(true);
    timerRef.current = window.setTimeout(() => {
      setItems((prev) => {
        if (prev.length >= MAX_ITEMS) return prev;
        const remaining = MAX_ITEMS - prev.length;
        return [...prev, ...buildBatch(prev.length, Math.min(PAGE_SIZE, remaining))];
      });
      setLoading(false);
    }, 550);
  }, [items.length, loading, variant]);

  const handleReset = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setLoading(false);
    setErrorMsg(null);
    setItems(buildBatch(0, 24));
    setVariant("feed");
  };

  const toggleLike = (id: number) => {
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const activeItems =
    variant === "empty"
      ? []
      : variant === "loading" || variant === "error"
        ? items.slice(0, 5)
        : items;
  const activeLoading = variant === "loading" ? true : loading;
  const activeError =
    variant === "error"
      ? (errorMsg ?? "Request timed out while fetching page 3 of the visual archive.")
      : undefined;
  const activeHasMore =
    variant === "feed" ? items.length < MAX_ITEMS : variant === "loading" || variant === "error";

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={(next) => {
            setVariant(next);
            setErrorMsg(null);
          }}
        />
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-md border border-border bg-background px-2.5 py-1 tabular-nums">
            已加载 {activeItems.length} / {MAX_ITEMS}
          </span>
          {variant === "feed" && items.length < MAX_ITEMS && (
            <button
              type="button"
              onClick={handleLoadMore}
              disabled={loading}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted disabled:opacity-50"
            >
              <Plus className="size-3.5" />
              加载下一页
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
          >
            <RotateCcw className="size-3.5" />
            重置
          </button>
        </div>
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <InfiniteMasonry
          key={variant}
          items={activeItems}
          getItemKey={(item) => item.id}
          onLoadMore={handleLoadMore}
          hasMore={activeHasMore}
          loading={activeLoading}
          error={activeError}
          onRetry={() => {
            setErrorMsg(null);
            setVariant("feed");
            handleLoadMore();
          }}
          minColumnWidth={230}
          maxColumns={5}
          gap={12}
          estimateSize={(item) => item.aspectHeight + 92}
          endState={`已浏览全部 ${MAX_ITEMS} 张虚拟化图库作品`}
          className="h-full rounded-none border-0"
          renderItem={(item) => {
            const liked = likedIds.has(item.id);
            return (
              <article className="group overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-shadow hover:shadow-md">
                <div className="relative overflow-hidden bg-muted">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="block w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    style={{ height: item.aspectHeight }}
                  />
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
                    {item.tag}
                  </span>
                </div>
                <div className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-medium leading-snug text-card-foreground">
                      {item.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => toggleLike(item.id)}
                      aria-label={`Like ${item.title}`}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-1.5 py-0.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <Heart
                        className={
                          liked
                            ? "size-3.5 fill-rose-500 text-rose-500"
                            : "size-3.5"
                        }
                      />
                      <span className="tabular-nums">
                        {item.likes + (liked ? 1 : 0)}
                      </span>
                    </button>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {item.caption}
                  </p>
                  <p className="mt-2 text-[11px] text-muted-foreground/80">
                    {item.author}
                  </p>
                </div>
              </article>
            );
          }}
        />
      </div>
    </div>
  );
}
