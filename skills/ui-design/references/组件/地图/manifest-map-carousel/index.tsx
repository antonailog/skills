// 来源：https://ui.manifest.build/blocks/map/map-carousel（mnfst/manifest，MIT License）
// 移植说明：改用本地打包 leaflet/dist/leaflet.css 替代 unpkg CDN；原 CARTO 栅格瓦片现需 API Key，改为免费的 Esri World Street Map（浅色）/ Esri Dark Gray（深色）；支持点击卡片/标记平滑 panTo 联动并接通展开按钮切换底部轮播与分屏筛选模式。

import { useEffect, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  MapCarousel,
  type FilterSectionConfig,
  type MapStyle,
} from "./map-carousel";
import { demoMapCenter, demoMapLocations, demoMapZoom } from "./demo-data";
import "./manifest-map-carousel.css";

const MODES = [
  { key: "inline", label: "底部轮播地图" },
  { key: "fullscreen", label: "分屏筛选地图" },
] as const;

type ModeKey = (typeof MODES)[number]["key"];

const FILTER_CONFIGS: FilterSectionConfig[] = [
  {
    id: "neighborhood",
    title: "Neighborhood",
    options: [
      "Embarcadero",
      "Nob Hill",
      "Marina District",
      "Mission District",
      "Hayes Valley",
    ],
    matchFn: (loc, selected) =>
      !!loc.subtitle && selected.includes(loc.subtitle),
  },
  {
    id: "price",
    title: "Price per night",
    options: ["Under $250", "$250 – $350", "$350+"],
    matchFn: (loc, selected) => {
      if (loc.price === undefined) return false;
      return selected.some((range) => {
        if (range === "Under $250") return loc.price! < 250;
        if (range === "$250 – $350") return loc.price! >= 250 && loc.price! <= 350;
        if (range === "$350+") return loc.price! > 350;
        return true;
      });
    },
  },
  {
    id: "rating",
    title: "Guest rating",
    options: ["9.0+ Wonderful", "8.5+ Very Good", "8.0+ Good"],
    matchFn: (loc, selected) => {
      if (loc.rating === undefined) return false;
      return selected.some((opt) => {
        if (opt.startsWith("9.0")) return loc.rating! >= 9.0;
        if (opt.startsWith("8.5")) return loc.rating! >= 8.5;
        return loc.rating! >= 8.0;
      });
    },
  },
];

function useIsDark() {
  const [isDark, setIsDark] = useState(
    () =>
      typeof document !== "undefined" &&
      document.documentElement.classList.contains("dark"),
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  return isDark;
}

export default function ManifestMapCarouselDemo() {
  const [mode, setMode] = useState<ModeKey>("inline");
  const isDark = useIsDark();
  const mapStyle: MapStyle = isDark ? "dark-matter" : "voyager";

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={MODES}
          value={mode}
          onChange={setMode}
          ariaLabel="Map Carousel 视图"
        />
        <span className="text-muted-foreground text-xs">
          横向拖拽或点击底部卡片联动定位 · 右上角按钮切换分屏筛选
        </span>
      </div>

      <div className="manifest-map-carousel-root relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <MapCarousel
          key={mode}
          data={{
            locations: demoMapLocations,
            center: demoMapCenter,
            zoom: demoMapZoom,
            mapStyle,
            title: "San Francisco Stays",
            filters: FILTER_CONFIGS,
          }}
          actions={{
            onToggleDisplayMode: () =>
              setMode((prev) => (prev === "inline" ? "fullscreen" : "inline")),
          }}
          appearance={{
            displayMode: mode,
            mapHeight: "100%",
          }}
        />
      </div>
    </div>
  );
}
