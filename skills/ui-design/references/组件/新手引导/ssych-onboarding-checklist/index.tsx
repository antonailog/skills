// 来源：https://ui.ssych.com/library/onboarding-checklist | 许可证：MIT（savvasicevs/ssych-ui）
// 移植说明：完整保留 ssych-ui OnboardingChecklist 与 RowAction（悬停其他行变暗、行尾 Start 触发 420ms Started 滞留后再填色画勾、2px 绿色进度条）；补齐原作 --chart-up 亮暗主题 token（加局部作用域与 id 前缀）。

import * as React from "react";
import { RotateCcw } from "lucide-react";

import { Button } from "@/ui/button";
import { OnboardingChecklist } from "./onboarding-checklist";
import "./styles.css";

const STEP_LABELS: Record<string, string> = {
  identity: "Verify your identity",
  fund: "Fund the account",
  key: "Create an API key",
  order: "Place your first order",
};

export default function SsychOnboardingChecklistDemo() {
  const [runKey, setRunKey] = React.useState(0);
  const [doneCount, setDoneCount] = React.useState(1);
  const [lastEvent, setLastEvent] = React.useState<string>("悬停行可点 Start，或直接点击行勾选");

  const handleReset = () => {
    setRunKey((k) => k + 1);
    setDoneCount(1);
    setLastEvent("已重置为初始态（1 / 4 已完成）");
  };

  return (
    <div className="ssych-onboarding-checklist-scope w-full space-y-2.5">
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="truncate">{lastEvent}</span>
        <Button variant="outline" size="xs" onClick={handleReset}>
          <RotateCcw className="size-3" />
          重置
        </Button>
      </div>

      <div className="flex min-h-[290px] w-full flex-col items-center justify-center rounded-xl border bg-background p-6">
        <div className="w-full max-w-[356px] rounded-2xl border bg-card p-5 shadow-xs">
          <OnboardingChecklist
            key={runKey}
            className="w-full"
            onStart={(id) =>
              setLastEvent(`Started: ${STEP_LABELS[id] ?? id}（420ms 滞留后自动完成）`)
            }
            onToggle={(id, isDone) => {
              setDoneCount((prev) => Math.max(0, Math.min(4, prev + (isDone ? 1 : -1))));
              setLastEvent(
                `${isDone ? "已完成" : "已取消"}：${STEP_LABELS[id] ?? id}`,
              );
            }}
          />
          <div className="mt-4 flex items-center justify-between border-t pt-3 text-[11px] tabular-nums text-muted-foreground">
            <span>{doneCount} of 4 completed</span>
            <span>{doneCount === 4 ? "All set to trade" : "Hover row for Start"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
