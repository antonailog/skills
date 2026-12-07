// 来源：https://tryvitrine.dev/components/cited-answer （MIT，ham7a311/Vitrine）
// 移植：完整保留原作 CitedAnswer.tsx、cited-answer.css 与 demo.tsx 的配色、stagger 入场与双向悬停/聚焦联动（卡片浮起 4px + 非活跃变淡 55% + 句子青色粗下划线绘制）；
// 所有 CSS 类名、变量与 keyframes 加 vitrine-cited-answer 前缀防冲突；Demo 顶部用 VariantTabs 切换 Paper / Night 主题，并增加重播入场按钮。

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { CitedAnswer } from "./CitedAnswer";

const VARIANTS = [
  { key: "paper", label: "Paper（浅色）" },
  { key: "night", label: "Night（深色）" },
] as const;

type Theme = (typeof VARIANTS)[number]["key"];

const SOURCES = [
  {
    domain: "omantourism.gov.om",
    title: "Wadi Shab — walking routes and safety notes",
  },
  {
    domain: "lonelyplanet.com",
    title: "The best time to visit Oman: a month-by-month guide",
  },
  {
    domain: "met.gov.om",
    title: "Muscat climate normals, 1991–2020",
  },
  {
    domain: "reddit.com",
    title: "Hiked Wadi Shab in November — tips?",
  },
];

const ANSWER = [
  {
    text: "November to March is the most comfortable window for Wadi Shab, with daytime highs in the high twenties.",
    cites: [1, 2],
  },
  {
    text: "The walk to the pools takes about 45 minutes each way and involves a short boat crossing at the trailhead.",
    cites: [0],
  },
  {
    text: "Go early: the car park fills by mid-morning on weekends, and the last stretch to the cave needs swimming.",
    cites: [0, 3],
  },
  {
    text: "Summer temperatures regularly pass 40°C, so hiking then is best avoided.",
    cites: [2],
  },
];

export default function Demo() {
  const [theme, setTheme] = useState<Theme>("paper");
  const [replayKey, setReplayKey] = useState(0);
  const night = theme === "night";

  return (
    <div className="mx-auto flex w-full max-w-[600px] flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={theme} onChange={setTheme} />
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 text-xs"
          onClick={() => setReplayKey((k) => k + 1)}
        >
          <RotateCcw className="size-3.5" />
          重播入场
        </Button>
      </div>

      <div
        className={`flex w-full items-center justify-center rounded-xl border p-6 transition-colors ${
          night
            ? "border-neutral-800 bg-[#191a1a]"
            : "border-neutral-200 bg-[#fcfcf9]"
        }`}
      >
        <CitedAnswer
          key={replayKey}
          question="When is the best time to hike Wadi Shab?"
          sources={SOURCES}
          answer={ANSWER}
          theme={theme}
        />
      </div>
    </div>
  );
}
