"use client";

import * as React from "react";
import { Clock, Download, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import {
  type KanbanColumn as KanbanColumnType,
  type KanbanTask,
  fileIconMap,
  findTaskById,
  priorityConfig,
} from "./useKanban";
import {
  DueDateBadge,
  PriorityBadge,
  TagBadge,
  UserAvatar,
} from "./ui-helpers";
import { SubtaskList } from "./SubtaskList";
import { CommentList } from "./CommentList";

export function KanbanTaskSheet({
  open,
  task,
  columns,
  onOpenChange,
  onMoveTask,
  onAddComment,
  onUpdatePriority,
  onOpenTask,
}: {
  open: boolean;
  task: KanbanTask | null;
  columns: KanbanColumnType[];
  onOpenChange: (value: boolean) => void;
  onMoveTask: (task: KanbanTask, columnId: string) => void;
  onAddComment: (task: KanbanTask, text: string) => void;
  onUpdatePriority: (
    taskId: string,
    priority: KanbanTask["priority"],
  ) => void;
  onOpenTask: (task: KanbanTask) => void;
}) {
  if (!open || !task) return null;

  const columnIdForTask =
    columns.find((c) => c.tasks.some((t) => t.id === task.id))?.id ?? "";
  const parentTask = task.parentId
    ? findTaskById(columns, task.parentId)
    : undefined;

  return (
    <div
      className="absolute inset-0 z-40 flex justify-end bg-black/35 backdrop-blur-[1px]"
      onClick={() => onOpenChange(false)}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onOpenChange(false);
        }
      }}
    >
      <aside
        role="dialog"
        aria-label={`Task ${task.id} details`}
        className="flex h-full w-full max-w-[410px] flex-col overflow-hidden border-l bg-background shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={cn(
            "h-1 w-full shrink-0",
            priorityConfig[task.priority]?.bg,
          )}
        />

        <div className="shrink-0 px-5 pt-4 pb-3">
          <div className="mb-2.5 flex items-center gap-2">
            <span className="font-mono text-xs tracking-tight text-muted-foreground">
              {task.id}
            </span>
            <span className="text-muted-foreground/30">·</span>
            <Select
              value={columnIdForTask}
              onValueChange={(val) => onMoveTask(task, String(val))}
            >
              <SelectTrigger
                aria-label="Status"
                className="h-6 w-auto gap-1 rounded-md border-none bg-transparent px-1.5 text-xs font-medium shadow-none hover:bg-secondary"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {columns.map((col) => (
                  <SelectItem key={col.id} value={col.id}>
                    <span className="flex items-center gap-1.5">
                      <span
                        className={cn("size-1.5 rounded-full", col.dotColor)}
                      />
                      {col.title}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="ml-auto flex items-center gap-1.5">
              <Select
                value={task.priority}
                onValueChange={(val) =>
                  onUpdatePriority(task.id, val as KanbanTask["priority"])
                }
              >
                <SelectTrigger
                  aria-label="Priority"
                  className="h-6 w-auto gap-1 rounded-md border-none bg-transparent px-1.5 text-xs font-medium shadow-none hover:bg-secondary"
                >
                  <PriorityBadge priority={task.priority} iconSize="size-3" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(priorityConfig).map(([key]) => (
                    <SelectItem key={key} value={key}>
                      <PriorityBadge priority={key} iconSize="size-3" />
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                variant="ghost"
                size="icon-xs"
                aria-label="Close detail sheet"
                onClick={() => onOpenChange(false)}
              >
                <X className="size-3.5" />
              </Button>
            </div>
          </div>

          <h3 className="text-sm leading-snug font-semibold tracking-tight">
            {task.title}
          </h3>
          {task.description ? (
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              {task.description}
            </p>
          ) : (
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              No description provided.
            </p>
          )}

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {task.tags.length ? (
              task.tags.map((tag) => (
                <TagBadge key={tag.label} label={tag.label} color={tag.color} />
              ))
            ) : (
              <span className="text-xs text-muted-foreground">No tags</span>
            )}
          </div>
        </div>

        <div className="mx-5 h-px bg-border" />

        <div className="uipkge-kanban-task-board-scroll flex-1 overflow-y-auto">
          <div className="space-y-4 px-5 py-3">
            <div className="flex items-center gap-3">
              <UserAvatar
                name={task.assignee.name}
                color={task.assignee.color}
                size="md"
              />
              <div>
                <p className="text-sm leading-tight font-medium">
                  {task.assignee.name}
                </p>
                <p className="text-xs text-muted-foreground">Assignee</p>
              </div>
              <div className="ml-auto text-right">
                {task.dueDate ? (
                  <DueDateBadge dueDate={task.dueDate} />
                ) : (
                  <p className="flex items-center gap-1 text-xs leading-tight text-muted-foreground">
                    <Clock className="size-3" />
                    No due date
                  </p>
                )}
              </div>
            </div>

            {parentTask && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Parent:</span>
                <button
                  type="button"
                  className="cursor-pointer text-xs font-medium text-primary hover:underline"
                  onClick={() => onOpenTask(parentTask)}
                >
                  {parentTask.id} — {parentTask.title}
                </button>
              </div>
            )}

            <div>
              <h4 className="mb-2 text-xs font-semibold">
                Subtasks
                {task.subtaskIds.length > 0 && (
                  <span className="font-normal text-muted-foreground">
                    {" "}
                    ({task.subtaskIds.length})
                  </span>
                )}
              </h4>
              <SubtaskList
                subtaskIds={task.subtaskIds}
                columns={columns}
                compact
                onToggleSubtask={(sub, isDone) =>
                  onMoveTask(sub, isDone ? "in-progress" : "done")
                }
                onOpenTask={onOpenTask}
              />
            </div>

            <div className="h-px bg-border" />

            <div>
              <h4 className="mb-2 text-xs font-semibold">
                Comments
                {task.commentItems.length > 0 && (
                  <span className="font-normal text-muted-foreground">
                    {" "}
                    ({task.commentItems.length})
                  </span>
                )}
              </h4>
              <CommentList
                comments={task.commentItems}
                compact
                onAdd={(text) => onAddComment(task, text)}
              />
            </div>

            <div className="h-px bg-border" />

            <div>
              <h4 className="mb-2 text-xs font-semibold">
                Files
                {task.fileItems.length > 0 && (
                  <span className="font-normal text-muted-foreground">
                    {" "}
                    ({task.fileItems.length})
                  </span>
                )}
              </h4>
              {task.fileItems.length ? (
                <div className="space-y-1">
                  {task.fileItems.map((file) => {
                    const FileIcon = fileIconMap[file.type];
                    return (
                      <div
                        key={file.id}
                        className="group/file flex items-center gap-2.5 rounded-md px-1.5 py-1.5 transition-colors hover:bg-muted/50"
                      >
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted">
                          <FileIcon className="size-4 text-muted-foreground" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium">
                            {file.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {file.size}
                          </p>
                        </div>
                        <Button
                          aria-label="Download attachment"
                          variant="ghost"
                          size="icon"
                          className="size-7 shrink-0 opacity-0 group-hover/file:opacity-100"
                        >
                          <Download className="size-3.5" />
                        </Button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No files attached.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2 border-t px-5 py-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Done
          </Button>
        </div>
      </aside>
    </div>
  );
}
