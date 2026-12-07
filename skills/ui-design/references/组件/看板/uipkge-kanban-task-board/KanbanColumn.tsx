"use client";

import * as React from "react";
import { ChevronsLeft, ChevronsRight, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import type {
  KanbanColumn as KanbanColumnType,
  KanbanTask,
} from "./useKanban";
import { KanbanCard } from "./KanbanCard";

export interface FilteredColumn {
  id: string;
  title: string;
  color: string;
  dotColor: string;
  tasks: KanbanTask[];
}

export function KanbanColumn({
  column,
  collapsed,
  draggedTask,
  dragOverColumn,
  dropTargetIndex,
  allColumns,
  onToggleCollapse,
  onAddTask,
  onCardClick,
  onCardQuickView,
  onMoveTask,
  onDeleteTask,
  onDragStart,
  onDragEnd,
  onCardDragOver,
  onLaneDragOver,
  onDrop,
}: {
  column: FilteredColumn;
  collapsed: boolean;
  draggedTask: string | null;
  dragOverColumn: string | null;
  dropTargetIndex: number;
  allColumns: KanbanColumnType[];
  onToggleCollapse: (columnId: string) => void;
  onAddTask: (columnId: string) => void;
  onCardClick: (task: KanbanTask) => void;
  onCardQuickView: (task: KanbanTask) => void;
  onMoveTask: (task: KanbanTask, targetColumnId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onDragStart: (event: React.DragEvent, taskId: string) => void;
  onDragEnd: () => void;
  onCardDragOver: (
    event: React.DragEvent,
    columnId: string,
    taskIndex: number,
  ) => void;
  onLaneDragOver: (
    event: React.DragEvent,
    columnId: string,
    taskCount: number,
  ) => void;
  onDrop: () => void;
}) {
  return (
    <div
      className={cn(
        "group/col flex shrink-0 flex-col transition-[width] duration-200",
        collapsed ? "h-full w-12" : "w-[288px]",
      )}
      onDragOver={(e) => e.preventDefault()}
      onDrop={() => onDrop()}
    >
      {collapsed ? (
        <button
          type="button"
          aria-label={`Expand ${column.title} column`}
          className="flex h-full cursor-pointer flex-col items-center gap-2 rounded-xl bg-muted/40 px-1 pt-3 pb-4 transition-colors hover:bg-muted/60"
          onClick={() => onToggleCollapse(column.id)}
        >
          <span
            className={cn("size-2 shrink-0 rounded-full", column.dotColor)}
          />
          <span
            className={cn(
              "rotate-180 text-xs font-semibold tracking-tight [writing-mode:vertical-lr]",
              column.color,
            )}
          >
            {column.title}
          </span>
          <Badge
            variant="secondary"
            className="mt-1 h-5 min-w-5 justify-center rounded-md px-1 text-xs"
          >
            {column.tasks.length}
          </Badge>
          <ChevronsRight className="mt-auto size-3.5 text-muted-foreground" />
        </button>
      ) : (
        <>
          <div className="sticky top-0 z-10 mb-2 flex items-center gap-2 bg-background/95 px-2 py-1.5 backdrop-blur-sm">
            <button
              type="button"
              className="shrink-0 cursor-pointer text-muted-foreground/50 transition-colors hover:text-muted-foreground"
              title="Collapse column"
              aria-label={`Collapse ${column.title} column`}
              onClick={() => onToggleCollapse(column.id)}
            >
              <ChevronsLeft className="size-3.5" />
            </button>
            <span
              className={cn("size-2 shrink-0 rounded-full", column.dotColor)}
            />
            <h3
              className={cn(
                "text-sm font-semibold tracking-tight",
                column.color,
              )}
            >
              {column.title}
            </h3>
            <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
              {column.tasks.length}
            </span>
            <div className="ml-auto flex items-center">
              <Button
                aria-label={`Add task to ${column.title}`}
                variant="ghost"
                size="icon"
                className="size-6 text-muted-foreground"
                onClick={() => onAddTask(column.id)}
              >
                <Plus className="size-3.5" />
              </Button>
            </div>
          </div>

          <div
            className={cn(
              "uipkge-kanban-task-board-lane flex flex-col rounded-xl p-2 transition-colors duration-200",
              dragOverColumn === column.id && draggedTask
                ? "bg-primary/[0.06] ring-1 ring-primary/25 ring-inset"
                : "bg-muted/40",
            )}
            onDragOver={(e) => {
              e.preventDefault();
              onLaneDragOver(e, column.id, column.tasks.length);
            }}
          >
            {column.tasks.map((task, taskIndex) => (
              <React.Fragment key={task.id}>
                <div
                  className={cn(
                    "mx-1 transition-colors duration-150",
                    dragOverColumn === column.id &&
                      dropTargetIndex === taskIndex &&
                      draggedTask &&
                      draggedTask !== task.id
                      ? "h-0.5 rounded-full bg-primary"
                      : "h-0",
                  )}
                />
                <div
                  data-task-id={task.id}
                  draggable
                  className={cn(
                    "mt-2 first:mt-0",
                    draggedTask === task.id
                      ? "scale-95 rotate-1 opacity-30"
                      : "opacity-100",
                  )}
                  onDragStart={(e) => onDragStart(e, task.id)}
                  onDragEnd={() => onDragEnd()}
                  onDragOver={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    onCardDragOver(e, column.id, taskIndex);
                  }}
                >
                  <KanbanCard
                    task={task}
                    isDone={column.id === "done"}
                    columns={allColumns}
                    onClick={onCardClick}
                    onQuickView={onCardQuickView}
                    onMoveTask={onMoveTask}
                    onDeleteTask={onDeleteTask}
                  />
                </div>
              </React.Fragment>
            ))}

            {column.tasks.length > 0 && (
              <div
                className={cn(
                  "mx-1 transition-colors duration-150",
                  dragOverColumn === column.id &&
                    dropTargetIndex === column.tasks.length &&
                    draggedTask
                    ? "mt-2 h-0.5 rounded-full bg-primary"
                    : "h-0",
                )}
              />
            )}

            {column.tasks.length === 0 && (
              <button
                type="button"
                aria-label={`Add task to ${column.title}`}
                className="flex flex-1 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed py-10 text-muted-foreground/50 transition-colors hover:border-muted-foreground/30 hover:text-muted-foreground"
                onClick={() => onAddTask(column.id)}
              >
                <Plus className="mb-1 size-4" />
                <p className="text-xs">No tasks</p>
              </button>
            )}
          </div>

          <button
            type="button"
            aria-label={`Add task to ${column.title}`}
            className="mt-2 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed py-2 text-xs text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
            onClick={() => onAddTask(column.id)}
          >
            <Plus className="size-3.5" />
            Add task
          </button>
        </>
      )}
    </div>
  );
}
