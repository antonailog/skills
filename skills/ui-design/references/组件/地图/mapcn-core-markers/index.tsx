// 来源：https://mapcn.dev/docs（AnmolSaini16/mapcn，MIT License）
// 移植说明：整合官方 5 个核心示例（Markers / Rich Popups / Routes / Controls / Controlled & FlyTo），用 VariantTabs 切换，移除 next/image 改为原生 img，按布局类模块放入 h-[560px] 迷你应用框。

import { useRef, useState } from "react";
import { Clock, ExternalLink, Navigation, Star } from "lucide-react";
import { Button } from "@/ui/button";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  Map,
  MapControls,
  MapMarker,
  MapRoute,
  MarkerContent,
  MarkerLabel,
  MarkerPopup,
  MarkerTooltip,
  type MapRef,
  type MapViewport,
} from "./map";
import "./mapcn-core-markers.css";

const VARIANTS = [
  { key: "markers", label: "标记与提示" },
  { key: "popups", label: "富内容弹窗" },
  { key: "route", label: "路线轨迹" },
  { key: "controls", label: "地图控件" },
  { key: "controlled", label: "受控视口与飞转" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

const markerLocations = [
  { id: 1, name: "Empire State Building", lng: -73.9857, lat: 40.7484 },
  { id: 2, name: "Central Park", lng: -73.9654, lat: 40.7829 },
  { id: 3, name: "Times Square", lng: -73.9855, lat: 40.758 },
];

const popupPlaces = [
  {
    id: 1,
    name: "The Metropolitan Museum of Art",
    label: "Museum",
    category: "Museum",
    rating: 4.8,
    reviews: 12453,
    hours: "10:00 AM - 5:00 PM",
    image:
      "https://images.unsplash.com/photo-1575223970966-76ae61ee7838?w=300&h=200&fit=crop",
    lng: -73.9632,
    lat: 40.7794,
  },
  {
    id: 2,
    name: "Brooklyn Bridge",
    label: "Landmark",
    category: "Landmark",
    rating: 4.9,
    reviews: 8234,
    hours: "Open 24 hours",
    image:
      "https://images.unsplash.com/photo-1496588152823-86ff7695e68f?w=300&h=200&fit=crop",
    lng: -73.9969,
    lat: 40.7061,
  },
  {
    id: 3,
    name: "Grand Central Terminal",
    label: "Transit",
    category: "Transit",
    rating: 4.7,
    reviews: 5621,
    hours: "5:15 AM - 2:00 AM",
    image:
      "https://images.unsplash.com/photo-1534430480872-3498386e7856?w=300&h=200&fit=crop",
    lng: -73.9772,
    lat: 40.7527,
  },
];

const routeCoordinates: [number, number][] = [
  [-74.006, 40.7128],
  [-73.9857, 40.7484],
  [-73.9772, 40.7527],
  [-73.9654, 40.7829],
];

const routeStops = [
  { name: "City Hall", lng: -74.006, lat: 40.7128 },
  { name: "Empire State Building", lng: -73.9857, lat: 40.7484 },
  { name: "Grand Central Terminal", lng: -73.9772, lat: 40.7527 },
  { name: "Central Park", lng: -73.9654, lat: 40.7829 },
];

const FLY_CITIES = [
  { name: "New York", center: [-74.006, 40.7128] as [number, number], zoom: 11, pitch: 0, bearing: 0 },
  { name: "San Francisco", center: [-122.4194, 37.7749] as [number, number], zoom: 12, pitch: 45, bearing: -20 },
  { name: "Paris", center: [2.3522, 48.8566] as [number, number], zoom: 12, pitch: 30, bearing: 15 },
  { name: "Tokyo", center: [139.6917, 35.6895] as [number, number], zoom: 11.5, pitch: 40, bearing: 0 },
];

function MarkersView() {
  return (
    <Map center={[-73.98, 40.76]} zoom={12}>
      <MapControls showZoom />
      {markerLocations.map((location) => (
        <MapMarker
          key={location.id}
          longitude={location.lng}
          latitude={location.lat}
        >
          <MarkerContent>
            <div className="bg-primary size-4 rounded-full border-2 border-white shadow-lg" />
          </MarkerContent>
          <MarkerTooltip>{location.name}</MarkerTooltip>
          <MarkerPopup closeButton>
            <div className="space-y-1">
              <p className="text-foreground font-medium">{location.name}</p>
              <p className="text-muted-foreground text-xs tabular-nums">
                {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
              </p>
            </div>
          </MarkerPopup>
        </MapMarker>
      ))}
    </Map>
  );
}

function PopupsView() {
  return (
    <Map center={[-73.98, 40.74]} zoom={11}>
      <MapControls showZoom />
      {popupPlaces.map((place) => (
        <MapMarker key={place.id} longitude={place.lng} latitude={place.lat}>
          <MarkerContent>
            <div className="size-5 cursor-pointer rounded-full border-2 border-white bg-rose-500 shadow-lg transition-transform hover:scale-110" />
            <MarkerLabel position="bottom">{place.label}</MarkerLabel>
          </MarkerContent>
          <MarkerPopup className="w-62 p-0" closeButton>
            <div className="relative h-32 overflow-hidden rounded-t-md bg-muted">
              <img
                src={place.image}
                alt={place.name}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="space-y-2 p-3">
              <div>
                <p className="text-muted-foreground pb-0.5 text-[11px] font-medium tracking-wide uppercase">
                  {place.category}
                </p>
                <h3 className="text-foreground leading-tight font-semibold">
                  {place.name}
                </h3>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <div className="flex items-center gap-1">
                  <Star className="size-3.5 fill-amber-400 text-amber-400" />
                  <span className="font-medium">{place.rating}</span>
                  <span className="text-muted-foreground">
                    ({place.reviews.toLocaleString()})
                  </span>
                </div>
              </div>
              <div className="text-muted-foreground flex items-center gap-1.5 text-sm">
                <Clock className="size-3.5" />
                <span>{place.hours}</span>
              </div>
              <div className="flex gap-2 pt-1">
                <Button size="sm" className="flex-1">
                  <Navigation className="size-3.5" />
                  Directions
                </Button>
                <Button size="icon-sm" variant="outline" aria-label="Open link">
                  <ExternalLink className="size-3.5" />
                </Button>
              </div>
            </div>
          </MarkerPopup>
        </MapMarker>
      ))}
    </Map>
  );
}

function RouteView() {
  return (
    <Map center={[-73.98, 40.75]} zoom={11.5}>
      <MapControls showZoom />
      <MapRoute
        coordinates={routeCoordinates}
        color="#3b82f6"
        width={4}
        opacity={0.8}
      />
      {routeStops.map((stop, index) => (
        <MapMarker key={stop.name} longitude={stop.lng} latitude={stop.lat}>
          <MarkerContent>
            <div className="flex size-5 items-center justify-center rounded-full border-2 border-white bg-blue-500 text-xs font-semibold text-white shadow-lg">
              {index + 1}
            </div>
          </MarkerContent>
          <MarkerTooltip>{stop.name}</MarkerTooltip>
        </MapMarker>
      ))}
    </Map>
  );
}

function ControlsView() {
  return (
    <Map center={[2.3522, 48.8566]} zoom={11}>
      <MapControls
        position="top-right"
        showZoom
        showCompass
        showLocate
        showFullscreen
      />
    </Map>
  );
}

function ControlledView() {
  const mapRef = useRef<MapRef>(null);
  const [viewport, setViewport] = useState<MapViewport>({
    center: [-74.006, 40.7128],
    zoom: 7,
    bearing: 0,
    pitch: 0,
  });

  const handleFlyTo = (city: (typeof FLY_CITIES)[number]) => {
    mapRef.current?.flyTo({
      center: city.center,
      zoom: city.zoom,
      pitch: city.pitch,
      bearing: city.bearing,
      duration: 1200,
      essential: true,
    });
  };

  return (
    <div className="relative h-full w-full">
      <Map ref={mapRef} viewport={viewport} onViewportChange={setViewport}>
        <MapControls showZoom showCompass />
      </Map>
      <div className="bg-background/85 absolute top-3 left-3 z-10 flex flex-wrap gap-x-3 gap-y-1 rounded-md border px-2.5 py-1.5 font-mono text-xs shadow-xs backdrop-blur">
        <span>
          <span className="text-muted-foreground">lng:</span>{" "}
          {viewport.center[0].toFixed(3)}
        </span>
        <span>
          <span className="text-muted-foreground">lat:</span>{" "}
          {viewport.center[1].toFixed(3)}
        </span>
        <span>
          <span className="text-muted-foreground">zoom:</span>{" "}
          {viewport.zoom.toFixed(1)}
        </span>
        <span>
          <span className="text-muted-foreground">bearing:</span>{" "}
          {viewport.bearing.toFixed(1)}°
        </span>
        <span>
          <span className="text-muted-foreground">pitch:</span>{" "}
          {viewport.pitch.toFixed(1)}°
        </span>
      </div>
      <div className="absolute bottom-3 left-3 z-10 flex flex-wrap gap-1.5">
        {FLY_CITIES.map((city) => (
          <Button
            key={city.name}
            size="sm"
            variant="secondary"
            className="bg-background/90 border shadow-xs backdrop-blur"
            onClick={() => handleFlyTo(city)}
          >
            Fly to {city.name}
          </Button>
        ))}
      </div>
    </div>
  );
}

export default function MapcnCoreMarkersDemo() {
  const [variant, setVariant] = useState<VariantKey>("markers");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={setVariant}
          ariaLabel="mapcn 核心模式"
        />
        <span className="text-muted-foreground text-xs">
          点击标记查看弹窗 · 悬浮看提示 · 滚轮/按钮缩放
        </span>
      </div>

      <div className="mapcn-core-markers-root relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        {variant === "markers" && <MarkersView />}
        {variant === "popups" && <PopupsView />}
        {variant === "route" && <RouteView />}
        {variant === "controls" && <ControlsView />}
        {variant === "controlled" && <ControlledView />}
      </div>
    </div>
  );
}
