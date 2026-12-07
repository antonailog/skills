// 来源：https://uipkge.dev/blocks/ai-agent-orchestrator | 许可证：MIT（uday-a/uipkge-registry）
// 移植说明：完整保留原作四阶段 Agent 流水线、实时计时器、暂停/恢复/推进/重试/重跑、推理步骤折叠与代码产物检视；工程 @/ui 缺少 card、progress 及 success/warning badge 语义色，在本地补齐 ui-primitives.tsx 并以 uipkge-aao-* 隔离语义色变量；包装进 1500×560 布局迷你应用框。
import { AiAgentOrchestrator } from "./ai-agent-orchestrator";

export default function UipkgeAiAgentOrchestratorDemo() {
  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
      <div className="min-h-0 flex-1 overflow-y-auto bg-muted/15 p-5">
        <AiAgentOrchestrator />
      </div>
    </div>
  );
}
