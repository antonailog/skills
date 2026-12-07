// 来源：https://kokonutui.com/docs/ai/ai-loading （kokonut-labs/kokonutui，registry https://kokonutui.com/r/ai-loading.json） · 许可证：MIT
// 移植：组件原样搬到 ai-loading.tsx，只把 <style href precedence> 里的波浪 CSS 挪进 .css 并加 id 前缀，DEMO_STEPS 改成 export
// Demo：「循环演示」就是原作不传 steps 时自带的演示；原作页面没演示出错和历史状态，
// 这里用同一组步骤加两个变体：「中途出错」本地计时跑到第三步报错，「历史（已完成）」挂载时全部完成、默认收起，点标题展开
import { useEffect, useState } from "react";
import { RotateCcwIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import AILoadingState, { DEMO_STEPS, type AgentStep } from "./ai-loading";

type Variant = "loop" | "error" | "history";

const VARIANTS = [
  { key: "loop", label: "循环演示" },
  { key: "error", label: "中途出错" },
  { key: "history", label: "历史（已完成）" },
] as const;

const TICK_MS = 750;
const FAIL_STEP = 2;
const FAIL_AFTER_LINES = 2;

/** 逐行推进到第三步，读到两行日志后这一步报错 */
const ERROR_FRAMES: AgentStep[][] = (() => {
  const frames: AgentStep[][] = [];
  const at = (step: number, line: number): AgentStep[] =>
    DEMO_STEPS.map((s, i) => {
      if (i < step) return { ...s, status: "done" };
      if (i === step) return { ...s, status: "running", detail: s.detail?.slice(0, line) };
      return { ...s, status: "pending" };
    });
  for (let step = 0; step < FAIL_STEP; step++) {
    const count = DEMO_STEPS[step].detail?.length ?? 0;
    for (let line = 0; line <= count; line++) frames.push(at(step, line));
  }
  for (let line = 0; line <= FAIL_AFTER_LINES; line++) frames.push(at(FAIL_STEP, line));
  frames.push(
    DEMO_STEPS.map((s, i) => ({
      ...s,
      status: i < FAIL_STEP ? "done" : i === FAIL_STEP ? "error" : "pending",
    })),
  );
  return frames;
})();

const HISTORY_STEPS: AgentStep[] = DEMO_STEPS.map((s) => ({ ...s, status: "done" }));

function ErrorRun() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (i >= ERROR_FRAMES.length - 1) return;
    const id = setTimeout(() => setI((x) => x + 1), TICK_MS);
    return () => clearTimeout(id);
  }, [i]);
  return <AILoadingState steps={ERROR_FRAMES[i]} />;
}

export default function Demo() {
  const [v, setV] = useState<Variant>("loop");
  const [run, setRun] = useState(0);
  return (
    <div className="flex w-full flex-col gap-4">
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
      <div className="flex min-h-[260px] w-full items-start justify-center">
        {v === "loop" && <AILoadingState key={run} />}
        {v === "error" && <ErrorRun key={run} />}
        {v === "history" && <AILoadingState key={run} steps={HISTORY_STEPS} />}
      </div>
    </div>
  );
}
