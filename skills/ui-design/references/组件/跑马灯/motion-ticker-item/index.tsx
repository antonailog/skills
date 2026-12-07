// 自建仿制：参考 https://motion.dev/examples/react-ticker-use-ticker-item，不是原作代码
// 实现说明：自建虚拟位移跑马灯与 useTickerItem() 视口投影钩子，实时驱动单张卡片的 blur、scale、opacity（以及可选 3D 弧线景深），支持拖拽搓动即时预览景深变化

import { useMemo, useState } from "react";
import { Pause, Play } from "lucide-react";
import { motion, useTransform } from "motion/react";
import { VariantTabs } from "@/lib/variant-tabs";
import { PositionTicker, useTickerItem } from "./ticker-context";
import { ARCADE_POSTERS, type ArcadePoster } from "./posters";

const VARIANTS = [
  { key: "depth-right", label: "左清右虚（原版）" },
  { key: "spotlight-center", label: "中心聚焦" },
  { key: "arc-perspective", label: "景深弧线" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function DepthRightCard({ poster }: { poster: ArcadePoster }) {
  const { progress } = useTickerItem();

  // Left ~36% of viewport stays razor sharp; 36% -> 86% progressively blurs, shrinks, and fades out
  const depthFactor = useTransform(progress, (p) =>
    clamp01((p - 0.36) / 0.5),
  );

  const scale = useTransform(depthFactor, (t) => 1 - t * 0.25);
  const opacity = useTransform(depthFactor, (t) => Math.pow(1 - t, 1.35));
  const filter = useTransform(depthFactor, (t) => {
    const blur = Math.pow(t, 1.2) * 18;
    return blur < 0.08 ? "none" : `blur(${blur.toFixed(2)}px)`;
  });

  return (
    <motion.div
      style={{
        scale,
        opacity,
        filter,
      }}
      className="h-full w-full overflow-hidden rounded-[2px] bg-neutral-900 shadow-[0_10px_28px_rgba(0,0,0,0.55)] ring-1 ring-white/10 will-change-[transform,filter,opacity]"
    >
      <img
        src={poster.svgUri}
        alt={poster.title}
        draggable={false}
        className="pointer-events-none h-full w-full object-cover select-none"
      />
    </motion.div>
  );
}

function CenterSpotlightCard({ poster }: { poster: ArcadePoster }) {
  const { progress } = useTickerItem();

  // Distance from viewport center (0 at center, 1 at left/right edges)
  const distFromCenter = useTransform(progress, (p) =>
    clamp01((Math.abs(p - 0.5) - 0.1) / 0.42),
  );

  const scale = useTransform(distFromCenter, (d) => 1.06 - d * 0.28);
  const opacity = useTransform(distFromCenter, (d) => 1 - Math.pow(d, 1.25) * 0.88);
  const filter = useTransform(distFromCenter, (d) => {
    const blur = Math.pow(d, 1.3) * 12;
    return blur < 0.08 ? "none" : `blur(${blur.toFixed(2)}px)`;
  });

  return (
    <motion.div
      style={{
        scale,
        opacity,
        filter,
      }}
      className="h-full w-full overflow-hidden rounded-[4px] bg-neutral-900 shadow-[0_10px_28px_rgba(0,0,0,0.6)] ring-1 ring-white/12 will-change-[transform,filter,opacity]"
    >
      <img
        src={poster.svgUri}
        alt={poster.title}
        draggable={false}
        className="pointer-events-none h-full w-full object-cover select-none"
      />
    </motion.div>
  );
}

function ArcPerspectiveCard({ poster }: { poster: ArcadePoster }) {
  const { progress } = useTickerItem();

  const centered = useTransform(progress, (p) => Math.max(-1, Math.min(1, (p - 0.5) * 2)));
  const rotateY = useTransform(centered, (c) => -c * 34);
  const y = useTransform(centered, (c) => Math.abs(c) * Math.abs(c) * 18 - 6);
  const scale = useTransform(centered, (c) => 1.04 - Math.abs(c) * 0.22);
  const opacity = useTransform(centered, (c) =>
    clamp01(1 - Math.pow(Math.abs(c), 1.6) * 0.78),
  );
  const filter = useTransform(centered, (c) => {
    const blur = Math.max(0, Math.abs(c) - 0.35) * 10;
    return blur < 0.08 ? "none" : `blur(${blur.toFixed(2)}px)`;
  });

  return (
    <motion.div
      style={{
        rotateY,
        y,
        scale,
        opacity,
        filter,
        transformStyle: "preserve-3d",
      }}
      className="h-full w-full overflow-hidden rounded-[4px] bg-neutral-900 shadow-[0_12px_30px_rgba(0,0,0,0.65)] ring-1 ring-white/12 will-change-[transform,filter,opacity]"
    >
      <img
        src={poster.svgUri}
        alt={poster.title}
        draggable={false}
        className="pointer-events-none h-full w-full object-cover select-none"
      />
    </motion.div>
  );
}

export default function MotionTickerItemDemo() {
  const [variant, setVariant] = useState<VariantKey>("depth-right");
  const [paused, setPaused] = useState(false);

  const items = useMemo(
    () =>
      ARCADE_POSTERS.map((poster) => {
        if (variant === "spotlight-center") {
          return <CenterSpotlightCard key={poster.id} poster={poster} />;
        }
        if (variant === "arc-perspective") {
          return <ArcPerspectiveCard key={poster.id} poster={poster} />;
        }
        return <DepthRightCard key={poster.id} poster={poster} />;
      }),
    [variant],
  );

  return (
    <div className="flex w-full flex-col items-center gap-3.5">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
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
      </div>

      {/* Motion+ 官方同款深色舞台 */}
      <div className="relative flex w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#0b1011] py-10 shadow-inner">
        <PositionTicker
          items={items}
          itemWidth={102}
          itemHeight={148}
          gap={9}
          velocity={-46}
          paused={paused}
        />
      </div>

      <p className="text-center text-xs text-muted-foreground">
        通过 useTickerItem() 实时驱动单卡模糊、缩放与透明度 · 按住左右拖搓观察焦点变化
      </p>
    </div>
  );
}
