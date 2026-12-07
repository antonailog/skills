"use client";

import { CheckSquare, Square } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  type KanbanColumn as KanbanColumnType,
  type KanbanTask,
  findTaskById,
  getTaskColumn,
} from "./useKanban";

export function SubtaskList({
  subtaskIds,
  columns,
  compact = false,
  onToggleSubtask,
  onOpenTask,
}: {
  subtaskIds: string[];
  columns: KanbanColumnType[];
  compact?: boolean;
  onToggleSubtask?: (task: KanbanTask, isCurrentlyDone: boolean) => void;
  onOpenTask?: (task: KanbanTask) => void;
}) {
  const subtasks = subtaskIds
    .map((id) => {
      const task = findTaskById(columns, id);
      const column = getTaskColumn(columns, id);
      return task ? { task, column } : null;
    })
    .filter(Boolean) as {
    task: KanbanTask;
    column: KanbanColumnType | undefined;
  }[];

  const doneCount = subtasks.filter((s) => s.column?.id === "done").length;
  const percent =
    subtasks.length > 0 ? Math.round((doneCount / subtasks.length) * 100) : 0;

  if (!subtasks.length) {
    return (
      <p className="text-xs text-muted-foreground">No subtasks yet.</p>
    );
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs text-muted-foreground tabular-nums">
          {doneCount}/{subtasks.length} done
        </span>
        <span className="text-xs font-medium text-muted-foreground tabular-nums">
          {percent}%
        </span>
      </div>
      <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full transition-[width,background-color] duration-500",
            doneCount === subtasks.length ? "bg-emerald-500" : "bg-primary",
          )}
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className={compact ? "space-y-0.5" : "space-y-1"}>
        {subtasks.map(({ task, column }) => {
          const isDone = column?.id === "done";
          return (
            <div
              key={task.id}
              className={cn(
                "group/subtask flex items-center gap-2 rounded-md transition-colors hover:bg-muted/50",
                compact ? "px-1 py-1" : "px-1.5 py-1.5",
              )}
            >
              <button
                type="button"
                aria-label={`Toggle ${task.id} done`}
                className="shrink-0 cursor-pointer text-muted-foreground hover:text-foreground"
                onClick={() => onToggleSubtask?.(task, isDone)}
              >
                {isDone ? (
                  <CheckSquare className="size-3.5 text-emerald-500" />
                ) : (
                  <Square className="size-3.5" />
                )}
              </button>
              <button
                type="button"
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
                onClick={() => onOpenTask?.(task)}
              >
                <span className="shrink-0 font-mono text-xs text-muted-foreground/70">
                  {task.id}
                </span>
                <span
                  className={cn(
                    "min-w-0 flex-1 truncate",
                    compact ? "text-xs" : "text-sm",
                    isDone
                      ? "text-muted-foreground line-through"
                      : "text-foreground",
                  )}
                >
                  {task.title}
                </span>
              </button>
              <span
                className={cn(
                  "shrink-0 rounded-md px-1.5 py-0.5 text-xs font-medium",
                  column?.color ?? "text-muted-foreground",
                )}
              >
                {column?.title ?? "Unknown"}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
