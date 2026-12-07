// 来源: https://ui.wensity.com/primitives/marker (marker.json) | 许可证: MIT (wensity/registry)
// 移植说明: framer-motion 导入改为 motion/react；将 Wensity 原生语义色 CSS 变量作用域限定在 .wensity-pulsing-marker-scope 内防冲突；新增「热点引导演示」与「全部变体与色板」双视图交互体验。

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  Download,
  RotateCcw,
  Share2,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import { Button } from "@/ui/button";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import {
  Marker,
  type MarkerSize,
  type MarkerTone,
} from "./marker";
import "./marker.css";

const VIEW_TABS = [
  { key: "hotspot", label: "界面热点引导" },
  { key: "variants", label: "全部变体与语义色" },
] as const;

type ViewKey = (typeof VIEW_TABS)[number]["key"];

type HotspotId = "ai" | "export" | "share";

const HOTSPOTS: Record<
  HotspotId,
  {
    id: HotspotId;
    step: number;
    title: string;
    description: string;
    tone: MarkerTone;
  }
> = {
  ai: {
    id: "ai",
    step: 1,
    title: "AI 智能改写",
    description: "选中任意段落后点击此入口，可直接润色、扩写或生成摘要。",
    tone: "info",
  },
  export: {
    id: "export",
    step: 2,
    title: "一键导出多格式",
    description: "支持导出为 Markdown、PDF 与可分享只读快照。",
    tone: "brand",
  },
  share: {
    id: "share",
    step: 3,
    title: "实时协作权限",
    description: "按成员或链接粒度控制查看、评论与编辑权限。",
    tone: "warning",
  },
};

const ALL_TONES: MarkerTone[] = [
  "brand",
  "info",
  "success",
  "warning",
  "danger",
  "neutral",
];

const ALL_SIZES: MarkerSize[] = ["sm", "md", "lg"];

export default function WensityPulsingMarkerDemo() {
  const [view, setView] = useState<ViewKey>("hotspot");
  const [activeHotspot, setActiveHotspot] = useState<HotspotId | null>("ai");
  const [discovered, setDiscovered] = useState<Record<HotspotId, boolean>>({
    ai: false,
    export: false,
    share: false,
  });

  // Playground state
  const [tone, setTone] = useState<MarkerTone>("info");
  const [size, setSize] = useState<MarkerSize>("md");

  const markDiscovered = (id: HotspotId) => {
    setDiscovered((prev) => ({ ...prev, [id]: true }));
    const order: HotspotId[] = ["ai", "export", "share"];
    const next = order.find((k) => k !== id && !discovered[k]);
    setActiveHotspot(next ?? null);
  };

  const resetHotspots = () => {
    setDiscovered({ ai: false, export: false, share: false });
    setActiveHotspot("ai");
  };

  const discoveredCount = Object.values(discovered).filter(Boolean).length;

  return (
    <div className="wensity-pulsing-marker-scope flex w-full flex-col items-center gap-4">
      <VariantTabs items={VIEW_TABS} value={view} onChange={setView} />

      {view === "hotspot" ? (
        <div className="w-full rounded-xl border bg-background p-4 shadow-xs">
          {/* Simulated app toolbar with pulsing & numbered hotspot markers */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
            <div className="flex items-center gap-2">
              <Marker variant="status" tone="success" size="sm" label="Live Sync" />
              <span className="text-xs text-muted-foreground">·</span>
              <span className="text-xs font-medium text-foreground">
                Q4 Product Spec
              </span>
            </div>

            <div className="flex items-center gap-2">
              {/* Hotspot 1: Pulsing info beacon */}
              <div className="relative">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setActiveHotspot((prev) => (prev === "ai" ? null : "ai"))
                  }
                  className={cn(
                    "cursor-pointer gap-1.5 text-xs",
                    activeHotspot === "ai" && "border-foreground/40 bg-accent",
                  )}
                >
                  <Wand2 className="size-3.5" />
                  AI 改写
                </Button>
                <button
                  type="button"
                  aria-label="查看 AI 改写提示"
                  onClick={() =>
                    setActiveHotspot((prev) => (prev === "ai" ? null : "ai"))
                  }
                  className="absolute -top-2 -right-2 cursor-pointer"
                >
                  {discovered.ai ? (
                    <Marker
                      variant="icon"
                      tone="success"
                      size="sm"
                      icon={<Check strokeWidth={3} />}
                    />
                  ) : (
                    <Marker variant="pulse" tone="info" size="md" />
                  )}
                </button>
              </div>

              {/* Hotspot 2: Numbered marker */}
              <div className="relative">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setActiveHotspot((prev) =>
                      prev === "export" ? null : "export",
                    )
                  }
                  className={cn(
                    "cursor-pointer gap-1.5 text-xs",
                    activeHotspot === "export" && "border-foreground/40 bg-accent",
                  )}
                >
                  <Download className="size-3.5" />
                  导出
                </Button>
                <button
                  type="button"
                  aria-label="查看导出提示"
                  onClick={() =>
                    setActiveHotspot((prev) =>
                      prev === "export" ? null : "export",
                    )
                  }
                  className="absolute -top-2 -right-2 cursor-pointer"
                >
                  {discovered.export ? (
                    <Marker
                      variant="icon"
                      tone="success"
                      size="sm"
                      icon={<Check strokeWidth={3} />}
                    />
                  ) : (
                    <Marker variant="numbered" tone="brand" size="sm" number={2} />
                  )}
                </button>
              </div>

              {/* Hotspot 3: Pulsing warning beacon */}
              <div className="relative">
                <Button
                  type="button"
                  variant="default"
                  size="sm"
                  onClick={() =>
                    setActiveHotspot((prev) =>
                      prev === "share" ? null : "share",
                    )
                  }
                  className="cursor-pointer gap-1.5 text-xs"
                >
                  <Share2 className="size-3.5" />
                  分享
                </Button>
                <button
                  type="button"
                  aria-label="查看分享提示"
                  onClick={() =>
                    setActiveHotspot((prev) =>
                      prev === "share" ? null : "share",
                    )
                  }
                  className="absolute -top-2 -right-2 cursor-pointer"
                >
                  {discovered.share ? (
                    <Marker
                      variant="icon"
                      tone="success"
                      size="sm"
                      icon={<Check strokeWidth={3} />}
                    />
                  ) : (
                    <Marker variant="pulse" tone="warning" size="md" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Contextual callout area inside container */}
          <div className="relative mt-4 min-h-[148px] rounded-lg border border-dashed bg-muted/25 p-4 flex flex-col justify-between gap-3">
            <AnimatePresence mode="wait">
              {activeHotspot ? (
                <motion.div
                  key={activeHotspot}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="rounded-lg border bg-card p-3.5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Marker
                        variant="numbered"
                        tone={HOTSPOTS[activeHotspot].tone}
                        size="sm"
                        number={HOTSPOTS[activeHotspot].step}
                      />
                      <span className="text-sm font-semibold text-card-foreground">
                        {HOTSPOTS[activeHotspot].title}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveHotspot(null)}
                      aria-label="关闭提示"
                      className="text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {HOTSPOTS[activeHotspot].description}
                  </p>
                  <div className="mt-3 flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      size="xs"
                      className="cursor-pointer"
                      onClick={() => markDiscovered(activeHotspot)}
                    >
                      知道了
                    </Button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="empty-tip"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-1 flex-col items-center justify-center py-6 text-center text-xs text-muted-foreground"
                >
                  {discoveredCount === 3
                    ? "全部 3 处新功能热点已查看完毕"
                    : "点击上方工具栏按钮或脉冲圆点查看功能提示"}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="tabular-nums">
                已发现 {discoveredCount} / 3 处热点
              </span>
              {discoveredCount > 0 && (
                <button
                  type="button"
                  onClick={resetHotspots}
                  className="inline-flex items-center gap-1 rounded-md border bg-background px-2 py-0.5 text-foreground hover:bg-accent cursor-pointer"
                >
                  <RotateCcw className="size-3" />
                  重置热点
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full rounded-xl border bg-background p-4 shadow-xs space-y-4">
          {/* Tone & Size controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-muted-foreground mr-1">Tone</span>
              {ALL_TONES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTone(t)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs capitalize cursor-pointer transition-colors",
                    tone === t
                      ? "border-foreground bg-foreground text-background"
                      : "bg-background text-foreground hover:bg-muted",
                  )}
                >
                  <Marker variant="dot" tone={t} size="sm" className="size-2" />
                  {t}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <span className="text-xs text-muted-foreground mr-1">Size</span>
              {ALL_SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={cn(
                    "rounded-md border px-2 py-1 text-xs uppercase cursor-pointer transition-colors",
                    size === s
                      ? "border-foreground bg-foreground text-background"
                      : "bg-background text-foreground hover:bg-muted",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Five core variants */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="flex flex-col items-center justify-center gap-2.5 rounded-lg border bg-muted/20 p-3.5">
              <Marker variant="pulse" tone={tone} size={size} />
              <span className="text-[11px] font-medium text-muted-foreground">
                pulse
              </span>
            </div>
            <div className="flex flex-col items-center justify-center gap-2.5 rounded-lg border bg-muted/20 p-3.5">
              <Marker variant="dot" tone={tone} size={size} />
              <span className="text-[11px] font-medium text-muted-foreground">
                dot
              </span>
            </div>
            <div className="flex flex-col items-center justify-center gap-2.5 rounded-lg border bg-muted/20 p-3.5">
              <Marker variant="numbered" tone={tone} size={size} number={1} />
              <span className="text-[11px] font-medium text-muted-foreground">
                numbered
              </span>
            </div>
            <div className="flex flex-col items-center justify-center gap-2.5 rounded-lg border bg-muted/20 p-3.5">
              <Marker
                variant="icon"
                tone={tone}
                size={size}
                icon={<Sparkles />}
              />
              <span className="text-[11px] font-medium text-muted-foreground">
                icon
              </span>
            </div>
            <div className="col-span-2 sm:col-span-1 flex flex-col items-center justify-center gap-2.5 rounded-lg border bg-muted/20 p-3.5">
              <Marker
                variant="status"
                tone={tone}
                size={size}
                label="Active"
              />
              <span className="text-[11px] font-medium text-muted-foreground">
                status
              </span>
            </div>
          </div>

          {/* All 6 semantic pulse beacons side by side */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/15 px-3.5 py-2.5">
            <span className="text-xs text-muted-foreground">
              6 种语义脉冲锚标
            </span>
            <div className="flex items-center gap-3">
              {ALL_TONES.map((t) => (
                <div key={t} className="flex items-center gap-1.5">
                  <Marker variant="pulse" tone={t} size="md" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
