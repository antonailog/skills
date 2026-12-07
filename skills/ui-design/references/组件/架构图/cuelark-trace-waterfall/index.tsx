// 来源：https://ui.cuelark.com/components/trace-waterfall | 许可证：MIT（cuelark/ui）
// 移植说明：复用工程内置 @/ui/tooltip 与局部 --cuelark-tw-signal 主题变量，包装进 1500×560 布局迷你应用框，保留官方示例并补充运行中与逐步回放状态。
import { useEffect, useMemo, useState } from "react";
import { Activity, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { TraceWaterfall, type TraceSpan } from "./trace-waterfall";
import "./trace-waterfall.css";

const MODES = [
  { key: "completed", label: "完整调用链（含重试）" },
  { key: "live", label: "实时运行中" },
  { key: "replay", label: "逐步回放" },
] as const;

type ModeKey = (typeof MODES)[number]["key"];

const COMPLETED_SPANS: TraceSpan[] = [
  {
    id: "run",
    name: "support-agent",
    kind: "agent",
    start: 0,
    end: 7.8,
    children: [
      { id: "plan", name: "model.plan", kind: "llm", start: 0.1, end: 1.6, tokens: 1840, cost: 0.012 },
      { id: "kb", name: "search_docs", kind: "tool", start: 1.7, end: 2.9 },
      {
        id: "sub",
        name: "billing-subagent",
        kind: "agent",
        start: 3,
        end: 6.4,
        children: [
          { id: "sql", name: "sql.query", kind: "tool", start: 3.1, end: 4.2 },
          { id: "refund", name: "stripe.refund", kind: "tool", start: 4.3, end: 4.9, error: true },
          { id: "retry", name: "stripe.refund", kind: "tool", start: 5, end: 6.2 },
        ],
      },
      { id: "answer", name: "model.reply", kind: "llm", start: 6.5, end: 7.7, tokens: 920, cost: 0.006 },
    ],
  },
];

const LIVE_SPANS: TraceSpan[] = [
  {
    id: "run",
    name: "support-agent",
    kind: "agent",
    start: 0,
    children: [
      { id: "plan", name: "model.plan", kind: "llm", start: 0.1, end: 1.6, tokens: 1840, cost: 0.012 },
      { id: "kb", name: "search_docs", kind: "tool", start: 1.7, end: 2.9 },
      {
        id: "sub",
        name: "billing-subagent",
        kind: "agent",
        start: 3.0,
        children: [
          { id: "sql", name: "sql.query", kind: "tool", start: 3.1, end: 4.2 },
          { id: "refund", name: "stripe.refund", kind: "tool", start: 4.3, end: 4.9, error: true },
          { id: "retry", name: "stripe.refund", kind: "tool", start: 5.0 },
        ],
      },
    ],
  },
];

function sliceSpansAt(spans: TraceSpan[], t: number): TraceSpan[] {
  return spans
    .filter((s) => s.start <= t)
    .map((s) => ({
      ...s,
      end: s.end !== undefined && s.end <= t ? s.end : undefined,
      children: s.children ? sliceSpansAt(s.children, t) : undefined,
    }));
}

export default function CuelarkTraceWaterfallDemo() {
  const [mode, setMode] = useState<ModeKey>("completed");
  const [replayTime, setReplayTime] = useState(0.4);
  const [replaySeed, setReplaySeed] = useState(0);

  useEffect(() => {
    if (mode !== "replay") return;
    setReplayTime(0.4);
    const id = window.setInterval(() => {
      setReplayTime((prev) => {
        if (prev >= 8.0) {
          window.clearInterval(id);
          return 8.0;
        }
        return +(prev + 0.15).toFixed(2);
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [mode, replaySeed]);

  const replaySpans = useMemo(() => sliceSpansAt(COMPLETED_SPANS, replayTime), [replayTime]);

  const activeSpans =
    mode === "completed" ? COMPLETED_SPANS : mode === "live" ? LIVE_SPANS : replaySpans;

  return (
    <div className="cuelark-tw-scope relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b bg-card/70 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="grid size-7 place-items-center rounded-lg bg-(--cuelark-tw-signal)/15 text-(--cuelark-tw-signal)">
            <Activity className="size-4" />
          </span>
          <div>
            <div className="text-[13px] font-semibold leading-tight">
              Trace Waterfall · support-agent
            </div>
            <div className="text-[11px] text-muted-foreground">
              点击左列折叠子 Agent，悬停时间条查看精确耗时、Token 与成本
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <VariantTabs items={MODES} value={mode} onChange={setMode} />
          {mode === "replay" && (
            <button
              type="button"
              onClick={() => setReplaySeed((n) => n + 1)}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border bg-card px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              <RotateCcw className="size-3.5" />
              重放
            </button>
          )}
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-auto bg-muted/20 p-6">
        <div className="w-full max-w-4xl space-y-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-mono">
              run_id: tr_9f41c8a2 ·{" "}
              {mode === "completed"
                ? "completed in 7.8s (1 retry recovered)"
                : mode === "live"
                  ? "running live · streaming shimmer bar"
                  : replayTime >= 8.0
                    ? "replay complete · 7.8s"
                    : `replaying @ ${replayTime.toFixed(1)}s`}
            </span>
            <span className="font-mono">8 spans · 2 models · 4 tools</span>
          </div>
          <TraceWaterfall
            key={mode === "replay" ? `replay-${replaySeed}` : mode}
            spans={activeSpans}
            now={mode === "replay" ? replayTime : undefined}
            className="w-full shadow-sm"
          />
        </div>
      </div>
    </div>
  );
}
