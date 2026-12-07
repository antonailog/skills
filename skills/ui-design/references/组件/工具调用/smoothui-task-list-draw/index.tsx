// 来源：https://smoothui.dev/docs/components/ai-task-list （educlopez/smoothui，registry https://smoothui.dev/r/ai-task-list.json） · 许可证：MIT
// 移植：组件原样搬到 ai-task-list.tsx，只把内联 <style> 挪进 .css 并给类名、keyframes 加 id 前缀
// Demo：原作演示页只有一份静态数据（Reorder run），这里沿用它的任务，用本地计时器把 pending → running → done / failed 走一遍；
// 顶部切「跑完 / 中途失败」，「重放」从头再走
import { useEffect, useState } from "react";
import { RotateCcwIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import AITaskList, { type AITask, type AITaskStatus } from "./ai-task-list";

type Frame = { s: Record<string, AITaskStatus>; n?: Record<string, string> };

const build = ({ s, n = {} }: Frame): AITask[] => [
  {
    id: "verify",
    label: "Verify vendor records",
    note: "12 suppliers",
    status: s.verify ?? "pending",
    children: [
      { id: "ids", label: "Match tax IDs", note: n.ids ?? "0/12", status: s.ids ?? "pending" },
      { id: "bank", label: "Check bank details", note: n.bank ?? "0/12", status: s.bank ?? "pending" },
    ],
  },
  { id: "draft", label: "Draft supplier emails", note: n.draft, status: s.draft ?? "pending" },
  { id: "send", label: "Queue emails for review", status: s.send ?? "pending" },
];

const START: Frame[] = [
  { s: {} },
  { s: { verify: "running", ids: "running" }, n: { ids: "5/12" } },
  { s: { verify: "running", ids: "done", bank: "running" }, n: { ids: "12/12", bank: "4/12" } },
];

const FRAMES: Record<"ok" | "fail", Frame[]> = {
  ok: [
    ...START,
    { s: { verify: "done", ids: "done", bank: "done", draft: "running" }, n: { ids: "12/12", bank: "12/12", draft: "1 file" } },
    {
      s: { verify: "done", ids: "done", bank: "done", draft: "done", send: "running" },
      n: { ids: "12/12", bank: "12/12", draft: "3 files" },
    },
    {
      s: { verify: "done", ids: "done", bank: "done", draft: "done", send: "done" },
      n: { ids: "12/12", bank: "12/12", draft: "3 files" },
    },
  ],
  fail: [...START, { s: { verify: "failed", ids: "done", bank: "failed" }, n: { ids: "12/12", bank: "9/12" } }],
};

const VARIANTS = [
  { key: "ok", label: "跑完" },
  { key: "fail", label: "中途失败" },
] as const;

const TICK_MS = 1100;

function Run({ variant }: { variant: "ok" | "fail" }) {
  const frames = FRAMES[variant];
  const [i, setI] = useState(0);
  useEffect(() => {
    if (i >= frames.length - 1) return;
    const id = setTimeout(() => setI((x) => x + 1), i === 0 ? 600 : TICK_MS);
    return () => clearTimeout(id);
  }, [i, frames.length]);
  return <AITaskList label="Reorder run" tasks={build(frames[i])} />;
}

export default function Demo() {
  const [v, setV] = useState<"ok" | "fail">("ok");
  const [run, setRun] = useState(0);
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex w-full items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={v} onChange={(k) => (setV(k), setRun((n) => n + 1))} />
        <button
          type="button"
          onClick={() => setRun((n) => n + 1)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <RotateCcwIcon className="size-3.5" />
          重放
        </button>
      </div>
      <Run key={`${v}-${run}`} variant={v} />
    </div>
  );
}
