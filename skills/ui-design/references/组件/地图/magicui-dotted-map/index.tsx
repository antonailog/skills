// 来源: https://magicui.design/docs/components/dotted-map (https://magicui.design/r/dotted-map.json, https://magicui.design/r/dotted-map-demo-3.json) | 许可证: MIT (magicuidesign/magicui)
// 移植调整: 原封不动保留 DottedMap 核心组件与 demo-3 脉冲标记示例，放进 560px 迷你应用框并增加变体切换（脉冲标记 Demo 3 / 全球交互节点 / 网格与交错对比）。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { DottedMap, type Marker } from "./dotted-map";

type VariantKey = "pulse" | "global" | "grid";

const VARIANTS = [
  { key: "pulse" as const, label: "脉冲标记（Demo 3）" },
  { key: "global" as const, label: "全球城市分布" },
  { key: "grid" as const, label: "整齐网格（非交错）" },
];

// 原作 dotted-map-demo-3 的默认标记
const DEMO_3_MARKERS: Marker[] = [
  {
    lat: 37.5665,
    lng: 126.978,
    size: 0.3,
  },
  {
    lat: 40.7128,
    lng: -74.006,
    size: 0.3,
    pulse: false,
  },
];

interface CityMarker extends Marker {
  city: string;
  events: number;
}

const GLOBAL_MARKERS: CityMarker[] = [
  { lat: 37.7749, lng: -122.4194, size: 0.65, pulse: true, city: "San Francisco", events: 42 },
  { lat: 40.7128, lng: -74.006, size: 0.55, pulse: true, city: "New York", events: 31 },
  { lat: 51.5074, lng: -0.1276, size: 0.52, pulse: true, city: "London", events: 26 },
  { lat: 52.52, lng: 13.405, size: 0.42, pulse: false, city: "Berlin", events: 14 },
  { lat: 35.6762, lng: 139.6503, size: 0.55, pulse: true, city: "Tokyo", events: 29 },
  { lat: 31.2304, lng: 121.4737, size: 0.52, pulse: true, city: "Shanghai", events: 24 },
  { lat: 1.3521, lng: 103.8198, size: 0.44, pulse: false, city: "Singapore", events: 16 },
  { lat: -33.8688, lng: 151.2093, size: 0.38, pulse: false, city: "Sydney", events: 11 },
];

export default function MagicUiDottedMapDemo() {
  const [variant, setVariant] = useState<VariantKey>("pulse");
  const [activeCity, setActiveCity] = useState<CityMarker | null>(
    GLOBAL_MARKERS[0],
  );

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2.5">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={setVariant}
          ariaLabel="点阵世界地图模式"
        />
        {variant === "global" && activeCity && (
          <div className="flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs">
            <span className="size-2 rounded-full bg-[#FF6900]" />
            <span className="font-medium text-foreground">
              {activeCity.city}
            </span>
            <span className="text-muted-foreground tabular-nums">
              {activeCity.events} events
            </span>
          </div>
        )}
      </div>

      <div className="relative flex-1 overflow-hidden">
        {variant === "pulse" && (
          <>
            <div className="pointer-events-none absolute inset-0 bg-radial from-transparent to-background to-200%" />
            <DottedMap markers={DEMO_3_MARKERS} pulse />
          </>
        )}

        {variant === "global" && (
          <>
            <div className="pointer-events-none absolute inset-0 bg-radial from-transparent to-background to-200%" />
            <DottedMap
              markers={GLOBAL_MARKERS}
              markerColor="#FF6900"
              renderMarkerOverlay={({ marker, x, y, r }) => {
                const isActive = activeCity?.city === marker.city;
                return (
                  <g
                    className="cursor-pointer"
                    onMouseEnter={() =>
                      setActiveCity(
                        GLOBAL_MARKERS.find((m) => m.city === marker.city) ??
                          null,
                      )
                    }
                    onClick={() =>
                      setActiveCity(
                        GLOBAL_MARKERS.find((m) => m.city === marker.city) ??
                          null,
                      )
                    }
                  >
                    <circle cx={x} cy={y} r={Math.max(r * 3.2, 2.2)} fill="transparent" />
                    {isActive && (
                      <g pointerEvents="none">
                        <rect
                          x={x + 1.6}
                          y={y - 3.6}
                          width={marker.city.length * 1.45 + 5.5}
                          height={4.8}
                          rx={1}
                          className="fill-popover stroke-border"
                          strokeWidth={0.25}
                        />
                        <text
                          x={x + 2.8}
                          y={y - 0.5}
                          fontSize={2.3}
                          className="fill-popover-foreground font-medium"
                        >
                          {marker.city}
                        </text>
                      </g>
                    )}
                  </g>
                );
              }}
            />
          </>
        )}

        {variant === "grid" && (
          <DottedMap
            markers={GLOBAL_MARKERS}
            stagger={false}
            dotRadius={0.25}
            markerColor="#2563eb"
            pulse
          />
        )}
      </div>
    </div>
  );
}
