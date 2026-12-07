// 来源: https://design.helpmarq.com/components/marquee-ticker-glyph (r/marquee-ticker-glyph.json) | 许可证: MIT (nikolas-sapa/ns-ui)
// 移植改动: 将 --ns-accent 聚焦环样式放进带前缀的 marquee-ticker-glyph.css；单元格使用 inline-flex 垂直居中以与左侧暂停按钮齐平；Demo 用 VariantTabs 切换默认阈值与高灵敏模糊预设，并附一键模拟高速甩动按钮以便快速观察字形噪点模糊与还原。

import { useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { GlyphScrubTicker } from "./marquee-ticker-glyph";

const VARIANTS = [
  { key: "default", label: "默认阈值 (260 px/s)" },
  { key: "sensitive", label: "高灵敏 (130 px/s)" },
  { key: "telemetry", label: "终端状态带" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const EDITORIAL_ITEMS = [
  "LEGIBILITY IS A FUNCTION OF SPEED",
  "SCRUB 1:1 UNDER CURSOR",
  "RELEASE TO FLING WITH FRICTION",
  "ZERO REFLOW MONOSPACE CELLS",
  "RESOLVES ON DECELERATION",
];

const TELEMETRY_ITEMS = [
  "SYS.OK 99.98%",
  "LATENCY 14MS",
  "BUILD #4092 PASSED",
  "REGION US-WEST-2",
  "THROUGHPUT 48.2K/S",
  "QUEUE DEPTH 0",
];

export default function GlyphScrubTickerDemo() {
  const [variant, setVariant] = useState<Variant>("default");
  const wrapRef = useRef<HTMLDivElement>(null);

  const simulateFling = (key: "ArrowRight" | "ArrowLeft") => {
    const track = wrapRef.current?.querySelector<HTMLElement>('[role="list"]');
    if (!track) return;
    for (let i = 0; i < 4; i++) {
      setTimeout(() => {
        track.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
      }, i * 35);
    }
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div
        ref={wrapRef}
        className="flex w-full flex-col gap-4 rounded-xl border bg-background p-5"
      >
        {variant === "default" && (
          <GlyphScrubTicker
            key="default"
            items={EDITORIAL_ITEMS}
            separator="/"
            speed={34}
            resolveThreshold={260}
          />
        )}

        {variant === "sensitive" && (
          <GlyphScrubTicker
            key="sensitive"
            items={EDITORIAL_ITEMS}
            separator="·"
            speed={42}
            resolveThreshold={130}
          />
        )}

        {variant === "telemetry" && (
          <GlyphScrubTicker
            key="telemetry"
            items={TELEMETRY_ITEMS}
            separator="|"
            speed={40}
            resolveThreshold={220}
          />
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">
            按住文字带快速左右拖甩，超阈值时字符坍缩为噪点，减速后瞬间清晰
          </p>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => simulateFling("ArrowLeft")}
            >
              向左轻甩
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => simulateFling("ArrowRight")}
            >
              向右轻甩
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
