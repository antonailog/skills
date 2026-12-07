// 来源：https://shadcnspace.com/blocks/application/kanban | 许可证：MIT（shadcnspace/shadcnspace）
// 移植说明：完整保留 @dnd-kit 四列拖拽排序、DragOverlay 倾斜浮卡、列头行内新建任务与单卡悬停删除；适配 560px 迷你应用框并将外层 Card 替换为容器内自适应留白。
import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { RotateCcw } from "lucide-react";
import { Button } from "@/ui/button";
import { initialColumns } from "./data";
import KanbanColumn from "./kanban-column";
import type { Column, Task } from "./types";

export default function ShadcnspaceKanbanCrudDemo() {
  const [columns, setColumns] = useState<Column[]>(() =>
    initialColumns.map((col) => ({
      ...col,
      tasks: col.tasks.map((t) => ({ ...t })),
    })),
  );
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const findColumn = (id: string): Column | null => {
    const byId = columns.find((col) => col.id === id);
    if (byId) return byId;
    return (
      columns.find((col) => col.tasks.some((task) => task.id === id)) ?? null
    );
  };

  const handleDragStart = (event: DragStartEvent) => {
    const column = findColumn(event.active.id as string);
    const task = column?.tasks.find((t) => t.id === event.active.id) ?? null;
    setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeColumn = findColumn(active.id as string);
    const overColumn = findColumn(over.id as string);
    if (!activeColumn || !overColumn || activeColumn.id === overColumn.id) {
      return;
    }

    setColumns((prev) => {
      const currentActiveCol = prev.find((col) => col.id === activeColumn.id);
      const currentOverCol = prev.find((col) => col.id === overColumn.id);
      if (!currentActiveCol || !currentOverCol) return prev;

      const activeItems = currentActiveCol.tasks;
      const overItems = currentOverCol.tasks;
      const activeIndex = activeItems.findIndex((t) => t.id === active.id);
      const activeTaskItem = activeItems[activeIndex];
      if (!activeTaskItem) return prev;

      const overIndex = overItems.findIndex((t) => t.id === over.id);
      const insertAt = overIndex >= 0 ? overIndex : overItems.length;

      return prev.map((col) => {
        if (col.id === activeColumn.id) {
          return {
            ...col,
            tasks: activeItems.filter((t) => t.id !== active.id),
          };
        }
        if (col.id === overColumn.id) {
          const newTasks = [...overItems];
          newTasks.splice(insertAt, 0, activeTaskItem);
          return { ...col, tasks: newTasks };
        }
        return col;
      });
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);
    if (!over) return;

    const activeColumn = findColumn(active.id as string);
    const overColumn = findColumn(over.id as string);
    if (!activeColumn || !overColumn || activeColumn.id !== overColumn.id) {
      return;
    }

    const activeIndex = activeColumn.tasks.findIndex((t) => t.id === active.id);
    const overIndex = overColumn.tasks.findIndex((t) => t.id === over.id);
    if (overIndex === -1 || activeIndex === overIndex) return;

    setColumns((prev) =>
      prev.map((col) =>
        col.id === activeColumn.id
          ? { ...col, tasks: arrayMove(col.tasks, activeIndex, overIndex) }
          : col,
      ),
    );
  };

  const handleAddTask = (columnId: string, content: string) => {
    setColumns((prev) =>
      prev.map((col) =>
        col.id === columnId
          ? {
              ...col,
              tasks: [
                ...col.tasks,
                {
                  id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                  content,
                },
              ],
            }
          : col,
      ),
    );
  };

  const handleDeleteTask = (columnId: string, taskId: string) => {
    setColumns((prev) =>
      prev.map((col) =>
        col.id === columnId
          ? { ...col, tasks: col.tasks.filter((t) => t.id !== taskId) }
          : col,
      ),
    );
  };

  const handleReset = () => {
    setColumns(
      initialColumns.map((col) => ({
        ...col,
        tasks: col.tasks.map((t) => ({ ...t })),
      })),
    );
  };

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      <div className="flex shrink-0 items-center justify-between border-b px-5 py-2.5">
        <span className="text-sm font-medium text-foreground">Task Board</span>
        <Button size="xs" variant="ghost" onClick={handleReset}>
          <RotateCcw className="size-3.5" />
          Reset
        </Button>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="mx-auto w-full max-w-7xl">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <div className="flex items-start gap-4 w-full min-w-3xl">
              {columns.map((column) => (
                <KanbanColumn
                  key={column.id}
                  column={column}
                  onAddTask={handleAddTask}
                  onDeleteTask={handleDeleteTask}
                />
              ))}
            </div>
            <DragOverlay>
              {activeTask ? (
                <div className="bg-card flex items-start gap-2 p-3 rounded-xl shadow-md w-72 rotate-2 border border-border">
                  <p className="text-sm text-card-foreground wrap-break-word">
                    {activeTask.content}
                  </p>
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        </div>
      </div>
    </div>
  );
}
