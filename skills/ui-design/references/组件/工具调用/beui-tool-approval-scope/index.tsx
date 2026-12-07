// 来源：https://beui.dev/components/agents/tool-approval （beUI，starc007/ui-components，MIT）
// 移植：@/components/agents、@/lib/ease 改相对路径；i18n 的 useMessages 换成 labels 覆盖；shiki 改 shiki/core 只引 bash；
// Demo 照原作 ToolApprovalPreview，顶部加 VariantTabs 切「批准后成功 / 批准后出错」，出错那条是原作组件有、演示页没走到的 error 状态

import { RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ToolApproval, ToolApprovalCode, type ToolApprovalStatus } from "./tool-approval";

const VARIANTS = [
  { key: "complete", label: "批准后成功" },
  { key: "error", label: "批准后出错" },
] as const;
type Outcome = (typeof VARIANTS)[number]["key"];

export default function ToolApprovalPreview() {
  const [outcome, setOutcome] = useState<Outcome>("complete");
  const [status, setStatus] = useState<ToolApprovalStatus>("pending");
  const [detailsOpen, setDetailsOpen] = useState(true);
  const timers = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const finish = (next: ToolApprovalStatus) => {
    clearTimers();
    setStatus(next);
  };

  const approve = () => {
    clearTimers();
    setStatus("approving");
    timers.current = [
      window.setTimeout(() => setStatus("approved"), 600),
      window.setTimeout(() => setStatus("running"), 1150),
      window.setTimeout(() => setStatus(outcome), 2200),
    ];
  };

  const replay = () => {
    clearTimers();
    setStatus("pending");
    setDetailsOpen(true);
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs
        items={VARIANTS}
        value={outcome}
        onChange={(k) => {
          setOutcome(k);
          replay();
        }}
      />
      <div className="relative h-[360px] w-full max-w-lg">
        <ToolApproval
          tool="terminal.run"
          title={status === "pending" ? "Allow this tool to run?" : "Terminal access"}
          description="The agent wants to run the project test suite in the current workspace."
          status={status}
          open={detailsOpen}
          onOpenChange={setDetailsOpen}
          parameters={[
            {
              id: "command",
              label: "Command",
              value: <ToolApprovalCode code="bun test tests/a11y.test.tsx" language="bash" />,
            },
            { id: "directory", label: "Directory", value: "ui-components" },
          ]}
          onApprove={approve}
          onAlwaysAllow={approve}
          onDeny={() => finish("denied")}
        />
        <button
          type="button"
          onClick={replay}
          className="absolute bottom-0 left-0 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3" />
          Replay
        </button>
      </div>
    </div>
  );
}
