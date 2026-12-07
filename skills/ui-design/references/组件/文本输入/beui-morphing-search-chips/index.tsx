// 来源：https://beui.dev/components/blocks/morphing-search （MIT，starc007/ui-components，https://beui.dev/r/morphing-search-chips.json）
// 移植改动：完整保留原作 MorphingSearchChips 及配套 hooks（useDismiss/useOnOpen/useRowCursor/PresenceGate/i18n/ease）；补充 VariantTabs 演示停靠向上展开（原作默认）与顶部向下展开+加载态，不自动聚焦。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { MorphingSearchChips } from "./morphing-search-chips";

const VIEWS = [
  { key: "top", label: "底部停靠（向上展开）" },
  { key: "bottom", label: "顶部展开 + 加载态" },
] as const;

type View = (typeof VIEWS)[number]["key"];

const INITIAL_RECENTS = ["design tokens", "spring physics", "glassmorphism"];

const SUGGESTIONS = [
  "design tokens",
  "design systems",
  "spring physics",
  "glassmorphism",
  "keyboard navigation",
  "reduced motion",
  "accessibility",
  "combobox pattern",
  "micro-interactions",
  "focus management",
];

export default function BeuiMorphingSearchChipsDemo() {
  const [view, setView] = useState<View>("top");
  const [chips, setChips] = useState<string[]>(["motion"]);
  const [loading, setLoading] = useState(false);

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <VariantTabs items={VIEWS} value={view} onChange={setView} />

      {view === "top" ? (
        <>
          <p className="text-center text-xs text-muted-foreground">
            点击搜索条聚焦弹宽，面板从边缘变形展开；回车生成胶囊，Backspace 两段删除
          </p>
          <div className="relative flex min-h-[380px] w-full max-w-xl flex-col justify-end rounded-2xl border border-border/70 bg-gradient-to-b from-muted/30 via-background/40 to-muted/50 p-5">
            <MorphingSearchChips
              key="top"
              side="top"
              chips={chips}
              onChipsChange={setChips}
              defaultRecents={INITIAL_RECENTS}
              suggestions={SUGGESTIONS}
              placeholder="Search filters"
              emptyState="No recent searches yet."
            />
          </div>
        </>
      ) : (
        <div className="relative flex min-h-[420px] w-full max-w-xl flex-col justify-start gap-3 rounded-2xl border border-border/70 bg-gradient-to-b from-muted/50 via-background/40 to-muted/30 p-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>向下展开模式（支持实时加载行）</span>
            <button
              type="button"
              onClick={() => setLoading((v) => !v)}
              className="cursor-pointer rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent"
            >
              {loading ? "关闭加载态" : "模拟加载中"}
            </button>
          </div>
          <MorphingSearchChips
            key="bottom"
            side="bottom"
            defaultChips={["ui"]}
            defaultRecents={INITIAL_RECENTS}
            suggestions={SUGGESTIONS}
            loading={loading}
            placeholder="Filter items"
            emptyState="Type to search or add a chip."
          />
        </div>
      )}
    </div>
  );
}
