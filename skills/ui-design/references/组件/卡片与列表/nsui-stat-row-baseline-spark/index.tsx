// 来源：https://design.helpmarq.com/components/stat-row-baseline-spark （ns-ui，nikolas-sapa/ns-ui） · 许可证：MIT
// 移植：完整保留 StatTileRow / Sparkline 原作几何（100×34 viewBox、150ms 悬停/聚焦显露历史基准虚线与空心圆环）、极性语义着色与 aria-label；将原作 registry cssVars（--ns-muted / --ns-accent / --surface）作用域化并加 nsui-srbs- 前缀以适配 Tailwind v4 单文件编译；Demo 通过 VariantTabs 切换对比基准点（14d / 30d / 7d），在同一组曲线上演示极性与锚点联动。
import { useMemo, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { StatTileRow, type StatTileData } from "./stat-row-baseline-spark";
import "./nsui-stat-row-baseline-spark.css";

type BaselinePreset = "14d" | "30d" | "7d";

const PRESETS = [
  { key: "14d", label: "vs 14d ago" },
  { key: "30d", label: "vs 30d ago" },
  { key: "7d", label: "vs 7d ago" },
] as const;

const PRESET_CONFIG: Record<BaselinePreset, { baselineIndex: number; baselineLabel: string }> = {
  "14d": { baselineIndex: 5, baselineLabel: "14d ago" },
  "30d": { baselineIndex: 0, baselineLabel: "30d ago" },
  "7d": { baselineIndex: 8, baselineLabel: "7d ago" },
};

const BASE_SERIES: Omit<StatTileData, "baselineIndex" | "baselineLabel">[] = [
  {
    id: "mrr",
    label: "MRR",
    value: 48200,
    unit: "$",
    history: [41800, 42400, 43100, 44200, 45000, 46100, 47400, 48600, 49100, 48800, 48500],
    polarity: "higherIsBetter",
    precision: 0,
  },
  {
    id: "latency",
    label: "p95 latency",
    value: 142,
    unit: "ms",
    history: [188, 182, 179, 174, 168, 165, 159, 154, 151, 148, 145],
    polarity: "lowerIsBetter",
    precision: 0,
  },
  {
    id: "errors",
    label: "Error rate",
    value: 1.84,
    unit: "%",
    history: [1.2, 1.24, 1.28, 1.35, 1.38, 1.42, 1.65, 1.98, 2.12, 2.01, 1.9],
    polarity: "lowerIsBetter",
    precision: 2,
  },
  {
    id: "seats",
    label: "Active seats",
    value: 1840,
    history: [1680, 1705, 1720, 1710, 1755, 1790, 1780, 1815, 1860, 1850, 1835],
    polarity: "neutral",
    precision: 0,
  },
];

export default function Demo() {
  const [preset, setPreset] = useState<BaselinePreset>("14d");
  const [inspectedAria, setInspectedAria] = useState<string | null>(null);

  const tiles = useMemo<StatTileData[]>(() => {
    const cfg = PRESET_CONFIG[preset];
    return BASE_SERIES.map((item) => ({
      ...item,
      baselineIndex: cfg.baselineIndex,
      baselineLabel: cfg.baselineLabel,
    }));
  }, [preset]);

  const readTileAria = (target: EventTarget | null) => {
    if (!(target instanceof Element)) return;
    const btn = target.closest("button[aria-label]");
    setInspectedAria(btn ? btn.getAttribute("aria-label") : null);
  };

  return (
    <div className="nsui-srbs-scope flex w-full flex-col items-center gap-4">
      <VariantTabs items={PRESETS} value={preset} onChange={setPreset} />

      <div className="w-full max-w-[560px] rounded-xl border border-border bg-background p-5 text-foreground">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="font-mono text-xs tracking-widest text-[color:var(--nsui-srbs-muted)]">
            ns-ui / stat-row-baseline-spark
          </p>
          <span className="font-mono text-[10px] text-[color:var(--nsui-srbs-muted-80)]">
            hover or tab tile → reveal baseline
          </span>
        </div>

        <div
          onMouseOver={(e) => readTileAria(e.target)}
          onMouseLeave={() => setInspectedAria(null)}
          onFocusCapture={(e) => readTileAria(e.target)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setInspectedAria(null);
            }
          }}
        >
          <StatTileRow tiles={tiles} />
        </div>

        <p
          className="mt-3 min-h-[1rem] truncate font-mono text-[11px] text-[color:var(--nsui-srbs-muted)]"
          title={inspectedAria ?? undefined}
        >
          {inspectedAria
            ? `aria-label: ${inspectedAria}`
            : "accent (#006bff) = favorable by polarity only · ▲/▼ = literal direction"}
        </p>
      </div>
    </div>
  );
}
