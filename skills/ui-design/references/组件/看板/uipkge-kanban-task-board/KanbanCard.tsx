"use client";

import * as React from "react";
import { MessageSquare, MoreHorizontal, Paperclip } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip";
import {
  type KanbanColumn as KanbanColumnType,
  type KanbanTask,
  getTaskColumn,
  priorityConfig,
} from "./useKanban";
import {
  DueDateBadge,
  SubtaskProgress,
  TagBadge,
  UserAvatar,
} from "./ui-helpers";

export function KanbanCard({
  task,
  isDone,
  columns,
  onClick,
  onQuickView,
  onMoveTask,
  onDeleteTask,
}: {
  task: KanbanTask;
  isDone: boolean;
  columns: KanbanColumnType[];
  onClick?: (task: KanbanTask) => void;
  onQuickView?: (task: KanbanTask) => void;
  onMoveTask?: (task: KanbanTask, targetColumnId: string) => void;
  onDeleteTask?: (taskId: string) => void;
}) {
  const subtasksDone = React.useMemo(() => {
    if (!columns || !task.subtaskIds.length) return 0;
    return task.subtaskIds.filter(
      (id) => getTaskColumn(columns, id)?.id === "done",
    ).length;
  }, [columns, task.subtaskIds]);

  const currentCol = columns ? getTaskColumn(columns, task.id) : undefined;
  const ariaLabel = [
    task.title,
    currentCol?.title,
    `${priorityConfig[task.priority].label} priority`,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={ariaLabel}
      className={cn(
        "uipkge-kanban-task-board-card group/card relative cursor-grab rounded-lg border bg-card p-3 transition-colors duration-150",
        "hover:border-border hover:shadow-md active:scale-[0.98] active:cursor-grabbing",
        "outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        isDone ? "opacity-75 hover:opacity-100 focus-visible:opacity-100" : "",
      )}
      onClick={() => onClick?.(task)}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        onClick?.(task);
      }}
    >
      <div
        className={cn(
          "uipkge-kanban-task-board-accent absolute top-3 bottom-3 left-0 w-[2px] rounded-full transition-colors duration-150",
          priorityConfig[task.priority].bg,
          task.priority === "low"
            ? "opacity-40"
            : task.priority === "medium"
              ? "opacity-60"
              : "opacity-90",
        )}
      />

      <div className="mb-1 flex items-center justify-between pl-2">
        <span className="font-mono text-xs text-muted-foreground/70">
          {task.id}
        </span>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              aria-label={`More actions for ${task.id}`}
              variant="ghost"
              size="icon"
              className="-mr-1 size-6 text-muted-foreground opacity-0 group-focus-within/card:opacity-100 group-hover/card:opacity-100 data-[state=open]:opacity-100"
              onClick={(e) => e.stopPropagation()}
            >
              <MoreHorizontal className="size-3.5" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-40"
            onClick={(e) => e.stopPropagation()}
          >
            <DropdownMenuItem onSelect={() => onQuickView?.(task)}>
              Quick view
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Move to...</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                {columns.map((col) => (
                  <DropdownMenuItem
                    key={col.id}
                    disabled={col.id === currentCol?.id}
                    onSelect={() => onMoveTask?.(task, col.id)}
                  >
                    <span
                      className={cn("mr-1.5 size-1.5 rounded-full", col.dotColor)}
                    />
                    {col.title}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onSelect={() => onDeleteTask?.(task.id)}
            >
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <p
        className={cn(
          "mb-2 pl-2 text-sm leading-snug font-medium",
          isDone ? "line-through decoration-muted-foreground/40" : "",
        )}
      >
        {task.title}
      </p>

      {task.tags.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1 pl-2">
          {task.tags.map((tag) => (
            <TagBadge key={tag.label} label={tag.label} color={tag.color} />
          ))}
        </div>
      )}

      {task.subtaskIds.length > 0 && (
        <div className="mb-2 pl-2">
          <SubtaskProgress
            done={subtasksDone}
            total={task.subtaskIds.length}
          />
        </div>
      )}

      <div className="flex items-center gap-2 pl-2">
        {task.dueDate && <DueDateBadge dueDate={task.dueDate} variant="chip" />}

        {task.commentItems.length > 0 && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground/70">
            <MessageSquare className="size-3" />
            {task.commentItems.length}
          </div>
        )}

        {task.fileItems.length > 0 && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground/70">
            <Paperclip className="size-3" />
            {task.fileItems.length}
          </div>
        )}

        <div className="ml-auto">
          <Tooltip>
            <TooltipTrigger asChild>
              <span>
                <UserAvatar
                  name={task.assignee.name}
                  color={task.assignee.color}
                  size="xs"
                />
              </span>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              {task.assignee.name}
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}
