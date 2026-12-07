// 来源: https://design.helpmarq.com/components/toc-minimap-mercury | 许可证: MIT（nikolas-sapa/ns-ui 仓库 LICENSE）
// 移植调整: 将 fixed 视口定位与 window 滚动监听扩展为支持 container Ref（卡片内 absolute 定位 + 容器局部滚动，避免点击跳转滚走候选页）；将 ns-ui 颜色令牌与滤镜 ID 加上本组件前缀；通过 VariantTabs 演示三组弹簧刚度与阻尼预设。

import { useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { MercuryMinimap, type MinimapSection } from "./mercury-minimap";
import "./nsui-toc-minimap-mercury.css";

const PRESETS = [
  { key: "default", label: "默认水银 (120/20)", stiffness: 120, damping: 20 },
  { key: "bouncy", label: "高弹液滴 (180/12)", stiffness: 180, damping: 12 },
  { key: "viscous", label: "黏稠缓滞 (65/24)", stiffness: 65, damping: 24 },
] as const;

type PresetKey = (typeof PRESETS)[number]["key"];

const SECTIONS: MinimapSection[] = [
  { id: "nsui-mercury-overview", label: "01 OVERVIEW" },
  { id: "nsui-mercury-goo", label: "02 GOO FILTER" },
  { id: "nsui-mercury-spring", label: "03 SPRING" },
  { id: "nsui-mercury-absorption", label: "04 ABSORPTION" },
  { id: "nsui-mercury-bulge", label: "05 BULGE" },
  { id: "nsui-mercury-motion", label: "06 REDUCED" },
];

const BODY: Record<string, { heading: string; text: string; detail: string }> =
  {
    "nsui-mercury-overview": {
      heading: "Liquid-Mercury Reading Rail",
      text: "Scroll progress renders as a continuous column of mercury climbing a minimal 48px rail. Hover the right rail to reveal section labels and feel the liquid bulge toward your pointer.",
      detail:
        "Zero external dependencies: pure SVG geometry, one goo filter, and a direct-DOM requestAnimationFrame loop that sleeps whenever velocity settles.",
    },
    "nsui-mercury-goo": {
      heading: "Single-Pass SVG Goo Filter",
      text: "An feGaussianBlur (stdDeviation 4) feeds an alpha threshold matrix (19×α − 9), turning overlapping circles and an 8px rounded column into a cohesive meniscus with surface tension.",
      detail:
        "Unvisited section ticks stay outside the filter as crisp 1.5px outline circles until the advancing droplet absorbs them.",
    },
    "nsui-mercury-spring": {
      heading: "Semi-Implicit Euler Spring",
      text: "Fast scrolling stretches the leading blob into a volume-preserving teardrop along the axis of travel, then lands with a subtle underdamped droplet wobble.",
      detail:
        "Switch presets above to compare default mercury (120/20), livelier oscillation (180/12), or heavy viscous settle (65/24).",
    },
    "nsui-mercury-absorption": {
      heading: "Tick Absorption & Release",
      text: "Once the mercury head passes within 6px of a section tick, a matching circle inside the goo layer turns visible so the filter fuses them seamlessly.",
      detail:
        "Scrolling back up hides the inner circle again, snapping the liquid neck cleanly and restoring the crisp outline tick.",
    },
    "nsui-mercury-bulge": {
      heading: "Magnetic Hover Bulge",
      text: "Move your cursor near any tick on the right edge: a helper droplet grows to r=5 sixty percent of the way toward that tick, pulling the mercury column outward.",
      detail:
        "Click any hovered tick or mono label to smoothly glide the article directly to that section.",
    },
    "nsui-mercury-motion": {
      heading: "Reduced-Motion Fallback",
      text: "Under prefers-reduced-motion: reduce, the entire gooey filter and rAF loop swap out for a crisp 2px line and instant filled dots with zero animation overhead.",
      detail:
        "Keyboard focus on any section button triggers the same label reveal and active outline styling.",
    },
  };

export default function NsuiTocMinimapMercuryDemo() {
  const [presetKey, setPresetKey] = useState<PresetKey>("default");
  const scrollRef = useRef<HTMLDivElement>(null);
  const preset = PRESETS.find((p) => p.key === presetKey) ?? PRESETS[0];

  return (
    <div className="nsui-toc-minimap-mercury-scope flex w-full max-w-[600px] flex-col items-center gap-4">
      <VariantTabs
        items={PRESETS}
        value={presetKey}
        onChange={setPresetKey}
      />

      <div className="relative h-[420px] w-full overflow-hidden rounded-xl border bg-background shadow-xs">
        <div
          ref={scrollRef}
          className="h-full overflow-y-auto px-6 py-5 pr-20"
        >
          <div className="mb-5 flex items-center justify-between border-b pb-3">
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Scroll pane · Hover right rail to reveal ticks
            </span>
          </div>

          <div className="space-y-8 pb-44">
            {SECTIONS.map((s) => {
              const info = BODY[s.id];
              return (
                <section
                  key={s.id}
                  id={s.id}
                  data-minimap-label={s.label}
                  className="min-h-[190px] rounded-lg border border-border/60 bg-muted/20 p-4"
                >
                  <p className="mb-1 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
                    {s.label}
                  </p>
                  <h3 className="mb-2 text-base font-semibold tracking-tight text-foreground">
                    {info.heading}
                  </h3>
                  <p className="mb-2.5 text-xs leading-relaxed text-foreground/85">
                    {info.text}
                  </p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {info.detail}
                  </p>
                </section>
              );
            })}
          </div>
        </div>

        <MercuryMinimap
          container={scrollRef}
          sections={SECTIONS}
          offset={0.35}
          stiffness={preset.stiffness}
          damping={preset.damping}
        />
      </div>
    </div>
  );
}
