// 自建仿制：参考 https://beamline.io/components/metric-card，不是原作代码
// 说明：按原站演示页交互与实拍截图还原宽幅左文右图卡、四列极性 KPI（含展开历史/对比条/SQL 口径与 NPS 斜纹空态）、Bezel 内嵌面板变体、零抖动加载骨架，以及悬停擦洗与数字滚动（@number-flow/react）。

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { MetricCard, type MetricPoint } from "./metric-card";
import "./beamline-metric-card.css";

type ViewMode = "overview" | "bezel" | "loading";

const VARIANTS = [
  { key: "overview", label: "宽幅 + 四卡网格" },
  { key: "bezel", label: "内嵌面板 Bezel" },
  { key: "loading", label: "零抖动加载" },
] as const;

const MRR_BASE_SERIES: MetricPoint[] = [
  { label: "Sep 2025", value: 36400 },
  { label: "Oct 2025", value: 37600 },
  { label: "Nov 2025", value: 37100 },
  { label: "Dec 2025", value: 39200 },
  { label: "Jan 2026", value: 38900 },
  { label: "Feb 2026", value: 40400 },
  { label: "Mar 2026", value: 41600 },
  { label: "Apr 2026", value: 41300 },
  { label: "May 2026", value: 43200 },
  { label: "Jun 2026", value: 44600 },
  { label: "Jul 2026", value: 44100 },
  { label: "Aug 2026", value: 47200 },
  { label: "Sep 2026", value: 46506 },
];

const MRR_SNAPSHOTS = [
  { value: 46506, delta: 8.4 },
  { value: 46829, delta: 9.2 },
  { value: 47638, delta: 11.0 },
  { value: 45890, delta: 7.0 },
];

const ACTIVE_USERS_SERIES: MetricPoint[] = [
  { label: "Mon", value: 11120 },
  { label: "Tue", value: 11540 },
  { label: "Wed", value: 11680 },
  { label: "Thu", value: 12010 },
  { label: "Fri", value: 12360 },
  { label: "Sat", value: 12590 },
  { label: "Sun", value: 12840 },
];

const CONVERSION_SERIES: MetricPoint[] = [
  { label: "Mon", value: 4.12 },
  { label: "Tue", value: 4.05 },
  { label: "Wed", value: 3.97 },
  { label: "Thu", value: 3.9 },
  { label: "Fri", value: 3.91 },
  { label: "Sat", value: 3.86 },
  { label: "Sun", value: 3.8 },
];

const CHURN_SERIES: MetricPoint[] = [
  { label: "Oct", value: 2.58 },
  { label: "Nov", value: 2.49 },
  { label: "Dec", value: 2.38 },
  { label: "Jan", value: 2.28 },
  { label: "Feb", value: 2.19 },
  { label: "Mar", value: 2.1 },
];

export default function Demo() {
  const [view, setView] = useState<ViewMode>("overview");
  const [mrrIdx, setMrrIdx] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (view !== "loading") return;
    setIsLoading(true);
    const timer = window.setTimeout(() => setIsLoading(false), 1200);
    return () => window.clearTimeout(timer);
  }, [view]);

  const currentMrr = MRR_SNAPSHOTS[mrrIdx];
  const mrrSeries: MetricPoint[] = [
    ...MRR_BASE_SERIES.slice(0, -1),
    { label: "Sep 2026", value: currentMrr.value },
  ];

  const triggerReplayLoading = () => {
    setIsLoading(true);
    window.setTimeout(() => setIsLoading(false), 1200);
  };

  return (
    <div className="beamline-metric-card-scope flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={view} onChange={setView} />

        {view === "overview" && (
          <button
            type="button"
            onClick={() => setMrrIdx((i) => (i + 1) % MRR_SNAPSHOTS.length)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition-colors hover:bg-neutral-50 hover:text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
          >
            <RefreshCw className="size-3.5" />
            模拟滚数更新
          </button>
        )}

        {view === "loading" && (
          <button
            type="button"
            onClick={triggerReplayLoading}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition-colors hover:bg-neutral-50 hover:text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
          >
            <RefreshCw className="size-3.5" />
            重放加载
          </button>
        )}
      </div>

      {view === "overview" && (
        <div className="w-full space-y-3">
          {/* 图 1：宽幅单卡左文右图（悬停曲线看日期/读数，点击顶部按钮可滚数更新） */}
          <MetricCard
            layout="wide"
            label="Monthly recurring revenue"
            value={currentMrr.value}
            valuePrefix="$"
            delta={currentMrr.delta}
            deltaPrecision={1}
            polarity="higherIsBetter"
            comparison="vs last month"
            previousInline="was $42,900"
            footnote="Billed on the 1st; trials excluded"
            series={mrrSeries}
            formatPointValue={(v) => `$${v.toLocaleString("en-US")}`}
          />

          {/* 图 2：四卡紧凑极性 KPI 网格（支持右上角 ↗↙ 原地展开历史、对比条与 SQL/公式） */}
          <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
            <MetricCard
              label="Active users"
              value={12840}
              delta={6.4}
              deltaPrecision={1}
              polarity="higherIsBetter"
              comparison="vs last week"
              series={ACTIVE_USERS_SERIES}
              formatPointValue={(v) => v.toLocaleString("en-US")}
              detail={{
                previousLabel: "vs last week",
                previousValue: 12068,
                previousDisplay: "12,068",
                currentDisplay: "12,840",
                axisStart: "Mon",
                axisEnd: "Sun",
                formula:
                  "select count(distinct user_id)\nfrom events\nwhere at > now() - interval '7 days'\n  and kind <> 'bot'",
                source: "Warehouse · events table, updated 4 min ago",
              }}
            />

            <MetricCard
              label="Conversion"
              value={3.8}
              valueFormat={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }}
              valueSuffix="%"
              delta={-2.1}
              deltaPrecision={1}
              polarity="higherIsBetter"
              comparison="vs last week"
              series={CONVERSION_SERIES}
              formatPointValue={(v) => `${v.toFixed(2)}%`}
              detail={{
                previousLabel: "vs last week",
                previousValue: 3.88,
                previousDisplay: "3.88%",
                currentDisplay: "3.8%",
                historyHeading: "History",
                formula: "paid checkouts ÷ sessions\nthat saw the pricing page",
                source: "Product analytics, last 7 days",
              }}
            />

            <MetricCard
              label="p95 latency"
              value={184}
              valueSuffix=" ms"
              delta={12}
              deltaPrecision={0}
              polarity="lowerIsBetter"
              comparison="vs yesterday"
              detail={{
                previousLabel: "vs yesterday",
                previousValue: 164,
                previousDisplay: "164 ms",
                currentDisplay: "184 ms",
                formula: "p95(request_ms) where\nroute = '/api/*' and\nstatus < 500",
                source: "Edge logs, rolling 24 h",
              }}
            />

            <MetricCard
              label="NPS"
              notMeasured
              notMeasuredLabel="Not measured"
              footnote="Survey closes Friday"
            />
          </div>
        </div>
      )}

      {view === "bezel" && (
        <div className="grid w-full grid-cols-1 items-start gap-3 sm:grid-cols-2">
          <MetricCard
            frame="bezel"
            label="Active users"
            value={12840}
            delta={6.4}
            deltaPrecision={1}
            polarity="higherIsBetter"
            comparison="vs last week"
            series={ACTIVE_USERS_SERIES}
            formatPointValue={(v) => v.toLocaleString("en-US")}
          />

          <MetricCard
            frame="bezel"
            label="Churn rate"
            value={2.1}
            valueFormat={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }}
            valueSuffix="%"
            delta={-18}
            deltaPrecision={0}
            polarity="lowerIsBetter"
            comparison="vs last quarter"
            series={CHURN_SERIES}
            formatPointValue={(v) => `${v.toFixed(2)}%`}
            detail={{
              previousLabel: "vs last quarter",
              previousValue: 2.56,
              previousDisplay: "2.56%",
              currentDisplay: "2.1%",
              axisStart: "Oct",
              axisEnd: "Mar",
              formula: "cancelled_accounts ÷\nactive_accounts_start_of_quarter",
              source: "Billing, closed quarter",
            }}
          />

          <MetricCard
            frame="bezel"
            label="NPS"
            notMeasured
            notMeasuredLabel="Not measured"
            footnote="Survey closes Friday"
            className="sm:col-span-2"
          />
        </div>
      )}

      {view === "loading" && (
        <div className="grid w-full grid-cols-1 items-start gap-3 sm:grid-cols-2">
          <MetricCard
            label="Active users"
            loading={isLoading}
            value={12840}
            delta={6.4}
            deltaPrecision={1}
            polarity="higherIsBetter"
            comparison="vs last week"
            series={ACTIVE_USERS_SERIES}
            formatPointValue={(v) => v.toLocaleString("en-US")}
          />

          <MetricCard
            label="Conversion"
            loading={isLoading}
            value={3.8}
            valueFormat={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }}
            valueSuffix="%"
            delta={-2.1}
            deltaPrecision={1}
            polarity="higherIsBetter"
            comparison="vs last week"
            series={CONVERSION_SERIES}
            formatPointValue={(v) => `${v.toFixed(2)}%`}
          />
        </div>
      )}
    </div>
  );
}
