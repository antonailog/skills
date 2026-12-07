// 来源：https://kokonutui.com/docs/ai/ai-tool-calls（https://kokonutui.com/r/ai-tool-calls.json） · 许可证：MIT（kokonut-labs/kokonutui）
// 移植：AIToolCalls.tsx 原样保留（只去掉 "use client"）。「全部成功」就是原作不传 calls 时的自带演示；
// 「中途失败」是用本地计时器按 AI SDK 的 part.state 喂进去的，用来看出错行和「Used 3 tools, 1 failed」摘要。顶部「重放」整体重挂载。
import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import AIToolCalls, { type ToolCallItem, type ToolCallState } from "./AIToolCalls";

const VARIANTS = [
  { key: "demo", label: "全部成功" },
  { key: "error", label: "中途失败" },
] as const;
type Variant = (typeof VARIANTS)[number]["key"];

const PROMPT = "Find me a quiet hotel in Alfama for Nov 14–16, under €200";

type Step = Omit<ToolCallItem, "state"> & { end: ToolCallState; duration: number };
const FAIL_STEPS: Step[] = [
  {
    id: "search",
    tool: "web_search",
    running: "Searching the web",
    done: "Searched the web",
    detail: "quiet hotels Alfama Lisbon",
    result: "8 results",
    duration: 1300,
    end: "output-available",
  },
  {
    id: "read",
    tool: "read_page",
    running: "Reading",
    done: "Couldn't read",
    detail: "memmo-alfama.com/rooms",
    error: "403 Forbidden",
    duration: 900,
    end: "output-error",
  },
  {
    id: "rooms",
    tool: "check_availability",
    running: "Checking rooms",
    done: "Checked rooms",
    detail: "Memmo Alfama · Nov 14–16",
    result: "€184 / night",
    duration: 1200,
    end: "output-available",
  },
];
const FAIL_ANSWER =
  "I couldn't open Memmo Alfama's rooms page, but the booking check shows a terrace room free for Nov 14–16 at €184 a night.";

/** 本地模拟流：一步一步把 state 从 input-available 推到结束态 */
function FailingReply() {
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    if (current >= FAIL_STEPS.length) return;
    const t = setTimeout(() => setCurrent((i) => i + 1), FAIL_STEPS[current].duration);
    return () => clearTimeout(t);
  }, [current]);

  const calls: ToolCallItem[] = FAIL_STEPS.slice(0, Math.min(current + 1, FAIL_STEPS.length)).map(
    ({ end, ...call }, i) => ({ ...call, state: i < current ? end : "input-available" }),
  );
  return <AIToolCalls prompt={PROMPT} calls={calls} answer={FAIL_ANSWER} />;
}

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("demo");
  const [run, setRun] = useState(0);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={(k) => {
            setVariant(k);
            setRun((r) => r + 1);
          }}
        />
        <button
          type="button"
          onClick={() => setRun((r) => r + 1)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <RotateCcw className="size-3.5" />
          重放
        </button>
      </div>
      <div className="flex min-h-[300px] w-full justify-center rounded-xl border border-border bg-background p-6">
        {variant === "demo" ? <AIToolCalls key={`d${run}`} /> : <FailingReply key={`e${run}`} />}
      </div>
    </div>
  );
}
