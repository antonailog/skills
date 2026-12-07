// 来源：https://kokonutui.com/docs/ai/ai-agent-lanes （kokonut-labs/kokonutui，registry https://kokonutui.com/r/ai-agent-lanes.json） · 许可证：MIT
// 移植：组件原样搬到 ai-agent-lanes.tsx，只把 DEMO_LANES / DEMO_ANSWER 改成 export
// Demo：「回放」就是原作不传 elapsed 时的默认演示（进入视野自动播放，自带播放 / 暂停 / 重放和时间轴拖动）；
// 「实时」照官网用法传 elapsed：本地每 100ms 推一次时钟，步骤跑完才填 end，最终回答随写作步骤流式喂入
//   （官网的流式演示源码没公开，这里按它的说明自己接；还没开始的步骤也提前传进去、不填 end，组件会把它们藏起来，
//    这样主 agent 的汇合线从一开始就有正确的落点）
import { useEffect, useState } from "react";
import { RotateCcwIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import AIAgentLanes, { DEMO_ANSWER, DEMO_LANES, type AgentLane } from "./ai-agent-lanes";

type Variant = "replay" | "live";

const VARIANTS = [
  { key: "replay", label: "回放（时间轴拖动）" },
  { key: "live", label: "实时（elapsed 驱动）" },
] as const;

const RUN_END = Math.max(...DEMO_LANES.flatMap((l) => l.steps.map((s) => s.end ?? 0)));
const WRITE = DEMO_LANES[0].steps.at(-1)!;

const lanesAt = (t: number): AgentLane[] =>
  DEMO_LANES.map((lane) => ({
    ...lane,
    steps: lane.steps.map((s) => ({ ...s, end: s.end !== undefined && t >= s.end ? s.end : undefined })),
  }));

const answerAt = (t: number) => {
  if (t < WRITE.start) return "";
  const share = Math.min(1, (t - WRITE.start) / ((WRITE.end ?? t) - WRITE.start));
  return DEMO_ANSWER.slice(0, Math.round(DEMO_ANSWER.length * share));
};

function LiveRun() {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const startedAt = Date.now();
    const tick = setInterval(() => {
      const t = Math.min(RUN_END, (Date.now() - startedAt) / 1000);
      setElapsed(t);
      if (t >= RUN_END) clearInterval(tick);
    }, 100);
    return () => clearInterval(tick);
  }, []);
  return <AIAgentLanes answer={answerAt(elapsed)} elapsed={elapsed} lanes={lanesAt(elapsed)} />;
}

export default function Demo() {
  const [v, setV] = useState<Variant>("replay");
  const [run, setRun] = useState(0);
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex w-full items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={v} onChange={(k) => (setV(k), setRun((n) => n + 1))} />
        {v === "live" && (
          <button
            type="button"
            onClick={() => setRun((n) => n + 1)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <RotateCcwIcon className="size-3.5" />
            重放
          </button>
        )}
      </div>
      {v === "replay" ? <AIAgentLanes key={run} /> : <LiveRun key={run} />}
    </div>
  );
}
