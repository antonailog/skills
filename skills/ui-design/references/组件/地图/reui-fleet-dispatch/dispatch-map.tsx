import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type * as MapLibreGL from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import maplibreWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import {
  AlertTriangle,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Layers,
  LocateFixed,
  MapPin,
  Minus,
  Navigation,
  Plus,
  RotateCcw,
  X,
  XCircle,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Switch } from "@/ui/switch";
import { DEPOT_COORDS, SEATTLE_CENTER, SEATTLE_DEFAULT_ZOOM } from "./data";
import { VanIcon } from "./icons";
import type { DeliveryStop, MapLayerSettings, Vehicle } from "./types";

type MapLibreModule = typeof MapLibreGL;

let maplibreLoader: Promise<MapLibreModule> | null = null;
function loadMapLibre(): Promise<MapLibreModule> {
  maplibreLoader ??= import("maplibre-gl")
    .then((lib) => {
      if (!lib.getWorkerUrl()) {
        lib.setWorkerUrl(maplibreWorkerUrl);
      }
      return lib;
    })
    .catch((err) => {
      maplibreLoader = null;
      throw err;
    });
  return maplibreLoader;
}

const LIGHT_STYLE_PRIMARY = "https://tiles.openfreemap.org/styles/positron";
const LIGHT_STYLE_FALLBACK =
  "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";
const DARK_STYLE =
  "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";

function getDocTheme(): "light" | "dark" {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function useDocTheme(): "light" | "dark" {
  const [theme, setTheme] = useState<"light" | "dark">(getDocTheme);
  useEffect(() => {
    const observer = new MutationObserver(() => setTheme(getDocTheme()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);
  return theme;
}

/** Small portal helper to mount React JSX into a MapLibre Marker */
function DomMarker({
  map,
  mapLib,
  lng,
  lat,
  zIndex = 1,
  children,
}: {
  map: MapLibreGL.Map;
  mapLib: MapLibreModule;
  lng: number;
  lat: number;
  zIndex?: number;
  children: React.ReactNode;
}) {
  const container = useMemo(() => {
    const el = document.createElement("div");
    el.style.zIndex = String(zIndex);
    return el;
  }, []);

  const markerRef = useRef<MapLibreGL.Marker | null>(null);

  useEffect(() => {
    container.style.zIndex = String(zIndex);
  }, [container, zIndex]);

  useEffect(() => {
    const marker = new mapLib.Marker({ element: container, anchor: "center" })
      .setLngLat([lng, lat])
      .addTo(map);
    markerRef.current = marker;
    return () => {
      marker.remove();
      markerRef.current = null;
    };
  }, [map, mapLib, container]);

  useEffect(() => {
    markerRef.current?.setLngLat([lng, lat]);
  }, [lng, lat]);

  return createPortal(children, container);
}

interface DispatchMapProps {
  vehicles: Vehicle[];
  selectedVehicleId: string | null;
  selectedStopIndex: number | null;
  onSelectVehicle: (id: string) => void;
  onSelectStopIndex: (idx: number) => void;
  onDepotClick: () => void;
  layers: MapLayerSettings;
  onLayersChange: (next: MapLayerSettings) => void;
  placingDelivery: boolean;
  onCancelPlaceDelivery: () => void;
  onPlaceDelivery: (lng: number, lat: number) => void;
  fitFleetTrigger: number;
  focusDepotTrigger: number;
  panelOpen: boolean;
}

export function DispatchMap({
  vehicles,
  selectedVehicleId,
  selectedStopIndex,
  onSelectVehicle,
  onSelectStopIndex,
  onDepotClick,
  layers,
  onLayersChange,
  placingDelivery,
  onCancelPlaceDelivery,
  onPlaceDelivery,
  fitFleetTrigger,
  focusDepotTrigger,
  panelOpen,
}: DispatchMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreGL.Map | null>(null);
  const [mapInstance, setMapInstance] = useState<MapLibreGL.Map | null>(null);
  const [mapLib, setMapLib] = useState<MapLibreModule | null>(null);
  const [styleLoaded, setStyleLoaded] = useState(false);
  const [layersOpen, setLayersOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(SEATTLE_DEFAULT_ZOOM);
  const theme = useDocTheme();
  const fallbackAttemptedRef = useRef(false);

  const activeVehicles = useMemo(
    () =>
      vehicles.filter(
        (v) =>
          v.status === "on_route" ||
          v.status === "returning" ||
          v.status === "breakdown",
      ),
    [vehicles],
  );

  const parkedCount = useMemo(
    () =>
      vehicles.filter(
        (v) =>
          v.status === "at_depot" ||
          v.status === "charging" ||
          v.status === "maintenance",
      ).length,
    [vehicles],
  );

  const selectedVehicle = useMemo(
    () => vehicles.find((v) => v.id === selectedVehicleId) ?? null,
    [vehicles, selectedVehicleId],
  );

  // Initialize MapLibre
  useEffect(() => {
    let cancelled = false;
    const el = containerRef.current;
    if (!el) return;

    loadMapLibre().then((lib) => {
      if (cancelled || !containerRef.current) return;
      setMapLib(lib);
      const initialStyle =
        getDocTheme() === "dark" ? DARK_STYLE : LIGHT_STYLE_PRIMARY;

      const map = new lib.Map({
        container: containerRef.current,
        style: initialStyle,
        center: SEATTLE_CENTER,
        zoom: SEATTLE_DEFAULT_ZOOM,
        minZoom: 9.5,
        maxZoom: 17,
        attributionControl: false,
      });

      map.on("style.load", () => {
        setStyleLoaded(true);
      });

      map.on("zoom", () => {
        setZoomLevel(map.getZoom());
      });

      map.on("error", () => {
        if (!fallbackAttemptedRef.current && getDocTheme() === "light") {
          fallbackAttemptedRef.current = true;
          try {
            map.setStyle(LIGHT_STYLE_FALLBACK);
          } catch {
            // ignore
          }
        }
      });

      mapRef.current = map;
      setMapInstance(map);
    });

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
      setMapInstance(null);
      setStyleLoaded(false);
    };
  }, []);

  // Switch basemap style on dark/light change
  const prevThemeRef = useRef(theme);
  useEffect(() => {
    if (prevThemeRef.current === theme) return;
    prevThemeRef.current = theme;
    const map = mapRef.current;
    if (!map) return;
    setStyleLoaded(false);
    fallbackAttemptedRef.current = false;
    map.setStyle(theme === "dark" ? DARK_STYLE : LIGHT_STYLE_PRIMARY);
  }, [theme]);

  // Handle map click for placing new delivery
  const placingRef = useRef(placingDelivery);
  const onPlaceRef = useRef(onPlaceDelivery);
  placingRef.current = placingDelivery;
  onPlaceRef.current = onPlaceDelivery;

  useEffect(() => {
    const map = mapInstance;
    if (!map) return;
    const handleClick = (e: MapLibreGL.MapMouseEvent) => {
      if (!placingRef.current) return;
      onPlaceRef.current(e.lngLat.lng, e.lngLat.lat);
    };
    map.on("click", handleClick);
    return () => {
      map.off("click", handleClick);
    };
  }, [mapInstance]);

  // Update route lines GeoJSON source & layer
  useEffect(() => {
    const map = mapInstance;
    if (!map || !styleLoaded) return;

    const overviewFeatures = activeVehicles.map((v) => ({
      type: "Feature" as const,
      properties: { id: v.id, selected: v.id === selectedVehicleId },
      geometry: {
        type: "LineString" as const,
        coordinates: v.routePath,
      },
    }));

    const overviewGeoJson = {
      type: "FeatureCollection" as const,
      features: selectedVehicleId ? [] : overviewFeatures,
    };

    const selectedGeoJson = {
      type: "FeatureCollection" as const,
      features: selectedVehicle
        ? [
            {
              type: "Feature" as const,
              properties: { id: selectedVehicle.id },
              geometry: {
                type: "LineString" as const,
                coordinates: selectedVehicle.routePath,
              },
            },
          ]
        : [],
    };

    try {
      const overviewSrc = map.getSource("reui-overview-routes") as
        | MapLibreGL.GeoJSONSource
        | undefined;
      if (overviewSrc) {
        overviewSrc.setData(overviewGeoJson);
      } else {
        map.addSource("reui-overview-routes", {
          type: "geojson",
          data: overviewGeoJson,
        });
        map.addLayer({
          id: "reui-overview-routes-layer",
          type: "line",
          source: "reui-overview-routes",
          layout: {
            "line-cap": "round",
            "line-join": "round",
            visibility: layers.routeLines ? "visible" : "none",
          },
          paint: {
            "line-color": theme === "dark" ? "#71717a" : "#78828f",
            "line-width": 1.8,
            "line-opacity": 0.42,
          },
        });
      }

      const selectedSrc = map.getSource("reui-selected-route") as
        | MapLibreGL.GeoJSONSource
        | undefined;
      if (selectedSrc) {
        selectedSrc.setData(selectedGeoJson);
      } else {
        map.addSource("reui-selected-route", {
          type: "geojson",
          data: selectedGeoJson,
        });
        map.addLayer({
          id: "reui-selected-route-layer",
          type: "line",
          source: "reui-selected-route",
          layout: {
            "line-cap": "round",
            "line-join": "round",
            visibility: layers.routeLines ? "visible" : "none",
          },
          paint: {
            "line-color": theme === "dark" ? "#fafafa" : "#18181b",
            "line-width": 3,
            "line-opacity": 0.95,
          },
        });
      }

      if (map.getLayer("reui-overview-routes-layer")) {
        map.setLayoutProperty(
          "reui-overview-routes-layer",
          "visibility",
          layers.routeLines ? "visible" : "none",
        );
      }
      if (map.getLayer("reui-selected-route-layer")) {
        map.setLayoutProperty(
          "reui-selected-route-layer",
          "visibility",
          layers.routeLines ? "visible" : "none",
        );
      }
    } catch {
      // style may still be transitioning
    }
  }, [
    mapInstance,
    styleLoaded,
    activeVehicles,
    selectedVehicleId,
    selectedVehicle,
    layers.routeLines,
    theme,
  ]);

  // Smooth flyTo when selecting/deselecting a vehicle
  const prevSelectedIdRef = useRef<string | null>(null);
  useEffect(() => {
    const map = mapInstance;
    if (!map) return;
    if (prevSelectedIdRef.current === selectedVehicleId) return;
    prevSelectedIdRef.current = selectedVehicleId;

    const leftPad = panelOpen ? 330 : 40;
    if (selectedVehicle) {
      const pts: [number, number][] = [
        [selectedVehicle.lng, selectedVehicle.lat],
        ...selectedVehicle.stops.map((s): [number, number] => [s.lng, s.lat]),
      ];
      if (selectedVehicle.status === "returning") {
        pts.push(DEPOT_COORDS);
      }
      if (pts.length > 1) {
        let minLng = pts[0][0];
        let maxLng = pts[0][0];
        let minLat = pts[0][1];
        let maxLat = pts[0][1];
        for (const [x, y] of pts) {
          if (x < minLng) minLng = x;
          if (x > maxLng) maxLng = x;
          if (y < minLat) minLat = y;
          if (y > maxLat) maxLat = y;
        }
        map.fitBounds(
          [
            [minLng, minLat],
            [maxLng, maxLat],
          ],
          {
            padding: { top: 64, bottom: 54, left: leftPad, right: 80 },
            maxZoom: 14.3,
            duration: 750,
            essential: true,
          },
        );
      } else {
        map.flyTo({
          center: [selectedVehicle.lng, selectedVehicle.lat],
          zoom: 13.8,
          padding: { left: leftPad, top: 0, right: 0, bottom: 0 },
          duration: 750,
          essential: true,
        });
      }
    } else {
      map.flyTo({
        center: SEATTLE_CENTER,
        zoom: SEATTLE_DEFAULT_ZOOM,
        padding: { left: panelOpen ? 120 : 0, top: 0, right: 0, bottom: 0 },
        duration: 700,
        essential: true,
      });
    }
  }, [mapInstance, selectedVehicleId, selectedVehicle, panelOpen]);

  // External triggers: fitFleet & focusDepot
  const fitFleet = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    map.flyTo({
      center: SEATTLE_CENTER,
      zoom: SEATTLE_DEFAULT_ZOOM,
      padding: { left: panelOpen ? 120 : 0, top: 0, right: 0, bottom: 0 },
      duration: 650,
      essential: true,
    });
  }, [panelOpen]);

  useEffect(() => {
    if (fitFleetTrigger > 0) fitFleet();
  }, [fitFleetTrigger, fitFleet]);

  useEffect(() => {
    if (focusDepotTrigger > 0 && mapRef.current) {
      mapRef.current.flyTo({
        center: DEPOT_COORDS,
        zoom: 13.5,
        padding: { left: panelOpen ? 240 : 0, top: 0, right: 0, bottom: 0 },
        duration: 700,
        essential: true,
      });
    }
  }, [focusDepotTrigger, panelOpen]);

  const scaleLabel = useMemo(() => {
    if (zoomLevel >= 14.5) return "500 ft";
    if (zoomLevel >= 13.2) return "1000 ft";
    if (zoomLevel >= 12) return "0.5 mi";
    return "1 mi";
  }, [zoomLevel]);

  // All stops for Stop dots layer when enabled (excluding selected vehicle's stops which render as full badges)
  const backgroundStopDots = useMemo(() => {
    if (!layers.stopDots) return [];
    const list: DeliveryStop[] = [];
    for (const v of activeVehicles) {
      if (v.id === selectedVehicleId) continue;
      for (const s of v.stops) list.push(s);
    }
    return list;
  }, [layers.stopDots, activeVehicles, selectedVehicleId]);

  const visibleVehicles = useMemo(() => {
    if (selectedVehicle) return [selectedVehicle];
    return activeVehicles;
  }, [activeVehicles, selectedVehicle]);

  return (
    <div
      className={cn(
        "relative h-full w-full overflow-hidden bg-[#cfd5dc] dark:bg-zinc-900",
        placingDelivery && "cursor-crosshair",
      )}
    >
      <div ref={containerRef} className="h-full w-full" />

      {/* Placement Mode Floating Pill */}
      {placingDelivery && (
        <div className="absolute top-3 left-1/2 z-20 -translate-x-1/2 flex items-center gap-2 rounded-full border border-amber-300/90 bg-background/95 py-1.5 pl-3.5 pr-1.5 shadow-lg backdrop-blur-md dark:border-amber-500/40">
          <MapPin className="size-3.5 text-amber-600 dark:text-amber-400" />
          <span className="text-xs font-medium text-foreground whitespace-nowrap">
            Click the map to place the delivery.
          </span>
          <button
            type="button"
            onClick={onCancelPlaceDelivery}
            className="rounded-full border bg-background px-2.5 py-0.5 text-xs font-medium text-foreground hover:bg-muted transition-colors"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Top-Right Map Controls Stack */}
      <div className="absolute top-3 right-3 z-20 flex flex-col items-end gap-1.5">
        <div className="flex flex-col overflow-hidden rounded-lg border bg-background/95 shadow-sm backdrop-blur-xs divide-y">
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => mapRef.current?.zoomIn({ duration: 250 })}
            className="flex size-8 items-center justify-center text-foreground hover:bg-muted transition-colors"
          >
            <Plus className="size-3.5" />
          </button>
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => mapRef.current?.zoomOut({ duration: 250 })}
            className="flex size-8 items-center justify-center text-foreground hover:bg-muted transition-colors"
          >
            <Minus className="size-3.5" />
          </button>
        </div>

        <button
          type="button"
          aria-label="Fit fleet on map"
          title="Fit fleet on map"
          onClick={fitFleet}
          className="flex size-8 items-center justify-center rounded-lg border bg-background/95 text-foreground shadow-sm backdrop-blur-xs hover:bg-muted transition-colors"
        >
          <LocateFixed className="size-3.5" />
        </button>

        <div className="relative">
          <button
            type="button"
            aria-label="Map layers"
            title="Map layers"
            onClick={() => setLayersOpen((o) => !o)}
            className={cn(
              "flex size-8 items-center justify-center rounded-lg border bg-background/95 text-foreground shadow-sm backdrop-blur-xs hover:bg-muted transition-colors",
              layersOpen && "bg-muted ring-1 ring-ring",
            )}
          >
            <Layers className="size-3.5" />
          </button>

          {/* Layers Popover (matches screenshot 14-layers.png) */}
          {layersOpen && (
            <div className="absolute top-0 right-10 z-30 w-[238px] rounded-xl border bg-background/98 p-3.5 shadow-xl backdrop-blur-md">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold text-foreground">
                  Layers
                </span>
                <button
                  type="button"
                  onClick={() => setLayersOpen(false)}
                  className="text-muted-foreground hover:text-foreground rounded p-0.5"
                  aria-label="Close layers"
                >
                  <X className="size-3.5" />
                </button>
              </div>

              <div className="space-y-2.5">
                <label className="flex items-center justify-between text-xs text-foreground cursor-pointer">
                  <span>Route lines</span>
                  <Switch
                    checked={layers.routeLines}
                    onCheckedChange={(checked) =>
                      onLayersChange({ ...layers, routeLines: checked })
                    }
                  />
                </label>
                <label className="flex items-center justify-between text-xs text-foreground cursor-pointer">
                  <span>Stop dots</span>
                  <Switch
                    checked={layers.stopDots}
                    onCheckedChange={(checked) =>
                      onLayersChange({ ...layers, stopDots: checked })
                    }
                  />
                </label>
                <label className="flex items-center justify-between text-xs text-foreground cursor-pointer">
                  <span>Van labels</span>
                  <Switch
                    checked={layers.vanLabels}
                    onCheckedChange={(checked) =>
                      onLayersChange({ ...layers, vanLabels: checked })
                    }
                  />
                </label>
              </div>

              <div className="my-3 border-t" />

              <div className="space-y-2.5">
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground mb-1.5">
                    Vans
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-foreground">
                      <Navigation className="size-2.5" /> On route
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/12 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                      <RotateCcw className="size-2.5" /> Returning
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-red-500/12 px-1.5 py-0.5 text-[10px] font-medium text-red-700 dark:text-red-400">
                      <AlertTriangle className="size-2.5" /> Breakdown
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-medium text-muted-foreground mb-1.5">
                    Stops
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-foreground">
                      <Navigation className="size-2.5" /> Next
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-400">
                      <Clock className="size-2.5" /> At risk
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md border border-dashed px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                      Queued
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/12 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="size-2.5" /> Delivered
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-red-500/12 px-1.5 py-0.5 text-[10px] font-medium text-red-700 dark:text-red-400">
                      <XCircle className="size-2.5" /> Failed
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom-Right Scale Bar + Attribution */}
      <div className="pointer-events-none absolute right-3 bottom-2.5 z-10 flex flex-col items-end gap-1">
        <div className="flex items-end">
          <div className="border-x border-b border-zinc-700/80 dark:border-zinc-300/80 bg-background/75 px-2 py-0.5 text-[10px] font-medium text-foreground tabular-nums min-w-[66px]">
            {scaleLabel}
          </div>
        </div>
        <div className="rounded-full bg-background/80 px-2 py-0.5 text-[9.5px] text-muted-foreground backdrop-blur-xs">
          OpenFreeMap © OpenMapTiles · OpenStreetMap
        </div>
      </div>

      {/* Map Markers via Portals */}
      {mapInstance && mapLib && (
        <>
          {/* SoDo Depot Hub Marker */}
          {(!selectedVehicle || selectedVehicle.status === "returning") && (
            <DomMarker
              map={mapInstance}
              mapLib={mapLib}
              lng={DEPOT_COORDS[0]}
              lat={DEPOT_COORDS[1]}
              zIndex={4}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDepotClick();
                }}
                className="group flex flex-col items-center cursor-pointer focus:outline-none"
                title="View parked vehicles at Seattle Depot"
              >
                <div className="flex size-8 items-center justify-center rounded-full bg-zinc-900 text-white shadow-md ring-2 ring-white transition-transform group-hover:scale-105 dark:bg-zinc-100 dark:text-zinc-900 dark:ring-zinc-800">
                  <Building2 className="size-4" />
                </div>
                <span className="mt-1 rounded-md bg-background/92 px-1.5 py-0.5 text-[10.5px] font-semibold leading-none text-foreground shadow-xs whitespace-nowrap">
                  {parkedCount} parked
                </span>
              </button>
            </DomMarker>
          )}

          {/* Optional Background Stop Dots */}
          {backgroundStopDots.map((stop) => (
            <DomMarker
              key={stop.id}
              map={mapInstance}
              mapLib={mapLib}
              lng={stop.lng}
              lat={stop.lat}
              zIndex={2}
            >
              <span
                className={cn(
                  "block size-2.5 rounded-full border border-white shadow-xs",
                  stop.status === "delivered" && "bg-emerald-500",
                  stop.status === "failed" && "bg-red-500",
                  stop.status === "at_risk" && "bg-amber-500",
                  stop.status === "next" && "bg-zinc-900 dark:bg-zinc-100",
                  stop.status === "queued" && "bg-violet-500",
                )}
              />
            </DomMarker>
          ))}

          {/* Selected Vehicle Route Stops */}
          {selectedVehicle &&
            selectedVehicle.stops.map((stop, idx) => {
              const isSelectedStop = selectedStopIndex === idx;
              return (
                <DomMarker
                  key={stop.id}
                  map={mapInstance}
                  mapLib={mapLib}
                  lng={stop.lng}
                  lat={stop.lat}
                  zIndex={isSelectedStop ? 9 : 6}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectStopIndex(idx);
                    }}
                    title={`Stop ${stop.index}: ${stop.customer} (${stop.merchant})`}
                    className={cn(
                      "flex items-center justify-center rounded-full shadow-sm transition-transform hover:scale-110 cursor-pointer",
                      stop.status === "delivered" &&
                        "size-5.5 bg-emerald-50 border border-emerald-500 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400",
                      stop.status === "failed" &&
                        "size-5.5 bg-red-50 border border-red-500 text-red-600 dark:bg-red-950 dark:text-red-400",
                      (stop.status === "next" ||
                        stop.status === "at_risk" ||
                        stop.status === "queued") &&
                        (isSelectedStop || stop.status === "next"
                          ? "size-6 bg-zinc-900 text-white border-2 border-white text-[11px] font-bold dark:bg-zinc-100 dark:text-zinc-900"
                          : stop.status === "at_risk"
                            ? "size-6 bg-amber-50 text-amber-800 border border-amber-400 text-[11px] font-semibold dark:bg-amber-950 dark:text-amber-300"
                            : "size-6 bg-background text-foreground border border-border text-[11px] font-semibold"),
                      isSelectedStop && "ring-4 ring-zinc-900/20 scale-110",
                    )}
                  >
                    {stop.status === "delivered" ? (
                      <Check className="size-3 stroke-[2.6]" />
                    ) : stop.status === "failed" ? (
                      <X className="size-3 stroke-[2.6]" />
                    ) : (
                      stop.index
                    )}
                  </button>
                </DomMarker>
              );
            })}

          {/* Vehicle Pill Markers */}
          {visibleVehicles.map((v) => {
            const isSelected = v.id === selectedVehicleId;
            const ringStyle =
              v.alertSeverity === "critical" || v.status === "breakdown"
                ? "border-red-300 ring-[4.5px] ring-red-400/35 dark:border-red-500/70 dark:ring-red-500/30"
                : v.alertSeverity === "warning"
                  ? "border-amber-300 ring-[4.5px] ring-amber-300/40 dark:border-amber-500/70 dark:ring-amber-500/25"
                  : v.status === "returning"
                    ? "border-emerald-300 ring-[4.5px] ring-emerald-300/40 dark:border-emerald-500/70 dark:ring-emerald-500/25"
                    : "border-zinc-300 ring-[4.5px] ring-zinc-300/40 dark:border-zinc-600 dark:ring-zinc-500/25";

            return (
              <DomMarker
                key={v.id}
                map={mapInstance}
                mapLib={mapLib}
                lng={v.lng}
                lat={v.lat}
                zIndex={isSelected ? 12 : v.alertSeverity === "critical" ? 10 : 8}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectVehicle(v.id);
                  }}
                  aria-label={`${v.id} ${v.area}`}
                  className={cn(
                    "relative inline-flex items-center gap-1 rounded-full border bg-white/95 px-2 py-1 shadow-md transition-transform hover:scale-105 cursor-pointer dark:bg-zinc-900/95",
                    ringStyle,
                    isSelected && "scale-105 shadow-lg",
                  )}
                >
                  {v.alertSeverity === "critical" && (
                    <span className="reui-fleet-dispatch-marker-pulse pointer-events-none absolute -inset-1 rounded-full border border-red-400/60" />
                  )}
                  <VanIcon type={v.type} className="h-3.5 w-[18px] shrink-0" />
                  {layers.vanLabels && (
                    <span className="text-[11px] font-semibold tracking-tight text-zinc-900 tabular-nums dark:text-zinc-100">
                      {v.id}
                    </span>
                  )}
                </button>
              </DomMarker>
            );
          })}
        </>
      )}
    </div>
  );
}
