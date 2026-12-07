// 来源：https://mapcn.dev/docs/clusters（AnmolSaini16/mapcn，MIT License）
// 移植说明：复用 mapcn MapClusterLayer；默认加载官方 earthquakes.geojson 并在离线/请求失败时自动回退本地聚类数据；增加重置视角按钮方便反复测试聚散展开。

import { useEffect, useMemo, useRef, useState } from "react";
import type * as GeoJSON from "geojson";
import { RotateCcw } from "lucide-react";
import { Button } from "@/ui/button";
import {
  Map,
  MapClusterLayer,
  MapControls,
  MapPopup,
  type MapRef,
} from "../mapcn-core-markers/map";
import {
  buildFallbackEarthquakes,
  type EarthquakeProperties,
} from "./earthquakes-fallback";
import "./mapcn-cluster-layer.css";

const EARTHQUAKES_URL =
  "https://maplibre.org/maplibre-gl-js/docs/assets/earthquakes.geojson";
const INITIAL_CENTER: [number, number] = [-103.59, 40.66];
const INITIAL_ZOOM = 3.4;

export default function MapcnClusterLayerDemo() {
  const mapRef = useRef<MapRef>(null);
  const fallbackData = useMemo(() => buildFallbackEarthquakes(), []);
  const [geoData, setGeoData] = useState<
    GeoJSON.FeatureCollection<GeoJSON.Point, EarthquakeProperties>
  >(fallbackData);
  const [usingRemote, setUsingRemote] = useState(false);

  const [selectedPoint, setSelectedPoint] = useState<{
    coordinates: [number, number];
    properties: EarthquakeProperties;
  } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(EARTHQUAKES_URL, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(
        (
          data: GeoJSON.FeatureCollection<GeoJSON.Point, EarthquakeProperties>,
        ) => {
          if (data?.type === "FeatureCollection" && Array.isArray(data.features)) {
            setGeoData(data);
            setUsingRemote(true);
          }
        },
      )
      .catch(() => {
        // Keep local fallback GeoJSON silently when remote asset is unavailable
      });

    return () => controller.abort();
  }, []);

  const handleResetView = () => {
    setSelectedPoint(null);
    mapRef.current?.flyTo({
      center: INITIAL_CENTER,
      zoom: INITIAL_ZOOM,
      duration: 800,
    });
  };

  return (
    <div className="mapcn-cluster-layer-root relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <Map
        ref={mapRef}
        center={INITIAL_CENTER}
        zoom={INITIAL_ZOOM}
        fadeDuration={0}
      >
        <MapClusterLayer<EarthquakeProperties>
          data={geoData}
          clusterRadius={50}
          clusterMaxZoom={14}
          onPointClick={(feature, coordinates) => {
            setSelectedPoint({
              coordinates,
              properties: feature.properties,
            });
          }}
        />

        {selectedPoint && (
          <MapPopup
            key={`${selectedPoint.coordinates[0]}-${selectedPoint.coordinates[1]}`}
            longitude={selectedPoint.coordinates[0]}
            latitude={selectedPoint.coordinates[1]}
            onClose={() => setSelectedPoint(null)}
            closeOnClick={false}
            focusAfterOpen={false}
            closeButton
            className="w-44"
          >
            <div className="space-y-1 pr-4 text-[13px]">
              <p className="text-muted-foreground">
                Magnitude:{" "}
                <span className="text-foreground font-medium">
                  {selectedPoint.properties.mag}
                </span>
              </p>
              <p className="text-muted-foreground">
                Tsunami:{" "}
                <span className="text-foreground">
                  {selectedPoint.properties?.tsunami === 1 ? "Yes" : "No"}
                </span>
              </p>
              {selectedPoint.properties?.place && (
                <p className="text-muted-foreground line-clamp-2 text-xs">
                  {selectedPoint.properties.place}
                </p>
              )}
            </div>
          </MapPopup>
        )}

        <MapControls showZoom showCompass />
      </Map>

      <div className="absolute top-3 left-3 z-10 flex items-center gap-2">
        <div className="bg-background/90 flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs shadow-xs backdrop-blur">
          <span className="inline-block size-2 rounded-full bg-blue-500" />
          <span className="font-medium">
            {geoData.features.length.toLocaleString()} points
          </span>
          <span className="text-muted-foreground">
            ({usingRemote ? "USGS Earthquakes" : "Local Sample"})
          </span>
        </div>
        <Button
          size="sm"
          variant="secondary"
          className="bg-background/90 h-7 border px-2.5 text-xs shadow-xs backdrop-blur"
          onClick={handleResetView}
        >
          <RotateCcw className="size-3.5" />
          重置视角
        </Button>
      </div>
    </div>
  );
}
