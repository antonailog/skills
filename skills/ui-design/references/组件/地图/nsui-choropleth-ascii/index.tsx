// 来源: https://design.helpmarq.com (https://raw.githubusercontent.com/nikolas-sapa/ns-ui/main/registry/core/map-choropleth-ascii/component.tsx) | 许可证: MIT (nikolas-sapa/ns-ui)
// 移植调整: 将 demo.tsx 的 min-h-screen 改为 560px 迷你应用框，外置并加前缀隔离 CSS 变量与类名（--nsui-choropleth-ascii-*），保留完整 Voronoi ASCII 渲染、单区隔离与图例重标度交互，补充数据集切换与入场重放按钮。

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  DEFAULT_REGIONS,
  MapChoroplethAscii,
  type ChoroplethRegion,
} from "./component";
import "./styles.css";

type PresetKey = "default" | "clusters";

const ALT_REGIONS: ChoroplethRegion[] = [
  { id: 0, label: "North Bay", seedCol: 4, seedRow: 2, value: 94 },
  { id: 1, label: "East Ridge", seedCol: 18, seedRow: 2, value: 18 },
  { id: 2, label: "Core Metro", seedCol: 11, seedRow: 6, value: 98 },
  { id: 3, label: "Harbor West", seedCol: 3, seedRow: 8, value: 42 },
  { id: 4, label: "Valley South", seedCol: 12, seedRow: 11, value: 67 },
  { id: 5, label: "Port Delta", seedCol: 20, seedRow: 9, value: 79 },
];

const PRESETS = [
  { key: "default" as const, label: "默认 8 分区" },
  { key: "clusters" as const, label: "高对比 6 分区" },
];

export default function NsuiChoroplethAsciiDemo() {
  const [preset, setPreset] = useState<PresetKey>("default");
  const [replayKey, setReplayKey] = useState(0);

  const regions = preset === "default" ? DEFAULT_REGIONS : ALT_REGIONS;
  const title =
    preset === "default" ? "Synthetic regional index" : "Activity density grid";

  return (
    <div className="nsui-choropleth-ascii-scope relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      <div className="flex items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2.5">
        <VariantTabs
          items={PRESETS}
          value={preset}
          onChange={setPreset}
          ariaLabel="分区数据预设"
        />
        <button
          type="button"
          onClick={() => setReplayKey((k) => k + 1)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <RotateCcw className="size-3.5" />
          重放入场
        </button>
      </div>

      <main className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-2xl">
          <p className="mb-4 font-mono text-xs tracking-widest text-(--nsui-choropleth-ascii-muted)">
            ns-ui / map-choropleth-ascii
          </p>
          <div className="flex flex-col items-start justify-between gap-6 rounded-md border border-border bg-card p-6 sm:flex-row sm:items-center">
            <MapChoroplethAscii
              key={`${preset}-${replayKey}`}
              regions={regions}
              title={title}
            />
            <div className="max-w-[200px] space-y-2 font-mono text-[11px] leading-relaxed text-(--nsui-choropleth-ascii-muted)">
              <p className="text-foreground">INTERACTION</p>
              <p>悬浮任意分区可隔离高亮并重标度图例区间。</p>
              <p>点击地图聚焦后可用方向键逐区切换，Esc 还原全局。</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
