// 来源：https://ui.manifest.build/blocks/events/event-list（mnfst/manifest，MIT License）
// 移植说明：改用本地打包 leaflet/dist/leaflet.css 替代 unpkg CDN；原 CARTO 栅格瓦片现需 API Key，改为免费的 Esri World Street Map（浅色）/ Esri Dark Gray（深色）；默认展示 fullwidth 分屏活动地图视图，支持 VariantTabs 切换 fullwidth / grid / list / carousel 四种原作形态。

import { useEffect, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { EventList } from "./event-list";
import { demoEvents } from "./demo-events";
import "./manifest-event-list.css";

const VARIANTS = [
  { key: "fullwidth", label: "分屏活动地图" },
  { key: "grid", label: "网格视图" },
  { key: "list", label: "列表视图" },
  { key: "carousel", label: "轮播视图" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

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

export default function ManifestEventListDemo() {
  const [variant, setVariant] = useState<VariantKey>("fullwidth");
  const isDark = useIsDark();
  const tileUrl = isDark
    ? "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
    : "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}";

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={setVariant}
          ariaLabel="Event List 视图模式"
        />
        <span className="text-muted-foreground text-xs">
          支持 Filters 折叠筛选面板 · 悬浮/点击活动联动右侧地图定位
        </span>
      </div>

      <div className="manifest-event-list-root relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <EventList
          data={{
            events: demoEvents,
            title: "Los Angeles Events",
          }}
          appearance={{
            variant,
            tileUrl,
          }}
        />
      </div>
    </div>
  );
}
