import { useEffect, useState } from "react";
import type * as GeoJSON from "geojson";

export const WORLD_GEOJSON =
  "https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@v5.1.2/geojson/ne_110m_admin_0_countries.geojson";

export interface WorldFeatureProperties {
  NAME_LONG: string;
}

export type WorldData = GeoJSON.FeatureCollection<
  GeoJSON.Geometry,
  WorldFeatureProperties
>;

export function useWorldData(url: string = WORLD_GEOJSON): {
  data: WorldData | null;
  error: boolean;
} {
  const [data, setData] = useState<WorldData | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    setError(false);
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<WorldData>;
      })
      .then((world) => {
        if (active) setData(world);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [url]);

  return { data, error };
}

/** Visitor counts keyed by the feature `NAME_LONG`. */
export const visitorsByCountry: Record<string, number> = {
  "United States": 100,
  Canada: 70,
  Brazil: 65,
  "United Kingdom": 95,
  Germany: 80,
  France: 55,
  India: 90,
  China: 45,
  Japan: 35,
  Australia: 25,
  "South Africa": 20,
  Egypt: 15,
};

export type Theme = "light" | "dark";

interface ChoroplethColors {
  base: string;
  ramp: [string, string, string, string];
  hover: string;
}

export const mapConfig = {
  view: {
    center: [12, 28] as [number, number],
    zoom: 1.4,
    minZoom: 1,
    maxZoom: 4,
  },
  scaleStops: [0, 25, 50, 75, 100] as const,
  colors: {
    light: {
      base: "#f0f0f0",
      ramp: ["#d4d4d4", "#a3a3a3", "#737373", "#404040"],
      hover: "#0a0a0a",
    },
    dark: {
      base: "#2a2a2a",
      ramp: ["#404040", "#737373", "#a3a3a3", "#d4d4d4"],
      hover: "#ffffff",
    },
  } satisfies Record<Theme, ChoroplethColors>,
};
