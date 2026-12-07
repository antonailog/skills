// Source: https://uipkge.dev/blocks/kanban-task-board | License: MIT (uday-a/uipkge-registry)
// Adapted 100dvh container to h-full inside 560px mini app frame; removed document.documentElement scroll locking; converted TaskSheet & AddTaskDialog to frame-scoped absolute overlays; mapped custom success/warning/info tokens to Tailwind colors; wired live subtask toggle, priority edit, and comments.

import "./uipkge-kanban.css";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { KanbanBoard } from "./KanbanBoard";
import { createInitialColumns } from "./kanbanData";
import { SimpleKanban, type SimpleKanbanColumn } from "./SimpleKanban";

const VARIANTS = [
  { key: "full", label: "Full Workspace" },
  { key: "simple", label: "Simple Kanban" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

function createSimpleColumns(): SimpleKanbanColumn[] {
  return [
    {
      id: "backlog",
      title: "Backlog",
      items: [
        {
          id: "s-1",
          title: "Draft Q3 remote policy",
          description: "Benchmark competitor stipends and review legal clauses.",
          date: "Mar 28",
          priority: "medium",
          tag: "Policy",
          assignee: { name: "Alice Chen", initials: "AC" },
        },
        {
          id: "s-2",
          title: "Research wellness platforms",
          priority: "low",
          tag: "Benefits",
          assignee: { name: "Carol White", initials: "CW" },
        },
      ],
    },
    {
      id: "todo",
      title: "To Do",
      items: [
        {
          id: "s-3",
          title: "Process March payroll adjustments",
          date: "Mar 12",
          priority: "urgent",
          tag: "Payroll",
          assignee: { name: "Eva Johnson", initials: "EJ" },
        },
        {
          id: "s-4",
          title: "Schedule Senior Designer panel",
          date: "Mar 15",
          priority: "high",
          tag: "Hiring",
          assignee: { name: "Bob Martinez", initials: "BM" },
        },
      ],
    },
    {
      id: "in-progress",
      title: "In Progress",
      items: [
        {
          id: "s-5",
          title: "Week 2 engineering orientation",
          description: "Equipment setup, VPN access, and team buddy intros.",
          date: "Mar 14",
          priority: "high",
          tag: "Onboarding",
          assignee: { name: "Alice Chen", initials: "AC" },
        },
      ],
    },
    {
      id: "done",
      title: "Done",
      items: [
        {
          id: "s-6",
          title: "February payroll closeout",
          priority: "high",
          tag: "Payroll",
          assignee: { name: "Eva Johnson", initials: "EJ" },
        },
      ],
    },
  ];
}

export default function UIPKGEKanbanTaskBoardDemo() {
  const [variant, setVariant] = useState<Variant>("full");
  const [columns, setColumns] = useState(createInitialColumns);
  const [simpleColumns, setSimpleColumns] = useState(createSimpleColumns);

  const handleReset = () => {
    setColumns(createInitialColumns());
    setSimpleColumns(createSimpleColumns());
  };

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={setVariant}
          ariaLabel="UIPKGE Kanban mode"
        />
        <Button
          variant="outline"
          size="sm"
          className="h-7 gap-1.5 px-2.5 text-xs"
          onClick={handleReset}
        >
          <RotateCcw className="size-3" />
          Reset
        </Button>
      </div>

      <div className="min-h-0 flex-1 overflow-hidden">
        {variant === "full" ? (
          <KanbanBoard columns={columns} onColumnsChange={setColumns} />
        ) : (
          <div className="h-full p-4">
            <SimpleKanban
              columns={simpleColumns}
              onColumnsChange={setSimpleColumns}
            />
          </div>
        )}
      </div>
    </div>
  );
}
