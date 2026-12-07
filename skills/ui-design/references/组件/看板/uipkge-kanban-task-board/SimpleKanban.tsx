"use client";

import * as React from "react";
import { Calendar, Check, GripVertical, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/ui/avatar";
import { Button } from "@/ui/button";

export interface SimpleKanbanItem {
  id: string;
  title: string;
  description?: string;
  date?: string;
  priority?: "low" | "medium" | "high" | "urgent";
  tag?: string;
  tagColor?: string;
  assignee?: {
    name: string;
    initials?: string;
  };
}

export interface SimpleKanbanColumn {
  id: string;
  title: string;
  color?: string;
  dotColor?: string;
  items: SimpleKanbanItem[];
}

export interface SimpleKanbanProps {
  columns: SimpleKanbanColumn[];
  onColumnsChange?: (columns: SimpleKanbanColumn[]) => void;
  onCardClick?: (item: SimpleKanbanItem, columnId: string) => void;
  onCardMove?: (
    item: SimpleKanbanItem,
    fromColumnId: string,
    toColumnId: string,
    newIndex: number,
  ) => void;
  allowAdd?: boolean;
  onAddItem?: (columnId: string, title: string) => void;
  className?: string;
  cardClassName?: string;
}

const DEFAULT_DOT_COLORS: Record<string, string> = {
  backlog: "bg-muted-foreground/60",
  todo: "bg-blue-500",
  "in-progress": "bg-amber-500",
  review: "bg-violet-500",
  done: "bg-emerald-500",
};

const PRIORITY_STYLES: Record<string, { label: string; class: string }> = {
  low: { label: "Low", class: "bg-muted text-muted-foreground" },
  medium: {
    label: "Medium",
    class: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  high: {
    label: "High",
    class: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  },
  urgent: {
    label: "Urgent",
    class: "bg-destructive/10 text-destructive font-medium",
  },
};

export function SimpleKanban({
  columns,
  onColumnsChange,
  onCardClick,
  onCardMove,
  allowAdd = true,
  onAddItem,
  className,
  cardClassName,
}: SimpleKanbanProps) {
  const [draggedId, setDraggedId] = React.useState<string | null>(null);
  const [dragOverColumnId, setDragOverColumnId] = React.useState<string | null>(
    null,
  );
  const [dropTargetIndex, setDropTargetIndex] = React.useState<number>(-1);
  const [addingColumnId, setAddingColumnId] = React.useState<string | null>(
    null,
  );
  const [newTitle, setNewTitle] = React.useState("");
  const lastDragTimeRef = React.useRef(0);

  const commit = React.useCallback(
    (mutator: (cols: SimpleKanbanColumn[]) => void) => {
      const next = columns.map((col) => ({
        ...col,
        items: [...col.items],
      }));
      mutator(next);
      onColumnsChange?.(next);
    },
    [columns, onColumnsChange],
  );

  function handleDragStart(e: React.DragEvent, id: string) {
    setDraggedId(id);
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", id);
    }
  }

  function handleDragEnd() {
    setDraggedId(null);
    setDragOverColumnId(null);
    setDropTargetIndex(-1);
    lastDragTimeRef.current = Date.now();
  }

  function handleDragOverColumn(
    e: React.DragEvent,
    columnId: string,
    itemsCount: number,
  ) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverColumnId(columnId);
    setDropTargetIndex(itemsCount);
  }

  function handleCardDragOver(
    e: React.DragEvent,
    columnId: string,
    index: number,
  ) {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "move";
    setDragOverColumnId(columnId);
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const midY = rect.top + rect.height / 2;
    const targetIdx = e.clientY < midY ? index : index + 1;
    setDropTargetIndex(targetIdx);
  }

  function handleDrop(e: React.DragEvent, targetColumnId: string) {
    e.preventDefault();
    if (!draggedId || !targetColumnId) {
      handleDragEnd();
      return;
    }

    let sourceColIdx = -1;
    let itemIdx = -1;
    for (let c = 0; c < columns.length; c++) {
      const col = columns[c];
      if (!col) continue;
      const idx = col.items.findIndex((item) => item.id === draggedId);
      if (idx !== -1) {
        sourceColIdx = c;
        itemIdx = idx;
        break;
      }
    }

    const targetColIdx = columns.findIndex((c) => c.id === targetColumnId);
    if (sourceColIdx === -1 || targetColIdx === -1) {
      handleDragEnd();
      return;
    }

    const sourceCol = columns[sourceColIdx];
    const targetCol = columns[targetColIdx];
    if (!sourceCol || !targetCol) {
      handleDragEnd();
      return;
    }

    commit((cols) => {
      const src = cols[sourceColIdx];
      const tgt = cols[targetColIdx];
      if (!src || !tgt) return;

      const [removed] = src.items.splice(itemIdx, 1);
      if (!removed) return;

      let at = dropTargetIndex;
      if (at < 0) at = tgt.items.length;
      if (sourceColIdx === targetColIdx && itemIdx < at) at--;

      tgt.items.splice(at, 0, removed);
      onCardMove?.(removed, sourceCol.id, targetColumnId, at);
    });

    handleDragEnd();
  }

  function handleInlineAdd(columnId: string) {
    if (!newTitle.trim()) {
      setAddingColumnId(null);
      return;
    }

    if (onAddItem) {
      onAddItem(columnId, newTitle.trim());
    } else {
      const newItem: SimpleKanbanItem = {
        id: `item-${Date.now()}`,
        title: newTitle.trim(),
      };
      commit((cols) => {
        const col = cols.find((c) => c.id === columnId);
        if (col) col.items.push(newItem);
      });
    }

    setNewTitle("");
    setAddingColumnId(null);
  }

  return (
    <div
      className={cn(
        "uipkge-kanban-task-board-scroll flex h-full w-full items-start gap-4 overflow-auto pb-2",
        className,
      )}
    >
      {columns.map((column) => {
        const isColumnOver = dragOverColumnId === column.id;
        const dot =
          column.dotColor ||
          column.color ||
          DEFAULT_DOT_COLORS[column.id] ||
          "bg-primary";

        return (
          <div
            key={column.id}
            className={cn(
              "flex w-72 shrink-0 flex-col rounded-xl border border-border/80 bg-muted/40 p-3 transition-colors",
              isColumnOver &&
                "border-primary/50 bg-muted/60 ring-2 ring-primary/10",
            )}
            onDragOver={(e) =>
              handleDragOverColumn(e, column.id, column.items.length)
            }
            onDrop={(e) => handleDrop(e, column.id)}
          >
            <div className="mb-3 flex items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2">
                <span className={cn("size-2 rounded-full", dot)} />
                <h3 className="text-sm font-semibold tracking-tight text-foreground">
                  {column.title}
                </h3>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground tabular-nums">
                  {column.items.length}
                </span>
              </div>
              {allowAdd && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7 rounded-lg text-muted-foreground hover:text-foreground"
                  aria-label={`Add item to ${column.title}`}
                  onClick={() => {
                    setAddingColumnId(column.id);
                    setNewTitle("");
                  }}
                >
                  <Plus className="size-3.5" />
                </Button>
              )}
            </div>

            <div className="flex min-h-[120px] flex-1 flex-col gap-2.5">
              {addingColumnId === column.id && (
                <div className="rounded-lg border border-border bg-card p-2.5 shadow-xs">
                  <input
                    type="text"
                    placeholder="Item title..."
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleInlineAdd(column.id);
                      if (e.key === "Escape") setAddingColumnId(null);
                    }}
                    className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground/60"
                  />
                  <div className="mt-2.5 flex items-center justify-end gap-1.5">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 px-2 text-xs"
                      onClick={() => setAddingColumnId(null)}
                    >
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      className="h-7 gap-1 px-2.5 text-xs"
                      onClick={() => handleInlineAdd(column.id)}
                    >
                      <Check className="size-3" />
                      Add
                    </Button>
                  </div>
                </div>
              )}

              {column.items.map((item, index) => {
                const isDragging = draggedId === item.id;
                const isDropTarget = isColumnOver && dropTargetIndex === index;

                return (
                  <React.Fragment key={item.id}>
                    {isDropTarget && !isDragging && (
                      <div className="h-1.5 w-full rounded-full bg-primary/25" />
                    )}
                    <div
                      role="button"
                      tabIndex={0}
                      draggable
                      onDragStart={(e) => handleDragStart(e, item.id)}
                      onDragEnd={handleDragEnd}
                      onDragOver={(e) =>
                        handleCardDragOver(e, column.id, index)
                      }
                      onClick={() => {
                        if (Date.now() - lastDragTimeRef.current < 150) return;
                        onCardClick?.(item, column.id);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onCardClick?.(item, column.id);
                        }
                      }}
                      className={cn(
                        "group relative flex cursor-grab flex-col gap-2 rounded-lg border border-border/80 bg-card p-3 text-card-foreground shadow-xs transition-colors hover:border-border hover:shadow-sm active:cursor-grabbing",
                        isDragging && "opacity-40 shadow-md ring-2 ring-primary/40",
                        cardClassName,
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="line-clamp-2 text-sm leading-snug font-medium text-foreground">
                          {item.title}
                        </p>
                        <GripVertical className="size-3.5 shrink-0 text-muted-foreground/30 opacity-0 transition-opacity group-hover:opacity-100" />
                      </div>

                      {item.description && (
                        <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                          {item.description}
                        </p>
                      )}

                      {(item.date ||
                        item.tag ||
                        item.priority ||
                        item.assignee) && (
                        <div className="mt-1 flex flex-wrap items-center justify-between gap-1.5 border-t border-border/40 pt-1.5 text-xs">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {item.date && (
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Calendar className="size-3 text-muted-foreground/70" />
                                <span>{item.date}</span>
                              </div>
                            )}
                            {item.tag && (
                              <span
                                className={cn(
                                  "rounded-md px-1.5 py-0.5 text-xs font-medium",
                                  item.tagColor ||
                                    "bg-secondary text-secondary-foreground",
                                )}
                              >
                                {item.tag}
                              </span>
                            )}
                            {item.priority && PRIORITY_STYLES[item.priority] && (
                              <span
                                className={cn(
                                  "rounded-md px-1.5 py-0.5 text-xs",
                                  PRIORITY_STYLES[item.priority].class,
                                )}
                              >
                                {PRIORITY_STYLES[item.priority].label}
                              </span>
                            )}
                          </div>
                          {item.assignee && (
                            <Avatar className="size-5 shrink-0 border border-background">
                              <AvatarFallback className="text-[10px] font-medium">
                                {item.assignee.initials ||
                                  item.assignee.name.slice(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                          )}
                        </div>
                      )}
                    </div>
                  </React.Fragment>
                );
              })}

              {isColumnOver &&
                dropTargetIndex >= column.items.length &&
                draggedId && (
                  <div className="h-1.5 w-full rounded-full bg-primary/25" />
                )}

              {column.items.length === 0 && addingColumnId !== column.id && (
                <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border/60 py-8 text-center text-xs text-muted-foreground/60">
                  Drop items here
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
