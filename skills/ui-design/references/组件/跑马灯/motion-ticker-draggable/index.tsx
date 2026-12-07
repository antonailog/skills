// 自建仿制：参考 https://motion.dev/examples/react-ticker-draggable，不是原作代码
// 实现说明：采用 motion/react MotionValue 虚拟位移复用（无 DOM 克隆跳闪），还原深色舞台、双侧渐变遮罩、指针拖拽抓取与松手惯性滑行回速；支持默认拖甩、悬停减速、纯手动惯性三种模式

import { useMemo, useState } from "react";
import { Pause, Play } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { DraggableTicker } from "./ticker";
import { RETRO_BOX_POSTERS } from "./posters";

const VARIANTS = [
  { key: "default", label: "默认拖甩" },
  { key: "hover-slow", label: "悬停减速" },
  { key: "manual", label: "纯手动惯性" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

export default function MotionTickerDraggableDemo() {
  const [variant, setVariant] = useState<VariantKey>("default");
  const [paused, setPaused] = useState(false);

  const cards = useMemo(
    () =>
      RETRO_BOX_POSTERS.map((poster) => (
        <div
          key={poster.id}
          className="group relative h-full w-full overflow-hidden rounded-[3px] bg-neutral-900 shadow-[0_8px_24px_rgba(0,0,0,0.55)] ring-1 ring-white/10"
        >
          <img
            src={poster.svgUri}
            alt={poster.title}
            draggable={false}
            className="pointer-events-none h-full w-full object-cover select-none"
          />
        </div>
      )),
    [],
  );

  const tickerConfig =
    variant === "default"
      ? { velocity: -46, hoverFactor: 1, damping: 2.7 }
      : variant === "hover-slow"
        ? { velocity: -52, hoverFactor: 0.2, damping: 3.2 }
        : { velocity: 0, hoverFactor: 0, damping: 2.2 };

  return (
    <div className="flex w-full flex-col items-center gap-3.5">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        {variant !== "manual" && (
          <button
            type="button"
            onClick={() => setPaused((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
          >
            {paused ? (
              <>
                <Play className="size-3.5" />
                继续滚动
              </>
            ) : (
              <>
                <Pause className="size-3.5" />
                暂停
              </>
            )}
          </button>
        )}
      </div>

      {/* Motion+ 官方同款深色舞台 */}
      <div className="relative flex w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#0b1011] px-2 py-12 shadow-inner">
        <DraggableTicker
          items={cards}
          itemWidth={104}
          itemHeight={148}
          gap={9}
          velocity={tickerConfig.velocity}
          hoverFactor={tickerConfig.hoverFactor}
          damping={tickerConfig.damping}
          paused={paused}
          fadeEdges
        />
      </div>

      <p className="text-center text-xs text-muted-foreground">
        按住海报轨左右拖拽或快速甩出，松手后按物理阻尼滑行并平滑回归巡航 · 聚焦后支持左右方向键轻推
      </p>
    </div>
  );
}
