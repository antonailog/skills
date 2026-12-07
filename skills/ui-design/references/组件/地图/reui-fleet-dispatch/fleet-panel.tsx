import { useState } from "react";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  BatteryWarning,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  List,
  MapPin,
  MoreVertical,
  Navigation,
  Plus,
  RotateCcw,
  Store,
  X,
  XCircle,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { BatteryTickGauge, TodayDonutChart, VanIcon } from "./icons";
import type {
  DispatchException,
  ExceptionCategory,
  Vehicle,
} from "./types";

interface FleetPanelProps {
  open: boolean;
  onToggleOpen: () => void;
  vehicles: Vehicle[];
  exceptions: DispatchException[];
  selectedVehicle: Vehicle | null;
  selectedStopIndex: number;
  onSelectStopIndex: (idx: number) => void;
  onClearVehicle: () => void;
  onOpenExceptions: (category?: ExceptionCategory) => void;
  onSwitchToList: () => void;
  onStartNewDelivery: () => void;
  onMarkStop: (vehicleId: string, stopId: string, status: "delivered" | "failed") => void;
  onResetSimulation: () => void;
  onFitFleet: () => void;
}

const ATTENTION_ROWS: {
  category: ExceptionCategory;
  label: string;
  unit: "van" | "stop";
  icon: typeof AlertTriangle;
  iconColor: string;
}[] = [
  {
    category: "breakdown",
    label: "Breakdown",
    unit: "van",
    icon: AlertTriangle,
    iconColor: "text-red-500",
  },
  {
    category: "cargo_temp",
    label: "Cargo temp",
    unit: "van",
    icon: Activity,
    iconColor: "text-red-500",
  },
  {
    category: "low_range",
    label: "Low range",
    unit: "van",
    icon: BatteryWarning,
    iconColor: "text-amber-500",
  },
  {
    category: "late_stops",
    label: "Late stops",
    unit: "van",
    icon: Clock,
    iconColor: "text-amber-500",
  },
  {
    category: "failed_attempt",
    label: "Failed attempt",
    unit: "stop",
    icon: AlertCircle,
    iconColor: "text-amber-500",
  },
];

export function FleetPanel({
  open,
  onToggleOpen,
  vehicles,
  exceptions,
  selectedVehicle,
  selectedStopIndex,
  onSelectStopIndex,
  onClearVehicle,
  onOpenExceptions,
  onSwitchToList,
  onStartNewDelivery,
  onMarkStop,
  onResetSimulation,
  onFitFleet,
}: FleetPanelProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  // Aggregate fleet-wide Today KPIs from all stops
  const allStops = vehicles.flatMap((v) => v.stops);
  const totalStops = allStops.length;
  const deliveredCount = allStops.filter((s) => s.status === "delivered").length;
  const failedCount = allStops.filter((s) => s.status === "failed").length;
  const atRiskCount = allStops.filter((s) => s.status === "at_risk").length;
  const toGoCount = allStops.filter(
    (s) => s.status === "next" || s.status === "queued",
  ).length;
  const remainingCount = atRiskCount + toGoCount;
  const onTimePct =
    deliveredCount + failedCount > 0
      ? (
          ((deliveredCount - Math.min(2, atRiskCount > 0 ? 2 : 0)) /
            Math.max(1, deliveredCount + failedCount)) *
          100
        ).toFixed(1)
      : "100.0";

  const openExceptions = exceptions.filter((e) => !e.acknowledged);

  // Deliveries per hour buckets
  const hourBuckets: { slot: 13 | 14 | 15 | 16; label: string; active: boolean }[] = [
    { slot: 13, label: "1 PM", active: false },
    { slot: 14, label: "2 PM", active: true },
    { slot: 15, label: "3 PM", active: false },
    { slot: 16, label: "4 PM", active: false },
  ];

  return (
    <>
      {/* Collapsed Left Edge Reopen Tab */}
      {!open && (
        <button
          type="button"
          onClick={onToggleOpen}
          aria-label="Expand fleet panel"
          className="absolute top-1/2 left-0 z-20 -translate-y-1/2 flex h-12 w-5 items-center justify-center rounded-r-lg border border-l-0 bg-background/95 text-muted-foreground shadow-md hover:text-foreground hover:bg-muted transition-colors"
        >
          <ChevronRight className="size-3.5" />
        </button>
      )}

      {/* Floating Left Panel */}
      <aside
        className={cn(
          "absolute top-2.5 bottom-2.5 left-2.5 z-20 flex w-[306px] flex-col rounded-2xl border bg-background/96 shadow-xl backdrop-blur-md transition-transform duration-300 ease-out",
          open ? "translate-x-0" : "-translate-x-[330px] pointer-events-none",
        )}
      >
        {/* Right-edge Collapse Handle */}
        <button
          type="button"
          onClick={onToggleOpen}
          aria-label="Collapse fleet panel"
          className="absolute top-1/2 -right-5 -translate-y-1/2 flex h-12 w-5 items-center justify-center rounded-r-lg border border-l-0 bg-background/95 text-muted-foreground shadow-sm hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
        >
          <ChevronLeft className="size-3.5" />
        </button>

        {selectedVehicle ? (
          <VehicleDetailContent
            vehicle={selectedVehicle}
            selectedStopIndex={selectedStopIndex}
            onSelectStopIndex={onSelectStopIndex}
            onBack={onClearVehicle}
            onMarkStop={onMarkStop}
          />
        ) : (
          <>
            {/* Fleet Header */}
            <div className="flex items-start justify-between px-3.5 pt-2.5 pb-1.5">
              <div>
                <h2 className="text-[13.5px] font-semibold leading-tight text-foreground">
                  Fleet
                </h2>
                <p className="mt-0.5 text-[11px] text-muted-foreground tabular-nums">
                  {remainingCount} stops still to deliver
                </p>
              </div>
              <div className="relative">
                <button
                  type="button"
                  aria-label="Fleet actions"
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                >
                  <MoreVertical className="size-3.5" />
                </button>
                {menuOpen && (
                  <div className="absolute right-0 top-8 z-30 w-44 rounded-lg border bg-popover p-1 shadow-lg">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onFitFleet();
                      }}
                      className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-foreground hover:bg-muted"
                    >
                      <MapPin className="size-3.5 text-muted-foreground" />
                      Fit fleet on map
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onSwitchToList();
                      }}
                      className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-foreground hover:bg-muted"
                    >
                      <List className="size-3.5 text-muted-foreground" />
                      Open van list
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onResetSimulation();
                      }}
                      className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-foreground hover:bg-muted"
                    >
                      <RotateCcw className="size-3.5 text-muted-foreground" />
                      Reset simulation
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Scrollable Overview Cards */}
            <div className="reui-fleet-dispatch-scroll flex-1 overflow-y-auto px-3 pb-2 space-y-2">
              {/* Today KPI Card */}
              <section className="rounded-xl border bg-card/70">
                <div className="flex items-center gap-1.5 px-3 pt-2 pb-1">
                  <h3 className="text-xs font-semibold text-foreground">
                    Today
                  </h3>
                  <span
                    title="Delivery completion progress across active Seattle routes"
                    className="text-muted-foreground/70"
                  >
                    <Info className="size-3" />
                  </span>
                </div>

                <div className="flex items-center gap-3 px-3 pb-2">
                  <TodayDonutChart
                    delivered={deliveredCount}
                    failed={failedCount}
                    atRisk={atRiskCount}
                    toGo={toGoCount}
                  />
                  <div className="flex-1 space-y-1 text-[11.5px]">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <span className="size-1.5 rounded-full bg-emerald-500" />
                        Delivered
                      </span>
                      <span className="font-semibold text-foreground tabular-nums">
                        {deliveredCount}
                        <span className="font-normal text-muted-foreground">
                          /{totalStops}
                        </span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <span className="size-1.5 rounded-full bg-red-500" />
                        Failed
                      </span>
                      <span className="font-semibold text-foreground tabular-nums">
                        {failedCount}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <span className="size-1.5 rounded-full bg-amber-500" />
                        At risk
                      </span>
                      <span className="font-semibold text-foreground tabular-nums">
                        {atRiskCount}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <span className="size-1.5 rounded-full bg-violet-500" />
                        To go
                      </span>
                      <span className="font-semibold text-foreground tabular-nums">
                        {toGoCount}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 divide-x border-t">
                  <div className="px-3 py-1.5">
                    <div className="flex items-center gap-1 text-[10.5px] text-muted-foreground">
                      <span className="size-1.5 rounded-full bg-emerald-500" />
                      On time
                    </div>
                    <div className="mt-0.5 text-[12.5px] font-semibold text-foreground tabular-nums">
                      {onTimePct}%
                    </div>
                  </div>
                  <div className="px-3 py-1.5">
                    <div className="text-[10.5px] text-muted-foreground">
                      Done by
                    </div>
                    <div className="mt-0.5 text-[12.5px] font-semibold text-foreground tabular-nums">
                      4:57 PM
                    </div>
                  </div>
                </div>
              </section>

              {/* Needs Attention Card */}
              <section className="rounded-xl border bg-card/70">
                <div className="flex items-center gap-1.5 px-3 pt-2 pb-1">
                  <h3 className="text-xs font-semibold text-foreground">
                    Needs Attention
                  </h3>
                  <span
                    title="Click any category to inspect open exceptions"
                    className="text-muted-foreground/70"
                  >
                    <Info className="size-3" />
                  </span>
                </div>

                <div className="divide-y">
                  {ATTENTION_ROWS.map((row) => {
                    const count = openExceptions.filter(
                      (e) => e.category === row.category,
                    ).length;
                    const Icon = row.icon;
                    return (
                      <button
                        key={row.category}
                        type="button"
                        onClick={() => onOpenExceptions(row.category)}
                        className="flex w-full items-center justify-between px-3 py-1.5 text-left text-[11px] hover:bg-muted/60 transition-colors cursor-pointer last:rounded-b-xl"
                      >
                        <span className="flex items-center gap-2 font-medium text-foreground">
                          <Icon className={cn("size-3.5 shrink-0", row.iconColor)} />
                          {row.label}
                        </span>
                        <span className="flex items-center gap-1 text-[11px] text-muted-foreground tabular-nums">
                          {count} {row.unit}
                          {count === 1 ? "" : "s"}
                          <ChevronRight className="size-3 opacity-60" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Deliveries per Hour Card */}
              <section className="rounded-xl border bg-card/70">
                <div className="flex items-center gap-1.5 px-3 pt-2.5 pb-1.5">
                  <h3 className="text-xs font-semibold text-foreground">
                    Deliveries per Hour
                  </h3>
                  <span
                    title="Completed stops per scheduled hour slot"
                    className="text-muted-foreground/70"
                  >
                    <Info className="size-3" />
                  </span>
                </div>

                <div className="px-3 pb-2.5">
                  <div className="grid grid-cols-[40px_1fr_44px] items-center pb-1.5 text-[10px] font-medium text-muted-foreground border-b">
                    <span>Hour</span>
                    <span>Progress</span>
                    <span className="text-right">Delivered</span>
                  </div>
                  <div className="divide-y">
                    {hourBuckets.map((b) => {
                      const inSlot = allStops.filter((s) => s.hourSlot === b.slot);
                      const done = inSlot.filter(
                        (s) => s.status === "delivered",
                      ).length;
                      const total = Math.max(1, inSlot.length);
                      const filledDots = Math.round((done / total) * 10);
                      return (
                        <div
                          key={b.slot}
                          className="grid grid-cols-[40px_1fr_44px] items-center py-1.5 text-[11px]"
                        >
                          <span
                            className={cn(
                              "tabular-nums",
                              b.active
                                ? "font-semibold text-foreground"
                                : "text-muted-foreground",
                            )}
                          >
                            {b.label}
                          </span>
                          <div className="flex items-center gap-1">
                            {Array.from({ length: 10 }, (_, idx) => (
                              <span
                                key={idx}
                                className={cn(
                                  "size-[5.5px] rounded-full transition-colors",
                                  idx < filledDots
                                    ? "bg-emerald-500"
                                    : "bg-zinc-200 dark:bg-zinc-700",
                                )}
                              />
                            ))}
                          </div>
                          <span className="text-right tabular-nums text-muted-foreground">
                            <span
                              className={cn(
                                "font-semibold",
                                done > 0
                                  ? "text-foreground"
                                  : "text-muted-foreground",
                              )}
                            >
                              {done}
                            </span>
                            /{inSlot.length}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            </div>

            {/* Sticky Bottom Actions */}
            <div className="flex items-center gap-2 border-t bg-background/95 px-3 py-2.5 rounded-b-2xl">
              <button
                type="button"
                onClick={onSwitchToList}
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                <List className="size-3.5" />
                Van List
              </button>
              <button
                type="button"
                onClick={onStartNewDelivery}
                className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg bg-zinc-900 px-3 text-xs font-medium text-white hover:bg-zinc-800 transition-colors cursor-pointer dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                <Plus className="size-3.5" />
                New Delivery
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}

/** Mode B: Selected Vehicle Detail View (matches screenshot 03 & 06) */
function VehicleDetailContent({
  vehicle,
  selectedStopIndex,
  onSelectStopIndex,
  onBack,
  onMarkStop,
}: {
  vehicle: Vehicle;
  selectedStopIndex: number;
  onSelectStopIndex: (idx: number) => void;
  onBack: () => void;
  onMarkStop: (vehicleId: string, stopId: string, status: "delivered" | "failed") => void;
}) {
  const totalStops = vehicle.stops.length;
  const closedStops = vehicle.stops.filter(
    (s) => s.status === "delivered" || s.status === "failed",
  ).length;
  const openStops = totalStops - closedStops;
  const safeStopIdx = Math.min(Math.max(0, selectedStopIndex), Math.max(0, totalStops - 1));
  const currentStop = vehicle.stops[safeStopIdx] ?? null;

  const progressPct = totalStops > 0 ? Math.round((closedStops / totalStops) * 100) : 100;
  const coversRoute = vehicle.rangeMiles >= vehicle.routeNeedsMiles;

  const routeBadge =
    vehicle.status === "breakdown"
      ? { label: "Breakdown", cls: "bg-red-500/12 text-red-700 dark:text-red-400" }
      : openStops === 0
        ? { label: "All closed", cls: "bg-muted text-muted-foreground" }
        : vehicle.alertSeverity === "warning"
          ? { label: "At risk", cls: "bg-amber-500/15 text-amber-700 dark:text-amber-400" }
          : { label: "On plan", cls: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400" };

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between border-b px-3 py-2.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to fleet overview"
            className="flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
          >
            <ChevronLeft className="size-4" />
          </button>
          <span className="text-[13px] font-semibold text-foreground tabular-nums">
            {vehicle.id}
          </span>
          <VanIcon type={vehicle.type} className="h-3.5 w-[18px] shrink-0" />
          <span className="text-muted-foreground">·</span>
          <span
            className="flex size-5 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold text-white"
            style={{ backgroundColor: vehicle.driverAvatarColor }}
          >
            {vehicle.driverInitials}
          </span>
          <span className="truncate text-xs font-medium text-muted-foreground">
            {vehicle.driver ?? "Unassigned"}
          </span>
        </div>
        <button
          type="button"
          onClick={onBack}
          aria-label="Close detail"
          className="flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="reui-fleet-dispatch-scroll flex-1 overflow-y-auto px-3 py-2.5 space-y-2.5">
        {/* Route Card */}
        <section className="rounded-xl border bg-card/70 p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-semibold text-foreground truncate">
              Route{" "}
              <span className="font-normal text-muted-foreground">
                · {vehicle.area}
              </span>
            </div>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium whitespace-nowrap",
                routeBadge.cls,
              )}
            >
              {routeBadge.label === "On plan" && (
                <CheckCircle2 className="size-2.5" />
              )}
              {routeBadge.label}
            </span>
          </div>

          {/* Striped progress bar with center pill */}
          <div className="relative mt-2.5 flex items-center">
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="reui-fleet-dispatch-striped-dark h-full rounded-full text-zinc-900 dark:text-zinc-100 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="absolute left-1/2 -translate-x-1/2 rounded-full border bg-background px-2 py-0.5 text-[10px] font-semibold text-foreground tabular-nums shadow-2xs">
              {closedStops} of {totalStops}
            </span>
          </div>

          <div className="mt-2 flex items-center justify-between text-[10.5px] text-muted-foreground tabular-nums">
            <span>Left {vehicle.leftTime}</span>
            <span>Back {vehicle.backTime}</span>
          </div>

          <div className="mt-2.5 grid grid-cols-3 gap-2 border-t pt-2">
            <div>
              <div className="text-[10px] text-muted-foreground">Next ETA</div>
              <div className="mt-0.5 text-xs font-semibold text-foreground tabular-nums">
                {vehicle.nextEta ?? "None"}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-muted-foreground">Miles left</div>
              <div className="mt-0.5 text-xs font-semibold text-foreground tabular-nums">
                {vehicle.milesLeft.toFixed(1)} mi
              </div>
            </div>
            <div>
              <div className="text-[10px] text-muted-foreground">On time</div>
              <div className="mt-0.5 text-xs font-semibold text-foreground tabular-nums">
                {vehicle.onTimePct}%
              </div>
            </div>
          </div>
        </section>

        {/* Battery / Energy Card */}
        <section className="rounded-xl border bg-card/70 p-3">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-foreground">
              {vehicle.powertrain === "Electric" ? "Battery" : "Fuel"}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium",
                coversRoute
                  ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400"
                  : "bg-amber-500/15 text-amber-700 dark:text-amber-400",
              )}
            >
              {coversRoute ? (
                <CheckCircle2 className="size-2.5" />
              ) : (
                <BatteryWarning className="size-2.5" />
              )}
              {coversRoute ? "Covers route" : "Low range"}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <BatteryTickGauge pct={vehicle.energyPct} />
            <div className="grid flex-1 grid-cols-2 gap-x-2 gap-y-2 text-[11px]">
              <div>
                <div className="text-[10px] text-muted-foreground">Range</div>
                <div className="font-semibold text-foreground tabular-nums">
                  {vehicle.rangeMiles} mi
                </div>
              </div>
              <div>
                <div className="text-[10px] text-muted-foreground">
                  Route needs
                </div>
                <div className="font-semibold text-foreground tabular-nums">
                  {vehicle.routeNeedsMiles} mi
                </div>
              </div>
              <div>
                <div className="text-[10px] text-muted-foreground">Load</div>
                <div className="font-semibold text-foreground tabular-nums">
                  {vehicle.load} of {vehicle.capacity}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-muted-foreground">
                  {vehicle.cargoTempF !== undefined ? "Cargo" : "Speed"}
                </div>
                <div
                  className={cn(
                    "font-semibold tabular-nums",
                    vehicle.cargoTempF !== undefined && vehicle.cargoTempF > 40
                      ? "text-red-600 dark:text-red-400"
                      : "text-foreground",
                  )}
                >
                  {vehicle.cargoTempF !== undefined
                    ? `${vehicle.cargoTempF}°F`
                    : `${vehicle.speedMph} mph`}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stops Section */}
        {totalStops > 0 && (
          <section className="space-y-2">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-xs font-semibold text-foreground">
                Stops
              </span>
              <span className="text-[11px] text-muted-foreground tabular-nums">
                {openStops} open
              </span>
            </div>

            {/* Numbered Stop Pills Strip */}
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5 no-scrollbar">
              {vehicle.stops.map((stop, idx) => {
                const isSelected = idx === safeStopIdx;
                return (
                  <button
                    key={stop.id}
                    type="button"
                    onClick={() => onSelectStopIndex(idx)}
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-lg border text-[11px] font-medium transition-all cursor-pointer tabular-nums",
                      isSelected
                        ? "border-zinc-900 bg-background text-foreground shadow-xs ring-1 ring-zinc-900 dark:border-zinc-100 dark:ring-zinc-100"
                        : "border-transparent bg-muted/60 text-muted-foreground hover:bg-muted",
                    )}
                  >
                    {stop.status === "delivered" ? (
                      <span className="flex size-4 items-center justify-center rounded-full border border-emerald-500 text-emerald-600 dark:text-emerald-400">
                        <Check className="size-2.5 stroke-[2.5]" />
                      </span>
                    ) : stop.status === "failed" ? (
                      <span className="flex size-4 items-center justify-center rounded-full border border-red-500 text-red-600 dark:text-red-400">
                        <X className="size-2.5 stroke-[2.5]" />
                      </span>
                    ) : (
                      stop.index
                    )}
                  </button>
                );
              })}
            </div>

            {/* Selected Stop Detail Card */}
            {currentStop && (
              <div className="rounded-xl border bg-card/80 p-3 space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-xs font-semibold text-foreground">
                      Stop {currentStop.index} of {totalStops}
                    </div>
                    <div className="text-[10.5px] text-muted-foreground tabular-nums">
                      {currentStop.code}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={safeStopIdx === 0}
                      onClick={() => onSelectStopIndex(safeStopIdx - 1)}
                      className="flex size-6 items-center justify-center rounded-md border bg-background text-muted-foreground hover:text-foreground disabled:opacity-40 cursor-pointer"
                      aria-label="Previous stop"
                    >
                      <ChevronLeft className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={safeStopIdx === totalStops - 1}
                      onClick={() => onSelectStopIndex(safeStopIdx + 1)}
                      className="flex size-6 items-center justify-center rounded-md border bg-background text-muted-foreground hover:text-foreground disabled:opacity-40 cursor-pointer"
                      aria-label="Next stop"
                    >
                      <ChevronRight className="size-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-start justify-between gap-2 border-t pt-2">
                  <div>
                    <div className="text-xs font-semibold text-foreground">
                      {currentStop.customer}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Store className="size-3 shrink-0" />
                      {currentStop.merchant}
                    </div>
                  </div>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium",
                      currentStop.status === "delivered" &&
                        "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
                      currentStop.status === "failed" &&
                        "bg-red-500/12 text-red-700 dark:text-red-400",
                      currentStop.status === "at_risk" &&
                        "bg-amber-500/15 text-amber-700 dark:text-amber-400",
                      currentStop.status === "next" &&
                        "bg-muted text-foreground",
                      currentStop.status === "queued" &&
                        "border border-dashed text-muted-foreground",
                    )}
                  >
                    {currentStop.status === "next" && (
                      <Navigation className="size-2.5" />
                    )}
                    {currentStop.status === "delivered" && (
                      <CheckCircle2 className="size-2.5" />
                    )}
                    {currentStop.status === "failed" && (
                      <XCircle className="size-2.5" />
                    )}
                    {currentStop.status === "at_risk"
                      ? `+${currentStop.delayMin ?? 5} min`
                      : currentStop.status === "next"
                        ? "Next"
                        : currentStop.status === "delivered"
                          ? "Delivered"
                          : currentStop.status === "failed"
                            ? "Failed"
                            : "Queued"}
                  </span>
                </div>

                {/* Delivery Window Progress */}
                <div>
                  <div className="flex justify-end text-[10px] font-medium mb-1">
                    <span
                      className={
                        currentStop.status === "at_risk"
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-emerald-600 dark:text-emerald-400"
                      }
                    >
                      {currentStop.status === "at_risk" ? "Past window" : "On time"}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        currentStop.status === "at_risk"
                          ? "reui-fleet-dispatch-striped-amber w-[94%]"
                          : "reui-fleet-dispatch-striped-emerald w-[76%]",
                      )}
                    />
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[10px] text-muted-foreground tabular-nums">
                    <span>Opens {currentStop.windowStart}</span>
                    <span>Closes {currentStop.windowEnd}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground pt-0.5">
                  <MapPin className="size-3 shrink-0" />
                  <span className="truncate">{currentStop.address}</span>
                </div>
              </div>
            )}
          </section>
        )}
      </div>

      {/* Sticky Footer for Stop Action */}
      <div className="flex items-center gap-2 border-t bg-background/95 px-3 py-2.5 rounded-b-2xl">
        {currentStop &&
        currentStop.status !== "delivered" &&
        currentStop.status !== "failed" ? (
          <>
            <button
              type="button"
              onClick={() => onMarkStop(vehicle.id, currentStop.id, "failed")}
              className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted transition-colors cursor-pointer"
            >
              <XCircle className="size-3.5 text-muted-foreground" />
              Failed
            </button>
            <button
              type="button"
              onClick={() =>
                onMarkStop(vehicle.id, currentStop.id, "delivered")
              }
              className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg bg-zinc-900 px-3 text-xs font-medium text-white hover:bg-zinc-800 transition-colors cursor-pointer dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              <CheckCircle2 className="size-3.5" />
              Delivered
            </button>
          </>
        ) : (
          <div className="flex h-8 w-full items-center justify-center rounded-lg border bg-muted/50 text-xs font-medium text-muted-foreground">
            {openStops === 0 ? "All Stops Closed" : "Stop Already Closed"}
          </div>
        )}
      </div>
    </>
  );
}
