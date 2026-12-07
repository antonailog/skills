// 来源：https://design.helpmarq.com/components/board-kanban-ascii-wip | 许可证：MIT（nikolas-sapa/ns-ui）
// 移植说明：完整保留零依赖 ASCII 框线渲染、拖拽中实时预测计数、▲N 软 WIP 超限整列变色、FLIP 重排与方向键移动；将 ns-ui 主题变量加 id 前缀写入本地 CSS，并将 Escape 监听收拢到拖拽期间挂载；装入 560px 迷你应用框并配 WIP 策略回显条与重置按钮。
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/ui/button";
import { WipBoard, type WipColumn } from "./board-kanban-ascii-wip";
import "./nsui-ascii-wip-kanban.css";

const INITIAL_COLUMNS: WipColumn[] = [
  {
    id: "backlog",
    title: "Backlog",
    limit: 5,
    cards: [
      { id: "c-1", ref: "ATL-218", title: "Ship API pagination", meta: "mk" },
      { id: "c-2", ref: "ATL-221", title: "Retry webhook dead-letter", meta: "sl" },
      { id: "c-3", ref: "ATL-224", title: "Index audit log queries", meta: "jd" },
      { id: "c-4", ref: "ATL-229", title: "Export CSV stream cursor", meta: "an" },
    ],
  },
  {
    id: "in-progress",
    title: "In Progress",
    limit: 3,
    cards: [
      { id: "c-5", ref: "ATL-214", title: "Fix token refresh race", meta: "mk" },
      { id: "c-6", ref: "ATL-215", title: "Migrate billing webhooks", meta: "sl" },
      { id: "c-7", ref: "ATL-216", title: "Rate limit burst bucket", meta: "jd" },
    ],
  },
  {
    id: "review",
    title: "Review",
    limit: 2,
    cards: [
      { id: "c-8", ref: "ATL-209", title: "Trim cold start bundle", meta: "2 rev" },
      { id: "c-9", ref: "ATL-211", title: "Strict CSP nonce headers", meta: "1 rev" },
    ],
  },
  {
    id: "done",
    title: "Done",
    limit: 8,
    cards: [
      { id: "c-10", ref: "ATL-201", title: "Zero-downtime schema lock", meta: "2d" },
      { id: "c-11", ref: "ATL-204", title: "SSO SAML clock skew fix", meta: "1d" },
    ],
  },
];

export default function NsuiAsciiWipKanbanDemo() {
  const [resetKey, setResetKey] = useState(0);
  const [policyNote, setPolicyNote] = useState<{
    text: string;
    over: boolean;
  }>({
    text: "Drag any card into In Progress (3/3) or Review (2/2) to trigger ▲1 WIP overload, or focus a card and use arrow keys.",
    over: false,
  });

  const handleOverLimit = (columnId: string, over: number) => {
    const colTitle =
      INITIAL_COLUMNS.find((c) => c.id === columnId)?.title ?? columnId;
    if (over > 0) {
      setPolicyNote({
        text: `WIP policy alert: ${colTitle} is over limit by ▲${over} (soft limit allowed).`,
        over: true,
      });
    } else {
      setPolicyNote({
        text: `${colTitle} is within WIP policy limit.`,
        over: false,
      });
    }
  };

  return (
    <div className="nsui-ascii-wip-kanban-root relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b px-4 py-2.5 font-mono text-xs">
        <div className="flex min-w-0 items-center gap-3">
          <span className="shrink-0 font-semibold text-foreground">
            WIP BOARD
          </span>
          <span
            className={
              policyNote.over
                ? "truncate text-(--nsui-ascii-wip-kanban-accent)"
                : "truncate text-(--nsui-ascii-wip-kanban-muted)"
            }
          >
            {policyNote.text}
          </span>
        </div>
        <Button
          size="xs"
          variant="ghost"
          className="shrink-0 font-mono"
          onClick={() => {
            setResetKey((k) => k + 1);
            setPolicyNote({
              text: "Board reset. Drag into In Progress (3/3) or Review (2/2) to watch ▲N WIP alert mid-drag.",
              over: false,
            });
          }}
        >
          <RotateCcw className="size-3.5" />
          Reset
        </Button>
      </div>

      <div className="flex flex-1 items-center justify-start overflow-auto p-6 lg:justify-center">
        <WipBoard
          key={resetKey}
          columns={INITIAL_COLUMNS.map((c) => ({
            ...c,
            cards: c.cards.map((card) => ({ ...card })),
          }))}
          width={34}
          onOverLimit={handleOverLimit}
        />
      </div>
    </div>
  );
}
