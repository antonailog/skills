// 来源：https://smoothui.dev/docs/components/ai-suggestions ｜ 许可证：MIT（educlopez/smoothui）
// 移植说明：完整移植 AISuggestions（centreOutOrder 中心向外辐射弹簧入场）与依赖的 SmoothButton；修正 SmoothButton outline 悬停色在 shadcn 主题下与文字同色的问题（hover:bg-accent）。

import { useState } from "react";
import { RefreshCw, RotateCcw, Shuffle } from "lucide-react";
import { Button } from "@/ui/button";
import AISuggestions, { type AISuggestion } from "./ai-suggestions";

const PRESET_SETS: AISuggestion[][] = [
  [
    { id: "explain-diff", label: "Explain this diff" },
    { id: "write-tests", label: "Write unit tests" },
    { id: "simplify-api", label: "Simplify the API" },
    { id: "edge-cases", label: "Check edge cases" },
    { id: "compare", label: "Compare alternatives" },
  ],
  [
    { id: "summarize", label: "Summarize key takeaways" },
    { id: "diagram", label: "Sketch a sequence diagram" },
    { id: "perf", label: "Find performance bottlenecks" },
    { id: "accessibility", label: "Audit keyboard navigation" },
    { id: "changelog", label: "Draft release notes" },
  ],
];

export default function SmoothuiAiSuggestionsDemo() {
  const [setIndex, setSetIndex] = useState(0);
  const [items, setItems] = useState<AISuggestion[]>(PRESET_SETS[0]);
  const [replayKey, setReplayKey] = useState(0);
  const [showLabel, setShowLabel] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);

  const handleReplay = () => {
    setItems(PRESET_SETS[setIndex]);
    setReplayKey((k) => k + 1);
  };

  const handleSwap = () => {
    const next = (setIndex + 1) % PRESET_SETS.length;
    setSetIndex(next);
    setItems(PRESET_SETS[next]);
    setReplayKey((k) => k + 1);
  };

  const handleSelect = (suggestion: AISuggestion) => {
    setSelected(suggestion.label);
    // 移除被点中的项，直观演示 AnimatePresence 缩放退场与其余项 layout 重排
    setItems((prev) => prev.filter((item) => item.id !== suggestion.id));
  };

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4 rounded-xl border bg-background p-5 shadow-xs">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="xs" variant="outline" onClick={handleReplay}>
          <RotateCcw className="size-3" />
          重播中心辐射入场
        </Button>
        <Button type="button" size="xs" variant="outline" onClick={handleSwap}>
          <Shuffle className="size-3" />
          换一批
        </Button>
        <Button
          type="button"
          size="xs"
          variant={showLabel ? "secondary" : "outline"}
          onClick={() => setShowLabel((v) => !v)}
        >
          标题：{showLabel ? "Follow-ups" : "隐藏"}
        </Button>
      </div>

      <div className="min-h-[84px]">
        {items.length > 0 ? (
          <AISuggestions
            key={replayKey}
            label={showLabel ? "Follow-ups" : undefined}
            suggestions={items}
            onSelect={handleSelect}
          />
        ) : (
          <div className="flex items-center justify-between rounded-lg border border-dashed px-3 py-4 text-xs text-muted-foreground">
            <span>全部建议已点选移除。</span>
            <Button
              type="button"
              size="xs"
              variant="secondary"
              onClick={handleReplay}
            >
              <RefreshCw className="size-3" />
              重新展开
            </Button>
          </div>
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        {selected ? (
          <>
            最近选择：<span className="font-medium text-foreground">{selected}</span>
            （点击任意胶囊可观察缩放退场与其余项平滑重排）
          </>
        ) : (
          "点击任意胶囊：触发 onSelect 并移除该项，观察 AnimatePresence 退场与 layout 重排。"
        )}
      </p>
    </div>
  );
}
