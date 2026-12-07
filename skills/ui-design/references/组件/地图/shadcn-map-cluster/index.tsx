// 来源：https://github.com/tonghohin/shadcn-map（tonghohin/shadcn-map，MIT License）
// 移植说明：按调研说明裁剪未用的 maplibre-gl-leaflet 与 leaflet-draw，保留纯 Leaflet + leaflet.markercluster 自定义聚合圆、Photon 免费地名自动补全搜索、MapLayersControl 图层切换及缩放/定位/全屏控件；移除 next-themes 改为监听 html.dark；Photon 离线时自动回退本地常见地标匹配。

import { useEffect, useState } from "react";
import type { LatLngExpression } from "leaflet";
import { MapPinIcon } from "lucide-react";
import { useMap } from "react-leaflet";
import { Button } from "@/ui/button";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  Map,
  MapFullscreenControl,
  MapLayers,
  MapLayersControl,
  MapLocateControl,
  MapMarker,
  MapMarkerClusterGroup,
  MapPopup,
  MapSearchControl,
  MapTileLayer,
  MapTooltip,
  MapZoomControl,
} from "./map";
import { FALLBACK_PLACES, type PlaceFeature } from "./place-autocomplete";
import "./shadcn-map-cluster.css";

const VARIANTS = [
  { key: "cluster", label: "自定义聚合圆与图层" },
  { key: "search", label: "Photon 地名搜索" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

const TORONTO_COORDINATES: LatLngExpression = [43.6532, -79.3832];

const CLUSTER_POINTS: Array<{
  name: string;
  district: string;
  position: LatLngExpression;
}> = [
  { name: "Yorkville Tech Hub", district: "Yorkville", position: [43.6632, -79.3732] },
  { name: "Bloor Innovation Lab", district: "Church-Wellesley", position: [43.6652, -79.3752] },
  { name: "Carlton Co-Work", district: "Garden District", position: [43.6612, -79.3712] },
  { name: "King West AI Studio", district: "Entertainment District", position: [43.6432, -79.3932] },
  { name: "Spadina Research Loft", district: "Fashion District", position: [43.6412, -79.3952] },
  { name: "Queen West Foundry", district: "Queen West", position: [43.6452, -79.3912] },
  { name: "Annex Makerspace", district: "The Annex", position: [43.6732, -79.4032] },
  { name: "Dupont Robotics Lab", district: "Seaton Village", position: [43.6752, -79.4052] },
  { name: "St. George AI Hall", district: "University", position: [43.6712, -79.4012] },
  { name: "Casa Loma Summit", district: "Midtown", position: [43.6772, -79.4072] },
  { name: "Distillery Venue A", district: "Distillery", position: [43.6332, -79.3632] },
  { name: "Harbourfront East", district: "Waterfront", position: [43.6312, -79.3612] },
  { name: "Nathan Phillips Hub", district: "Downtown Core", position: [43.6532, -79.3832] },
  { name: "Dundas Square Lab", district: "Downtown Core", position: [43.6582, -79.3882] },
  { name: "Financial District Tower", district: "Financial", position: [43.6482, -79.3782] },
];

function ClusterView() {
  return (
    <Map center={TORONTO_COORDINATES} zoom={12}>
      <MapLayers defaultTileLayer="OpenStreetMap">
        <MapTileLayer
          name="OpenStreetMap"
          rasterUrl="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          darkRasterUrl="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
          rasterAttribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        <MapTileLayer
          name="Esri Street"
          rasterUrl="https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"
          darkRasterUrl="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
          rasterAttribution='Tiles &copy; <a href="https://www.esri.com/">Esri</a>'
        />
        <MapTileLayer
          name="Esri Light Gray"
          rasterUrl="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}"
          darkRasterUrl="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
          rasterAttribution='Tiles &copy; <a href="https://www.esri.com/">Esri</a>'
        />
        <MapLayersControl position="top-2 right-2" />
      </MapLayers>

      <MapZoomControl position="top-2 left-2" />
      <MapFullscreenControl position="top-12 right-2" />
      <MapLocateControl position="right-2 bottom-8" />

      <MapMarkerClusterGroup
        showCoverageOnHover={false}
        icon={(markerCount) => (
          <div className="bg-popover text-popover-foreground flex size-10 items-center justify-center rounded-full border text-sm font-semibold shadow-md">
            {markerCount}
          </div>
        )}
      >
        {CLUSTER_POINTS.map((point) => (
          <MapMarker key={point.name} position={point.position}>
            <MapTooltip>{point.name}</MapTooltip>
            <MapPopup>
              <div className="min-w-[180px] p-3">
                <p className="text-sm font-semibold text-foreground">
                  {point.name}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {point.district}, Toronto
                </p>
              </div>
            </MapPopup>
          </MapMarker>
        ))}
      </MapMarkerClusterGroup>
    </Map>
  );
}

function SearchControlInner() {
  const map = useMap();
  const [selectedPlace, setSelectedPlace] = useState<{
    name: string;
    position: LatLngExpression;
  } | null>({
    name: "CN Tower, Toronto",
    position: [43.6426, -79.3871],
  });

  useEffect(() => {
    if (!selectedPlace) return;
    map.flyTo(selectedPlace.position, 13, { duration: 0.8 });
  }, [map, selectedPlace]);

  const handleSelectFeature = (feature: PlaceFeature) => {
    const [lng, lat] = feature.geometry.coordinates;
    setSelectedPlace({
      name:
        feature.properties.name ||
        feature.properties.city ||
        feature.properties.street ||
        "Selected Place",
      position: [lat, lng],
    });
  };

  return (
    <>
      <MapSearchControl
        position="top-2 left-2"
        onPlaceSelect={handleSelectFeature}
      />
      <MapZoomControl position="top-2 right-2" />

      <div className="absolute bottom-3 left-3 z-[1000] flex flex-wrap gap-1.5">
        {FALLBACK_PLACES.slice(0, 5).map((place) => (
          <Button
            key={place.properties.osm_id}
            type="button"
            size="sm"
            variant="secondary"
            className="bg-background/90 h-7 border px-2.5 text-xs shadow-xs backdrop-blur"
            onClick={() => handleSelectFeature(place)}
          >
            {place.properties.name}
          </Button>
        ))}
      </div>

      {selectedPlace && (
        <MapMarker
          position={selectedPlace.position}
          icon={
            <div className="flex size-7 items-center justify-center rounded-full border-2 border-white bg-primary text-primary-foreground shadow-md">
              <MapPinIcon className="size-4" />
            </div>
          }
          iconAnchor={[14, 14]}
        >
          <MapPopup>
            <div className="p-3 text-xs">
              <p className="font-semibold text-foreground">
                {selectedPlace.name}
              </p>
            </div>
          </MapPopup>
        </MapMarker>
      )}
    </>
  );
}

function SearchView() {
  return (
    <Map center={TORONTO_COORDINATES} zoom={12}>
      <MapTileLayer />
      <SearchControlInner />
    </Map>
  );
}

export default function ShadcnMapClusterDemo() {
  const [variant, setVariant] = useState<VariantKey>("cluster");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={setVariant}
          ariaLabel="shadcn-map 演示模式"
        />
        <span className="text-muted-foreground text-xs">
          点击聚合圆展开标记 · 右上角切换底图图层 · 支持地名自动补全搜索
        </span>
      </div>

      <div className="shadcn-map-cluster-root relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        {variant === "cluster" ? <ClusterView /> : <SearchView />}
      </div>
    </div>
  );
}
