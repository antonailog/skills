// 来源: https://cojeev.com/ui/docs/guided-pointer/ (guided-pointer.json) | 许可证: MIT (luv-jeri/cojeev-ui)
// 移植说明: 内联实现 Cojeev 私有辅助模块（pointer-geometry、motion lane 与 cubic-bezier 缓动、useGuidanceMotion）并将 Icon 替换为 lucide-react 同名 MousePointer2 / Pointer；全部 CSS 类名与变量加 cojeev-guided-pointer 前缀并适配明暗主题变量。

import { useEffect, useState } from "react";
import {
  Pause,
  Play,
  RotateCcw,
  Search,
  Send,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { GuidedPointer, type GuidedPointerPoint } from "./guided-pointer";

const GLYPH_TABS = [
  { key: "arrow", label: "箭头指针 (arrow)" },
  { key: "hand", label: "手势指针 (hand)" },
] as const;

type GlyphKey = (typeof GLYPH_TABS)[number]["key"];

type WaypointMeta = GuidedPointerPoint & {
  label: string;
  cue: string;
};

const WAYPOINTS: WaypointMeta[] = [
  {
    id: "search",
    label: "1. 搜索入口",
    cue: "抵达点击脉动",
    x: 0.24,
    y: 0.2,
    click: true,
  },
  {
    id: "filter",
    label: "2. 筛选按住",
    cue: "按压保持 (pressed)",
    x: 0.78,
    y: 0.2,
    pressed: true,
  },
  {
    id: "canvas",
    label: "3. 画布预览",
    cue: "抵达点击脉动",
    x: 0.34,
    y: 0.62,
    click: true,
  },
  {
    id: "publish",
    label: "4. 发布按钮",
    cue: "抵达点击脉动",
    x: 0.8,
    y: 0.77,
    click: true,
  },
];

export default function CojeevGuidedPointerDemo() {
  const [glyph, setGlyph] = useState<GlyphKey>("arrow");
  const [activeId, setActiveId] = useState<string>("search");
  const [autoPlay, setAutoPlay] = useState(true);
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setActiveId((prev) => {
        const idx = WAYPOINTS.findIndex((w) => w.id === prev);
        const nextIdx = idx === -1 ? 0 : (idx + 1) % WAYPOINTS.length;
        return WAYPOINTS[nextIdx].id;
      });
    }, 1850);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  const selectPoint = (id: string) => {
    setAutoPlay(false);
    if (id === activeId) {
      setReplayKey((k) => k + 1);
    } else {
      setActiveId(id);
    }
  };

  const activeMeta = WAYPOINTS.find((w) => w.id === activeId);

  return (
    <div className="flex w-full flex-col gap-3.5">
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={GLYPH_TABS} value={glyph} onChange={setGlyph} />

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (!autoPlay && activeId === "hidden") setActiveId("search");
              setAutoPlay((p) => !p);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground shadow-2xs hover:bg-muted transition-colors"
          >
            {autoPlay ? (
              <>
                <Pause className="size-3.5" />
                暂停游走
              </>
            ) : (
              <>
                <Play className="size-3.5" />
                自动游走
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            disabled={!activeMeta}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground shadow-2xs hover:bg-muted disabled:opacity-40 transition-colors"
          >
            <RotateCcw className="size-3.5" />
            重播脉冲
          </button>
        </div>
      </div>

      {/* Stage with positioned interactive targets + GuidedPointer overlay */}
      <div className="relative h-[270px] w-full overflow-hidden rounded-xl border bg-background shadow-xs select-none">
        {/* Subtle blueprint dot grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              "radial-gradient(circle, color-mix(in srgb, var(--foreground) 14%, transparent) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />

        {/* Target 1: Search */}
        <button
          type="button"
          onClick={() => selectPoint("search")}
          style={{ left: "14%", top: "14%" }}
          className={cn(
            "absolute inline-flex cursor-pointer items-center gap-2 rounded-lg border bg-card px-3 py-1.5 text-xs font-medium shadow-2xs transition-all",
            activeId === "search"
              ? "border-foreground ring-2 ring-foreground/15"
              : "border-border text-muted-foreground hover:text-foreground",
          )}
        >
          <Search className="size-3.5" />
          <span>Search commands…</span>
          <kbd className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
            ⌘K
          </kbd>
        </button>

        {/* Target 2: Filter (pressed state) */}
        <button
          type="button"
          onClick={() => selectPoint("filter")}
          style={{ left: "70%", top: "14%" }}
          className={cn(
            "absolute inline-flex cursor-pointer items-center gap-1.5 rounded-lg border bg-card px-3 py-1.5 text-xs font-medium shadow-2xs transition-all",
            activeId === "filter"
              ? "border-foreground ring-2 ring-foreground/15 scale-[0.97]"
              : "border-border text-muted-foreground hover:text-foreground",
          )}
        >
          <SlidersHorizontal className="size-3.5" />
          <span>Filter</span>
        </button>

        {/* Target 3: Preview card */}
        <button
          type="button"
          onClick={() => selectPoint("canvas")}
          style={{ left: "14%", top: "48%" }}
          className={cn(
            "absolute flex w-[215px] cursor-pointer flex-col items-start gap-1 rounded-xl border bg-card p-3.5 text-left shadow-xs transition-all",
            activeId === "canvas"
              ? "border-foreground ring-2 ring-foreground/15"
              : "border-border hover:border-foreground/40",
          )}
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Sparkles className="size-3.5" />
            <span>Story Waypoint</span>
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            指针沿归一化坐标路径平滑移动，抵达后触发克制脉冲。
          </p>
        </button>

        {/* Target 4: Publish button */}
        <button
          type="button"
          onClick={() => selectPoint("publish")}
          style={{ left: "72%", top: "72%" }}
          className={cn(
            "absolute inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-foreground px-3.5 py-2 text-xs font-medium text-background shadow-sm transition-all",
            activeId === "publish" && "ring-2 ring-foreground/30 ring-offset-2 ring-offset-background",
          )}
        >
          <Send className="size-3.5" />
          <span>Publish</span>
        </button>

        {/* The actual GuidedPointer overlay */}
        <GuidedPointer
          points={WAYPOINTS}
          activeId={activeId}
          glyph={glyph}
          duration={640}
          replayKey={replayKey}
          size={28}
        />
      </div>

      {/* Waypoint selector pills + hidden state test */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {WAYPOINTS.map((wp) => (
            <button
              key={wp.id}
              type="button"
              onClick={() => selectPoint(wp.id)}
              className={cn(
                "cursor-pointer rounded-md border px-2 py-1 text-xs font-medium transition-colors",
                activeId === wp.id
                  ? "border-foreground bg-foreground text-background"
                  : "bg-background text-muted-foreground hover:text-foreground",
              )}
            >
              {wp.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => selectPoint("hidden")}
            className={cn(
              "cursor-pointer rounded-md border px-2 py-1 text-xs font-medium transition-colors",
              activeId === "hidden"
                ? "border-foreground bg-foreground text-background"
                : "bg-background text-muted-foreground hover:text-foreground",
            )}
          >
            隐藏态
          </button>
        </div>

        <span className="text-xs text-muted-foreground">
          {activeMeta ? `${activeMeta.label} · ${activeMeta.cue}` : "未知 ID → 指针隐藏"}
        </span>
      </div>
    </div>
  );
}
