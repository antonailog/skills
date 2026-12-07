// 来源: https://mapcn.dev/blocks/analytics-card (https://raw.githubusercontent.com/AnmolSaini16/mapcn/main/public/r/analytics-card.json) | 许可证: MIT (AnmolSaini16/mapcn)
// 移植调整: 将 min-h-screen 改为 560px 迷你应用框，补齐本地 shadcn Card 组件与 --mapcn-analytics-card-chart-2 主题变量，MapLibre worker 改为 Vite 本地 ?url 资源，并为城市气泡补充悬浮 MarkerTooltip 提示。

import { TrendingUp } from "lucide-react";

import { Badge } from "@/ui/badge";
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./card";
import {
  Map,
  MapGeoJSON,
  MapMarker,
  MarkerContent,
  MarkerTooltip,
} from "./map";
import { totalVisitors, visitorGrowth, visitorLocations } from "./data";
import "./map.css";

const WORLD_GEOJSON =
  "https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@v5.1.2/geojson/ne_110m_admin_0_countries.geojson";

function bubbleSize(visitors: number) {
  return Math.round(10 + Math.sqrt(visitors) * 2.2);
}

export default function MapcnAnalyticsCardDemo() {
  return (
    <div className="mapcn-analytics-card-root relative flex h-[560px] w-full items-center justify-center overflow-hidden rounded-xl border bg-background p-8">
      <Card className="relative aspect-16/10 w-full max-w-md overflow-hidden py-0">
        <div className="absolute inset-0">
          <Map
            center={[1, 30]}
            scrollZoom={false}
            dragRotate={false}
            dragPan={false}
            doubleClickZoom={false}
            pitchWithRotate={false}
            className="[&_.maplibregl-canvas]:cursor-default! [&_.maplibregl-canvas-container]:cursor-default!"
            blank
          >
            <MapGeoJSON data={WORLD_GEOJSON} linePaint={false} />
            {visitorLocations.map((location) => {
              const size = bubbleSize(location.visitors);
              return (
                <MapMarker
                  key={location.city}
                  longitude={location.lng}
                  latitude={location.lat}
                >
                  <MarkerContent className="cursor-pointer">
                    <span
                      className="block rounded-full bg-(--mapcn-analytics-card-chart-2)/80 transition-transform hover:scale-125"
                      style={{ width: size, height: size }}
                    />
                  </MarkerContent>
                  <MarkerTooltip>
                    <span className="font-medium">{location.city}</span>{" "}
                    <span className="opacity-75 tabular-nums">
                      {location.visitors}K
                    </span>
                  </MarkerTooltip>
                </MapMarker>
              );
            })}
          </Map>
        </div>

        <CardHeader className="from-card via-card/85 to-card/0 pointer-events-none relative z-10 gap-1 rounded-t-[inherit] bg-linear-to-b mask-[linear-gradient(to_bottom,black_calc(100%_-_2.5rem),transparent)] pt-4 pb-10 backdrop-blur-[2px]">
          <CardDescription>Visitors</CardDescription>
          <CardTitle className="text-lg tabular-nums">
            {totalVisitors}
          </CardTitle>

          <CardAction>
            <Badge variant="outline">
              <TrendingUp />
              {visitorGrowth} growth
            </Badge>
          </CardAction>
        </CardHeader>
      </Card>
    </div>
  );
}
