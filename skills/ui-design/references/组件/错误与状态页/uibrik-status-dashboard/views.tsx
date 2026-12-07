// Sub-views for uibrik-status-dashboard: Overview, Services, Regions, Incidents, Alerts, On-call, Deploys, Settings.

import * as React from "react";
import {
  AlertTriangle,
  Bell,
  BellOff,
  Calendar,
  Check,
  Clock,
  Database,
  Globe,
  Megaphone,
  Plus,
  RotateCcw,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  BRAND_SWATCHES,
  DEPLOYS_PER_DAY,
  ESCALATION_STEPS,
  ONCALL_PEOPLE,
  ONCALL_SCHEDULE,
  type AlertChannel,
  type AlertRule,
  type DeployItem,
  type IncidentItem,
  type MaintenanceWindow,
  type RegionItem,
  type ServiceItem,
} from "./data";
import { PersonAvatar, Sparkline, TrafficDonut, UptimeBarStrip } from "./charts";

export function TrayCard({
  header,
  children,
  className,
  bodyClassName,
}: {
  header?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[16px] bg-[#f4f4f6] p-1.5 dark:bg-neutral-800/75",
        className,
      )}
    >
      {header && <div className="px-2.5 pt-1 pb-2">{header}</div>}
      <div
        className={cn(
          "rounded-[12px] bg-white p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:bg-neutral-900",
          bodyClassName,
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function StatusPill({ status }: { status: "Operational" | "Degraded" | "Outage" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
        status === "Operational" &&
          "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200",
        status === "Degraded" &&
          "bg-amber-50 text-amber-800 ring-1 ring-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800/70",
        status === "Outage" &&
          "bg-red-50 text-red-700 ring-1 ring-red-200/80 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-800/70",
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          status === "Operational" && "bg-emerald-500",
          status === "Degraded" && "bg-amber-500",
          status === "Outage" && "bg-red-500",
        )}
      />
      {status}
    </span>
  );
}

export function OverviewView({
  services,
  incidents,
  firingAlertsCount,
  degradedServiceNames,
  liveMetrics,
  onOpenSubscribe,
  onOpenReport,
  onSelectService,
}: {
  services: ServiceItem[];
  incidents: IncidentItem[];
  firingAlertsCount: number;
  degradedServiceNames: Set<string>;
  liveMetrics: {
    latency: number;
    latencySeries: number[];
    errorRate: number;
    errorSeries: number[];
    traffic: number;
    trafficSeries: number[];
    uptimeSeries: number[];
  };
  onOpenSubscribe: () => void;
  onOpenReport: () => void;
  onSelectService: (svc: ServiceItem) => void;
}) {
  const openIncidents = incidents.filter((inc) => inc.open);
  const servicesUp = services.length - degradedServiceNames.size;
  const allOperational = openIncidents.length === 0 && degradedServiceNames.size === 0;

  return (
    <div className="space-y-4">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[19px] leading-tight font-semibold tracking-[-0.02em] text-neutral-950 dark:text-neutral-50">
            Overview
          </h1>
          <p className="mt-0.5 text-[12px] text-neutral-500 dark:text-neutral-400">
            {allOperational
              ? "All systems operational"
              : `${openIncidents.length} open ${openIncidents.length === 1 ? "incident" : "incidents"} affecting ${degradedServiceNames.size} ${degradedServiceNames.size === 1 ? "service" : "services"}`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSubscribe}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-100 px-3 py-1.5 text-[12px] font-medium text-neutral-800 transition-colors hover:bg-neutral-200/80 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
          >
            <Bell className="size-3.5" />
            Subscribe
          </button>
          <button
            type="button"
            onClick={onOpenReport}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-950 px-3 py-1.5 text-[12px] font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
          >
            <Plus className="size-3.5" />
            Report incident
          </button>
        </div>
      </div>

      {/* Global operational status banner */}
      <TrayCard bodyClassName="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-xl",
              allOperational
                ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400"
                : "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
            )}
          >
            {allOperational ? (
              <div className="flex size-5 items-center justify-center rounded-full bg-emerald-500 text-white">
                <Check className="size-3" strokeWidth={3} />
              </div>
            ) : (
              <AlertTriangle className="size-4.5" />
            )}
          </div>
          <div>
            <div className="text-[13.5px] font-semibold text-neutral-950 dark:text-neutral-50">
              {allOperational ? "All systems operational" : "Partial service degradation"}
            </div>
            <div className="text-[11.5px] text-neutral-500 dark:text-neutral-400">
              Updated just now
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="min-w-[104px] rounded-xl bg-[#f4f4f6] px-3 py-2 dark:bg-neutral-800">
            <div className="text-[10.5px] text-neutral-500 dark:text-neutral-400">
              Services up
            </div>
            <div className="mt-0.5 text-[13px] font-semibold tabular-nums">
              {servicesUp} of {services.length}
            </div>
          </div>
          <div className="min-w-[104px] rounded-xl bg-[#f4f4f6] px-3 py-2 dark:bg-neutral-800">
            <div className="text-[10.5px] text-neutral-500 dark:text-neutral-400">
              Alerts firing
            </div>
            <div className="mt-0.5 text-[13px] font-semibold tabular-nums">
              {firingAlertsCount}
            </div>
          </div>
          <div className="min-w-[104px] rounded-xl bg-[#f4f4f6] px-3 py-2 dark:bg-neutral-800">
            <div className="text-[10.5px] text-neutral-500 dark:text-neutral-400">
              Incidents
            </div>
            <div className="mt-0.5 text-[13px] font-semibold tabular-nums">
              {openIncidents.length}
            </div>
          </div>
        </div>
      </TrayCard>

      {/* 4 Live KPI sparkline cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <TrayCard
          header={
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-medium text-neutral-500 dark:text-neutral-400">
                Uptime
              </span>
              <span className="flex size-5 items-center justify-center rounded-md bg-emerald-100/90 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                <ShieldCheck className="size-3" />
              </span>
            </div>
          }
          bodyClassName="px-3.5 pt-3 pb-2.5"
        >
          <div className="text-[22px] leading-none font-semibold tracking-tight tabular-nums">
            99.98%
          </div>
          <div className="mt-2 text-[11px] text-neutral-500 dark:text-neutral-400">
            last 90 days
          </div>
          <div className="mt-2">
            <Sparkline
              data={liveMetrics.uptimeSeries}
              color="#16a34a"
              height={36}
              minOverride={98.2}
              maxOverride={100.1}
              idSuffix="uptime"
            />
          </div>
        </TrayCard>

        <TrayCard
          header={
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-medium text-neutral-500 dark:text-neutral-400">
                p95 latency
              </span>
              <span className="flex size-5 items-center justify-center rounded-md bg-amber-100/90 text-amber-600 dark:bg-amber-950 dark:text-amber-400">
                <Zap className="size-3" />
              </span>
            </div>
          }
          bodyClassName="px-3.5 pt-3 pb-2.5"
        >
          <div className="text-[22px] leading-none font-semibold tracking-tight tabular-nums">
            {liveMetrics.latency} ms
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[11px]">
            <span className="inline-flex items-center gap-0.5 rounded bg-red-50 px-1.5 py-0.5 text-[10.5px] font-medium text-red-600 dark:bg-red-950/60 dark:text-red-400">
              <TrendingUp className="size-2.5" />
              9.7%
            </span>
            <span className="text-neutral-500 dark:text-neutral-400">vs 15m ago</span>
          </div>
          <div className="mt-2">
            <Sparkline
              data={liveMetrics.latencySeries}
              color="#d97706"
              height={36}
              idSuffix="latency"
            />
          </div>
        </TrayCard>

        <TrayCard
          header={
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-medium text-neutral-500 dark:text-neutral-400">
                Error rate
              </span>
              <span className="flex size-5 items-center justify-center rounded-md bg-red-100/90 text-red-600 dark:bg-red-950 dark:text-red-400">
                <AlertTriangle className="size-3" />
              </span>
            </div>
          }
          bodyClassName="px-3.5 pt-3 pb-2.5"
        >
          <div className="text-[22px] leading-none font-semibold tracking-tight tabular-nums">
            {liveMetrics.errorRate.toFixed(2)}%
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[11px]">
            <span className="inline-flex items-center gap-0.5 rounded bg-red-50 px-1.5 py-0.5 text-[10.5px] font-medium text-red-600 dark:bg-red-950/60 dark:text-red-400">
              <TrendingUp className="size-2.5" />
              22%
            </span>
            <span className="text-neutral-500 dark:text-neutral-400">vs 90s ago</span>
          </div>
          <div className="mt-2">
            <Sparkline
              data={liveMetrics.errorSeries}
              color="#ef4444"
              height={36}
              idSuffix="err"
            />
          </div>
        </TrayCard>

        <TrayCard
          header={
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-medium text-neutral-500 dark:text-neutral-400">
                Traffic
              </span>
              <span className="flex size-5 items-center justify-center rounded-md bg-blue-100/90 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                <TrendingUp className="size-3" />
              </span>
            </div>
          }
          bodyClassName="px-3.5 pt-3 pb-2.5"
        >
          <div className="text-[22px] leading-none font-semibold tracking-tight tabular-nums">
            {liveMetrics.traffic.toLocaleString()}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[11px]">
            <span className="inline-flex items-center gap-0.5 rounded bg-neutral-100 px-1.5 py-0.5 text-[10.5px] font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
              <TrendingDown className="size-2.5" />
              3.9%
            </span>
            <span className="text-neutral-500 dark:text-neutral-400">
              req/min vs 90s ago
            </span>
          </div>
          <div className="mt-2">
            <Sparkline
              data={liveMetrics.trafficSeries}
              color="#2563eb"
              height={36}
              idSuffix="traffic"
            />
          </div>
        </TrayCard>
      </div>

      {/* 90-day uptime bar table */}
      <TrayCard
        header={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="text-[12.5px] font-semibold text-neutral-900 dark:text-neutral-100">
                Uptime
              </span>
              <span className="text-[11.5px] text-neutral-500 dark:text-neutral-400">
                90 days
              </span>
            </div>
            <div className="flex items-center gap-3.5 text-[11px] text-neutral-500 dark:text-neutral-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                Operational
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-amber-500" />
                Degraded
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-red-500" />
                Outage
              </span>
            </div>
          </div>
        }
        bodyClassName="divide-y divide-neutral-100 px-4 py-1 dark:divide-neutral-800/80"
      >
        {services.map((svc) => {
          const isDegraded = degradedServiceNames.has(svc.name);
          const bars = isDegraded
            ? [...svc.bars90.slice(0, -1), "degraded" as const]
            : svc.bars90;
          return (
            <div
              key={svc.id}
              className="grid grid-cols-[96px_106px_1fr_56px] items-center gap-3 py-2.5"
            >
              <button
                type="button"
                onClick={() => onSelectService(svc)}
                className="cursor-pointer text-left text-[12.5px] font-medium text-neutral-900 hover:underline dark:text-neutral-100"
              >
                {svc.name}
              </button>
              <div>
                <StatusPill status={isDegraded ? "Degraded" : "Operational"} />
              </div>
              <UptimeBarStrip bars={bars} serviceName={svc.name} />
              <div className="text-right text-[11.5px] font-medium tabular-nums text-neutral-500 dark:text-neutral-400">
                {svc.uptime90d}
              </div>
            </div>
          );
        })}
      </TrayCard>
    </div>
  );
}

export function ServicesView({
  services,
  degradedServiceNames,
  onOpenReport,
  onSelectService,
}: {
  services: ServiceItem[];
  degradedServiceNames: Set<string>;
  onOpenReport: () => void;
  onSelectService: (svc: ServiceItem) => void;
}) {
  const healthyCount = services.length - degradedServiceNames.size;
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[19px] leading-tight font-semibold tracking-[-0.02em]">
            Services
          </h1>
          <p className="mt-0.5 text-[12px] text-neutral-500 dark:text-neutral-400">
            {healthyCount === services.length
              ? `All ${services.length} services are healthy`
              : `${healthyCount} of ${services.length} services healthy`}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenReport}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-950 px-3 py-1.5 text-[12px] font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
        >
          <Plus className="size-3.5" />
          Report incident
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {services.map((svc) => {
          const isDegraded = degradedServiceNames.has(svc.name);
          const bars30 = svc.bars90.slice(-30);
          return (
            <TrayCard
              key={svc.id}
              header={
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Database className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-[12.5px] font-semibold">{svc.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectService(svc)}
                    className="cursor-pointer text-[11.5px] text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-neutral-100"
                  >
                    Details
                  </button>
                </div>
              }
            >
              <div className="flex items-center justify-between">
                <StatusPill status={isDegraded ? "Degraded" : "Operational"} />
                <span className="text-[11.5px] tabular-nums text-neutral-500 dark:text-neutral-400">
                  {svc.uptime90d} uptime
                </span>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-[#f4f4f6] px-2.5 py-2 dark:bg-neutral-800">
                  <div className="text-[10.5px] text-neutral-500 dark:text-neutral-400">
                    p50
                  </div>
                  <div className="mt-0.5 text-[13px] font-semibold tabular-nums">
                    {svc.p50} ms
                  </div>
                </div>
                <div className="rounded-xl bg-[#f4f4f6] px-2.5 py-2 dark:bg-neutral-800">
                  <div className="text-[10.5px] text-neutral-500 dark:text-neutral-400">
                    p95
                  </div>
                  <div className="mt-0.5 text-[13px] font-semibold tabular-nums">
                    {svc.p95} ms
                  </div>
                </div>
                <div className="rounded-xl bg-[#f4f4f6] px-2.5 py-2 dark:bg-neutral-800">
                  <div className="text-[10.5px] text-neutral-500 dark:text-neutral-400">
                    Incidents
                  </div>
                  <div className="mt-0.5 text-[13px] font-semibold tabular-nums">
                    {svc.incidents + (isDegraded ? 1 : 0)}
                  </div>
                </div>
              </div>

              <div className="mt-3">
                <UptimeBarStrip bars={bars30} serviceName={svc.name} compact />
                <div className="mt-1 flex items-center justify-between text-[10.5px] text-neutral-400">
                  <span>30 days ago</span>
                  <span>Today</span>
                </div>
              </div>

              <div className="mt-3">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-neutral-500 dark:text-neutral-400">
                    Error budget used
                  </span>
                  <span className="font-medium tabular-nums">
                    {svc.errorBudgetUsed}%
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${svc.errorBudgetUsed}%` }}
                  />
                </div>
              </div>
            </TrayCard>
          );
        })}
      </div>
    </div>
  );
}

export function RegionsView({
  regions,
  onOpenReport,
}: {
  regions: RegionItem[];
  onOpenReport: () => void;
}) {
  const [hoveredCode, setHoveredCode] = React.useState<string | null>(null);
  const sortedBySlowest = [...regions].sort((a, b) => b.latencyMs - a.latencyMs);
  const maxLatency = sortedBySlowest[0]?.latencyMs ?? 120;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[19px] leading-tight font-semibold tracking-[-0.02em]">
            Regions
          </h1>
          <p className="mt-0.5 text-[12px] text-neutral-500 dark:text-neutral-400">
            Median latency and traffic across {regions.length} regions
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenReport}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-950 px-3 py-1.5 text-[12px] font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
        >
          <Plus className="size-3.5" />
          Report incident
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {regions.map((reg) => (
          <TrayCard
            key={reg.code}
            header={
              <div className="flex items-center gap-1.5">
                <span className="text-[12px] font-semibold">{reg.name}</span>
                <code className="font-mono text-[11px] text-neutral-400">
                  {reg.code}
                </code>
              </div>
            }
            bodyClassName="px-3 py-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[18px] font-semibold tracking-tight tabular-nums">
                {reg.latencyMs} ms
              </span>
              <StatusPill status="Operational" />
            </div>
            <div className="mt-2">
              <Sparkline
                data={reg.series}
                color="#0ea5e9"
                height={32}
                idSuffix={`reg-${reg.code}`}
              />
            </div>
            <div className="mt-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
              <strong className="font-semibold text-neutral-800 dark:text-neutral-200">
                {reg.trafficPct}%
              </strong>{" "}
              of traffic
            </div>
          </TrayCard>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.5fr_1fr]">
        <TrayCard
          header={
            <div className="flex items-center gap-2">
              <Zap className="size-3.5 text-amber-500" />
              <span className="text-[12.5px] font-semibold">Slowest first</span>
              <span className="text-[11.5px] text-neutral-400">median latency</span>
            </div>
          }
        >
          <div className="space-y-2.5">
            {sortedBySlowest.slice(0, 6).map((reg) => (
              <div key={reg.code}>
                <div className="flex items-center justify-between text-[11.5px]">
                  <span className="font-medium text-neutral-800 dark:text-neutral-200">
                    {reg.name}
                  </span>
                  <div className="flex items-center gap-2 tabular-nums">
                    <code className="font-mono text-[11px] text-neutral-400">
                      {reg.code}
                    </code>
                    <span className="font-semibold">{reg.latencyMs} ms</span>
                  </div>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                  <div
                    className="h-full rounded-full bg-amber-500"
                    style={{ width: `${(reg.latencyMs / maxLatency) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </TrayCard>

        <TrayCard
          header={
            <div className="flex items-center gap-2">
              <Globe className="size-3.5 text-blue-500" />
              <span className="text-[12.5px] font-semibold">Traffic</span>
              <span className="text-[11.5px] text-neutral-400">share by region</span>
            </div>
          }
          bodyClassName="flex items-center justify-between gap-4"
        >
          <TrafficDonut
            regions={regions}
            highlightedCode={hoveredCode}
            onHoverCode={setHoveredCode}
          />
          <div className="flex-1 space-y-1.5">
            {regions.map((reg) => (
              <div
                key={reg.code}
                onMouseEnter={() => setHoveredCode(reg.code)}
                onMouseLeave={() => setHoveredCode(null)}
                className={cn(
                  "flex cursor-pointer items-center justify-between rounded px-1.5 py-0.5 text-[11.5px] transition-colors",
                  hoveredCode === reg.code && "bg-neutral-100 dark:bg-neutral-800",
                )}
              >
                <span className="flex items-center gap-2">
                  <span
                    className="size-2 rounded-[3px]"
                    style={{ backgroundColor: reg.color }}
                  />
                  <span className="text-neutral-700 dark:text-neutral-300">
                    {reg.name}
                  </span>
                </span>
                <span className="font-medium tabular-nums text-neutral-500 dark:text-neutral-400">
                  {reg.trafficPct}%
                </span>
              </div>
            ))}
          </div>
        </TrayCard>
      </div>
    </div>
  );
}

export function IncidentsView({
  incidents,
  onOpenReport,
  onResolveIncident,
}: {
  incidents: IncidentItem[];
  onOpenReport: () => void;
  onResolveIncident: (id: string) => void;
}) {
  const [filter, setFilter] = React.useState<"all" | "open" | "resolved">("all");
  const openCount = incidents.filter((i) => i.open).length;
  const resolvedCount = incidents.length - openCount;
  const visible = incidents.filter((i) =>
    filter === "all" ? true : filter === "open" ? i.open : !i.open,
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[19px] leading-tight font-semibold tracking-[-0.02em]">
            Incidents
          </h1>
          <p className="mt-0.5 text-[12px] text-neutral-500 dark:text-neutral-400">
            {openCount === 0 ? "Nothing open" : `${openCount} open right now`}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenReport}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-950 px-3 py-1.5 text-[12px] font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
        >
          <Plus className="size-3.5" />
          Report incident
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <TrayCard
          header={
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] text-neutral-500">Open</span>
              <span className="flex size-5 items-center justify-center rounded-md bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400">
                <AlertTriangle className="size-3" />
              </span>
            </div>
          }
        >
          <div className="text-[22px] font-semibold tabular-nums">{openCount}</div>
          <div className="mt-1 text-[11px] text-neutral-500">right now</div>
        </TrayCard>

        <TrayCard
          header={
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] text-neutral-500">Time to resolve</span>
              <span className="flex size-5 items-center justify-center rounded-md bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400">
                <Clock className="size-3" />
              </span>
            </div>
          }
        >
          <div className="text-[22px] font-semibold tabular-nums">39 min</div>
          <div className="mt-1 text-[11px] text-neutral-500">on average</div>
        </TrayCard>

        <TrayCard
          header={
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] text-neutral-500">This month</span>
              <span className="flex size-5 items-center justify-center rounded-md bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                <Clock className="size-3" />
              </span>
            </div>
          }
        >
          <div className="text-[22px] font-semibold tabular-nums">{incidents.length}</div>
          <div className="mt-1 text-[11px] text-neutral-500">incidents</div>
        </TrayCard>
      </div>

      <div className="flex items-center gap-1.5">
        {(
          [
            { key: "all", label: "All", count: incidents.length },
            { key: "open", label: "Open", count: openCount },
            { key: "resolved", label: "Resolved", count: resolvedCount },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-[12px] font-medium transition-colors",
              filter === tab.key
                ? "bg-neutral-100 text-neutral-950 dark:bg-neutral-800 dark:text-neutral-50"
                : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200",
            )}
          >
            {tab.label}
            <span className="text-[11px] text-neutral-400">{tab.count}</span>
          </button>
        ))}
      </div>

      <TrayCard
        header={
          <div className="flex items-center gap-2">
            <AlertTriangle className="size-3.5 text-red-500" />
            <span className="text-[12.5px] font-semibold">Incidents</span>
            <span className="text-[11.5px] text-neutral-400">{visible.length}</span>
          </div>
        }
        bodyClassName="divide-y divide-neutral-100 p-0 dark:divide-neutral-800"
      >
        {visible.length === 0 ? (
          <div className="px-4 py-8 text-center text-[12.5px] text-neutral-500">
            No {filter} incidents.
          </div>
        ) : (
          visible.map((inc) => (
            <div
              key={inc.id}
              className="grid grid-cols-1 gap-4 px-4 py-4 md:grid-cols-[220px_1fr]"
            >
              <div>
                <div className="text-[13px] font-semibold text-neutral-950 dark:text-neutral-50">
                  {inc.title}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
                      inc.severity === "Major" || inc.severity === "Critical"
                        ? "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                        : "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
                    )}
                  >
                    <span
                      className={cn(
                        "size-1.5 rounded-full",
                        inc.severity === "Critical"
                          ? "bg-red-500"
                          : inc.severity === "Major"
                            ? "bg-amber-500"
                            : "bg-neutral-400",
                      )}
                    />
                    {inc.severity}
                  </span>
                  {inc.open ? (
                    <button
                      type="button"
                      onClick={() => onResolveIncident(inc.id)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-medium text-white hover:bg-emerald-700"
                    >
                      <Check className="size-3" />
                      Mark resolved
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] text-neutral-500">
                      <span className="flex size-3.5 items-center justify-center rounded-full bg-emerald-500 text-white">
                        <Check className="size-2" strokeWidth={3} />
                      </span>
                      {inc.resolvedIn}
                    </span>
                  )}
                </div>
                <div className="mt-2 text-[11px] text-neutral-400">
                  {inc.services.join(", ")} · {inc.startedLabel}
                </div>
              </div>

              <ol className="space-y-3 border-l border-neutral-200/80 pl-4 dark:border-neutral-800">
                {inc.updates.map((upd, idx) => (
                  <li key={idx} className="relative">
                    <span
                      className={cn(
                        "absolute -left-[21px] top-1 size-2 rounded-full",
                        upd.status === "Resolved"
                          ? "bg-emerald-500"
                          : upd.status === "Investigating" && inc.open && idx === 0
                            ? "bg-amber-500"
                            : "bg-neutral-300 dark:bg-neutral-600",
                      )}
                    />
                    <div className="flex items-center gap-2 text-[12px]">
                      <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                        {upd.status}
                      </span>
                      <span className="text-[11px] text-neutral-400">
                        {upd.timeLabel}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12px] text-neutral-500 dark:text-neutral-400">
                      {upd.message}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          ))
        )}
      </TrayCard>
    </div>
  );
}

export function AlertsView({
  alerts,
  onToggleAlert,
  onMuteAlert,
  onOpenReport,
}: {
  alerts: AlertRule[];
  onToggleAlert: (id: string) => void;
  onMuteAlert: (id: string) => void;
  onOpenReport: () => void;
}) {
  const firingCount = alerts.filter((a) => a.firing && a.enabled && !a.muted).length;
  const enabledCount = alerts.filter((a) => a.enabled).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[19px] leading-tight font-semibold tracking-[-0.02em]">
            Alerts
          </h1>
          <p className="mt-0.5 text-[12px] text-neutral-500 dark:text-neutral-400">
            {firingCount} firing now
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenReport}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-950 px-3 py-1.5 text-[12px] font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
        >
          <Plus className="size-3.5" />
          Report incident
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <TrayCard
          header={
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] text-neutral-500">Firing</span>
              <span className="flex size-5 items-center justify-center rounded-md bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400">
                <Bell className="size-3" />
              </span>
            </div>
          }
        >
          <div className="text-[22px] font-semibold tabular-nums">{firingCount}</div>
          <div className="mt-1 text-[11px] text-neutral-500">
            {firingCount > 0 ? "need an owner" : "all quiet"}
          </div>
        </TrayCard>

        <TrayCard
          header={
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] text-neutral-500">Rules on</span>
              <span className="flex size-5 items-center justify-center rounded-md bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                <Bell className="size-3" />
              </span>
            </div>
          }
        >
          <div className="text-[22px] font-semibold tabular-nums">{enabledCount}</div>
          <div className="mt-1 text-[11px] text-neutral-500">of {alerts.length}</div>
        </TrayCard>

        <TrayCard
          header={
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] text-neutral-500">Fired this week</span>
              <span className="flex size-5 items-center justify-center rounded-md bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400">
                <Clock className="size-3" />
              </span>
            </div>
          }
        >
          <div className="text-[22px] font-semibold tabular-nums">3</div>
          <div className="mt-1 text-[11px] text-neutral-500">rules</div>
        </TrayCard>
      </div>

      <TrayCard
        header={
          <div className="flex items-center gap-2">
            <Bell className="size-3.5 text-amber-500" />
            <span className="text-[12.5px] font-semibold">Rules</span>
            <span className="text-[11.5px] text-neutral-400">{alerts.length}</span>
          </div>
        }
        bodyClassName="divide-y divide-neutral-100 px-3.5 py-1 dark:divide-neutral-800"
      >
        {alerts.map((rule) => {
          const isFiringActive = rule.firing && rule.enabled && !rule.muted;
          return (
            <div
              key={rule.id}
              className="flex flex-wrap items-center justify-between gap-3 py-2.5"
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-lg",
                    !rule.enabled
                      ? "bg-neutral-100 text-neutral-400 dark:bg-neutral-800"
                      : rule.tone === "red"
                        ? "bg-red-50 text-red-500 dark:bg-red-950/60 dark:text-red-400"
                        : rule.tone === "amber"
                          ? "bg-amber-50 text-amber-500 dark:bg-amber-950/60 dark:text-amber-400"
                          : "bg-blue-50 text-blue-500 dark:bg-blue-950/60 dark:text-blue-400",
                  )}
                >
                  {rule.enabled ? (
                    <Bell className="size-3.5" />
                  ) : (
                    <BellOff className="size-3.5" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[12.5px] font-semibold text-neutral-950 dark:text-neutral-50">
                      {rule.name}
                    </span>
                    {isFiringActive && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[10.5px] font-medium text-red-600 dark:bg-red-950/60 dark:text-red-400">
                        <span className="size-1.5 rounded-full bg-red-500" />
                        Firing
                      </span>
                    )}
                    {rule.muted && rule.firing && (
                      <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10.5px] font-medium text-neutral-500 dark:bg-neutral-800">
                        Muted 1h
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    {rule.service} · {rule.condition} · {rule.channel}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[11px] text-neutral-400">{rule.lastFired}</span>
                {rule.firing && rule.enabled && (
                  <button
                    type="button"
                    onClick={() => onMuteAlert(rule.id)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-neutral-200 px-2 py-0.5 text-[11px] font-medium text-neutral-600 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                  >
                    <Clock className="size-3" />
                    {rule.muted ? "Unmute" : "Mute 1h"}
                  </button>
                )}
                <button
                  type="button"
                  role="switch"
                  aria-checked={rule.enabled}
                  aria-label={`Toggle ${rule.name}`}
                  onClick={() => onToggleAlert(rule.id)}
                  className={cn(
                    "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors",
                    rule.enabled
                      ? "bg-neutral-950 dark:bg-white"
                      : "bg-neutral-200 dark:bg-neutral-700",
                  )}
                >
                  <span
                    className={cn(
                      "inline-block size-3.5 rounded-full bg-white transition-transform dark:bg-neutral-950",
                      rule.enabled ? "translate-x-[18px]" : "translate-x-[3px]",
                    )}
                  />
                </button>
              </div>
            </div>
          );
        })}
      </TrayCard>
    </div>
  );
}

export function OnCallView({ onOpenReport }: { onOpenReport: () => void }) {
  const [rotations, setRotations] = React.useState([
    { team: "Platform now", personIdx: 0 },
    { team: "Data now", personIdx: 1 },
    { team: "Edge now", personIdx: 2 },
  ]);

  const handleOverride = (idx: number) => {
    setRotations((prev) =>
      prev.map((r, i) =>
        i === idx ? { ...r, personIdx: (r.personIdx + 1) % ONCALL_PEOPLE.length } : r,
      ),
    );
  };

  const dayHeaders = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[19px] leading-tight font-semibold tracking-[-0.02em]">
            On-call
          </h1>
          <p className="mt-0.5 text-[12px] text-neutral-500 dark:text-neutral-400">
            This week, 3 rotations
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenReport}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-950 px-3 py-1.5 text-[12px] font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
        >
          <Plus className="size-3.5" />
          Report incident
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {rotations.map((rot, idx) => {
          const person = ONCALL_PEOPLE[rot.personIdx];
          return (
            <div
              key={rot.team}
              className="flex items-center justify-between rounded-2xl bg-[#f4f4f6] px-3.5 py-2.5 dark:bg-neutral-800/80"
            >
              <div className="flex items-center gap-2.5">
                <PersonAvatar name={person.name} bg={person.bg} />
                <div>
                  <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    {rot.team}
                  </div>
                  <div className="text-[13px] font-semibold">{person.name}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleOverride(idx)}
                className="cursor-pointer rounded-md px-2 py-1 text-[11.5px] font-medium text-neutral-600 transition-colors hover:bg-white hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-700"
              >
                Override
              </button>
            </div>
          );
        })}
      </div>

      <TrayCard
        header={
          <div className="flex items-center gap-2">
            <Calendar className="size-3.5 text-violet-500" />
            <span className="text-[12.5px] font-semibold">This week</span>
            <span className="text-[11.5px] text-neutral-400">Oct 13 – 19</span>
          </div>
        }
      >
        <div className="grid grid-cols-[72px_repeat(7,1fr)] items-center gap-2 text-center">
          <div />
          {dayHeaders.map((day, idx) => (
            <div
              key={day}
              className={cn(
                "text-[11px] font-medium",
                idx === 4
                  ? "font-semibold text-neutral-950 dark:text-neutral-50"
                  : "text-neutral-400",
              )}
            >
              {day}
              {idx === 4 && (
                <span className="ml-1 inline-block size-1.5 rounded-full bg-violet-500 align-middle" />
              )}
            </div>
          ))}

          {ONCALL_SCHEDULE.map((row) => (
            <React.Fragment key={row.team}>
              <div className="text-left text-[12px] font-semibold text-neutral-800 dark:text-neutral-200">
                {row.team}
              </div>
              {row.days.map((shortName, dIdx) => {
                const person =
                  ONCALL_PEOPLE.find((p) => p.short === shortName) ?? ONCALL_PEOPLE[0];
                return (
                  <div
                    key={`${row.team}-${dIdx}`}
                    className={cn(
                      "flex flex-col items-center gap-1 rounded-xl py-2",
                      dIdx === 4
                        ? "bg-violet-50/90 ring-1 ring-violet-200/80 dark:bg-violet-950/40 dark:ring-violet-800/60"
                        : "bg-[#f6f6f8] dark:bg-neutral-800/60",
                    )}
                  >
                    <PersonAvatar name={person.name} bg={person.bg} size="sm" />
                    <span className="text-[10.5px] text-neutral-600 dark:text-neutral-300">
                      {shortName}
                    </span>
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </TrayCard>

      <TrayCard
        header={
          <div className="flex items-center gap-2">
            <Megaphone className="size-3.5 text-amber-500" />
            <span className="text-[12.5px] font-semibold">Escalation</span>
            <span className="text-[11.5px] text-neutral-400">all teams</span>
          </div>
        }
        bodyClassName="space-y-2.5"
      >
        {ESCALATION_STEPS.map((st) => (
          <div key={st.step} className="flex items-center justify-between text-[12px]">
            <div className="flex items-center gap-2.5">
              <span className="flex size-5 items-center justify-center rounded-full bg-neutral-100 text-[11px] font-semibold text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                {st.step}
              </span>
              <span className="font-medium text-neutral-800 dark:text-neutral-200">
                {st.text}
              </span>
            </div>
            <span className="text-[11.5px] text-neutral-400">{st.timing}</span>
          </div>
        ))}
      </TrayCard>
    </div>
  );
}

export function DeploysView({
  deploys,
  onOpenReport,
}: {
  deploys: DeployItem[];
  onOpenReport: () => void;
}) {
  const [filter, setFilter] = React.useState<"all" | "live" | "rolled">("all");
  const liveCount = deploys.filter((d) => d.status === "Live").length;
  const rolledCount = deploys.length - liveCount;
  const visible = deploys.filter((d) =>
    filter === "all"
      ? true
      : filter === "live"
        ? d.status === "Live"
        : d.status === "Rolled back",
  );
  const maxDay = Math.max(...DEPLOYS_PER_DAY.map((d) => d.count));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[19px] leading-tight font-semibold tracking-[-0.02em]">
            Deploys
          </h1>
          <p className="mt-0.5 text-[12px] text-neutral-500 dark:text-neutral-400">
            8 deploys today
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenReport}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-950 px-3 py-1.5 text-[12px] font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
        >
          <Plus className="size-3.5" />
          Report incident
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.6fr_1fr]">
        <TrayCard
          header={
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-violet-500" />
              <span className="text-[12.5px] font-semibold">Deploys per day</span>
              <span className="text-[11.5px] text-neutral-400">14 days</span>
            </div>
          }
        >
          <div className="flex items-baseline justify-between">
            <div>
              <div className="text-[11px] text-neutral-500">Deploys in 14 days</div>
              <div className="text-[20px] font-semibold tabular-nums">102</div>
            </div>
            <div className="text-[11.5px] text-neutral-400">
              avg <strong className="font-semibold text-neutral-800 dark:text-neutral-200">7.3</strong>
            </div>
          </div>

          <div className="relative mt-4 flex h-[96px] items-end gap-2">
            <div className="pointer-events-none absolute inset-x-0 top-[40%] border-t border-dashed border-neutral-200 dark:border-neutral-700" />
            {DEPLOYS_PER_DAY.map((d) => (
              <div
                key={d.day}
                className="group flex flex-1 flex-col items-center gap-1"
                title={`Day ${d.day}: ${d.count} deploys`}
              >
                <div
                  className="w-full max-w-[20px] rounded-t-md bg-gradient-to-b from-violet-500 to-violet-400/75 transition-opacity group-hover:opacity-85"
                  style={{ height: `${Math.max(10, (d.count / maxDay) * 74)}px` }}
                />
                <span className="text-[10px] tabular-nums text-neutral-400">
                  {d.day}
                </span>
              </div>
            ))}
          </div>
        </TrayCard>

        <div className="grid grid-rows-2 gap-3">
          <TrayCard
            header={
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] text-neutral-500">Success rate</span>
                <span className="flex size-5 items-center justify-center rounded-md bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                  <Check className="size-3" />
                </span>
              </div>
            }
          >
            <div className="text-[22px] font-semibold tabular-nums">80%</div>
            <div className="mt-0.5 text-[11px] text-neutral-500">stayed live</div>
          </TrayCard>

          <TrayCard
            header={
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] text-neutral-500">Rolled back</span>
                <span className="flex size-5 items-center justify-center rounded-md bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400">
                  <RotateCcw className="size-3" />
                </span>
              </div>
            }
          >
            <div className="text-[22px] font-semibold tabular-nums">{rolledCount}</div>
            <div className="mt-0.5 text-[11px] text-neutral-500">this week</div>
          </TrayCard>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {(
          [
            { key: "all", label: "All", count: deploys.length },
            { key: "live", label: "Live", count: liveCount },
            { key: "rolled", label: "Rolled back", count: rolledCount },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-[12px] font-medium transition-colors",
              filter === tab.key
                ? "bg-neutral-100 text-neutral-950 dark:bg-neutral-800 dark:text-neutral-50"
                : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200",
            )}
          >
            {tab.label}
            <span className="text-[11px] text-neutral-400">{tab.count}</span>
          </button>
        ))}
      </div>

      <TrayCard
        header={
          <div className="flex items-center gap-2">
            <span className="text-[12.5px] font-semibold">History</span>
            <span className="text-[11.5px] text-neutral-400">{visible.length}</span>
          </div>
        }
        bodyClassName="divide-y divide-neutral-100 px-3.5 py-1 dark:divide-neutral-800"
      >
        {visible.map((dep) => (
          <div
            key={dep.id}
            className="flex items-center justify-between gap-3 py-2.5"
          >
            <div className="flex items-center gap-3">
              <PersonAvatar name={dep.author} bg={dep.avatarHue} size="sm" />
              <div>
                <div className="text-[12.5px] font-semibold text-neutral-950 dark:text-neutral-50">
                  {dep.title}
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      dep.status === "Live" ? "bg-emerald-500" : "bg-amber-500",
                    )}
                  />
                  <span>{dep.service}</span>
                  <span>·</span>
                  <code className="font-mono">{dep.sha}</code>
                  <span>·</span>
                  <span>{dep.author}</span>
                  <span>·</span>
                  <span>{dep.ago}</span>
                </div>
              </div>
            </div>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                dep.status === "Live"
                  ? "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
                  : "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  dep.status === "Live" ? "bg-emerald-500" : "bg-amber-500",
                )}
              />
              {dep.status}
            </span>
          </div>
        ))}
      </TrayCard>
    </div>
  );
}

export function SettingsView({
  channels,
  onToggleChannel,
  maintenance,
  onAddMaintenance,
}: {
  channels: AlertChannel[];
  onToggleChannel: (id: string) => void;
  maintenance: MaintenanceWindow[];
  onAddMaintenance: () => void;
}) {
  const [pageTitle, setPageTitle] = React.useState("Northwind status");
  const [brandColor, setBrandColor] = React.useState(BRAND_SWATCHES[0].hex);
  const connectedCount = channels.filter((c) => c.connected).length;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[19px] leading-tight font-semibold tracking-[-0.02em]">
          Settings
        </h1>
        <p className="mt-0.5 text-[12px] text-neutral-500 dark:text-neutral-400">
          Status page, alert channels, maintenance and checks
        </p>
      </div>

      {/* Public status page live preview editor */}
      <TrayCard
        header={
          <div className="flex items-center gap-2.5">
            <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
              <Globe className="size-3.5" />
            </span>
            <div>
              <div className="text-[12.5px] font-semibold">Public status page</div>
              <div className="text-[11px] text-neutral-500">
                status.northwind.io · what customers see during an incident
              </div>
            </div>
          </div>
        }
        bodyClassName="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.2fr]"
      >
        <div>
          <label className="block text-[11.5px] font-medium text-neutral-700 dark:text-neutral-300">
            Page title
          </label>
          <input
            type="text"
            value={pageTitle}
            onChange={(e) => setPageTitle(e.target.value)}
            className="mt-1.5 w-full rounded-xl bg-[#f4f4f6] px-3 py-2 text-[13px] text-neutral-900 outline-none focus:ring-2 focus:ring-neutral-900/15 dark:bg-neutral-800 dark:text-neutral-100"
          />

          <div className="mt-4 text-[11.5px] font-medium text-neutral-700 dark:text-neutral-300">
            Brand colour
          </div>
          <div className="mt-2 flex items-center gap-2.5">
            {BRAND_SWATCHES.map((sw) => (
              <button
                key={sw.hex}
                type="button"
                aria-label={sw.name}
                onClick={() => setBrandColor(sw.hex)}
                className={cn(
                  "size-7 cursor-pointer rounded-full transition-transform hover:scale-105",
                  brandColor === sw.hex &&
                    "ring-2 ring-neutral-900 ring-offset-2 dark:ring-white dark:ring-offset-neutral-900",
                )}
                style={{ backgroundColor: sw.hex }}
              />
            ))}
          </div>
          <p className="mt-3 text-[11px] text-neutral-500">
            The preview updates as you type. Customers can subscribe from the page.
          </p>
        </div>

        {/* Live mini status page preview */}
        <div className="overflow-hidden rounded-xl border border-neutral-200/80 bg-white dark:border-neutral-800 dark:bg-neutral-950">
          <div
            className="flex items-center justify-between px-3.5 py-2.5 text-white transition-colors"
            style={{ backgroundColor: brandColor }}
          >
            <div className="flex items-center gap-2">
              <span className="flex size-5 items-center justify-center rounded bg-white/20 text-[10.5px] font-bold">
                {(pageTitle.trim()[0] || "N").toUpperCase()}
              </span>
              <span className="text-[12px] font-semibold">
                {pageTitle.trim() || "Status"}
              </span>
            </div>
            <span className="rounded-md bg-white/20 px-2 py-0.5 text-[10.5px] font-medium">
              Subscribe
            </span>
          </div>
          <div className="p-3">
            <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
              <Check className="size-3.5" />
              All systems operational
            </div>
            <div className="mt-2.5 space-y-2">
              {["API", "Web app", "Database", "Auth"].map((name, rowIdx) => (
                <div key={name} className="flex items-center gap-2">
                  <span className="w-16 text-[10.5px] text-neutral-600 dark:text-neutral-300">
                    {name}
                  </span>
                  <div className="flex flex-1 gap-[2px]">
                    {Array.from({ length: 32 }, (_, i) => {
                      const warn =
                        (rowIdx === 0 && i === 22) || (rowIdx === 2 && i === 6);
                      return (
                        <span
                          key={i}
                          className={cn(
                            "h-3 flex-1 rounded-[1px]",
                            warn ? "bg-amber-400" : "bg-emerald-500/85",
                          )}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </TrayCard>

      {/* Alert channels + Maintenance windows */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <TrayCard
          header={
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[12.5px] font-semibold">Alert channels</div>
                <div className="text-[11px] text-neutral-500">
                  Where alerts and incidents page people.
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-neutral-700 dark:bg-neutral-900 dark:text-neutral-300">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                {connectedCount} connected
              </span>
            </div>
          }
          bodyClassName="grid grid-cols-1 gap-2 sm:grid-cols-2"
        >
          {channels.map((ch) => (
            <div
              key={ch.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200/70 px-3 py-2 dark:border-neutral-800"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className="flex size-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold text-white"
                  style={{ backgroundColor: ch.color }}
                >
                  {ch.name[0]}
                </span>
                <div className="min-w-0">
                  <div className="truncate text-[12px] font-semibold">{ch.name}</div>
                  <div className="truncate text-[10.5px] text-neutral-400">
                    {ch.connected ? ch.detail : "Not connected"}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggleChannel(ch.id)}
                className={cn(
                  "shrink-0 cursor-pointer rounded-lg px-2 py-1 text-[11px] font-medium transition-colors",
                  ch.connected
                    ? "text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    : "bg-neutral-100 text-neutral-900 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-100",
                )}
              >
                {ch.connected ? "Disconnect" : "Connect"}
              </button>
            </div>
          ))}
        </TrayCard>

        <TrayCard
          header={
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[12.5px] font-semibold">Maintenance windows</div>
                <div className="text-[11px] text-neutral-500">
                  Alerts stay quiet and the page shows a notice.
                </div>
              </div>
              <button
                type="button"
                onClick={onAddMaintenance}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11.5px] font-medium text-neutral-800 shadow-xs hover:bg-neutral-50 dark:bg-neutral-900 dark:text-neutral-200"
              >
                <Plus className="size-3" />
                Schedule
              </button>
            </div>
          }
          bodyClassName="space-y-2"
        >
          {maintenance.map((mw) => (
            <div
              key={mw.id}
              className="flex items-center gap-3 rounded-xl border border-neutral-200/70 px-3 py-2.5 dark:border-neutral-800"
            >
              <div className="flex w-10 shrink-0 flex-col items-center rounded-lg bg-violet-50 py-1 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
                <span className="text-[9px] font-semibold">{mw.month}</span>
                <span className="text-[13px] leading-tight font-bold">{mw.day}</span>
              </div>
              <div>
                <div className="text-[12.5px] font-semibold">{mw.title}</div>
                <div className="text-[11px] text-neutral-500">{mw.schedule}</div>
              </div>
            </div>
          ))}
        </TrayCard>
      </div>
    </div>
  );
}
