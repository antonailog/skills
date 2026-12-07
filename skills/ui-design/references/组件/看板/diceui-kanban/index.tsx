// Source: https://diceui.com/docs/components/kanban | License: MIT (sadmann7/diceui)
// Ported into 560px mini app frame; added orientation switcher (horizontal/vertical) and reset control to exercise native Kanban props.

import { GripVertical, RotateCcw } from "lucide-react";
import * as React from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnHandle,
  KanbanItem,
  KanbanOverlay,
} from "./kanban";

interface Task {
  id: string;
  title: string;
  label: string;
  priority: "low" | "medium" | "high";
  dueDate: string;
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

const COLUMN_TITLES: Record<string, string> = {
  backlog: "Backlog",
  inProgress: "In Progress",
  done: "Done",
};

const INITIAL_COLUMNS: Record<string, Task[]> = {
  backlog: [
    {
      id: "1",
      title: "Add keyboard shortcuts to the command menu",
      label: "Feature",
      priority: "medium",
      dueDate: "2026-11-18",
    },
    {
      id: "2",
      title: "Fix date picker overflow on small screens",
      label: "Bug",
      priority: "high",
      dueDate: "2026-11-12",
    },
    {
      id: "3",
      title: "Write the migration guide for v2",
      label: "Docs",
      priority: "low",
      dueDate: "2026-11-24",
    },
  ],
  inProgress: [
    {
      id: "4",
      title: "Add filters to the search page",
      label: "Feature",
      priority: "high",
      dueDate: "2026-11-10",
    },
    {
      id: "5",
      title: "Reduce re-renders while dragging cards",
      label: "Performance",
      priority: "medium",
      dueDate: "2026-11-14",
    },
  ],
  done: [
    {
      id: "6",
      title: "Set up visual regression tests",
      label: "Testing",
      priority: "low",
      dueDate: "2026-11-03",
    },
    {
      id: "7",
      title: "Fix focus ring on disabled buttons",
      label: "Bug",
      priority: "medium",
      dueDate: "2026-11-01",
    },
  ],
};

const ORIENTATION_VARIANTS = [
  { key: "horizontal", label: "Horizontal" },
  { key: "vertical", label: "Vertical" },
] as const;

type Orientation = (typeof ORIENTATION_VARIANTS)[number]["key"];

export default function DiceUIKanbanDemo() {
  const [columns, setColumns] =
    React.useState<Record<string, Task[]>>(INITIAL_COLUMNS);
  const [orientation, setOrientation] =
    React.useState<Orientation>("horizontal");

  const handleReset = () => {
    setColumns({
      backlog: [...INITIAL_COLUMNS.backlog],
      inProgress: [...INITIAL_COLUMNS.inProgress],
      done: [...INITIAL_COLUMNS.done],
    });
  };

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold tracking-tight">
            Sprint Board
          </span>
          <span className="text-xs text-muted-foreground">
            Drag cards across columns or grab column handles to reorder
          </span>
        </div>
        <div className="flex items-center gap-2">
          <VariantTabs
            items={ORIENTATION_VARIANTS}
            value={orientation}
            onChange={setOrientation}
            ariaLabel="Board orientation"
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
      </header>

      <div className="min-h-0 flex-1 overflow-auto p-4">
        <Kanban
          value={columns}
          onValueChange={setColumns}
          getItemValue={(item) => item.id}
          orientation={orientation}
        >
          <KanbanBoard
            className={
              orientation === "horizontal"
                ? "grid h-fit auto-rows-fr sm:grid-cols-3"
                : "flex h-fit flex-col gap-4"
            }
          >
            {Object.entries(columns).map(([columnValue, tasks]) => (
              <TaskColumn
                key={columnValue}
                value={columnValue}
                tasks={tasks}
              />
            ))}
          </KanbanBoard>
          <KanbanOverlay>
            {({ value, variant }) => {
              if (variant === "column") {
                const tasks = columns[value] ?? [];
                return <TaskColumn value={value} tasks={tasks} />;
              }

              const task = Object.values(columns)
                .flat()
                .find((item) => item.id === value);

              if (!task) return null;

              return <TaskCard task={task} />;
            }}
          </KanbanOverlay>
        </Kanban>
      </div>
    </div>
  );
}

interface TaskCardProps
  extends Omit<React.ComponentProps<typeof KanbanItem>, "value"> {
  task: Task;
}

function TaskCard({ task, ...props }: TaskCardProps) {
  return (
    <KanbanItem
      key={task.id}
      value={task.id}
      render={
        <div className="flex flex-col gap-2.5 rounded-md border bg-card p-3 shadow-xs" />
      }
      {...props}
    >
      <span className="line-clamp-2 text-sm font-medium">{task.title}</span>
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge
          variant={
            task.priority === "high"
              ? "destructive"
              : task.priority === "medium"
                ? "default"
                : "secondary"
          }
          className="pointer-events-none h-5 px-1.5 text-[11px] capitalize"
        >
          {task.priority}
        </Badge>
        <Badge
          variant="outline"
          className="pointer-events-none h-5 px-1.5 text-[11px]"
        >
          {task.label}
        </Badge>
        <time
          dateTime={task.dueDate}
          className="ml-auto text-xs text-muted-foreground tabular-nums"
        >
          {dateFormatter.format(new Date(task.dueDate))}
        </time>
      </div>
    </KanbanItem>
  );
}

interface TaskColumnProps
  extends Omit<React.ComponentProps<typeof KanbanColumn>, "children"> {
  tasks: Task[];
}

function TaskColumn({ value, tasks, ...props }: TaskColumnProps) {
  return (
    <KanbanColumn value={value} {...props}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">{COLUMN_TITLES[value]}</span>
          <Badge variant="secondary" className="pointer-events-none">
            {tasks.length}
          </Badge>
        </div>
        <KanbanColumnHandle
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Reorder ${COLUMN_TITLES[value] ?? value} column`}
        >
          <GripVertical className="h-4 w-4" />
        </KanbanColumnHandle>
      </div>
      <div className="flex flex-col gap-2 p-0.5">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} asHandle />
        ))}
      </div>
    </KanbanColumn>
  );
}
