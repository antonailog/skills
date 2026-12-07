// 来源：https://kokonutui.com/docs/components/metric-card | 许可证：MIT
// 移植说明：完整保留原作 MetricCard（867 行零依赖单文件，含滚轮数字、单日悬停擦洗、拖拽框选日期区间、事件锚点吸附、分段切换曲线平滑形变与深浅色样式），仅移除 Next.js 的 "use client" 指令；按仪表盘布局类要求放进 560px 迷你应用框，提供「3 卡仪表盘行」与「单卡原版」双视图切换。

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import MetricCard, { type MetricEvent, type MetricPoint } from "./metric-card";

const DAY = 86_400_000;

type ViewKey = "strip" | "single";

const VIEWS: readonly { key: ViewKey; label: string }[] = [
  { key: "strip", label: "3 卡指标行（仪表盘）" },
  { key: "single", label: "单卡原版（默认 Revenue）" },
];

function makeSeededSeries(
  days: number,
  end: string,
  seedInit: number,
  base: [number, number, number],
  drift: [number, number, number],
  shocks: Array<{ fromEnd: number; mult: [number, number, number]; span?: number }>
): MetricPoint[] {
  let seed = seedInit;
  const rand = () => {
    seed = (seed * 16_807) % 2_147_483_647;
    return seed / 2_147_483_647;
  };
  const last = Date.parse(`${end}T00:00:00Z`);
  let [a, b, c] = base;
  const out: MetricPoint[] = [];

  for (let i = 0; i < days; i++) {
    const t = last - (days - 1 - i) * DAY;
    const wd = new Date(t).getUTCDay();
    const weekend = wd === 0 || wd === 6;

    a = Math.max(10, a + drift[0] + (rand() - 0.5) * (base[0] * 0.015));
    b = Math.max(10, b + drift[1] + (rand() - 0.5) * (base[1] * 0.03));
    c = Math.max(5, c + drift[2] + (rand() - 0.5) * (base[2] * 0.04));

    let ma = 1;
    let mb = 1;
    let mc = 1;
    for (const s of shocks) {
      const idx = days - s.fromEnd;
      if (s.span) {
        if (i >= idx && i <= idx + s.span) {
          ma *= s.mult[0];
          mb *= s.mult[1];
          mc *= s.mult[2];
        }
      } else if (i === idx) {
        a *= s.mult[0];
        b *= s.mult[1];
        c *= s.mult[2];
      }
    }

    out.push({
      date: new Date(t).toISOString().slice(0, 10),
      parts: [
        Math.round(a * ma * (0.96 + rand() * 0.08)),
        Math.round(b * mb * (weekend ? 0.78 : 1) * (0.92 + rand() * 0.16)),
        Math.round(c * mc * (weekend ? 0.65 : 1) * (0.85 + rand() * 0.3)),
      ],
    });
  }
  return out;
}

const WORKSPACES_DATA = makeSeededSeries(
  180,
  "2026-10-14",
  107,
  [410, 260, 145],
  [1.1, 0.85, 0.45],
  [
    { fromEnd: 24, mult: [1, 1.35, 1.6], span: 5 },
    { fromEnd: 9, mult: [1.08, 1.04, 1] },
  ]
);

const WORKSPACES_EVENTS: MetricEvent[] = [
  { date: WORKSPACES_DATA[180 - 24].date, label: "v2.4 launch" },
  { date: WORKSPACES_DATA[180 - 9].date, label: "Self-serve tier" },
];

const NET_MARGIN_DATA = makeSeededSeries(
  180,
  "2026-10-14",
  313,
  [640, 290, 130],
  [0.6, -0.35, 0.4],
  [
    { fromEnd: 46, mult: [0.92, 0.85, 1], span: 8 },
    { fromEnd: 16, mult: [1.06, 1.12, 1.05] },
  ]
);

const NET_MARGIN_EVENTS: MetricEvent[] = [
  { date: NET_MARGIN_DATA[180 - 46].date, label: "Infra migration" },
  { date: NET_MARGIN_DATA[180 - 16].date, label: "Cache rollout" },
];

export default function Demo() {
  const [view, setView] = useState<ViewKey>("strip");
  const [resetKey, setResetKey] = useState(0);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VIEWS} value={view} onChange={setView} />
        <button
          type="button"
          onClick={() => setResetKey((k) => k + 1)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3.5" />
          重置选区与周期
        </button>
      </div>

      <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-background/95 px-6 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="size-2 rounded-full bg-emerald-500" />
            <span className="text-sm font-semibold tracking-tight">
              Metrics Overview
            </span>
            <span className="hidden text-xs text-muted-foreground sm:inline">
              · 悬停擦洗单日 · 按住拖拽框选日期区间 · 点击下方分段形变折线
            </span>
          </div>
          <span className="rounded-full border border-border bg-muted/50 px-2.5 py-0.5 text-[11px] text-muted-foreground tabular-nums">
            Oct 14, 2026 · UTC
          </span>
        </header>

        <div className="flex-1 overflow-y-auto bg-zinc-50/70 px-6 py-5 dark:bg-zinc-950/60">
          {view === "strip" ? (
            <div
              key={`strip-${resetKey}`}
              className="mx-auto grid w-full max-w-[1400px] grid-cols-1 justify-items-center gap-5 lg:grid-cols-3"
            >
              <MetricCard className="max-w-none shadow-xs" />
              <MetricCard
                className="max-w-none shadow-xs"
                data={WORKSPACES_DATA}
                defaultPeriod={30}
                events={WORKSPACES_EVENTS}
                format="number"
                label="Active Workspaces"
                segments={["Enterprise", "Pro", "Starter"]}
              />
              <MetricCard
                className="max-w-none shadow-xs"
                currency="EUR"
                data={NET_MARGIN_DATA}
                defaultPeriod={90}
                events={NET_MARGIN_EVENTS}
                format="currency"
                label="Net Margin"
                segments={["Subscriptions", "Add-ons", "Marketplace"]}
              />
            </div>
          ) : (
            <div
              key={`single-${resetKey}`}
              className="flex min-h-full items-center justify-center"
            >
              <MetricCard className="shadow-xs" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
