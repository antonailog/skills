"use client";

import * as React from "react";
import { CheckCircle2, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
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
  assignees,
  priorityConfig,
  tagPresets,
} from "./useKanban";
import { RichTextInput } from "./ui-helpers";

interface AddTaskForm {
  title: string;
  description: string;
  priority: KanbanTask["priority"];
  assigneeKey: keyof typeof assignees;
  tagKeys: (keyof typeof tagPresets)[];
  subtaskTexts: string[];
}

const emptyForm = (): AddTaskForm => ({
  title: "",
  description: "",
  priority: "medium",
  assigneeKey: "alice",
  tagKeys: [],
  subtaskTexts: [],
});

export function KanbanAddTaskDialog({
  open,
  columns,
  initialColumnId,
  onOpenChange,
  onCreate,
}: {
  open: boolean;
  columns: KanbanColumnType[];
  initialColumnId: string;
  onOpenChange: (value: boolean) => void;
  onCreate: (columnId: string, tasks: KanbanTask[]) => void;
}) {
  const [columnId, setColumnId] = React.useState(initialColumnId);
  const [dueDate, setDueDate] = React.useState("");
  const [form, setForm] = React.useState<AddTaskForm>(emptyForm);
  const [newSubtaskText, setNewSubtaskText] = React.useState("");

  React.useEffect(() => {
    setColumnId(initialColumnId);
  }, [initialColumnId]);

  React.useEffect(() => {
    if (open) {
      setColumnId(initialColumnId);
      setForm(emptyForm());
      setDueDate("");
      setNewSubtaskText("");
    }
  }, [open, initialColumnId]);

  if (!open) return null;

  function addSubtask() {
    const text = newSubtaskText.trim();
    if (!text) return;
    setForm((f) => ({ ...f, subtaskTexts: [...f.subtaskTexts, text] }));
    setNewSubtaskText("");
  }

  function removeSubtask(index: number) {
    setForm((f) => ({
      ...f,
      subtaskTexts: f.subtaskTexts.filter((_, i) => i !== index),
    }));
  }

  function toggleTag(key: keyof typeof tagPresets) {
    setForm((f) => {
      const idx = f.tagKeys.indexOf(key);
      const tagKeys =
        idx >= 0 ? f.tagKeys.filter((k) => k !== key) : [...f.tagKeys, key];
      return { ...f, tagKeys };
    });
  }

  function submit() {
    if (!form.title.trim()) return;
    const maxId = columns
      .flatMap((c) => c.tasks)
      .reduce((max, t) => {
        const num = parseInt(t.id.replace(/^[A-Z]+-/, ""), 10);
        return num > max ? num : max;
      }, 0);
    const idPrefix =
      columns.flatMap((c) => c.tasks)[0]?.id.split("-")[0] ?? "TASK";
    const parentId = `${idPrefix}-${maxId + 1}`;
    const subtaskTasks: KanbanTask[] = form.subtaskTexts.map((text, i) => ({
      id: `${idPrefix}-${maxId + 2 + i}`,
      title: text,
      priority: "medium" as const,
      assignee: assignees[form.assigneeKey],
      tags: [],
      parentId,
      subtaskIds: [],
      commentItems: [],
      fileItems: [],
    }));
    const newTask: KanbanTask = {
      id: parentId,
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      priority: form.priority,
      assignee: assignees[form.assigneeKey],
      tags: form.tagKeys.map((k) => tagPresets[k]),
      dueDate: dueDate || undefined,
      subtaskIds: subtaskTasks.map((t) => t.id),
      commentItems: [],
      fileItems: [],
    };
    onCreate(columnId, [newTask, ...subtaskTasks]);
    onOpenChange(false);
  }

  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[1px]"
      onClick={() => onOpenChange(false)}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onOpenChange(false);
        }
      }}
    >
      <div
        role="dialog"
        aria-label="New Task"
        className="flex max-h-full w-full max-w-[560px] flex-col overflow-hidden rounded-xl border bg-background shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold">New Task</h3>
            <p className="text-xs text-muted-foreground">
              Adding task to{" "}
              {columns.find((c) => c.id === columnId)?.title ?? "column"}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Close modal"
            onClick={() => onOpenChange(false)}
          >
            <X className="size-3.5" />
          </Button>
        </div>

        <div className="uipkge-kanban-task-board-scroll grid gap-3.5 overflow-y-auto px-5 py-4">
          <div className="grid gap-1.5">
            <Label htmlFor="uipkge-task-title" className="text-xs">
              Title
            </Label>
            <Input
              id="uipkge-task-title"
              value={form.title}
              placeholder="Enter task title"
              className="h-8 text-sm"
              onChange={(e) =>
                setForm((f) => ({ ...f, title: e.target.value }))
              }
            />
          </div>

          <div className="grid gap-1.5">
            <Label className="text-xs">
              Description{" "}
              <span className="text-muted-foreground">(optional)</span>
            </Label>
            <RichTextInput
              value={form.description}
              onValueChange={(val) =>
                setForm((f) => ({ ...f, description: val }))
              }
              placeholder="Add context or acceptance criteria..."
              minHeight="56px"
              className="text-xs"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="uipkge-task-priority" className="text-xs">
                Priority
              </Label>
              <Select
                value={form.priority}
                onValueChange={(val) =>
                  setForm((f) => ({
                    ...f,
                    priority: val as KanbanTask["priority"],
                  }))
                }
              >
                <SelectTrigger
                  id="uipkge-task-priority"
                  size="sm"
                  className="w-full"
                >
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(priorityConfig).map(([key, config]) => (
                    <SelectItem key={key} value={key}>
                      {config.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="uipkge-task-assignee" className="text-xs">
                Assignee
              </Label>
              <Select
                value={form.assigneeKey}
                onValueChange={(val) =>
                  setForm((f) => ({
                    ...f,
                    assigneeKey: val as keyof typeof assignees,
                  }))
                }
              >
                <SelectTrigger
                  id="uipkge-task-assignee"
                  size="sm"
                  className="w-full"
                >
                  <SelectValue placeholder="Assignee" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(assignees).map(([key, person]) => (
                    <SelectItem key={key} value={key}>
                      {person.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="uipkge-task-column" className="text-xs">
                Column
              </Label>
              <Select value={columnId} onValueChange={setColumnId}>
                <SelectTrigger
                  id="uipkge-task-column"
                  size="sm"
                  className="w-full"
                >
                  <SelectValue placeholder="Column" />
                </SelectTrigger>
                <SelectContent>
                  {columns.map((col) => (
                    <SelectItem key={col.id} value={col.id}>
                      {col.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="uipkge-task-due" className="text-xs">
              Due Date{" "}
              <span className="text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="uipkge-task-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="h-8 text-xs"
            />
          </div>

          <div className="grid gap-1.5">
            <Label className="text-xs">
              Tags <span className="text-muted-foreground">(optional)</span>
            </Label>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(tagPresets).map(([key, tag]) => {
                const active = form.tagKeys.includes(
                  key as keyof typeof tagPresets,
                );
                return (
                  <button
                    key={key}
                    type="button"
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
                      active
                        ? "border-transparent bg-primary text-primary-foreground"
                        : "border-border bg-background text-foreground hover:bg-muted",
                    )}
                    onClick={() => toggleTag(key as keyof typeof tagPresets)}
                  >
                    {active && <CheckCircle2 className="size-3" />}
                    {tag.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label className="text-xs">
              Subtasks{" "}
              <span className="text-muted-foreground">(optional)</span>
            </Label>
            {form.subtaskTexts.length > 0 && (
              <div className="space-y-1.5">
                {form.subtaskTexts.map((text, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <span className="flex-1 text-xs">{text}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-6"
                      aria-label="Remove subtask"
                      onClick={() => removeSubtask(index)}
                    >
                      <X className="size-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
            <div className="flex items-center gap-2">
              <Input
                value={newSubtaskText}
                placeholder="Add a subtask"
                className="h-8 text-xs"
                onChange={(e) => setNewSubtaskText(e.target.value)}
                onKeyUp={(e) => e.key === "Enter" && addSubtask()}
              />
              <Button
                variant="outline"
                size="icon-sm"
                aria-label="Add subtask"
                onClick={addSubtask}
              >
                <Plus className="size-3.5" />
              </Button>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2 border-t px-5 py-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button size="sm" disabled={!form.title.trim()} onClick={submit}>
            Create Task
          </Button>
        </div>
      </div>
    </div>
  );
}
