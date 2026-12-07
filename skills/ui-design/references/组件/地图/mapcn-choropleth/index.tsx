// 来源: https://mapcn.dev/blocks/choropleth (https://raw.githubusercontent.com/AnmolSaini16/mapcn/main/public/r/choropleth.json) | 许可证: MIT (AnmolSaini16/mapcn)
// 移植调整: 移除 next-themes 改为监听 html.dark，将 h-screen 改为 560px 迷你应用框，MapLibre worker 改为 Vite 本地 ?url 资源，CSS 规则与图例渐变变量加 mapcn-choropleth 前缀隔离。

import { useMemo, useState, type CSSProperties } from "react";
import type * as GeoJSON from "geojson";

import {
  Map,
  MapControls,
  MapGeoJSON,
  MapPopup,
  useResolvedTheme,
} from "./map";
import {
  mapConfig,
  useWorldData,
  visitorsByCountry,
  type Theme,
} from "./data";
import "./map.css";

function buildFillColor(theme: Theme): unknown[] {
  const { base, ramp, hover } = mapConfig.colors[theme];
  const [s0, s1, s2, s3, s4] = mapConfig.scaleStops;
  const ramped = [
    "interpolate",
    ["linear"],
    ["coalesce", ["get", "visitors"], 0],
    s0,
    base,
    s1,
    ramp[0],
    s2,
    ramp[1],
    s3,
    ramp[2],
    s4,
    ramp[3],
  ];
  return [
    "case",
    [
      "all",
      ["boolean", ["feature-state", "hover"], false],
      [">", ["coalesce", ["get", "visitors"], 0], 0],
    ],
    hover,
    ramped,
  ];
}

const legendGradientStyle = {
  "--mapcn-choropleth-ramp-light": `linear-gradient(to right, ${mapConfig.colors.light.ramp.join(", ")})`,
  "--mapcn-choropleth-ramp-dark": `linear-gradient(to right, ${mapConfig.colors.dark.ramp.join(", ")})`,
} as CSSProperties;

interface HoverInfo {
  name: string;
  visitors: number;
  lng: number;
  lat: number;
}

interface CountryProperties {
  NAME_LONG: string;
  visitors: number;
}

type CountryFeatureCollection = GeoJSON.FeatureCollection<
  GeoJSON.Geometry,
  CountryProperties
>;

export default function MapcnChoroplethDemo() {
  const theme = useResolvedTheme();
  const [hover, setHover] = useState<HoverInfo | null>(null);
  const { data: world, error } = useWorldData();

  const countries = useMemo<CountryFeatureCollection | null>(() => {
    if (!world) return null;
    return {
      type: "FeatureCollection",
      features: world.features.map((f) => ({
        ...f,
        properties: {
          NAME_LONG: f.properties.NAME_LONG,
          visitors: visitorsByCountry[f.properties.NAME_LONG] ?? 0,
        },
      })),
    };
  }, [world]);

  const fillPaint = useMemo(
    () => ({
      "fill-color": buildFillColor(theme) as never,
      "fill-opacity": 0.92,
    }),
    [theme],
  );

  return (
    <div className="mapcn-choropleth-root relative h-[560px] w-full overflow-hidden rounded-xl border bg-card">
      <Map
        blank
        center={mapConfig.view.center}
        zoom={mapConfig.view.zoom}
        minZoom={mapConfig.view.minZoom}
        maxZoom={mapConfig.view.maxZoom}
        scrollZoom={false}
        dragRotate={false}
        pitchWithRotate={false}
        loading={!countries && !error}
      >
        {countries && (
          <MapGeoJSON<CountryProperties>
            data={countries}
            promoteId="NAME_LONG"
            fillPaint={fillPaint}
            interactive
            onHover={(e) => {
              const visitors = e?.feature.properties.visitors ?? 0;
              if (!e || visitors <= 0) {
                setHover(null);
                return;
              }
              setHover({
                name: e.feature.properties.NAME_LONG,
                visitors,
                lng: e.longitude,
                lat: e.latitude,
              });
            }}
          />
        )}
        <MapControls className="bottom-2" />
        {hover && (
          <MapPopup
            longitude={hover.lng}
            latitude={hover.lat}
            offset={12}
            closeOnClick={false}
            className="pointer-events-none p-2"
          >
            <p className="text-xs font-medium">{hover.name}</p>
            <div className="flex items-center justify-between gap-4 pt-1">
              <span className="text-muted-foreground flex items-center gap-1.5 text-[11px]">
                <span
                  className="size-2 rounded-full"
                  style={{ backgroundColor: mapConfig.colors[theme].hover }}
                />
                Visitors
              </span>
              <span className="text-foreground text-xs font-semibold tabular-nums">
                {hover.visitors.toLocaleString()}
              </span>
            </div>
          </MapPopup>
        )}
      </Map>

      {error && (
        <div className="bg-background/90 text-muted-foreground absolute top-4 left-4 z-10 rounded-md border px-3 py-1.5 text-xs">
          Natural Earth GeoJSON 加载失败（需联网访问 jsDelivr）
        </div>
      )}

      <div
        className="bg-card absolute bottom-4 left-4 z-10 rounded-lg border px-3 py-2.5 backdrop-blur-sm"
        style={legendGradientStyle}
      >
        <p className="text-foreground text-xs font-medium">
          Visitors by country
        </p>
        <div className="mt-2 h-2 w-40 rounded-full [background-image:var(--mapcn-choropleth-ramp-light)] dark:[background-image:var(--mapcn-choropleth-ramp-dark)]" />
        <div className="text-muted-foreground flex items-center justify-between pt-1.5 text-[10px]">
          <span>Low</span>
          <span>High</span>
        </div>
      </div>
    </div>
  );
}
