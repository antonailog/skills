// 自建仿制：参考 https://uibrik.com/components/status-dashboard，不是原作代码
// 布局类迷你应用框（560px）：基础设施公共状态整页仪表盘，含左侧可折叠导航栏、Live 实时指标刷新、90 天可用率悬停条、7+1 视图切换、订阅与上报事件弹层。

import * as React from "react";
import {
  AlertTriangle,
  Bell,
  Calendar,
  Check,
  Cloud,
  Database,
  Globe,
  LayoutGrid,
  PanelLeft,
  Search,
  Settings,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  INITIAL_ALERTS,
  INITIAL_CHANNELS,
  INITIAL_DEPLOYS,
  INITIAL_INCIDENTS,
  INITIAL_MAINTENANCE,
  INITIAL_REGIONS,
  INITIAL_SERVICES,
  type AlertChannel,
  type AlertRule,
  type IncidentItem,
  type MaintenanceWindow,
  type NavTab,
  type ServiceItem,
} from "./data";
import {
  AlertsView,
  DeploysView,
  IncidentsView,
  OnCallView,
  OverviewView,
  RegionsView,
  ServicesView,
  SettingsView,
  StatusPill,
} from "./views";
import { PersonAvatar, UptimeBarStrip } from "./charts";

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "services", label: "Services", icon: Database },
  { id: "regions", label: "Regions", icon: Globe },
  { id: "incidents", label: "Incidents", icon: AlertTriangle },
  { id: "alerts", label: "Alerts", icon: Bell },
  { id: "on-call", label: "On-call", icon: Calendar },
  { id: "deploys", label: "Deploys", icon: Cloud },
];

const INITIAL_UPTIME_SERIES = [
  100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 99.0, 100, 100, 100, 100, 100, 98.5, 100,
];
const INITIAL_LATENCY_SERIES = [
  106, 108, 114, 110, 109, 105, 99, 103, 106, 104, 121, 128, 125, 113, 110, 115, 109, 113,
];
const INITIAL_ERROR_SERIES = [
  0.14, 0.28, 0.22, 0.31, 0.25, 0.16, 0.19, 0.11, 0.14, 0.16, 0.25, 0.23, 0.29, 0.22, 0.19, 0.15, 0.27, 0.23,
];
const INITIAL_TRAFFIC_SERIES = [
  17600, 17300, 18100, 18900, 18500, 18200, 17400, 16900, 17200, 17000, 17800, 18000, 18800, 18700, 19100, 18800, 18200, 17918,
];

export default function UibrikStatusDashboardDemo() {
  const [activeTab, setActiveTab] = React.useState<NavTab>("overview");
  const [railExpanded, setRailExpanded] = React.useState(false);
  const [isLive, setIsLive] = React.useState(true);

  const [services] = React.useState<ServiceItem[]>(INITIAL_SERVICES);
  const [incidents, setIncidents] = React.useState<IncidentItem[]>(INITIAL_INCIDENTS);
  const [alerts, setAlerts] = React.useState<AlertRule[]>(INITIAL_ALERTS);
  const [channels, setChannels] = React.useState<AlertChannel[]>(INITIAL_CHANNELS);
  const [maintenance, setMaintenance] =
    React.useState<MaintenanceWindow[]>(INITIAL_MAINTENANCE);

  // Live ticking metrics
  const [liveMetrics, setLiveMetrics] = React.useState({
    latency: 113,
    latencySeries: INITIAL_LATENCY_SERIES,
    errorRate: 0.23,
    errorSeries: INITIAL_ERROR_SERIES,
    traffic: 17918,
    trafficSeries: INITIAL_TRAFFIC_SERIES,
    uptimeSeries: INITIAL_UPTIME_SERIES,
  });

  // In-frame modals & popovers
  const [subscribeOpen, setSubscribeOpen] = React.useState(false);
  const [subscribeEmail, setSubscribeEmail] = React.useState("");
  const [subscribedDone, setSubscribedDone] = React.useState(false);

  const [reportOpen, setReportOpen] = React.useState(false);
  const [reportTitle, setReportTitle] = React.useState("");
  const [reportSeverity, setReportSeverity] = React.useState<"Minor" | "Major" | "Critical">("Minor");
  const [reportServices, setReportServices] = React.useState<string[]>(["API"]);
  const [reportUpdate, setReportUpdate] = React.useState("");

  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [notifOpen, setNotifOpen] = React.useState(false);
  const [unreadNotifs, setUnreadNotifs] = React.useState(2);
  const [selectedService, setSelectedService] = React.useState<ServiceItem | null>(null);

  React.useEffect(() => {
    if (!isLive) return;
    const id = window.setInterval(() => {
      setLiveMetrics((prev) => {
        const nextLatency = Math.max(
          92,
          Math.min(138, prev.latency + Math.round((Math.random() - 0.48) * 8)),
        );
        const nextErr = Math.max(
          0.08,
          Math.min(0.42, Number((prev.errorRate + (Math.random() - 0.5) * 0.06).toFixed(2))),
        );
        const nextTraffic = Math.max(
          16400,
          Math.min(19800, prev.traffic + Math.round((Math.random() - 0.48) * 360)),
        );
        return {
          ...prev,
          latency: nextLatency,
          latencySeries: [...prev.latencySeries.slice(1), nextLatency],
          errorRate: nextErr,
          errorSeries: [...prev.errorSeries.slice(1), nextErr],
          traffic: nextTraffic,
          trafficSeries: [...prev.trafficSeries.slice(1), nextTraffic],
        };
      });
    }, 2400);
    return () => window.clearInterval(id);
  }, [isLive]);

  const firingAlertsCount = alerts.filter((a) => a.firing && a.enabled && !a.muted).length;

  const degradedServiceNames = React.useMemo(() => {
    const names = new Set<string>();
    incidents.forEach((inc) => {
      if (inc.open) {
        inc.services.forEach((s) => names.add(s));
      }
    });
    return names;
  }, [incidents]);

  const activeTabLabel =
    NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? "Settings";

  const handleToggleAlert = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)),
    );
  };

  const handleMuteAlert = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, muted: !a.muted } : a)),
    );
  };

  const handleSubmitIncident = (e: React.FormEvent) => {
    e.preventDefault();
    const title = reportTitle.trim() || "Elevated error rates on the API";
    const affected = reportServices.length > 0 ? reportServices : ["API"];
    const message = reportUpdate.trim() || "We're looking into it.";
    const newInc: IncidentItem = {
      id: `inc-${Date.now()}`,
      title,
      severity: reportSeverity,
      open: true,
      services: affected,
      startedLabel: "started just now",
      updates: [
        {
          status: "Investigating",
          timeLabel: "just now",
          message,
        },
      ],
    };
    setIncidents((prev) => [newInc, ...prev]);
    setReportOpen(false);
    setReportTitle("");
    setReportUpdate("");
    setReportServices(["API"]);
  };

  const handleResolveIncident = (id: string) => {
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === id
          ? {
              ...inc,
              open: false,
              resolvedIn: "Resolved in 2m",
              updates: [
                {
                  status: "Resolved",
                  timeLabel: "just now",
                  message: "Issue mitigated and all metrics returned to normal.",
                },
                ...inc.updates,
              ],
            }
          : inc,
      ),
    );
  };

  const handleSubscribeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubscribedDone(true);
    window.setTimeout(() => {
      setSubscribeOpen(false);
      setSubscribedDone(false);
      setSubscribeEmail("");
    }, 900);
  };

  const handleToggleChannel = (id: string) => {
    setChannels((prev) =>
      prev.map((c) => (c.id === id ? { ...c, connected: !c.connected } : c)),
    );
  };

  const handleAddMaintenance = () => {
    const nextIdx = maintenance.length + 1;
    setMaintenance((prev) => [
      ...prev,
      {
        id: `mw-${Date.now()}`,
        month: "NOV",
        day: String(10 + nextIdx),
        title: "API gateway certificate rotation",
        schedule: "03:00 to 03:30 UTC · API, Auth",
      },
    ]);
  };

  const searchResults = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list: { label: string; group: string; tab: NavTab }[] = [
      ...services.map((s) => ({ label: s.name, group: "Service", tab: "services" as NavTab })),
      ...INITIAL_REGIONS.map((r) => ({
        label: `${r.name} (${r.code})`,
        group: "Region",
        tab: "regions" as NavTab,
      })),
      ...incidents.map((i) => ({ label: i.title, group: "Incident", tab: "incidents" as NavTab })),
      ...alerts.map((a) => ({ label: a.name, group: "Alert", tab: "alerts" as NavTab })),
    ];
    if (!q) return list.slice(0, 8);
    return list.filter(
      (item) =>
        item.label.toLowerCase().includes(q) || item.group.toLowerCase().includes(q),
    );
  }, [searchQuery, services, incidents, alerts]);

  return (
    <div className="relative flex h-[560px] w-full overflow-hidden rounded-xl border bg-[#f5f5f7] p-1.5 text-neutral-950 dark:bg-neutral-950 dark:text-neutral-50">
      {/* Left icon navigation rail */}
      <aside
        className={cn(
          "flex h-full shrink-0 flex-col items-center justify-between py-2 pr-1.5 transition-[width] duration-200",
          railExpanded ? "w-[144px] items-stretch px-1.5" : "w-[64px]",
        )}
      >
        <div className="flex flex-col items-center gap-1">
          {/* Brand mark */}
          <div
            className={cn(
              "mb-2 flex items-center gap-2",
              railExpanded ? "w-full px-1.5" : "justify-center",
            )}
          >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-neutral-950 text-white shadow-xs dark:bg-white dark:text-neutral-950">
              <svg viewBox="0 0 20 20" className="size-4" fill="none" aria-hidden="true">
                <path
                  d="M7.5 6.5L4.5 10L7.5 13.5M12.5 6.5L15.5 10L12.5 13.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="10" cy="10" r="1.3" fill="currentColor" />
              </svg>
            </div>
            {railExpanded && (
              <span className="truncate text-[13px] font-semibold tracking-tight">
                Northwind
              </span>
            )}
          </div>

          {/* Primary nav items */}
          <nav className="flex w-full flex-col gap-0.5" aria-label="Status views">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              const showAlertDot = item.id === "alerts" && firingAlertsCount > 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={cn(
                    "relative flex cursor-pointer items-center rounded-xl transition-colors",
                    railExpanded
                      ? "gap-2.5 px-2.5 py-2 text-left"
                      : "flex-col justify-center gap-0.5 px-1 py-1.5",
                    active
                      ? "bg-white text-neutral-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-neutral-900 dark:text-white"
                      : "text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800/70 dark:hover:text-neutral-100",
                  )}
                >
                  <span className="relative">
                    <Icon className="size-[15px]" />
                    {showAlertDot && (
                      <span className="absolute -top-0.5 -right-0.5 size-1.5 rounded-full bg-amber-500" />
                    )}
                  </span>
                  <span
                    className={cn(
                      "leading-none font-medium",
                      railExpanded ? "text-[12px]" : "text-[9.5px]",
                    )}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom settings & rail toggle */}
        <div className="flex w-full flex-col items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveTab("settings")}
            className={cn(
              "flex w-full cursor-pointer items-center rounded-xl transition-colors",
              railExpanded
                ? "gap-2.5 px-2.5 py-2 text-left"
                : "flex-col justify-center gap-0.5 px-1 py-1.5",
              activeTab === "settings"
                ? "bg-white text-neutral-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-neutral-900 dark:text-white"
                : "text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800/70 dark:hover:text-neutral-100",
            )}
          >
            <Settings className="size-[15px]" />
            <span
              className={cn(
                "leading-none font-medium",
                railExpanded ? "text-[12px]" : "text-[9.5px]",
              )}
            >
              Settings
            </span>
          </button>

          <button
            type="button"
            onClick={() => setRailExpanded((v) => !v)}
            aria-label={railExpanded ? "Collapse sidebar" : "Expand sidebar"}
            className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-200/70 hover:text-neutral-800 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
          >
            <PanelLeft className="size-3.5" />
          </button>
        </div>
      </aside>

      {/* Main white surface shell */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[14px] border border-neutral-200/80 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-neutral-800 dark:bg-neutral-900">
        {/* Top bar */}
        <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-neutral-100 px-4 dark:border-neutral-800">
          <div className="flex items-center gap-2 text-[12.5px]">
            <span className="text-neutral-400">Production</span>
            <span className="text-neutral-300 dark:text-neutral-600">/</span>
            <span className="font-medium text-neutral-950 dark:text-neutral-50">
              {activeTabLabel}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Live toggle pill */}
            <button
              type="button"
              onClick={() => setIsLive((v) => !v)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                isLive
                  ? "bg-neutral-100 text-neutral-800 hover:bg-neutral-200/70 dark:bg-neutral-800 dark:text-neutral-200"
                  : "bg-amber-50 text-amber-800 hover:bg-amber-100 dark:bg-amber-950/60 dark:text-amber-300",
              )}
              title={isLive ? "Pause live updates" : "Resume live updates"}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  isLive ? "animate-pulse bg-emerald-500" : "bg-amber-500",
                )}
              />
              {isLive ? "Live" : "Paused"}
            </button>

            {/* Search bar trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden cursor-pointer items-center justify-between gap-6 rounded-xl bg-[#f4f4f6] px-3 py-1.5 text-[12px] text-neutral-400 transition-colors hover:bg-neutral-200/70 sm:inline-flex dark:bg-neutral-800 dark:hover:bg-neutral-700"
            >
              <span className="inline-flex items-center gap-1.5">
                <Search className="size-3.5" />
                Search...
              </span>
              <kbd className="rounded bg-white px-1.5 py-0.5 font-sans text-[10px] font-medium text-neutral-500 shadow-2xs dark:bg-neutral-900 dark:text-neutral-400">
                ⌘K
              </kbd>
            </button>

            {/* Notifications bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifications"
                className="relative flex size-8 cursor-pointer items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
              >
                <Bell className="size-4" />
                {unreadNotifs > 0 && (
                  <span className="absolute top-0.5 right-0.5 flex size-4 items-center justify-center rounded-full bg-red-500 text-[9.5px] font-bold text-white">
                    {unreadNotifs}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute top-10 right-0 z-30 w-[260px] rounded-xl border border-neutral-200 bg-white p-3 shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-semibold">Notifications</span>
                    <button
                      type="button"
                      onClick={() => {
                        setUnreadNotifs(0);
                        setNotifOpen(false);
                      }}
                      className="cursor-pointer text-[11px] text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100"
                    >
                      Mark read
                    </button>
                  </div>
                  <div className="mt-2 space-y-2 text-[11.5px]">
                    <div className="rounded-lg bg-red-50/70 p-2 dark:bg-red-950/40">
                      <div className="font-medium text-red-700 dark:text-red-300">
                        Webhook queue backing up
                      </div>
                      <div className="text-neutral-500">Fired 7m ago · #oncall-platform</div>
                    </div>
                    <div className="rounded-lg bg-neutral-50 p-2 dark:bg-neutral-800/70">
                      <div className="font-medium">Deploy a91f3c2 live</div>
                      <div className="text-neutral-500">API · Priya Shah · 12m ago</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* User avatar */}
            <PersonAvatar name="Priya Shah" bg="#dbeafe" size="sm" />
          </div>
        </header>

        {/* Scrollable main canvas */}
        <main className="flex-1 overflow-y-auto px-5 py-4">
          {activeTab === "overview" && (
            <OverviewView
              services={services}
              incidents={incidents}
              firingAlertsCount={firingAlertsCount}
              degradedServiceNames={degradedServiceNames}
              liveMetrics={liveMetrics}
              onOpenSubscribe={() => setSubscribeOpen(true)}
              onOpenReport={() => setReportOpen(true)}
              onSelectService={setSelectedService}
            />
          )}
          {activeTab === "services" && (
            <ServicesView
              services={services}
              degradedServiceNames={degradedServiceNames}
              onOpenReport={() => setReportOpen(true)}
              onSelectService={setSelectedService}
            />
          )}
          {activeTab === "regions" && (
            <RegionsView
              regions={INITIAL_REGIONS}
              onOpenReport={() => setReportOpen(true)}
            />
          )}
          {activeTab === "incidents" && (
            <IncidentsView
              incidents={incidents}
              onOpenReport={() => setReportOpen(true)}
              onResolveIncident={handleResolveIncident}
            />
          )}
          {activeTab === "alerts" && (
            <AlertsView
              alerts={alerts}
              onToggleAlert={handleToggleAlert}
              onMuteAlert={handleMuteAlert}
              onOpenReport={() => setReportOpen(true)}
            />
          )}
          {activeTab === "on-call" && (
            <OnCallView onOpenReport={() => setReportOpen(true)} />
          )}
          {activeTab === "deploys" && (
            <DeploysView
              deploys={INITIAL_DEPLOYS}
              onOpenReport={() => setReportOpen(true)}
            />
          )}
          {activeTab === "settings" && (
            <SettingsView
              channels={channels}
              onToggleChannel={handleToggleChannel}
              maintenance={maintenance}
              onAddMaintenance={handleAddMaintenance}
            />
          )}
        </main>
      </div>

      {/* In-frame Subscribe modal */}
      {subscribeOpen && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-neutral-950/25 p-4 backdrop-blur-[3px]">
          <form
            onSubmit={handleSubscribeSubmit}
            className="w-full max-w-[390px] rounded-2xl bg-[#f4f4f6] p-1.5 shadow-xl dark:bg-neutral-800"
          >
            <div className="flex items-start justify-between px-3 pt-2.5 pb-3">
              <div>
                <h2 className="text-[14.5px] font-semibold">Subscribe to updates</h2>
                <p className="mt-0.5 text-[11.5px] text-neutral-500 dark:text-neutral-400">
                  Get an email when an incident starts, changes or is resolved.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSubscribeOpen(false)}
                aria-label="Close subscribe modal"
                className="cursor-pointer rounded-md p-1 text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="rounded-xl bg-white p-3.5 dark:bg-neutral-900">
              {subscribedDone ? (
                <div className="flex items-center gap-2 py-2 text-[13px] font-medium text-emerald-600 dark:text-emerald-400">
                  <Check className="size-4" />
                  Subscribed! We&apos;ll email you on incident updates.
                </div>
              ) : (
                <>
                  <label className="block text-[12px] font-medium">Email</label>
                  <input
                    type="email"
                    required
                    value={subscribeEmail}
                    onChange={(e) => setSubscribeEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="mt-1.5 w-full rounded-xl bg-[#f4f4f6] px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-neutral-900/15 dark:bg-neutral-800"
                  />
                </>
              )}
            </div>
            <div className="flex items-center justify-end gap-2 px-2 pt-2.5 pb-1">
              <button
                type="button"
                onClick={() => setSubscribeOpen(false)}
                className="cursor-pointer rounded-lg px-3 py-1.5 text-[12px] font-medium text-neutral-600 hover:text-neutral-950 dark:text-neutral-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={subscribedDone}
                className="cursor-pointer rounded-lg bg-neutral-950 px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-neutral-800 disabled:opacity-60 dark:bg-white dark:text-neutral-950"
              >
                Subscribe
              </button>
            </div>
          </form>
        </div>
      )}

      {/* In-frame Report incident modal */}
      {reportOpen && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-neutral-950/25 p-4 backdrop-blur-[3px]">
          <form
            onSubmit={handleSubmitIncident}
            className="w-full max-w-[430px] rounded-2xl bg-[#f4f4f6] p-1.5 shadow-xl dark:bg-neutral-800"
          >
            <div className="flex items-start justify-between px-3 pt-2 pb-2.5">
              <div>
                <h2 className="text-[14.5px] font-semibold">Report an incident</h2>
                <p className="mt-0.5 text-[11.5px] text-neutral-500 dark:text-neutral-400">
                  Subscribers get an email, and affected services show as degraded until it&apos;s resolved.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                aria-label="Close report incident modal"
                className="cursor-pointer rounded-md p-1 text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="space-y-3 rounded-xl bg-white p-3.5 dark:bg-neutral-900">
              <div>
                <label className="block text-[11.5px] font-medium">What&apos;s wrong</label>
                <input
                  type="text"
                  value={reportTitle}
                  onChange={(e) => setReportTitle(e.target.value)}
                  placeholder="Elevated error rates on the API"
                  className="mt-1 w-full rounded-lg bg-[#f4f4f6] px-3 py-1.5 text-[12.5px] outline-none focus:ring-2 focus:ring-neutral-900/15 dark:bg-neutral-800"
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-medium">Severity</label>
                <select
                  value={reportSeverity}
                  onChange={(e) =>
                    setReportSeverity(e.target.value as "Minor" | "Major" | "Critical")
                  }
                  className="mt-1 w-full rounded-lg bg-[#f4f4f6] px-3 py-1.5 text-[12.5px] outline-none dark:bg-neutral-800"
                >
                  <option value="Minor">Minor · slower than usual</option>
                  <option value="Major">Major · partial outage</option>
                  <option value="Critical">Critical · service unavailable</option>
                </select>
              </div>

              <div>
                <div className="text-[11.5px] font-medium">Affected services</div>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  {services.map((s) => {
                    const checked = reportServices.includes(s.name);
                    return (
                      <label
                        key={s.id}
                        className="flex cursor-pointer items-center gap-2 text-[12px] text-neutral-700 dark:text-neutral-300"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setReportServices((prev) =>
                              checked
                                ? prev.filter((x) => x !== s.name)
                                : [...prev, s.name],
                            )
                          }
                          className="rounded border-neutral-300 accent-neutral-950"
                        />
                        {s.name}
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11.5px] font-medium">First update</label>
                <textarea
                  rows={2}
                  value={reportUpdate}
                  onChange={(e) => setReportUpdate(e.target.value)}
                  placeholder="We're looking into it."
                  className="mt-1 w-full resize-none rounded-lg bg-[#f4f4f6] px-3 py-1.5 text-[12.5px] outline-none focus:ring-2 focus:ring-neutral-900/15 dark:bg-neutral-800"
                />
                <div className="mt-1 text-[10.5px] text-neutral-400">
                  Shown on the status page.
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 px-2 pt-2.5 pb-1">
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="cursor-pointer rounded-lg px-3 py-1.5 text-[12px] font-medium text-neutral-600 hover:text-neutral-950 dark:text-neutral-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-lg bg-neutral-950 px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
              >
                Report incident
              </button>
            </div>
          </form>
        </div>
      )}

      {/* In-frame quick search modal */}
      {searchOpen && (
        <div className="absolute inset-0 z-30 flex items-start justify-center bg-neutral-950/25 p-6 pt-16 backdrop-blur-[2px]">
          <div className="w-full max-w-[420px] overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl dark:border-neutral-800 dark:bg-neutral-900">
            <div className="flex items-center gap-2 border-b border-neutral-100 px-3.5 py-2.5 dark:border-neutral-800">
              <Search className="size-4 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Jump to service, region, incident, or alert..."
                className="flex-1 bg-transparent text-[13px] outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="cursor-pointer rounded p-1 text-neutral-400 hover:text-neutral-900"
              >
                <X className="size-3.5" />
              </button>
            </div>
            <div className="max-h-[260px] overflow-y-auto p-1.5">
              {searchResults.map((item, idx) => (
                <button
                  key={`${item.group}-${idx}`}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.tab);
                    setSearchOpen(false);
                    setSearchQuery("");
                  }}
                  className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-[12.5px] hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  <span className="font-medium">{item.label}</span>
                  <span className="text-[11px] text-neutral-400">{item.group}</span>
                </button>
              ))}
              {searchResults.length === 0 && (
                <div className="py-6 text-center text-[12px] text-neutral-400">
                  No matching status items.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* In-frame Service details drawer */}
      {selectedService && (
        <div className="absolute inset-0 z-30 flex justify-end bg-neutral-950/20 backdrop-blur-[1px]">
          <div className="flex h-full w-full max-w-[340px] flex-col border-l border-neutral-200 bg-white p-4 shadow-xl dark:border-neutral-800 dark:bg-neutral-900">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="size-4 text-emerald-600" />
                <h2 className="text-[15px] font-semibold">{selectedService.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                aria-label="Close service details"
                className="cursor-pointer rounded-md p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <StatusPill
                status={
                  degradedServiceNames.has(selectedService.name)
                    ? "Degraded"
                    : "Operational"
                }
              />
              <span className="text-[12px] tabular-nums text-neutral-500">
                {selectedService.uptime90d} (90d)
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-[#f4f4f6] p-3 dark:bg-neutral-800">
                <div className="text-[11px] text-neutral-500">p50 latency</div>
                <div className="mt-0.5 text-[16px] font-semibold tabular-nums">
                  {selectedService.p50} ms
                </div>
              </div>
              <div className="rounded-xl bg-[#f4f4f6] p-3 dark:bg-neutral-800">
                <div className="text-[11px] text-neutral-500">p95 latency</div>
                <div className="mt-0.5 text-[16px] font-semibold tabular-nums">
                  {selectedService.p95} ms
                </div>
              </div>
            </div>

            <div className="mt-4">
              <div className="mb-1.5 text-[11.5px] font-medium text-neutral-500">
                Last 30 days
              </div>
              <UptimeBarStrip
                bars={selectedService.bars90.slice(-30)}
                serviceName={selectedService.name}
                compact
              />
            </div>

            <div className="mt-4">
              <div className="text-[11.5px] font-medium text-neutral-500">
                Probe regions ({selectedService.checkInterval} interval)
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {selectedService.probeRegions.map((code) => (
                  <code
                    key={code}
                    className="rounded-md bg-neutral-950 px-2 py-0.5 font-mono text-[11px] text-white dark:bg-white dark:text-neutral-950"
                  >
                    {code}
                  </code>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
