// 来源：https://beamline.io/components/run-trace | 许可证：MIT（dprvda/beamline）
// 移植说明：完整保留 RunTrace 与 Prism 色板、嵌套树表、重试条纹、Ghost 对比回放、关键路径标记与右侧详情抽屉；补齐轻量本地 runtime/hooks 并用 .beamline-rt-scope 隔离样式。
import { useEffect, useMemo, useState } from "react";
import { GitCommitHorizontal, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { RunTrace, type TraceGhost, type TraceSpan } from "./run-trace";
import "./prism-scope.css";

const MODES = [
  { key: "standard", label: "完整调用链（含重试）" },
  { key: "ghost", label: "Ghost 对比回放" },
  { key: "live", label: "实时运行回放" },
] as const;

type ModeKey = (typeof MODES)[number]["key"];

const FULL_SPANS: TraceSpan[] = [
  {
    id: "root",
    name: "refund-orchestrator",
    kind: "agent",
    start: 0,
    end: 4680,
    status: "ok",
    input: { ticketId: "T-4821", customer: "acme-corp", amount: "$240.00" },
    output: { decision: "refund_issued", refundId: "re_3P9xK2" },
  },
  {
    id: "plan",
    parentId: "root",
    name: "plan_resolution",
    kind: "llm",
    model: "claude-sonnet-4",
    start: 80,
    end: 1120,
    status: "ok",
    tokens: { input: 1640, output: 312 },
    cost: 0.0096,
    input: { policy: "enterprise_sla_v3", intent: "duplicate_charge" },
    output: { next: ["lookup_ledger", "retrieve_policy", "billing_subagent"] },
  },
  {
    id: "rag",
    parentId: "root",
    name: "retrieve_policy",
    kind: "retrieval",
    start: 1180,
    end: 1710,
    status: "ok",
    input: { query: "duplicate invoice refund threshold enterprise", topK: 4 },
    output: { hits: 4, topScore: 0.94, rule: "auto-approve <= $500" },
  },
  {
    id: "ledger",
    parentId: "root",
    name: "sql.lookup_ledger",
    kind: "tool",
    start: 1200,
    end: 1840,
    status: "ok",
    input: { sql: "SELECT id, amount, status FROM charges WHERE customer='acme-corp' LIMIT 5" },
    output: { duplicateFound: true, chargeId: "ch_91a82" },
  },
  {
    id: "billing",
    parentId: "root",
    name: "billing-subagent",
    kind: "agent",
    start: 1920,
    end: 3740,
    status: "ok",
    input: { chargeId: "ch_91a82", amount: 24000 },
    output: { refundId: "re_3P9xK2", settled: true },
  },
  {
    id: "stripe",
    parentId: "billing",
    name: "stripe.refund_charge",
    kind: "tool",
    start: 2740,
    end: 3480,
    status: "ok",
    attempts: [
      { start: 1980, end: 2560, error: "504 Gateway Timeout from Stripe edge" },
    ],
    input: { charge: "ch_91a82", idempotencyKey: "idem_4821" },
    output: { id: "re_3P9xK2", status: "succeeded" },
  },
  {
    id: "guard",
    parentId: "billing",
    name: "pii_and_amount_check",
    kind: "guardrail",
    start: 3500,
    end: 3720,
    status: "ok",
    input: { refundAmount: 240, limit: 500 },
    output: { passed: true, policyVersion: "2026-11" },
  },
  {
    id: "reply",
    parentId: "root",
    name: "compose_customer_reply",
    kind: "llm",
    model: "claude-sonnet-4",
    start: 3790,
    end: 4640,
    status: "ok",
    tokens: { input: 2180, output: 248 },
    cost: 0.0102,
    input: { refundId: "re_3P9xK2", etaDays: 3 },
    output: "Refund re_3P9xK2 ($240.00) has been issued and will settle in 2–3 business days.",
  },
];

const GHOST_RUN: TraceGhost = {
  from: "billing",
  notes: {
    stripe: "cached edge",
    reply: "haiku-4.5",
  },
  spans: [
    { ...FULL_SPANS[0]!, end: 3420 },
    FULL_SPANS[1]!,
    FULL_SPANS[2]!,
    FULL_SPANS[3]!,
    { ...FULL_SPANS[4]!, start: 1920, end: 2680 },
    {
      ...FULL_SPANS[5]!,
      start: 1980,
      end: 2420,
      attempts: undefined,
    },
    { ...FULL_SPANS[6]!, start: 2450, end: 2640 },
    {
      ...FULL_SPANS[7]!,
      model: "claude-haiku-4.5",
      start: 2700,
      end: 3380,
      tokens: { input: 2180, output: 210 },
      cost: 0.0024,
    },
  ],
};

function sliceAt(spans: TraceSpan[], nowMs: number): TraceSpan[] {
  return spans.map((s) => {
    if (s.start > nowMs) {
      return { ...s, end: null, status: "queued", attempts: undefined };
    }
    const attempts = s.attempts?.filter((a) => a.start <= nowMs);
    if (s.end != null && s.end <= nowMs) {
      return { ...s, attempts };
    }
    return { ...s, end: null, status: "running", attempts };
  });
}

export default function BeamlineRunTraceDemo() {
  const [mode, setMode] = useState<ModeKey>("standard");
  const [criticalPath, setCriticalPath] = useState(true);
  const [density, setDensity] = useState<"compact" | "default">("compact");
  const [replayNow, setReplayNow] = useState(600);
  const [replaySeed, setReplaySeed] = useState(0);

  useEffect(() => {
    if (mode !== "live") return;
    setReplayNow(600);
    const id = window.setInterval(() => {
      setReplayNow((t) => {
        if (t >= 4720) {
          window.clearInterval(id);
          return 4720;
        }
        return t + 140;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [mode, replaySeed]);

  const liveSpans = useMemo(() => sliceAt(FULL_SPANS, replayNow), [replayNow]);

  return (
    <div className="beamline-rt-scope relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-(--pui-page) text-(--pui-ink)">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-(--pui-line-soft) bg-(--pui-surface) px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="grid size-7 place-items-center rounded-lg bg-(--pui-hover) text-(--pui-ink)">
            <GitCommitHorizontal className="size-4" />
          </span>
          <div>
            <div className="text-[13px] font-semibold leading-tight">
              Beamline · Run Trace
            </div>
            <div className="text-[11px] text-(--pui-ink-3)">
              点击任意 Span 行展开右侧详情检查器 · 支持重试条纹、关键路径与 Ghost 对比
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <VariantTabs items={MODES} value={mode} onChange={setMode} />
          <button
            type="button"
            onClick={() => setCriticalPath((v) => !v)}
            className="h-8 cursor-pointer rounded-lg border border-(--pui-line) bg-(--pui-surface) px-2.5 text-xs font-medium text-(--pui-ink-2) transition-colors hover:bg-(--pui-hover) hover:text-(--pui-ink)"
          >
            关键路径：{criticalPath ? "开" : "关"}
          </button>
          <button
            type="button"
            onClick={() =>
              setDensity((d) => (d === "compact" ? "default" : "compact"))
            }
            className="h-8 cursor-pointer rounded-lg border border-(--pui-line) bg-(--pui-surface) px-2.5 text-xs font-medium text-(--pui-ink-2) transition-colors hover:bg-(--pui-hover) hover:text-(--pui-ink)"
          >
            密度：{density === "compact" ? "紧凑" : "宽松"}
          </button>
          {mode === "live" && (
            <button
              type="button"
              onClick={() => setReplaySeed((n) => n + 1)}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-(--pui-line) bg-(--pui-surface) px-2.5 text-xs font-medium text-(--pui-ink) transition-colors hover:bg-(--pui-hover)"
            >
              <RotateCcw className="size-3.5" />
              重放
            </button>
          )}
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-hidden p-4">
        <RunTrace
          key={mode === "live" ? `live-${replaySeed}` : mode}
          title="Ticket #4821 · Enterprise Refund"
          spans={mode === "live" ? liveSpans : FULL_SPANS}
          now={mode === "live" ? replayNow : undefined}
          extent={mode === "live" ? 4720 : undefined}
          ghost={mode === "ghost" ? GHOST_RUN : undefined}
          criticalPath={criticalPath}
          density={density}
          defaultSelected="stripe"
          className="h-full"
        />
      </div>
    </div>
  );
}
