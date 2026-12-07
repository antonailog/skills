// 来源：https://beui.dev/components/motion/timeline （starc007/ui-components） · 许可证：MIT
// 移植：完整保留原作 Timeline 原语（居中焦点卡、两侧缩放与遮罩、年份视差大字、中心播放头、扇形缆线、间隙刻度尺、鼠标/触控惯性拖拽、横向滚轮、键盘方向键与 Home/End）；将 @/lib/touch 与 @/lib/i18n 迁入同目录；演示数据为 7 个跨 2023–2025 里程碑事件，配纯矢量缩略图并支持完整/极简视图切换与底部前后翻页。
import { useState } from "react";
import { ChevronLeft, ChevronRight, Flame, Layers, Sparkles, Terminal } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Timeline, type TimelineEvent } from "./timeline";

const VARIANTS = [
  { key: "full", label: "完整视差 + 缆线" },
  { key: "clean", label: "极简刻度版" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

function MediaArt({
  from,
  to,
  badge,
  bars,
}: {
  from: string;
  to: string;
  badge: string;
  bars: number[];
}) {
  return (
    <div
      className="relative flex size-full flex-col justify-between p-3.5 text-white"
      style={{
        background: `linear-gradient(135deg, ${from}, ${to})`,
      }}
    >
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-white/18 px-2 py-0.5 text-[10px] font-medium tracking-wide backdrop-blur-xs">
          {badge}
        </span>
        <span className="size-1.5 rounded-full bg-white/75" />
      </div>
      <div className="flex items-end gap-1.5 pt-4">
        {bars.map((h, i) => (
          <span
            key={i}
            className="flex-1 rounded-t-sm bg-white/30"
            style={{ height: `${h}px` }}
          />
        ))}
      </div>
    </div>
  );
}

const EVENTS: TimelineEvent[] = [
  {
    id: "genesis",
    date: "2023-09-14",
    title: "First Motion Primitives",
    media: (
      <MediaArt
        from="#1e293b"
        to="#475569"
        badge="v0.1 · Alpha"
        bars={[14, 22, 18, 28, 24, 34, 30]}
      />
    ),
    meta: (
      <>
        <Terminal className="size-3.5" />
        <span>4 primitives · 1.2k stars</span>
      </>
    ),
  },
  {
    id: "spring-physics",
    date: "2024-02-08",
    title: "Spring Physics Engine",
    media: (
      <MediaArt
        from="#2563eb"
        to="#4f46e5"
        badge="v0.5 · Motion"
        bars={[18, 26, 36, 30, 42, 34, 44]}
      />
    ),
    meta: (
      <>
        <Sparkles className="size-3.5" />
        <span>Velocity-aware glide</span>
      </>
    ),
  },
  {
    id: "touch-gestures",
    date: "2024-06-19",
    title: "Unified Touch & Drag",
    media: (
      <MediaArt
        from="#0f766e"
        to="#059669"
        badge="v1.0 · Release"
        bars={[20, 32, 28, 40, 36, 46, 42]}
      />
    ),
    meta: (
      <>
        <Flame className="size-3.5" />
        <span>iOS & Trackpad inertia</span>
      </>
    ),
  },
  {
    id: "i18n-a11y",
    date: "2024-11-03",
    title: "Roving Tabindex & i18n",
    media: (
      <MediaArt
        from="#9333ea"
        to="#db2777"
        badge="v1.4 · A11y"
        bars={[16, 24, 34, 44, 38, 40, 46]}
      />
    ),
    meta: (
      <>
        <Layers className="size-3.5" />
        <span>WCAG AA · 12 locales</span>
      </>
    ),
  },
  {
    id: "registry-launch",
    date: "2025-03-21",
    title: "Open Registry Launch",
    media: (
      <MediaArt
        from="#ea580c"
        to="#e11d48"
        badge="v2.0 · Registry"
        bars={[24, 30, 38, 36, 48, 44, 52]}
      />
    ),
    meta: (
      <>
        <Sparkles className="size-3.5" />
        <span>32 components · MIT</span>
      </>
    ),
  },
  {
    id: "timeline-v2",
    date: "2025-08-12",
    title: "Parallax Timeline Axis",
    media: (
      <MediaArt
        from="#0284c7"
        to="#0d9488"
        badge="v2.3 · Current"
        bars={[22, 34, 42, 48, 40, 50, 54]}
      />
    ),
    meta: (
      <>
        <Flame className="size-3.5" />
        <span>60fps GPU transforms</span>
      </>
    ),
  },
];

export default function BeuiTimelineDemo() {
  const [variant, setVariant] = useState<VariantKey>("full");
  const [activeId, setActiveId] = useState<string>("touch-gestures");

  const activeIndex = Math.max(
    0,
    EVENTS.findIndex((e) => e.id === activeId),
  );
  const current = EVENTS[activeIndex];

  return (
    <div className="mx-auto flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="w-full overflow-hidden rounded-2xl border border-border bg-background text-foreground shadow-xs">
        <Timeline
          events={EVENTS}
          value={activeId}
          onValueChange={setActiveId}
          height={370}
          itemWidth={250}
          years={variant === "full"}
          cables={variant === "full"}
          ruler
        />

        <div className="flex items-center justify-between border-t border-border px-4 py-2.5 text-xs text-muted-foreground">
          <button
            type="button"
            disabled={activeIndex <= 0}
            onClick={() => setActiveId(EVENTS[Math.max(0, activeIndex - 1)].id)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border px-2 py-1 font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="size-3.5" />
            上一条
          </button>

          <span className="truncate px-2 text-center">
            <strong className="font-medium text-foreground">{current.title}</strong>
            <span className="ms-1.5 tabular-nums">
              ({activeIndex + 1}/{EVENTS.length})
            </span>
          </span>

          <button
            type="button"
            disabled={activeIndex >= EVENTS.length - 1}
            onClick={() =>
              setActiveId(EVENTS[Math.min(EVENTS.length - 1, activeIndex + 1)].id)
            }
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border px-2 py-1 font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
          >
            下一条
            <ChevronRight className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
