// 来源：https://ui.ssych.com/library/kanban-board | 许可证：MIT（savvasicevs/ssych-ui）
// 移植说明：完整保留 Motion 弹簧滑行、指针跨列拖拽（含 4px 阈值与 Escape 取消）、悬停聚焦压暗邻卡及右上角一键推进/Reopen 动作；将 chart-amber / chart-up / card-shadow 主题变量加 id 前缀写入本地 CSS；装入 560px 迷你应用框并附重置按钮。
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/ui/button";
import { KanbanBoard } from "./kanban-board";
import "./ssych-glide-kanban.css";

export default function SsychGlideKanbanDemo() {
  const [resetKey, setResetKey] = useState(0);

  return (
    <div className="ssych-glide-kanban-root relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      <div className="flex shrink-0 items-center justify-between border-b px-5 py-2.5">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-foreground">
            Ops Queue
          </span>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            Drag any card across columns or hover to click → / reopen
          </span>
        </div>
        <Button
          size="xs"
          variant="ghost"
          onClick={() => setResetKey((k) => k + 1)}
        >
          <RotateCcw className="size-3.5" />
          Reset
        </Button>
      </div>

      <div className="flex flex-1 items-center justify-center overflow-auto p-6">
        <KanbanBoard key={resetKey} className="w-[620px] max-w-full" />
      </div>
    </div>
  );
}
