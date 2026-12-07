// 来源：https://www.cult-ui.com/docs/components/kanban-board | 许可证：MIT（nolly-studio/cult-ui）
// 移植说明：将 next/image 替换为原生 img（带头像加载失败时回退首字母圆标）；将 HTML5 draggable 事件放到内层 div 以避免 motion.div 拦截 onDragStart，并给 layoutId 加 useId 前缀防多 Demo 冲突；装入 560px 迷你应用框并附重置按钮。
import { useCallback, useId, useState } from "react";
import { RotateCcw } from "lucide-react";
import { MotionConfig } from "motion/react";
import { Button } from "@/ui/button";
import {
  Column,
  gentleSpring,
  type ColumnData,
  type ColumnStatus,
  type DragState,
} from "./kanban-board";

const SAMPLE_COLUMNS: ColumnData[] = [
  {
    id: "todo",
    title: "Backlog",
    status: "todo",
    cards: [
      {
        id: "1",
        title: "Draft Q2 nurture email series",
        tags: [{ label: "Campaign", variant: "feature" }],
        assignee: {
          name: "Méschac Irung",
          avatar: "https://i.pravatar.cc/80?img=11",
        },
        date: "Jan 8",
      },
      {
        id: "2",
        title: "Fix broken UTMs on paid search ads",
        tags: [{ label: "Tracking", variant: "bug" }],
        assignee: {
          name: "Bernard Ngandu",
          avatar: "https://i.pravatar.cc/80?img=12",
        },
        date: "Jan 5",
      },
      {
        id: "6",
        title: "Refresh one-pager for enterprise pitch",
        tags: [{ label: "Collateral", variant: "docs" }],
        assignee: { name: "Anika Patel" },
        date: "Jan 9",
      },
    ],
  },
  {
    id: "in-progress",
    title: "In flight",
    status: "in-progress",
    cards: [
      {
        id: "3",
        title: "Homepage hero & social proof block",
        tags: [{ label: "Creative", variant: "design" }],
        assignee: {
          name: "Théo Balick",
          avatar: "https://i.pravatar.cc/80?img=33",
        },
        date: "Jan 6",
      },
      {
        id: "7",
        title: "A/B test LinkedIn lead-gen forms",
        tags: [{ label: "Growth", variant: "improvement" }],
        assignee: {
          name: "Liam Chen",
          avatar: "https://i.pravatar.cc/80?img=53",
        },
        date: "Jan 7",
      },
    ],
  },
  {
    id: "done",
    title: "Launched",
    status: "done",
    cards: [
      {
        id: "4",
        title: "Spring launch landing page live",
        tags: [{ label: "Launch", variant: "done" }],
        assignee: {
          name: "Méschac Irung",
          avatar: "https://i.pravatar.cc/80?img=11",
        },
        date: "Jan 3",
      },
    ],
  },
];

export default function CultMotionKanbanDemo() {
  const boardId = useId();
  const [columns, setColumns] = useState<ColumnData[]>(() =>
    SAMPLE_COLUMNS.map((c) => ({ ...c, cards: c.cards.map((card) => ({ ...card })) })),
  );
  const [dragState, setDragState] = useState<DragState>(null);

  const handleDrop = useCallback(
    (cardId: string, fromColumnId: ColumnStatus, toColumnId: ColumnStatus) => {
      if (fromColumnId === toColumnId) {
        return;
      }
      setColumns((prev) => {
        const fromCol = prev.find((c) => c.id === fromColumnId);
        const card = fromCol?.cards.find((c) => c.id === cardId);
        if (!card) {
          return prev;
        }
        return prev.map((col) => {
          if (col.id === fromColumnId) {
            return {
              ...col,
              cards: col.cards.filter((c) => c.id !== cardId),
            };
          }
          if (col.id === toColumnId) {
            return { ...col, cards: [...col.cards, card] };
          }
          return col;
        });
      });
    },
    [],
  );

  const handleReset = () => {
    setDragState(null);
    setColumns(
      SAMPLE_COLUMNS.map((c) => ({
        ...c,
        cards: c.cards.map((card) => ({ ...card })),
      })),
    );
  };

  return (
    <MotionConfig transition={gentleSpring}>
      <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
        <div className="flex shrink-0 items-center justify-between border-b px-5 py-2.5">
          <span className="text-sm font-medium text-foreground">
            Campaign Sprint
          </span>
          <Button size="xs" variant="ghost" onClick={handleReset}>
            <RotateCcw className="size-3.5" />
            Reset
          </Button>
        </div>

        <div
          className="flex flex-1 items-start justify-center overflow-auto bg-[#f0f0f0]/20 px-6 py-10 antialiased dark:bg-transparent"
          style={{
            fontFamily:
              '-apple-system, BlinkMacSystemFont, "SF Pro Display", system-ui, sans-serif',
            WebkitFontSmoothing: "antialiased",
          }}
        >
          <div className="w-full max-w-[540px]">
            <div className="grid grid-cols-3 gap-5">
              {columns.map((col) => (
                <Column
                  boardId={boardId}
                  column={col}
                  dragState={dragState}
                  key={col.id}
                  onDrop={handleDrop}
                  setDragState={setDragState}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
