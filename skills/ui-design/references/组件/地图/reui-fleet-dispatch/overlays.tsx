import { useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowUpDown,
  BatteryWarning,
  Bell,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Columns3,
  Filter,
  LocateFixed,
  MapPin,
  MessageSquare,
  Navigation,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Truck,
  Wrench,
  X,
  Zap,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { MERCHANTS, SEATTLE_AREAS } from "./data";
import { EnergyRing, VanIcon } from "./icons";
import type {
  DispatchException,
  ExceptionCategory,
  Vehicle,
  VehicleStatus,
} from "./types";

const CATEGORY_META: Record<
  ExceptionCategory,
  { label: string; icon: typeof AlertTriangle; badgeCls: string; railIconCls: string }
> = {
  breakdown: {
    label: "Breakdown",
    icon: AlertTriangle,
    badgeCls: "bg-red-500/12 text-red-700 dark:text-red-400",
    railIconCls: "border-red-300 text-red-600 dark:border-red-500/50 dark:text-red-400",
  },
  cargo_temp: {
    label: "Cargo temp",
    icon: Activity,
    badgeCls: "bg-red-500/12 text-red-700 dark:text-red-400",
    railIconCls: "border-red-300 text-red-600 dark:border-red-500/50 dark:text-red-400",
  },
  low_range: {
    label: "Low range",
    icon: BatteryWarning,
    badgeCls: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
    railIconCls: "border-amber-300 text-amber-600 dark:border-amber-500/50 dark:text-amber-400",
  },
  late_stops: {
    label: "Late stops",
    icon: Clock,
    badgeCls: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
    railIconCls: "border-amber-300 text-amber-600 dark:border-amber-500/50 dark:text-amber-400",
  },
  failed_attempt: {
    label: "Failed attempt",
    icon: AlertCircle,
    badgeCls: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
    railIconCls: "border-amber-300 text-amber-600 dark:border-amber-500/50 dark:text-amber-400",
  },
};

/* ============================================================================
 * 1. Right Slide-Over Exceptions Drawer (matches screenshot 04 & 08)
 * ============================================================================ */
export function ExceptionsDrawer({
  open,
  categoryFilter,
  exceptions,
  onClose,
  onClearFilter,
  onAcknowledge,
  onAcknowledgeAll,
  onViewOnMap,
  onActionFeedback,
}: {
  open: boolean;
  categoryFilter: ExceptionCategory | null;
  exceptions: DispatchException[];
  onClose: () => void;
  onClearFilter: () => void;
  onAcknowledge: (id: string) => void;
  onAcknowledgeAll: () => void;
  onViewOnMap: (vehicleId: string) => void;
  onActionFeedback: (msg: string) => void;
}) {
  if (!open) return null;

  const openList = exceptions.filter((e) => !e.acknowledged);
  const filtered = categoryFilter
    ? openList.filter((e) => e.category === categoryFilter)
    : openList;

  return (
    <div
      className="absolute inset-0 z-30 bg-background/30 backdrop-blur-[2px] transition-opacity"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute top-2.5 right-2.5 bottom-2.5 flex w-[410px] max-w-[92%] flex-col rounded-2xl border bg-background shadow-2xl"
      >
        {/* Header */}
        <div className="border-b px-4 pt-3.5 pb-3">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Exceptions
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                {openList.length} open exception{openList.length === 1 ? "" : "s"}, newest first
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close exceptions"
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={openList.length === 0}
              onClick={onAcknowledgeAll}
              className="inline-flex h-7 items-center gap-1.5 rounded-lg border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-45 cursor-pointer"
            >
              <CheckCircle2 className="size-3.5" />
              Acknowledge All
            </button>
            {categoryFilter && (
              <button
                type="button"
                onClick={onClearFilter}
                className="inline-flex h-7 items-center gap-1 rounded-lg bg-muted px-2.5 text-xs font-medium text-foreground hover:bg-muted/80 cursor-pointer"
              >
                Filter: {CATEGORY_META[categoryFilter].label}
                <X className="size-3" />
              </button>
            )}
          </div>
        </div>

        {/* Timeline Exception List */}
        <div className="reui-fleet-dispatch-scroll flex-1 overflow-y-auto px-4 py-3">
          {filtered.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <CheckCircle2 className="size-8 text-emerald-500 mb-2" />
              <p className="text-sm font-medium text-foreground">
                All caught up
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                No open exceptions in this view.
              </p>
            </div>
          ) : (
            <div className="relative space-y-4">
              {/* Vertical rail */}
              <div className="pointer-events-none absolute top-4 bottom-4 left-[13px] w-px bg-border" />

              {filtered.map((exc) => {
                const meta = CATEGORY_META[exc.category];
                const Icon = meta.icon;
                return (
                  <div key={exc.id} className="relative flex gap-3">
                    {/* Rail Circle Icon */}
                    <div
                      className={cn(
                        "relative z-10 mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border bg-background",
                        meta.railIconCls,
                      )}
                    >
                      <Icon className="size-3.5" />
                    </div>

                    {/* Content */}
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <VanIcon className="h-3.5 w-[18px]" />
                          <span className="text-xs font-semibold text-foreground tabular-nums">
                            {exc.vehicleId}
                          </span>
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10.5px] font-medium",
                              meta.badgeCls,
                            )}
                          >
                            <Icon className="size-2.5" />
                            {meta.label}
                          </span>
                        </div>
                        <span className="text-[11px] text-muted-foreground tabular-nums shrink-0">
                          {exc.timestamp}
                        </span>
                      </div>

                      {/* Inner detail card */}
                      <div className="rounded-xl border bg-card p-2.5 space-y-2">
                        <p className="text-xs font-medium text-amber-800 dark:text-amber-300">
                          {exc.headline}
                        </p>

                        {exc.detailText && (
                          <p className="text-[11px] text-muted-foreground leading-relaxed">
                            {exc.detailText}
                          </p>
                        )}

                        {exc.barCurrent !== undefined && exc.barMax !== undefined && (
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[10.5px] text-muted-foreground tabular-nums">
                              <span>{exc.barLeftLabel}</span>
                              <span>{exc.barRightLabel}</span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                              <div
                                className={cn(
                                  "h-full rounded-full",
                                  exc.severity === "critical"
                                    ? "bg-red-500"
                                    : "bg-amber-500",
                                )}
                                style={{
                                  width: `${Math.min(100, Math.round((exc.barCurrent / exc.barMax) * 100))}%`,
                                }}
                              />
                            </div>
                          </div>
                        )}

                        {exc.lateStops && (
                          <div className="space-y-1.5">
                            {exc.lateStops.map((st, idx) => (
                              <div
                                key={idx}
                                className="flex items-center justify-between gap-2 text-[11px]"
                              >
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <span
                                    className="flex size-4 shrink-0 items-center justify-center rounded text-[9px] font-bold text-white"
                                    style={{ backgroundColor: st.merchantColor }}
                                  >
                                    {st.merchant[0]}
                                  </span>
                                  <span className="truncate text-foreground">
                                    {st.customer},{" "}
                                    <span className="text-muted-foreground">
                                      {st.merchant}
                                    </span>
                                  </span>
                                </div>
                                <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 tabular-nums dark:text-amber-400">
                                  {st.delay}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex items-center gap-2 border-t pt-2 text-[11px]">
                          <span
                            className="flex size-5 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold text-white"
                            style={{ backgroundColor: exc.driverAvatarColor }}
                          >
                            {exc.driverInitials}
                          </span>
                          <span className="font-medium text-foreground">
                            {exc.driver}
                          </span>
                          <span className="text-muted-foreground">
                            Driver, {exc.area}
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onActionFeedback(
                              exc.primaryAction === "Reassign"
                                ? `Reassignment queued for ${exc.vehicleId} (${exc.area})`
                                : `Dispatch message sent to ${exc.driver} (${exc.vehicleId})`,
                            )
                          }
                          className="inline-flex h-7 items-center gap-1 rounded-lg border bg-background px-2 text-[11px] font-medium text-foreground hover:bg-muted cursor-pointer"
                        >
                          {exc.primaryAction === "Reassign" ? (
                            <Truck className="size-3 text-muted-foreground" />
                          ) : (
                            <MessageSquare className="size-3 text-muted-foreground" />
                          )}
                          {exc.primaryAction}
                        </button>
                        <button
                          type="button"
                          onClick={() => onViewOnMap(exc.vehicleId)}
                          className="inline-flex h-7 items-center gap-1 rounded-lg border bg-background px-2 text-[11px] font-medium text-foreground hover:bg-muted cursor-pointer"
                        >
                          <MapPin className="size-3 text-muted-foreground" />
                          View on Map
                        </button>
                        <button
                          type="button"
                          onClick={() => onAcknowledge(exc.id)}
                          className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
                        >
                          <CheckCircle2 className="size-3" />
                          Acknowledge
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. Centered Command Search Modal (matches screenshot 09-search.png)
 * ============================================================================ */
type SearchTab = "all" | "vehicles" | "drivers" | "stops" | "merchants" | "areas";

export function SearchPalette({
  open,
  vehicles,
  openExceptionsCount,
  onClose,
  onSelectVehicle,
  onStartNewDelivery,
  onAddVehicle,
  onOpenExceptions,
  onFitFleet,
  onShowDepot,
}: {
  open: boolean;
  vehicles: Vehicle[];
  openExceptionsCount: number;
  onClose: () => void;
  onSelectVehicle: (vehicleId: string) => void;
  onStartNewDelivery: () => void;
  onAddVehicle: () => void;
  onOpenExceptions: () => void;
  onFitFleet: () => void;
  onShowDepot: () => void;
}) {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<SearchTab>("all");

  const drivers = useMemo(
    () =>
      vehicles
        .filter((v) => v.driver)
        .map((v) => ({ name: v.driver!, vehicleId: v.id, area: v.area })),
    [vehicles],
  );
  const allStops = useMemo(
    () =>
      vehicles.flatMap((v) =>
        v.stops.map((s) => ({ ...s, vehicleId: v.id })),
      ),
    [vehicles],
  );

  if (!open) return null;

  const q = query.trim().toLowerCase();

  const matchingVehicles = vehicles
    .filter(
      (v) =>
        !q ||
        v.id.toLowerCase().includes(q) ||
        v.area.toLowerCase().includes(q) ||
        (v.driver && v.driver.toLowerCase().includes(q)) ||
        v.plate.toLowerCase().includes(q),
    )
    .slice(0, tab === "vehicles" ? 12 : 4);

  const matchingDrivers = drivers
    .filter(
      (d) =>
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.area.toLowerCase().includes(q) ||
        d.vehicleId.toLowerCase().includes(q),
    )
    .slice(0, tab === "drivers" ? 12 : 3);

  const matchingStops = allStops
    .filter(
      (s) =>
        !q ||
        s.customer.toLowerCase().includes(q) ||
        s.merchant.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.address.toLowerCase().includes(q),
    )
    .slice(0, tab === "stops" ? 12 : 3);

  const matchingMerchants = MERCHANTS.filter(
    (m) => !q || m.toLowerCase().includes(q),
  );
  const matchingAreas = SEATTLE_AREAS.filter(
    (a) => !q || a.toLowerCase().includes(q),
  );

  const tabs: { key: SearchTab; label: string; count?: number }[] = [
    { key: "all", label: "All" },
    { key: "vehicles", label: "Vehicles", count: vehicles.length },
    { key: "drivers", label: "Drivers", count: drivers.length },
    { key: "stops", label: "Stops", count: allStops.length },
    { key: "merchants", label: "Merchants", count: MERCHANTS.length },
    { key: "areas", label: "Areas", count: SEATTLE_AREAS.length },
  ];

  const actions = [
    {
      title: "New Delivery",
      sub: "Place a stop on the map",
      icon: Plus,
      run: () => {
        onClose();
        onStartNewDelivery();
      },
    },
    {
      title: "Add Vehicle",
      sub: "Register a vehicle and its driver",
      icon: Truck,
      run: () => {
        onClose();
        onAddVehicle();
      },
    },
    {
      title: "Open Exceptions",
      sub: `${openExceptionsCount} need a dispatcher`,
      icon: Bell,
      run: () => {
        onClose();
        onOpenExceptions();
      },
    },
    {
      title: "Fit Fleet on Map",
      sub: "Frame every vehicle that is out",
      icon: LocateFixed,
      run: () => {
        onClose();
        onFitFleet();
      },
    },
    {
      title: "Show Depot",
      sub: "Zoom to SoDo Seattle depot",
      icon: Building2,
      run: () => {
        onClose();
        onShowDepot();
      },
    },
  ].filter(
    (a) =>
      !q ||
      a.title.toLowerCase().includes(q) ||
      a.sub.toLowerCase().includes(q),
  );

  return (
    <div
      className="absolute inset-0 z-30 flex items-center justify-center bg-background/40 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
        }}
        className="flex max-h-[450px] w-full max-w-[540px] flex-col overflow-hidden rounded-2xl border bg-background shadow-2xl"
      >
        {/* Search Input */}
        <div className="flex items-center gap-2 border-b px-3.5 py-2.5">
          <Search className="size-4 text-muted-foreground shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search vehicles, drivers, stops, merchants"
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
          >
            <X className="size-3.5" />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-3 overflow-x-auto border-b px-3.5 pt-2 no-scrollbar">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={cn(
                "relative pb-2 text-xs whitespace-nowrap transition-colors cursor-pointer",
                tab === t.key
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
              {t.count !== undefined && (
                <span className="ml-1 text-[10.5px] text-muted-foreground tabular-nums">
                  {t.count}
                </span>
              )}
              {tab === t.key && (
                <span className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-foreground" />
              )}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="reui-fleet-dispatch-scroll flex-1 overflow-y-auto p-2 space-y-3">
          {tab === "all" && actions.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[10.5px] font-medium text-muted-foreground">
                Actions
              </div>
              <div className="space-y-0.5">
                {actions.map((act) => {
                  const Icon = act.icon;
                  return (
                    <button
                      key={act.title}
                      type="button"
                      onClick={act.run}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-muted/80 transition-colors cursor-pointer"
                    >
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-md border bg-background text-foreground">
                        <Icon className="size-3.5" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-foreground">
                          {act.title}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          {act.sub}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {(tab === "all" || tab === "vehicles") && matchingVehicles.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[10.5px] font-medium text-muted-foreground">
                Vehicles
              </div>
              <div className="space-y-0.5">
                {matchingVehicles.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectVehicle(v.id);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left hover:bg-muted/80 cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <VanIcon type={v.type} className="h-4 w-5" />
                      <div>
                        <div className="text-xs font-medium text-foreground tabular-nums">
                          {v.id}{" "}
                          <span className="font-normal text-muted-foreground">
                            · {v.area}
                          </span>
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          {v.driver ?? "Unassigned"} · {v.energyPct}% ({v.rangeMiles} mi)
                        </div>
                      </div>
                    </div>
                    <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground capitalize">
                      {v.status.replace("_", " ")}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {(tab === "drivers" || (tab === "all" && q)) &&
            matchingDrivers.length > 0 && (
              <div>
                <div className="px-2 pb-1 text-[10.5px] font-medium text-muted-foreground">
                  Drivers
                </div>
                {matchingDrivers.map((d) => (
                  <button
                    key={`${d.vehicleId}-${d.name}`}
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectVehicle(d.vehicleId);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left hover:bg-muted/80 cursor-pointer text-xs"
                  >
                    <span className="font-medium text-foreground">{d.name}</span>
                    <span className="text-[11px] text-muted-foreground tabular-nums">
                      {d.vehicleId} · {d.area}
                    </span>
                  </button>
                ))}
              </div>
            )}

          {(tab === "stops" || (tab === "all" && q)) &&
            matchingStops.length > 0 && (
              <div>
                <div className="px-2 pb-1 text-[10.5px] font-medium text-muted-foreground">
                  Stops
                </div>
                {matchingStops.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectVehicle(s.vehicleId);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left hover:bg-muted/80 cursor-pointer text-xs"
                  >
                    <span className="truncate text-foreground">
                      <span className="font-medium">{s.customer}</span> ·{" "}
                      <span className="text-muted-foreground">{s.merchant}</span>
                    </span>
                    <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
                      {s.code} ({s.vehicleId})
                    </span>
                  </button>
                ))}
              </div>
            )}

          {tab === "merchants" && (
            <div className="grid grid-cols-2 gap-1 px-1">
              {matchingMerchants.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setQuery(m);
                    setTab("stops");
                  }}
                  className="rounded-lg border px-2.5 py-2 text-left text-xs font-medium text-foreground hover:bg-muted cursor-pointer"
                >
                  {m}
                </button>
              ))}
            </div>
          )}

          {tab === "areas" && (
            <div className="grid grid-cols-2 gap-1 px-1">
              {matchingAreas.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => {
                    const match = vehicles.find((v) => v.area === a);
                    if (match) {
                      onClose();
                      onSelectVehicle(match.id);
                    }
                  }}
                  className="rounded-lg border px-2.5 py-2 text-left text-xs font-medium text-foreground hover:bg-muted cursor-pointer"
                >
                  {a}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer Hints */}
        <div className="flex items-center justify-between border-t bg-muted/30 px-3.5 py-2 text-[10.5px] text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="rounded border bg-background px-1 py-0.5 text-[10px]">
                ↑
              </kbd>
              <kbd className="rounded border bg-background px-1 py-0.5 text-[10px]">
                ↓
              </kbd>
              Move
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border bg-background px-1 py-0.5 text-[10px]">
                ↵
              </kbd>
              Open
            </span>
          </div>
          <span className="flex items-center gap-1">
            <kbd className="rounded border bg-background px-1.5 py-0.5 text-[10px]">
              Esc
            </kbd>
            Close
          </span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. Full Van List View (matches screenshot 12-list-view.png)
 * ============================================================================ */
type SortField = "id" | "alerts" | "status" | "driver" | "energy";

const STATUS_PILLS: Record<
  VehicleStatus,
  { label: string; icon: typeof Navigation; cls: string }
> = {
  on_route: {
    label: "On route",
    icon: Navigation,
    cls: "bg-muted text-foreground",
  },
  returning: {
    label: "Returning",
    icon: RotateCcw,
    cls: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
  },
  breakdown: {
    label: "Breakdown",
    icon: AlertTriangle,
    cls: "bg-red-500/12 text-red-700 dark:text-red-400",
  },
  at_depot: {
    label: "At depot",
    icon: Building2,
    cls: "bg-muted text-muted-foreground",
  },
  charging: {
    label: "Charging",
    icon: Zap,
    cls: "bg-violet-500/12 text-violet-700 dark:text-violet-400",
  },
  maintenance: {
    label: "Maintenance",
    icon: Wrench,
    cls: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  },
};

export function VanListView({
  vehicles,
  initialStatusFilter,
  onSelectVehicleOnMap,
  onAddVehicle,
}: {
  vehicles: Vehicle[];
  initialStatusFilter?: VehicleStatus | "all";
  onSelectVehicleOnMap: (vehicleId: string) => void;
  onAddVehicle: () => void;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<VehicleStatus | "all">(
    initialStatusFilter ?? "all",
  );
  const [filterOpen, setFilterOpen] = useState(false);
  const [colsOpen, setColsOpen] = useState(false);
  const [visibleCols, setVisibleCols] = useState({
    alerts: true,
    status: true,
    driver: true,
    stops: true,
    nextEta: true,
    energy: true,
  });
  const [sortField, setSortField] = useState<SortField>("id");
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 7;

  const outCount = vehicles.filter(
    (v) =>
      v.status === "on_route" ||
      v.status === "returning" ||
      v.status === "breakdown",
  ).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = vehicles.filter((v) => {
      if (statusFilter !== "all" && v.status !== statusFilter) return false;
      if (!q) return true;
      return (
        v.id.toLowerCase().includes(q) ||
        v.plate.toLowerCase().includes(q) ||
        v.area.toLowerCase().includes(q) ||
        (v.driver && v.driver.toLowerCase().includes(q))
      );
    });

    list.sort((a, b) => {
      let cmp = 0;
      if (sortField === "id") cmp = a.id.localeCompare(b.id);
      else if (sortField === "alerts") cmp = a.alertCount - b.alertCount;
      else if (sortField === "status") cmp = a.status.localeCompare(b.status);
      else if (sortField === "driver")
        cmp = (a.driver ?? "zzz").localeCompare(b.driver ?? "zzz");
      else if (sortField === "energy") cmp = a.energyPct - b.energyPct;
      return sortAsc ? cmp : -cmp;
    });
    return list;
  }, [vehicles, search, statusFilter, sortField, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (f: SortField) => {
    if (sortField === f) setSortAsc((s) => !s);
    else {
      setSortField(f);
      setSortAsc(true);
    }
  };

  return (
    <div className="flex h-full w-full flex-col bg-muted/25 p-3">
      <div className="flex h-full flex-col overflow-hidden rounded-xl border bg-background shadow-xs">
        {/* Card Header */}
        <div className="flex items-center justify-between border-b px-4 py-2.5">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Vans</h2>
            <p className="text-[11px] text-muted-foreground tabular-nums">
              {vehicles.length} vans · {outCount} out
            </p>
          </div>
          <button
            type="button"
            onClick={onAddVehicle}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-zinc-900 px-3 text-xs font-medium text-white hover:bg-zinc-800 cursor-pointer dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            <Plus className="size-3.5" />
            Add Van
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2">
          <div className="flex items-center gap-2">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Van, plate, driver or area"
                className="h-8 w-56 rounded-lg border bg-background pl-8 pr-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setFilterOpen((o) => !o)}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-lg border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted cursor-pointer",
                  statusFilter !== "all" && "border-foreground/40 bg-muted",
                )}
              >
                <Filter className="size-3.5 text-muted-foreground" />
                {statusFilter === "all"
                  ? "Filter"
                  : STATUS_PILLS[statusFilter].label}
              </button>
              {filterOpen && (
                <div className="absolute left-0 top-9 z-20 w-40 rounded-lg border bg-popover p-1 shadow-lg">
                  {(
                    [
                      ["all", "All statuses"],
                      ["on_route", "On route"],
                      ["returning", "Returning"],
                      ["breakdown", "Breakdown"],
                      ["at_depot", "At depot"],
                      ["charging", "Charging"],
                      ["maintenance", "Maintenance"],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        setStatusFilter(val);
                        setPage(1);
                        setFilterOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-xs hover:bg-muted cursor-pointer",
                        statusFilter === val
                          ? "font-semibold text-foreground"
                          : "text-muted-foreground",
                      )}
                    >
                      {label}
                      {statusFilter === val && <CheckCircle2 className="size-3" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                type="button"
                onClick={() => setColsOpen((o) => !o)}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted cursor-pointer"
              >
                <Columns3 className="size-3.5 text-muted-foreground" />
                Columns
              </button>
              {colsOpen && (
                <div className="absolute right-0 top-9 z-20 w-40 rounded-lg border bg-popover p-1.5 shadow-lg space-y-1">
                  {(
                    [
                      ["alerts", "Alerts"],
                      ["status", "Status"],
                      ["driver", "Driver"],
                      ["stops", "Stops"],
                      ["nextEta", "Next ETA"],
                      ["energy", "Energy"],
                    ] as const
                  ).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex items-center gap-2 rounded px-2 py-1 text-xs hover:bg-muted cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={visibleCols[key]}
                        onChange={(e) =>
                          setVisibleCols((prev) => ({
                            ...prev,
                            [key]: e.target.checked,
                          }))
                        }
                        className="rounded"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
                setSortField("id");
                setSortAsc(true);
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted cursor-pointer"
            >
              <SlidersHorizontal className="size-3.5 text-muted-foreground" />
              Reset
            </button>
          </div>
        </div>

        {/* Table Body */}
        <div className="reui-fleet-dispatch-scroll flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 z-10 border-b bg-muted/40 text-[11px] font-medium text-muted-foreground">
              <tr>
                <th className="px-4 py-2">
                  <button
                    type="button"
                    onClick={() => toggleSort("id")}
                    className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer"
                  >
                    Vehicle <ArrowUpDown className="size-3 opacity-60" />
                  </button>
                </th>
                {visibleCols.alerts && (
                  <th className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() => toggleSort("alerts")}
                      className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer"
                    >
                      Alerts <ArrowUpDown className="size-3 opacity-60" />
                    </button>
                  </th>
                )}
                {visibleCols.status && (
                  <th className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() => toggleSort("status")}
                      className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer"
                    >
                      Status <ArrowUpDown className="size-3 opacity-60" />
                    </button>
                  </th>
                )}
                {visibleCols.driver && (
                  <th className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() => toggleSort("driver")}
                      className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer"
                    >
                      Driver <ArrowUpDown className="size-3 opacity-60" />
                    </button>
                  </th>
                )}
                {visibleCols.stops && <th className="px-3 py-2">Stops</th>}
                {visibleCols.nextEta && <th className="px-3 py-2">Next ETA</th>}
                {visibleCols.energy && (
                  <th className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() => toggleSort("energy")}
                      className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer"
                    >
                      Energy <ArrowUpDown className="size-3 opacity-60" />
                    </button>
                  </th>
                )}
                <th className="px-3 py-2 text-right">Map</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {pageRows.map((v) => {
                const pill = STATUS_PILLS[v.status];
                const PillIcon = pill.icon;
                const doneStops = v.stops.filter(
                  (s) => s.status === "delivered",
                ).length;
                const isActive =
                  v.status === "on_route" ||
                  v.status === "returning" ||
                  v.status === "breakdown";
                return (
                  <tr
                    key={v.id}
                    onClick={() => isActive && onSelectVehicleOnMap(v.id)}
                    className={cn(
                      "transition-colors hover:bg-muted/40",
                      isActive && "cursor-pointer",
                    )}
                  >
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2.5">
                        <VanIcon type={v.type} className="h-4.5 w-6" />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-foreground tabular-nums">
                              {v.id}
                            </span>
                            <span className="text-[11px] text-muted-foreground tabular-nums">
                              {v.plate}
                            </span>
                          </div>
                          <div className="text-[10.5px] text-muted-foreground">
                            {v.type} · {v.powertrain} · {v.capacity} parcels ·{" "}
                            {v.area}
                          </div>
                        </div>
                      </div>
                    </td>

                    {visibleCols.alerts && (
                      <td className="px-3 py-2">
                        {v.alertCount > 0 ? (
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 text-xs font-semibold tabular-nums",
                              v.alertSeverity === "critical"
                                ? "text-red-600 dark:text-red-400"
                                : "text-amber-600 dark:text-amber-400",
                            )}
                          >
                            <AlertCircle className="size-3.5" />
                            {v.alertCount}
                          </span>
                        ) : (
                          <span className="text-muted-foreground/40">—</span>
                        )}
                      </td>
                    )}

                    {visibleCols.status && (
                      <td className="px-3 py-2">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
                            pill.cls,
                          )}
                        >
                          <PillIcon className="size-3" />
                          {pill.label}
                        </span>
                      </td>
                    )}

                    {visibleCols.driver && (
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="flex size-5.5 shrink-0 items-center justify-center rounded-full text-[9.5px] font-semibold text-white"
                            style={{ backgroundColor: v.driverAvatarColor }}
                          >
                            {v.driverInitials}
                          </span>
                          <span
                            className={
                              v.driver
                                ? "font-medium text-foreground"
                                : "text-muted-foreground"
                            }
                          >
                            {v.driver ?? "Unassigned"}
                          </span>
                        </div>
                      </td>
                    )}

                    {visibleCols.stops && (
                      <td className="px-3 py-2">
                        {v.stops.length > 0 ? (
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1">
                              {v.stops.map((st) => (
                                <span
                                  key={st.id}
                                  className={cn(
                                    "size-1.5 rounded-full",
                                    st.status === "delivered" && "bg-emerald-500",
                                    st.status === "failed" && "bg-red-500",
                                    st.status === "at_risk" && "bg-amber-500",
                                    st.status === "next" && "bg-zinc-900 dark:bg-zinc-100",
                                    st.status === "queued" && "bg-zinc-300 dark:bg-zinc-600",
                                  )}
                                />
                              ))}
                            </div>
                            <span className="text-[11px] text-muted-foreground tabular-nums">
                              {doneStops}/{v.stops.length}
                            </span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">None</span>
                        )}
                      </td>
                    )}

                    {visibleCols.nextEta && (
                      <td className="px-3 py-2 tabular-nums">
                        {v.nextEta ? (
                          <div>
                            <span className="font-medium text-foreground">
                              {v.nextEta}
                            </span>{" "}
                            <span className="text-[11px] text-muted-foreground">
                              {v.nextEtaDelta}
                            </span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">None</span>
                        )}
                      </td>
                    )}

                    {visibleCols.energy && (
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-1.5 tabular-nums">
                          <EnergyRing pct={v.energyPct} />
                          <span className="font-semibold text-foreground">
                            {v.energyPct}%
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {v.rangeMiles} mi
                          </span>
                        </div>
                      </td>
                    )}

                    <td className="px-3 py-2 text-right">
                      {isActive ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectVehicleOnMap(v.id);
                          }}
                          className="inline-flex h-6 items-center gap-1 rounded-md border px-2 text-[11px] font-medium text-foreground hover:bg-muted cursor-pointer"
                        >
                          <MapPin className="size-3" />
                          Locate
                        </button>
                      ) : (
                        <span className="text-[11px] text-muted-foreground">
                          Depot
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex items-center justify-between border-t px-4 py-2 text-xs text-muted-foreground">
          <span className="tabular-nums">
            Showing {filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1} -{" "}
            {Math.min(safePage * pageSize, filtered.length)} of {filtered.length} vans
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
              className="flex size-7 items-center justify-center rounded-md border bg-background hover:bg-muted disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="size-3.5" />
            </button>
            {Array.from({ length: totalPages }, (_, idx) => {
              const pNum = idx + 1;
              return (
                <button
                  key={pNum}
                  type="button"
                  onClick={() => setPage(pNum)}
                  className={cn(
                    "flex size-7 items-center justify-center rounded-md text-xs tabular-nums cursor-pointer",
                    pNum === safePage
                      ? "border bg-muted font-semibold text-foreground"
                      : "hover:bg-muted/60",
                  )}
                >
                  {pNum}
                </button>
              );
            })}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Next page"
              className="flex size-7 items-center justify-center rounded-md border bg-background hover:bg-muted disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="size-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
