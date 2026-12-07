// 来源：https://mapcn.dev/docs/clusters（AnmolSaini16/mapcn，MIT License）
// 移植说明：与原作 cluster-example 一致，默认请求 MapLibre 官方 earthquakes.geojson；若网络受限自动回退为本地生成的 240 个聚合点位 GeoJSON，确保始终可交互。

import type * as GeoJSON from "geojson";

export interface EarthquakeProperties {
  mag: number;
  place: string;
  tsunami: number;
}

const HUBS: Array<{ name: string; lng: number; lat: number; count: number; spread: number }> = [
  { name: "Southern Alaska", lng: -151.2, lat: 60.4, count: 65, spread: 5.5 },
  { name: "San Francisco Bay, CA", lng: -122.2, lat: 37.6, count: 48, spread: 2.2 },
  { name: "Southern California", lng: -117.6, lat: 34.1, count: 42, spread: 2.4 },
  { name: "Pacific Northwest", lng: -122.5, lat: 46.8, count: 28, spread: 2.8 },
  { name: "Oklahoma Basin", lng: -97.5, lat: 35.8, count: 24, spread: 1.8 },
  { name: "Puerto Rico Trench", lng: -66.5, lat: 18.4, count: 35, spread: 1.9 },
  { name: "Hawaii Big Island", lng: -155.4, lat: 19.4, count: 28, spread: 1.1 },
];

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function buildFallbackEarthquakes(): GeoJSON.FeatureCollection<
  GeoJSON.Point,
  EarthquakeProperties
> {
  const rand = seededRandom(4207);
  const features: GeoJSON.Feature<GeoJSON.Point, EarthquakeProperties>[] = [];

  for (const hub of HUBS) {
    for (let i = 0; i < hub.count; i++) {
      const lng = hub.lng + (rand() - 0.5) * 2 * hub.spread;
      const lat = hub.lat + (rand() - 0.5) * 2 * (hub.spread * 0.65);
      const mag = Number((1.4 + rand() * 4.8).toFixed(1));
      features.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: [lng, lat] },
        properties: {
          mag,
          place: `${Math.round(5 + rand() * 60)} km from ${hub.name}`,
          tsunami: mag >= 5.5 ? 1 : 0,
        },
      });
    }
  }

  return { type: "FeatureCollection", features };
}
