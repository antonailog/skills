// 自建仿制：参考 https://reui.io/blocks/solutions/map/solution-map-1，不是原作代码
// 说明：基于 MapLibre GL + OpenFreeMap Positron（暗色切 CARTO Dark Matter）自建西雅图实时车队调度工作台，适配 1500×560 迷你应用框。

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  Check,
  ChevronDown,
  List,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  Search,
} from "lucide-react";

import { cn } from "@/lib/utils";
import {
  DEPOT_COORDS,
  INITIAL_EXCEPTIONS,
  INITIAL_VEHICLES,
  MERCHANTS,
} from "./data";
import { DispatchMap } from "./dispatch-map";
import { FleetPanel } from "./fleet-panel";
import { ExceptionsDrawer, SearchPalette, VanListView } from "./overlays";
import type {
  DispatchException,
  ExceptionCategory,
  MapLayerSettings,
  SpeedOption,
  Vehicle,
  VehicleStatus,
} from "./types";
import "./reui-fleet-dispatch.css";

const SPEED_OPTIONS: { value: SpeedOption; label: string; desc: string }[] = [
  { value: 1, label: "1×", desc: "Real time" },
  { value: 5, label: "5×", desc: "5 min a minute" },
  { value: 20, label: "20×", desc: "20 min a minute" },
  { value: 60, label: "60×", desc: "An hour a minute" },
  { value: 120, label: "120×", desc: "Two hours a minute" },
];

/** Interpolate [lng, lat] along a polyline given progress 0..1 */
function interpolateAlongPath(
  path: [number, number][],
  progress: number,
): [number, number] {
  if (path.length === 0) return DEPOT_COORDS;
  if (path.length === 1) return path[0];
  const clamped = Math.max(0, Math.min(1, progress));
  const scaled = clamped * (path.length - 1);
  const idx = Math.min(path.length - 2, Math.floor(scaled));
  const t = scaled - idx;
  const [x1, y1] = path[idx];
  const [x2, y2] = path[idx + 1];
  return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
}

function formatSimClock(minutesFromMidnight: number): string {
  const totalMin = Math.floor(minutesFromMidnight) % (24 * 60);
  const h24 = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  const suffix = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `Thu, Oct 22, ${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export default function ReuiFleetDispatchDemo() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(() =>
    structuredClone(INITIAL_VEHICLES),
  );
  const [exceptions, setExceptions] = useState<DispatchException[]>(() =>
    structuredClone(INITIAL_EXCEPTIONS),
  );
  const [viewMode, setViewMode] = useState<"map" | "list">("map");
  const [listInitialFilter, setListInitialFilter] = useState<
    VehicleStatus | "all"
  >("all");
  const [panelOpen, setPanelOpen] = useState(true);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(
    null,
  );
  const [selectedStopIndex, setSelectedStopIndex] = useState<number>(0);

  // Simulation controls
  const [running, setRunning] = useState(true);
  const [speed, setSpeed] = useState<SpeedOption>(20);
  const [speedMenuOpen, setSpeedMenuOpen] = useState(false);
  // Start at 2:42 PM = 14 * 60 + 42 = 882 minutes
  const [simMinutes, setSimMinutes] = useState<number>(14 * 60 + 42);

  // Overlays & Map state
  const [exceptionsOpen, setExceptionsOpen] = useState(false);
  const [exceptionFilter, setExceptionFilter] =
    useState<ExceptionCategory | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [placingDelivery, setPlacingDelivery] = useState(false);
  const [layers, setLayers] = useState<MapLayerSettings>({
    routeLines: true,
    stopDots: false,
    vanLabels: true,
  });
  const [fitFleetTrigger, setFitFleetTrigger] = useState(0);
  const [focusDepotTrigger, setFocusDepotTrigger] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Live simulation loop: advance clock & smoothly move active vans along routes
  useEffect(() => {
    if (!running) return;
    const tickMs = 900;
    const timer = window.setInterval(() => {
      // Advance simulated clock gently
      const deltaMin = (speed / 60) * (tickMs / 1000);
      setSimMinutes((m) => (m + deltaMin >= 18 * 60 ? 14 * 60 + 42 : m + deltaMin));

      // Move active non-breakdown vans along their routes
      const stepProgress = 0.0022 * Math.sqrt(speed);
      setVehicles((prev) =>
        prev.map((v) => {
          if (
            (v.status !== "on_route" && v.status !== "returning") ||
            v.routePath.length < 2
          ) {
            return v;
          }
          let nextProg = v.routeProgress + stepProgress;
          if (nextProg >= 0.98) {
            nextProg = 0.25;
          }
          const [lng, lat] = interpolateAlongPath(v.routePath, nextProg);
          const nextMiles = Math.max(
            0.4,
            Number((v.milesLeft - stepProgress * 2.5).toFixed(1)),
          );
          return {
            ...v,
            routeProgress: nextProg,
            lng,
            lat,
            milesLeft: nextProg < v.routeProgress ? v.routeNeedsMiles : nextMiles,
          };
        }),
      );
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [running, speed]);

  const selectedVehicle = useMemo(
    () => vehicles.find((v) => v.id === selectedVehicleId) ?? null,
    [vehicles, selectedVehicleId],
  );

  const openExceptionsCount = useMemo(
    () => exceptions.filter((e) => !e.acknowledged).length,
    [exceptions],
  );

  const handleSelectVehicle = useCallback(
    (vehicleId: string) => {
      const target = vehicles.find((v) => v.id === vehicleId);
      if (!target) return;
      setViewMode("map");
      setSelectedVehicleId(vehicleId);
      setPanelOpen(true);
      setPlacingDelivery(false);
      // Focus the first open stop (next / at_risk / queued), or 0 if all closed
      const firstOpenIdx = target.stops.findIndex(
        (s) => s.status !== "delivered" && s.status !== "failed",
      );
      setSelectedStopIndex(firstOpenIdx >= 0 ? firstOpenIdx : 0);
    },
    [vehicles],
  );

  const handleMarkStop = useCallback(
    (vehicleId: string, stopId: string, newStatus: "delivered" | "failed") => {
      setVehicles((prev) =>
        prev.map((v) => {
          if (v.id !== vehicleId) return v;
          const updatedStops = v.stops.map((s) =>
            s.id === stopId ? { ...s, status: newStatus } : s,
          );
          // Promote next queued stop to "next" if none is "next"
          const hasNext = updatedStops.some((s) => s.status === "next");
          if (!hasNext) {
            const firstQueued = updatedStops.findIndex(
              (s) => s.status === "queued" || s.status === "at_risk",
            );
            if (firstQueued >= 0 && updatedStops[firstQueued].status === "queued") {
              updatedStops[firstQueued] = {
                ...updatedStops[firstQueued],
                status: "next",
              };
            }
          }
          const openLeft = updatedStops.filter(
            (s) => s.status !== "delivered" && s.status !== "failed",
          ).length;
          return {
            ...v,
            stops: updatedStops,
            load: Math.max(0, v.load - 2),
            status:
              openLeft === 0 && v.status === "on_route" ? "returning" : v.status,
          };
        }),
      );
      showToast(
        newStatus === "delivered"
          ? `Marked stop delivered on ${vehicleId}`
          : `Marked stop failed on ${vehicleId}`,
      );
    },
    [showToast],
  );

  const handlePlaceDelivery = useCallback(
    (lng: number, lat: number) => {
      // Find nearest active van on route
      const active = vehicles.filter(
        (v) => v.status === "on_route" || v.status === "returning",
      );
      if (active.length === 0) return;
      let nearest = active[0];
      let bestDist = Infinity;
      for (const v of active) {
        const d = Math.hypot(v.lng - lng, v.lat - lat);
        if (d < bestDist) {
          bestDist = d;
          nearest = v;
        }
      }

      const newIndex = nearest.stops.length + 1;
      const code = `S-${4300 + Math.floor(Math.random() * 500)}`;
      const merchant = MERCHANTS[newIndex % MERCHANTS.length];
      const newStop = {
        id: `${nearest.id}-custom-${Date.now()}`,
        code,
        index: newIndex,
        customer: "New Customer",
        merchant,
        merchantColor: "#0ea5e9",
        address: `${lat.toFixed(4)}° N, ${Math.abs(lng).toFixed(4)}° W`,
        area: nearest.area,
        windowStart: "3 PM",
        windowEnd: "5 PM",
        status: "queued" as const,
        lng,
        lat,
        hourSlot: 15 as const,
      };

      setVehicles((prev) =>
        prev.map((v) =>
          v.id === nearest.id
            ? {
                ...v,
                status: "on_route",
                load: Math.min(v.capacity, v.load + 2),
                routePath: [...v.routePath, [lng, lat]],
                stops: [...v.stops, newStop],
              }
            : v,
        ),
      );
      setPlacingDelivery(false);
      setSelectedVehicleId(nearest.id);
      setSelectedStopIndex(newIndex - 1);
      setPanelOpen(true);
      showToast(`Assigned new stop ${code} to ${nearest.id} (${nearest.area})`);
    },
    [vehicles, showToast],
  );

  const handleAddVehicle = useCallback(() => {
    const nextNum = vehicles.length + 1;
    const id = `V-${String(nextNum).padStart(2, "0")}`;
    const newVan: Vehicle = {
      id,
      plate: `HRN ${4300 + nextNum * 3}`,
      type: "Cargo van",
      powertrain: "Electric",
      capacity: 40,
      load: 0,
      area: "At the depot",
      status: "at_depot",
      alertSeverity: "none",
      alertCount: 0,
      driver: "Alex Rivera",
      driverInitials: "AR",
      driverAvatarColor: "#0284c7",
      lng: DEPOT_COORDS[0],
      lat: DEPOT_COORDS[1],
      routePath: [DEPOT_COORDS],
      routeProgress: 0,
      leftTime: "—",
      backTime: "—",
      nextEta: null,
      nextEtaDelta: null,
      milesLeft: 0,
      routeNeedsMiles: 0,
      onTimePct: 100,
      energyPct: 100,
      rangeMiles: 150,
      speedMph: 0,
      stops: [],
    };
    setVehicles((prev) => [newVan, ...prev]);
    showToast(`Registered ${id} at Seattle Depot`);
  }, [vehicles.length, showToast]);

  const handleResetSimulation = useCallback(() => {
    setVehicles(structuredClone(INITIAL_VEHICLES));
    setExceptions(structuredClone(INITIAL_EXCEPTIONS));
    setSimMinutes(14 * 60 + 42);
    setSelectedVehicleId(null);
    setPlacingDelivery(false);
    setFitFleetTrigger((n) => n + 1);
    showToast("Simulation reset to 2:42 PM");
  }, [showToast]);

  return (
    <div className="reui-fleet-dispatch-root relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground select-none">
      {/* Top Dispatch Header Bar */}
      <header className="relative z-20 flex h-[52px] shrink-0 items-center justify-between gap-3 border-b bg-background px-4">
        {/* Left Title & Live Fleet Clock */}
        <div className="min-w-0">
          <div className="text-[14px] font-semibold leading-tight tracking-tight text-foreground">
            Dispatch
          </div>
          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span>Seattle fleet</span>
            <span
              className={cn(
                "size-1.5 rounded-full",
                running
                  ? "bg-emerald-500 reui-fleet-dispatch-live-dot"
                  : "bg-amber-500",
              )}
            />
            <span className="tabular-nums">{formatSimClock(simMinutes)}</span>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Map / List Segmented Toggle */}
          <div className="inline-flex h-8 items-center overflow-hidden rounded-lg border bg-background divide-x">
            <button
              type="button"
              aria-label="Map"
              aria-pressed={viewMode === "map"}
              onClick={() => {
                setViewMode("map");
                setListInitialFilter("all");
              }}
              className={cn(
                "inline-flex h-full items-center gap-1.5 px-2.5 text-xs font-medium transition-colors cursor-pointer",
                viewMode === "map"
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
              )}
            >
              <MapIcon className="size-3.5" />
              Map
            </button>
            <button
              type="button"
              aria-label="List"
              aria-pressed={viewMode === "list"}
              onClick={() => {
                setViewMode("list");
                setPlacingDelivery(false);
              }}
              className={cn(
                "inline-flex h-full items-center gap-1.5 px-2.5 text-xs font-medium transition-colors cursor-pointer",
                viewMode === "list"
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
              )}
            >
              <List className="size-3.5" />
              List
            </button>
          </div>

          {/* Pause / Play + Speed Dropdown */}
          <div className="relative inline-flex h-8 items-center rounded-lg border bg-background">
            <button
              type="button"
              aria-label={
                running ? "Pause the simulation" : "Resume the simulation"
              }
              title={running ? "Pause simulation" : "Resume simulation"}
              onClick={() => setRunning((r) => !r)}
              className="flex h-full w-8 items-center justify-center border-r text-foreground hover:bg-muted transition-colors cursor-pointer rounded-l-lg"
            >
              {running ? (
                <Pause className="size-3.5" />
              ) : (
                <Play className="size-3.5" />
              )}
            </button>
            <button
              type="button"
              aria-label={`Simulation speed, ${speed} times real time`}
              onClick={() => setSpeedMenuOpen((o) => !o)}
              className="inline-flex h-full items-center gap-1 px-2.5 text-xs font-medium text-foreground tabular-nums hover:bg-muted transition-colors cursor-pointer rounded-r-lg"
            >
              {speed}×
              <ChevronDown className="size-3 text-muted-foreground" />
            </button>

            {speedMenuOpen && (
              <div className="absolute right-0 top-9.5 z-40 w-[204px] rounded-xl border bg-popover p-1.5 shadow-xl">
                <div className="px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                  Simulation speed
                </div>
                {SPEED_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setSpeed(opt.value);
                      setSpeedMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs hover:bg-muted transition-colors cursor-pointer"
                  >
                    <span className="font-semibold text-foreground tabular-nums w-9 text-left">
                      {opt.label}
                    </span>
                    <span className="flex-1 text-left text-[11px] text-muted-foreground">
                      {opt.desc}
                    </span>
                    <span className="w-4 flex justify-end">
                      {speed === opt.value && (
                        <Check className="size-3.5 text-foreground" />
                      )}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Utility Icon Group: Search | Exceptions Bell | Focus Toggle */}
          <div className="inline-flex h-8 items-center rounded-lg border bg-background divide-x">
            <button
              type="button"
              aria-label="Search the fleet"
              title="Search vehicles, drivers, stops"
              onClick={() => {
                setSearchOpen(true);
                setSpeedMenuOpen(false);
              }}
              className="flex h-full w-8 items-center justify-center text-foreground hover:bg-muted transition-colors cursor-pointer rounded-l-lg"
            >
              <Search className="size-3.5" />
            </button>
            <button
              type="button"
              aria-label={`Exceptions, ${openExceptionsCount} open`}
              title="Open exceptions"
              onClick={() => {
                setExceptionFilter(null);
                setExceptionsOpen(true);
                setSpeedMenuOpen(false);
              }}
              className="relative flex h-full w-8 items-center justify-center text-foreground hover:bg-muted transition-colors cursor-pointer"
            >
              <Bell className="size-3.5" />
              {openExceptionsCount > 0 && (
                <span className="absolute -top-1.5 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9.5px] font-bold leading-none text-white tabular-nums shadow-xs">
                  {openExceptionsCount}
                </span>
              )}
            </button>
            <button
              type="button"
              aria-label="Toggle wide map view"
              title={panelOpen ? "Expand map view" : "Restore fleet panel"}
              onClick={() => {
                if (viewMode === "list") {
                  setViewMode("map");
                }
                setPanelOpen((o) => !o);
              }}
              className="flex h-full w-8 items-center justify-center text-foreground hover:bg-muted transition-colors cursor-pointer rounded-r-lg"
            >
              {panelOpen ? (
                <Maximize2 className="size-3.5" />
              ) : (
                <Minimize2 className="size-3.5" />
              )}
            </button>
          </div>

          {/* Primary + New Delivery Button */}
          <button
            type="button"
            aria-label="New delivery"
            onClick={() => {
              setViewMode("map");
              setPlacingDelivery((p) => !p);
              setSpeedMenuOpen(false);
            }}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors cursor-pointer",
              placingDelivery
                ? "bg-zinc-500/80 text-white dark:bg-zinc-600"
                : "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200",
            )}
          >
            <Plus className="size-3.5" />
            New Delivery
          </button>
        </div>
      </header>

      {/* Main Content Stage */}
      <div
        className="relative flex-1 min-h-0 overflow-hidden"
        onClick={() => {
          if (speedMenuOpen) setSpeedMenuOpen(false);
        }}
      >
        {viewMode === "map" ? (
          <>
            <DispatchMap
              vehicles={vehicles}
              selectedVehicleId={selectedVehicleId}
              selectedStopIndex={selectedStopIndex}
              onSelectVehicle={handleSelectVehicle}
              onSelectStopIndex={setSelectedStopIndex}
              onDepotClick={() => {
                setFocusDepotTrigger((n) => n + 1);
                showToast(
                  "Seattle SoDo Depot — 15 parked vans ready (click Van List to inspect)",
                );
              }}
              layers={layers}
              onLayersChange={setLayers}
              placingDelivery={placingDelivery}
              onCancelPlaceDelivery={() => setPlacingDelivery(false)}
              onPlaceDelivery={handlePlaceDelivery}
              fitFleetTrigger={fitFleetTrigger}
              focusDepotTrigger={focusDepotTrigger}
              panelOpen={panelOpen}
            />

            <FleetPanel
              open={panelOpen}
              onToggleOpen={() => setPanelOpen((o) => !o)}
              vehicles={vehicles}
              exceptions={exceptions}
              selectedVehicle={selectedVehicle}
              selectedStopIndex={selectedStopIndex}
              onSelectStopIndex={setSelectedStopIndex}
              onClearVehicle={() => setSelectedVehicleId(null)}
              onOpenExceptions={(cat) => {
                setExceptionFilter(cat ?? null);
                setExceptionsOpen(true);
              }}
              onSwitchToList={() => {
                setListInitialFilter("all");
                setViewMode("list");
              }}
              onStartNewDelivery={() => setPlacingDelivery(true)}
              onMarkStop={handleMarkStop}
              onResetSimulation={handleResetSimulation}
              onFitFleet={() => {
                setSelectedVehicleId(null);
                setFitFleetTrigger((n) => n + 1);
              }}
            />
          </>
        ) : (
          <VanListView
            vehicles={vehicles}
            initialStatusFilter={listInitialFilter}
            onSelectVehicleOnMap={handleSelectVehicle}
            onAddVehicle={handleAddVehicle}
          />
        )}

        {/* Right Slide-Over Exceptions Drawer */}
        <ExceptionsDrawer
          open={exceptionsOpen}
          categoryFilter={exceptionFilter}
          exceptions={exceptions}
          onClose={() => setExceptionsOpen(false)}
          onClearFilter={() => setExceptionFilter(null)}
          onAcknowledge={(id) => {
            setExceptions((prev) =>
              prev.map((e) => (e.id === id ? { ...e, acknowledged: true } : e)),
            );
            showToast("Exception acknowledged");
          }}
          onAcknowledgeAll={() => {
            setExceptions((prev) =>
              prev.map((e) => ({ ...e, acknowledged: true })),
            );
            showToast("All open exceptions acknowledged");
          }}
          onViewOnMap={(vehicleId) => {
            setExceptionsOpen(false);
            handleSelectVehicle(vehicleId);
          }}
          onActionFeedback={showToast}
        />

        {/* Centered Command Search Modal */}
        <SearchPalette
          open={searchOpen}
          vehicles={vehicles}
          openExceptionsCount={openExceptionsCount}
          onClose={() => setSearchOpen(false)}
          onSelectVehicle={handleSelectVehicle}
          onStartNewDelivery={() => {
            setViewMode("map");
            setPlacingDelivery(true);
          }}
          onAddVehicle={handleAddVehicle}
          onOpenExceptions={() => {
            setExceptionFilter(null);
            setExceptionsOpen(true);
          }}
          onFitFleet={() => {
            setViewMode("map");
            setSelectedVehicleId(null);
            setFitFleetTrigger((n) => n + 1);
          }}
          onShowDepot={() => {
            setViewMode("map");
            setSelectedVehicleId(null);
            setFocusDepotTrigger((n) => n + 1);
          }}
        />

        {/* Transient In-Frame Toast */}
        {toast && (
          <div className="pointer-events-none absolute bottom-3 left-1/2 z-40 -translate-x-1/2 rounded-full bg-zinc-900/95 px-3.5 py-1.5 text-xs font-medium text-white shadow-lg backdrop-blur-xs dark:bg-zinc-100/95 dark:text-zinc-900">
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}
