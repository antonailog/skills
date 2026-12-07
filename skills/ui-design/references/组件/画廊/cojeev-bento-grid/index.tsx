// 来源：https://cojeev.com/ui/docs/bento-grid/（https://cojeev.com/ui/r/bento-grid.json + bento-layout.ts），许可证 MIT
// 移植：完整保留 Classic 圆角分格与 Interlock 有机咬合 SVG 贝塞尔共享轮廓、4 套模板生成器、
// swapBentoTiles 互换与 validateBento 几何校验；CSS 类名加 cojeev-bento 前缀并补齐设计令牌默认值，
// 去掉站内 settings 全局状态依赖，并增加 renderTile 摄影拼贴模式演示。
import { useState } from "react";
import { ArrowLeftRight, Shuffle } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { BentoGrid } from "./bento-grid";
import {
  bentoTemplates,
  generateBento,
  swapBentoTiles,
  type BentoLayout,
  type BentoTemplate,
} from "./bento-layout";

const VARIANTS = [
  { key: "interlock", label: "Interlock 有机咬合" },
  { key: "classic", label: "Classic 圆角分格" },
  { key: "photo", label: "renderTile 摄影拼贴" },
  { key: "invalid", label: "几何校验态" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const CONTENT = [
  { id: "tile-1", label: "Make room for ideas" },
  { id: "tile-2", label: "In progress" },
  { id: "tile-3", label: "A little perspective" },
  { id: "tile-4", label: "Things worth keeping" },
  { id: "tile-5", label: "Next chapter" },
  { id: "tile-6", label: "Stay curious" },
];

const PHOTO_MAP: Record<string, { bg: [string, string]; accent: string; sub: string }> = {
  "tile-1": { bg: ["#172554", "#3b82f6"], accent: "#fde68a", sub: "01 · Alpine Study" },
  "tile-2": { bg: ["#3b0764", "#9333ea"], accent: "#f9a8d4", sub: "02 · Dusk Horizon" },
  "tile-3": { bg: ["#064e3b", "#10b981"], accent: "#fef08a", sub: "03 · Botanical Glass" },
  "tile-4": { bg: ["#431407", "#ea580c"], accent: "#fed7aa", sub: "04 · Terracotta Light" },
  "tile-5": { bg: ["#1e293b", "#64748b"], accent: "#e2e8f0", sub: "05 · Concrete Monolith" },
  "tile-6": { bg: ["#4c0519", "#e11d48"], accent: "#fecdd3", sub: "06 · Velvet Arcade" },
};

function photoSvg(id: string) {
  const cfg = PHOTO_MAP[id] ?? PHOTO_MAP["tile-1"];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="600" height="400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${cfg.bg[0]}"/><stop offset="100%" stop-color="${cfg.bg[1]}"/></linearGradient></defs><rect width="600" height="400" fill="url(#g)"/><circle cx="440" cy="120" r="64" fill="${cfg.accent}" opacity="0.88"/><path d="M0 320 L190 175 L370 285 L510 205 L600 265 L600 400 L0 400 Z" fill="${cfg.bg[0]}" opacity="0.72"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const INVALID_LAYOUT: BentoLayout = {
  columns: 6,
  rows: 4,
  seed: 17,
  tiles: [
    { id: "a", x: 0, y: 0, width: 3, height: 2, label: "Overlap A" },
    { id: "b", x: 2, y: 1, width: 3, height: 2, label: "Overlap B" },
  ],
};

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("interlock");
  const [template, setTemplate] = useState<BentoTemplate>("Editorial");
  const [seed, setSeed] = useState(17);
  const [layout, setLayout] = useState<BentoLayout>(() =>
    generateBento(6, 4, 17, CONTENT, "Editorial"),
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const rebuild = (nextTemplate: BentoTemplate, nextSeed: number) => {
    setTemplate(nextTemplate);
    setSeed(nextSeed);
    setSelectedId(null);
    setLayout(generateBento(6, 4, nextSeed, CONTENT, nextTemplate));
  };

  const handleTileClick = (tileId: string) => {
    if (!selectedId) {
      setSelectedId(tileId);
      return;
    }
    if (selectedId === tileId) {
      setSelectedId(null);
      return;
    }
    setLayout((prev) => swapBentoTiles(prev, selectedId, tileId));
    setSelectedId(null);
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        {variant !== "invalid" && (
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex rounded-lg border border-border bg-background p-0.5">
              {bentoTemplates.map((tpl) => (
                <button
                  key={tpl}
                  type="button"
                  onClick={() => rebuild(tpl, seed)}
                  className={
                    tpl === template
                      ? "cursor-pointer rounded-md bg-foreground px-2.5 py-1 text-xs font-medium text-background"
                      : "cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                  }
                >
                  {tpl}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => rebuild(template, seed + 13)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
            >
              <Shuffle className="size-3.5" />
              换有机曲线 (Seed {seed})
            </button>
          </div>
        )}
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <div className="flex h-full flex-col px-6 py-5">
          <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <ArrowLeftRight className="size-3.5" />
              {selectedId
                ? `已选中 ${selectedId}，再点另一块互换位置`
                : "点击任意两块可互换内容 · 切换模板或 Seed 观察 SVG 有机边界实时插值变形"}
            </span>
            <span className="tabular-nums">
              {layout.columns} × {layout.rows} Grid · {template}
            </span>
          </div>

          <div className="min-h-0 flex-1">
            {variant === "invalid" ? (
              <div className="flex h-full flex-col justify-center gap-4">
                <BentoGrid layout={INVALID_LAYOUT} variant="classic" />
                <p className="text-xs text-muted-foreground">
                  当图块出现越界、重叠或未铺满网格时，validateBento 会直接阻断渲染并输出语义化告警（role=&quot;alert&quot;）。
                </p>
              </div>
            ) : (
              <BentoGrid
                layout={layout}
                variant={variant === "interlock" ? "interlock" : "classic"}
                className="h-full"
                renderTile={
                  variant === "photo"
                    ? (tile) => {
                        const meta = PHOTO_MAP[tile.id] ?? PHOTO_MAP["tile-1"];
                        const active = selectedId === tile.id;
                        return (
                          <button
                            type="button"
                            onClick={() => handleTileClick(tile.id)}
                            className={
                              active
                                ? "group relative -m-[22px] flex h-[calc(100%+44px)] w-[calc(100%+44px)] cursor-pointer overflow-hidden rounded-[20px] text-left ring-2 ring-primary ring-offset-2"
                                : "group relative -m-[22px] flex h-[calc(100%+44px)] w-[calc(100%+44px)] cursor-pointer overflow-hidden rounded-[20px] text-left"
                            }
                          >
                            <img
                              src={photoSvg(tile.id)}
                              alt={tile.label}
                              className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                            <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                            <span className="relative mt-auto flex flex-col gap-0.5 p-5 text-white">
                              <span className="text-[11px] font-medium tracking-wider uppercase opacity-80">
                                {meta.sub}
                              </span>
                              <span className="text-lg font-semibold leading-tight">
                                {tile.label}
                              </span>
                            </span>
                          </button>
                        );
                      }
                    : (tile, idx) => {
                        const active = selectedId === tile.id;
                        return (
                          <button
                            type="button"
                            onClick={() => handleTileClick(tile.id)}
                            className={
                              active
                                ? "flex h-full w-full cursor-pointer flex-col justify-between rounded-xl text-left outline-2 outline-offset-4 outline-white/90"
                                : "flex h-full w-full cursor-pointer flex-col justify-between text-left"
                            }
                          >
                            <span className="cojeev-bento__number">
                              {String(idx + 1).padStart(2, "0")}
                              {active ? " · 已选中" : ""}
                            </span>
                            <span className="cojeev-bento__label">
                              {tile.label}
                            </span>
                          </button>
                        );
                      }
                }
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
