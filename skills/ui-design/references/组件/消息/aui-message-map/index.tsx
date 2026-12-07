// 来源：https://www.assistant-ui.com/elements/conversation-map（https://r.assistant-ui.com/elements-conversation-map.json） · 许可证：MIT（assistant-ui/assistant-ui）
// 移植：conversation-map / surfaces / range 原样（悬停预览卡用已装的 @base-ui/react PreviewCard）。
// 「长对话」两个切换照官方 states/conversation-map.tsx 的 Long thread 夹具（24 轮），原作 MapFixture 套 @assistant-ui/react 运行时，
// 这里换成同文件夹的 ConversationMapThread（照 conversation-map.aui.tsx，自己算当前轮和可见轮）：滚动对话，竖轨跟着走；点刻度平滑滚到那一轮；方向键 / Home / End 在刻度间走。
// 「自动演示」照官方 demo/elements/conversation-map.tsx（每秒换一个阅读位置，停在最后），useStoryPhases 去掉 DemoStage 联动，「重放」从头再走。
import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { ConversationMap, type ConversationMapEntry } from "./conversation-map";
import { ConversationMapThread, type MapMessage } from "./conversation-map-thread";

const TOPICS = [
  "billing webhooks",
  "the retry queue",
  "S3 lifecycle rules",
  "the staging deploy",
  "rate limits",
  "the search index",
  "session cookies",
  "the CSV importer",
  "audit logs",
  "the mobile build",
  "feature flags",
  "the Postgres upgrade",
];

const LONG: MapMessage[] = Array.from({ length: 24 }, (_, i) => {
  const topic = TOPICS[i % TOPICS.length]!;
  return [
    { id: `u${i + 1}`, role: "user" as const, text: `Step ${i + 1}: what changed in ${topic} this week?` },
    {
      id: `a${i + 1}`,
      role: "assistant" as const,
      text: `Two pull requests touched ${topic}. Both are merged, and the follow-up check on staging passed without new warnings.`,
    },
  ];
}).flat();

/** 官方夹具的 MapMessage 样式 */
function renderMessage(message: MapMessage) {
  return (
    <div
      className={cn(
        "text-[13px] leading-relaxed",
        message.role === "user" ? "text-foreground/90 font-medium" : "text-foreground/60",
      )}
    >
      {message.text}
    </div>
  );
}

// —— 官方 demo/elements/conversation-map.tsx ——
const ENTRIES: ConversationMapEntry[] = [
  { id: "t1", title: "Can you check the extension build?", preview: "It should be the unpacked one, not the store release." },
  {
    id: "t2",
    title: "What state does the ready dot report?",
    preview: "The exact state is “Chat ready.” I'll use that label to find both implementations.",
  },
  { id: "t3", title: "Ready to replace it with v0.3.5?", preview: "Reload it once permissions and extension IDs line up." },
  { id: "t4", title: "Confirm before you install", preview: "The staging release workflow has started; the rollout is next." },
  { id: "t5", title: "Did the reload keep the session?", preview: "It did, and the previous transcript was restored from storage." },
  { id: "t6", title: "Anything left before I close this out?", preview: "Only the archive step. The unpacked build is live." },
];

const PHASES = [1000, 1000, 1000, 1000, 0] as const;
const ACTIVE = ["t1", "t2", "t3", "t5", "t6"] as const;
const WINDOWS: readonly (readonly string[])[] = [
  ["t1", "t2"],
  ["t2", "t3"],
  ["t3", "t4"],
  ["t4", "t5", "t6"],
  ["t5", "t6"],
];

/** 官方 use-demo.ts 的 useStoryPhases：走一遍停在最后一相 */
function useStoryPhases(durations: readonly number[]) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    let index = 0;
    let id: ReturnType<typeof setTimeout>;
    const next = () => {
      id = setTimeout(() => {
        index += 1;
        setPhase(index);
        if (index >= durations.length - 1) return;
        next();
      }, durations[index]);
    };
    next();
    return () => clearTimeout(id);
  }, [durations]);
  return phase;
}

function ConversationMapDemo() {
  const phase = useStoryPhases(PHASES);
  const activeId = ACTIVE[phase] ?? ACTIVE[ACTIVE.length - 1]!;
  const visibleIds = WINDOWS[phase] ?? WINDOWS[WINDOWS.length - 1]!;

  return (
    <div className="mx-auto flex h-full w-full max-w-sm gap-4">
      <ConversationMap entries={ENTRIES} activeId={activeId} visibleIds={visibleIds} />
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-3">
        {ENTRIES.map((entry) => (
          <div
            key={entry.id}
            className={cn(
              "flex min-w-0 flex-col transition-opacity duration-300 motion-reduce:transition-none",
              entry.id === activeId
                ? "opacity-100"
                : visibleIds.includes(entry.id)
                  ? "opacity-60"
                  : "opacity-25",
            )}
          >
            <span className="text-foreground/90 truncate text-[13px] leading-snug font-medium">
              {entry.title}
            </span>
            <span className="text-foreground/45 truncate text-[13px] leading-snug">{entry.preview}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const VARIANTS = [
  { key: "left", label: "长对话 · 左侧轨" },
  { key: "right", label: "长对话 · 右侧轨" },
  { key: "story", label: "自动演示" },
] as const;
type VariantKey = (typeof VARIANTS)[number]["key"];

export default function Demo() {
  const [variant, setVariant] = useState<VariantKey>("left");
  const [run, setRun] = useState(0);

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        {variant === "story" && (
          <button
            type="button"
            onClick={() => setRun((n) => n + 1)}
            className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <RotateCcw className="size-3.5" />
            重放
          </button>
        )}
      </div>
      {variant === "story" ? (
        <div className="flex h-72 w-full items-center py-6">
          <ConversationMapDemo key={run} />
        </div>
      ) : (
        <div className="bg-muted/40 flex h-[440px] w-full flex-col overflow-hidden rounded-xl border">
          <ConversationMapThread key={variant} messages={LONG} side={variant} renderMessage={renderMessage} />
        </div>
      )}
    </div>
  );
}
