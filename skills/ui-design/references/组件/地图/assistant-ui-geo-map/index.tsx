// 来源: https://www.assistant-ui.com (https://r.assistant-ui.com/elements-geo-map.json) | 许可证: MIT (assistant-ui/assistant-ui)
// 移植调整: 去耦 tw-shimmer 与 @assistant-ui/react 运行时，给 Leaflet divIcon 类加 id 前缀，关闭滚轮缩放以免抢占页面滚动，放进 560px 迷你对话应用框并提供场景/底图主题切换。

import { useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { GeoMap, type GeoMapPlace, type GeoMapRoute } from "./geo-map";

type ScenarioKey = "route" | "places" | "single";
type MapInkTheme = "auto" | "light" | "dark";

const SCENARIOS: {
  key: ScenarioKey;
  label: string;
  prompt: string;
  reply: string;
  places: GeoMapPlace[];
  routes?: GeoMapRoute[];
}[] = [
  {
    key: "route",
    label: "路线与多点",
    prompt: "Plan a half-day AI builder walk in San Francisco with 3 stops.",
    reply:
      "Here is a compact walking loop through SoMa and Mission Bay—click any stop or pin to focus.",
    places: [
      {
        id: "ferry-building",
        lat: 37.7955,
        lng: -122.3937,
        label: "Ferry Building",
        description: "09:30 · Morning coffee & waterfront kickoff",
      },
      {
        id: "salesforce-park",
        lat: 37.7897,
        lng: -122.3969,
        label: "Salesforce Park",
        description: "11:00 · Rooftop demo lightning talks",
      },
      {
        id: "south-park",
        lat: 37.7817,
        lng: -122.3939,
        label: "South Park",
        description: "13:00 · Founder lunch & open Q&A",
      },
    ],
    routes: [
      {
        id: "sf-walk",
        label: "Walking loop",
        points: [
          [37.7955, -122.3937],
          [37.7924, -122.3956],
          [37.7897, -122.3969],
          [37.7855, -122.3962],
          [37.7817, -122.3939],
        ],
      },
    ],
  },
  {
    key: "places",
    label: "多城点位",
    prompt: "Where are this week's AI meetups around central Tokyo?",
    reply:
      "Three venues within Shibuya, Roppongi, and Marunouchi—auto-fitted to bounds.",
    places: [
      {
        id: "shibuya",
        lat: 35.658,
        lng: 139.7016,
        label: "Shibuya Stream Hall",
        description: "Agent Systems Night · Thu 19:00",
      },
      {
        id: "roppongi",
        lat: 35.6604,
        lng: 139.7292,
        label: "Roppongi Hills Mori Tower",
        description: "Multimodal Eval Workshop · Fri 14:00",
      },
      {
        id: "marunouchi",
        lat: 35.6812,
        lng: 139.7671,
        label: "Marunouchi Building",
        description: "Open-Weight Demo Day · Sat 13:30",
      },
    ],
  },
  {
    key: "single",
    label: "单点定位",
    prompt: "Pin the main venue for the afternoon keynote.",
    reply: "Pinned at zoom 13 so surrounding transit streets are easy to read.",
    places: [
      {
        id: "yerba-buena",
        lat: 37.7853,
        lng: -122.4024,
        label: "Yerba Buena Center for the Arts",
        description: "701 Mission St, San Francisco · Main Stage",
      },
    ],
  },
];

const SCENARIO_TABS = SCENARIOS.map((s) => ({ key: s.key, label: s.label }));
const THEME_TABS = [
  { key: "auto" as const, label: "跟随主题" },
  { key: "light" as const, label: "浅色底图" },
  { key: "dark" as const, label: "深色底图" },
];

export default function AssistantUiGeoMapDemo() {
  const [scenarioKey, setScenarioKey] = useState<ScenarioKey>("route");
  const [mapTheme, setMapTheme] = useState<MapInkTheme>("auto");
  const [selectedId, setSelectedId] = useState<string>("ferry-building");
  const [mountKey, setMountKey] = useState(0);

  const scenario =
    SCENARIOS.find((s) => s.key === scenarioKey) ?? SCENARIOS[0];

  const handleScenarioChange = (next: ScenarioKey) => {
    setScenarioKey(next);
    const target = SCENARIOS.find((s) => s.key === next);
    if (target?.places[0]) {
      setSelectedId(target.places[0].id);
    }
  };

  const activePlace =
    scenario.places.find((p) => p.id === selectedId) ?? scenario.places[0];

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      {/* 顶栏控制条 */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <VariantTabs
            items={SCENARIO_TABS}
            value={scenarioKey}
            onChange={handleScenarioChange}
            ariaLabel="地图场景"
          />
          <VariantTabs
            items={THEME_TABS}
            value={mapTheme}
            onChange={setMapTheme}
            ariaLabel="底图配色"
          />
        </div>
        <button
          type="button"
          onClick={() => setMountKey((k) => k + 1)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <RotateCcw className="size-3.5" />
          重载视野
        </button>
      </div>

      {/* 迷你 AI 对话上下文舞台 */}
      <div className="flex flex-1 items-start justify-center overflow-y-auto px-6 py-5">
        <div className="grid w-full max-w-4xl grid-cols-1 items-start gap-6 md:grid-cols-[minmax(0,1fr)_384px]">
          {/* 左侧：对话线程说明 */}
          <div className="flex flex-col gap-3 pt-1">
            <div className="ml-auto max-w-sm rounded-2xl bg-muted px-3.5 py-2.5 text-sm text-foreground">
              {scenario.prompt}
            </div>
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border bg-background text-foreground">
                <Sparkles className="size-3.5" />
              </span>
              <div className="space-y-2 text-sm leading-relaxed text-muted-foreground">
                <p className="text-foreground/90">{scenario.reply}</p>
                {activePlace && (
                  <div className="rounded-xl border bg-muted/30 px-3 py-2 text-xs">
                    <div className="font-medium text-foreground">
                      当前聚焦：{activePlace.label}
                    </div>
                    {activePlace.description && (
                      <div className="mt-0.5 text-muted-foreground">
                        {activePlace.description}
                      </div>
                    )}
                    <div className="mt-1 font-mono text-[11px] text-muted-foreground tabular-nums">
                      {activePlace.lat.toFixed(4)}, {activePlace.lng.toFixed(4)}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 右侧：原作 GeoMap 卡片（宽 max-w-sm，311 行零封装原生 Leaflet） */}
          <div className="flex justify-center md:justify-end">
            <GeoMap
              key={mountKey}
              places={scenario.places}
              routes={scenario.routes}
              selectedId={selectedId}
              onSelect={setSelectedId}
              theme={mapTheme}
              height={240}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
