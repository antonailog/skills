// 来源：https://www.assistant-ui.com/elements/reasoning-effort （assistant-ui/assistant-ui，MIT）
// 移植：reasoning-effort.tsx 原样，surfaces.tsx / utils/range.ts 只内联用到的几个常量和函数。
// Demo：「演示」照官方 ReasoningEffortDemo，档位 Low/Medium/High/Max，每 900ms 推进一次已用比例 14%→58% 后停住，可点档位切换、「重放」从头走；
// 其余三个页签是官方 states 演示里的「未开始」「预算用完」「只读」

import { useEffect, useState } from "react";
import { RotateCcwIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ReasoningEffort, type EffortLevel } from "./reasoning-effort";

const LEVELS: readonly EffortLevel[] = [
  { key: "low", label: "Low", budget: 2_000 },
  { key: "medium", label: "Medium", budget: 8_000 },
  { key: "high", label: "High", budget: 24_000 },
  { key: "max", label: "Max", budget: 64_000 },
];

const PHASES = [900, 900, 900, 900, 0] as const;
const SPENT = [0.14, 0.29, 0.41, 0.52, 0.58] as const;

const VARIANTS = [
  { key: "demo", label: "演示" },
  { key: "not-started", label: "未开始" },
  { key: "exhausted", label: "预算用完" },
  { key: "readonly", label: "只读" },
] as const;
type Variant = (typeof VARIANTS)[number]["key"];

const noop = () => {};

/** 官方 useStoryPhases：按 PHASES 时长逐段推进，走到最后一段停住 */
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

function ReasoningEffortDemo() {
  const phase = useStoryPhases(PHASES);
  const [selectedKey, setSelectedKey] = useState("high");
  const level = LEVELS.find((item) => item.key === selectedKey);
  const budget = level?.budget ?? 0;
  const ratio = SPENT[Math.min(phase, SPENT.length - 1)] ?? 0;

  return (
    <ReasoningEffort
      levels={LEVELS}
      selectedKey={selectedKey}
      spent={Math.round(budget * ratio)}
      onSelect={setSelectedKey}
    />
  );
}

export default function Demo() {
  const [v, setV] = useState<Variant>("demo");
  const [run, setRun] = useState(0);

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="flex w-full items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={v} onChange={setV} />
        {v === "demo" && (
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
      <div className="flex min-h-40 w-full items-center justify-center rounded-xl border bg-background p-8">
        {v === "demo" && <ReasoningEffortDemo key={run} />}
        {v === "not-started" && (
          <ReasoningEffort levels={LEVELS} selectedKey="medium" spent={0} onSelect={noop} />
        )}
        {v === "exhausted" && (
          <ReasoningEffort levels={LEVELS} selectedKey="low" spent={2_000} onSelect={noop} />
        )}
        {v === "readonly" && (
          <ReasoningEffort levels={LEVELS} selectedKey="max" spent={41_312} />
        )}
      </div>
    </div>
  );
}
