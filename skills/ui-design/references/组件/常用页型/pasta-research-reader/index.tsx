// 来源：https://pastaui.com/docs/component/research-report（syeddhasnainn/pastaui），许可证 MIT
// 移植说明：cn 导入改为本地 @/lib/utils；补充 scoped 的 .pasta-research-reader-shadow 替代原作 pastaui-styles 的 shadow-card；外层套 560px 迷你应用框并把视口高度设为 h-full；补充完整深度研究报告示例数据与顶部模式切换（完整报告 / 流式追加演示），以及来源引用点击内联反馈。

import * as React from "react";
import { RotateCcw, X } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  ResearchReport,
  type ResearchReportSection,
  type ResearchReportSource,
} from "./research-report";

const REPORT_SECTIONS: ResearchReportSection[] = [
  {
    id: "grid-bottlenecks",
    title: "Interconnection queues and regional load",
    level: 2,
    content: (
      <>
        <p>
          Across the seven major North American ISO regions, median interconnection timelines for
          utility-scale power requests rose from 28 months in 2019 to 54 months in 2025. While
          generation capacity has continued to expand, <strong>high-voltage substation transformers</strong>{" "}
          and transmission right-of-way approvals remain the primary structural constraints.
        </p>
        <p>
          Hyperscale clusters above 150 MW increasingly bypass congested northern Virginia and Dublin
          corridors in favor of secondary markets with surplus industrial transmission, pairing
          long-term power purchase agreements with on-site battery buffers to smooth training ramp
          spikes.
        </p>
      </>
    ),
  },
  {
    id: "transformer-lead-times",
    title: "Large power transformer supply chain",
    level: 3,
    content: (
      <p>
        Grain-oriented electrical steel (GOES) fabrication capacity is concentrated among fewer than
        a dozen qualified mills globally. Lead times for 345 kV autotransformers now average 110 to
        140 weeks, prompting operators to reserve factory slots three years ahead of shell
        construction and standardize on modular 40 MW electrical skids.
      </p>
    ),
  },
  {
    id: "cooling-architecture",
    title: "Thermal transition to direct-to-chip liquid cooling",
    level: 2,
    content: (
      <>
        <p>
          Rack power densities crossing the <strong>60 kW per cabinet threshold</strong> mark a
          clean inflection point where air-only cooling loops lose thermodynamic headroom. Direct-to-chip
          cold plates paired with warm-water loops (32 °C to 40 °C supply) allow dry coolers to
          operate year-round across temperate climates without evaporative water draw.
        </p>
        <p>
          Retrofitting legacy raised-floor facilities introduces floor-loading limits and manifold
          routing complexity, which explains why greenfield AI campuses capture over 78% of new
          liquid-cooled rack deployments.
        </p>
      </>
    ),
  },
  {
    id: "water-intensity",
    title: "Closed-loop water usage effectiveness",
    level: 3,
    content: (
      <p>
        Modern closed-loop dielectric and propylene-glycol distribution units reduce annual
        water usage effectiveness (WUE) below 0.15 L/kWh compared to 1.8 L/kWh for legacy
        evaporative towers, easing municipal permitting friction in arid basins.
      </p>
    ),
  },
  {
    id: "behind-the-meter",
    title: "Behind-the-meter generation and workload shifting",
    level: 2,
    content: (
      <>
        <p>
          Co-locating compute campuses directly adjacent to baseload nuclear, geothermal, or
          curtailed wind assets shortens time-to-power by 18 to 30 months. At the software layer,
          <strong>checkpoint-aware schedulers</strong> can throttle non-urgent pre-training jobs by
          up to 25% during peak grid pricing events without degrading weekly throughput targets.
        </p>
        <p>
          Regulators are still clarifying transmission tariff allocation for behind-the-meter
          arrangements, making flexible grid-interactive contracts the lowest-risk bridge structure
          through 2028.
        </p>
      </>
    ),
  },
  {
    id: "capital-outlook",
    title: "Capital intensity and 2026–2030 outlook",
    level: 2,
    content: (
      <p>
        All-in build costs for liquid-cooled AI campuses now sit between $11.5M and $14.2M per
        critical IT megawatt before GPU hardware. Operators that control substation entitlements
        and standardized coolant distribution plants retain a durable 18-month schedule advantage
        over speculative developers.
      </p>
    ),
  },
];

const REPORT_SOURCES: ResearchReportSource[] = [
  {
    id: "src-1",
    label: "Lawrence Berkeley National Laboratory — Queued Up: 2025 Interconnection Study",
    url: "https://emp.lbl.gov/queues",
  },
  {
    id: "src-2",
    label: "IEA Electricity 2026 — Data Centres and Transmission Grid Demand",
    url: "https://www.iea.org/reports/electricity-2026",
  },
  {
    id: "src-3",
    label: "ASHRAE TC 9.9 — Liquid Cooling Guidelines for Datacom Equipment Centers",
    url: "https://www.ashrae.org",
  },
  {
    id: "src-4",
    label: "FERC Co-Located Load Technical Conference Docket (AD24-11)",
    url: "https://www.ferc.gov",
  },
];

const MODES = [
  { key: "full", label: "完整报告" },
  { key: "streaming", label: "流式写入演示" },
] as const;

type Mode = (typeof MODES)[number]["key"];

export default function PastaResearchReaderDemo() {
  const [mode, setMode] = React.useState<Mode>("full");
  const [streamCount, setStreamCount] = React.useState(REPORT_SECTIONS.length);
  const [runKey, setRunKey] = React.useState(0);
  const [selectedSource, setSelectedSource] = React.useState<ResearchReportSource | null>(null);

  React.useEffect(() => {
    if (mode === "full") {
      setStreamCount(REPORT_SECTIONS.length);
      return;
    }
    setStreamCount(1);
    const interval = window.setInterval(() => {
      setStreamCount((prev) => {
        if (prev >= REPORT_SECTIONS.length) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 900);
    return () => window.clearInterval(interval);
  }, [mode, runKey]);

  const visibleSections = REPORT_SECTIONS.slice(0, streamCount);
  const showSources = mode === "full" || streamCount >= REPORT_SECTIONS.length;

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={MODES}
          value={mode}
          onChange={(next) => {
            setMode(next);
            setSelectedSource(null);
          }}
        />
        {mode === "streaming" && (
          <button
            type="button"
            onClick={() => setRunKey((k) => k + 1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <RotateCcw className="size-3.5" />
            重放 ({streamCount}/{REPORT_SECTIONS.length})
          </button>
        )}
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <ResearchReport
          key={`${mode}-${runKey}`}
          className="rounded-none shadow-none"
          title="Grid Capacity and Thermal Architecture for Next-Generation AI Campuses"
          summaryTitle="Executive summary"
          summary={
            "Utility interconnection queues, transformer fabrication bottlenecks, and rack densities exceeding 60 kW are reshaping how large-scale compute campuses are sited and cooled.\n\nThis synthesis evaluates grid lead times, direct-to-chip liquid cooling economics, and behind-the-meter power strategies across North American and European deployments through 2030."
          }
          generatedAt={
            mode === "streaming" && streamCount < REPORT_SECTIONS.length
              ? `Synthesizing sections (${streamCount}/${REPORT_SECTIONS.length}) · 4 primary sources`
              : "Synthesized Nov 2026 · 6 sections · 4 primary sources"
          }
          sections={visibleSections}
          sources={showSources ? REPORT_SOURCES : []}
          onOpenSource={(id) => {
            const found = REPORT_SOURCES.find((s) => s.id === id) ?? null;
            setSelectedSource(found);
          }}
        />

        {selectedSource && (
          <div
            role="status"
            className="pasta-research-reader-shadow absolute right-4 bottom-4 z-30 flex max-w-md items-start gap-3 rounded-xl border border-border bg-card px-4 py-3 text-xs text-card-foreground"
          >
            <div className="min-w-0 flex-1 space-y-0.5">
              <p className="font-medium text-foreground">Opened citation</p>
              <p className="text-muted-foreground">{selectedSource.label}</p>
              {selectedSource.url && (
                <p className="truncate font-mono text-[11px] text-muted-foreground/80">
                  {selectedSource.url}
                </p>
              )}
            </div>
            <button
              type="button"
              aria-label="Dismiss citation notice"
              onClick={() => setSelectedSource(null)}
              className="cursor-pointer rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
