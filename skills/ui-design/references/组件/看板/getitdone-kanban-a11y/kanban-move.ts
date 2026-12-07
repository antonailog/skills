import type { KanbanMove } from "./kanban";

export interface KanbanColumnData<T extends { id: string }> {
  id: string;
  items: T[];
}

export function applyKanbanMove<
  T extends { id: string },
  C extends KanbanColumnData<T>,
>(columns: C[], move: KanbanMove): C[] {
  const source = columns.find((c) => c.id === move.fromColumnId);
  const card = source?.items.find((i) => i.id === move.cardId);
  if (!card || !columns.some((c) => c.id === move.toColumnId)) return columns;
  return columns.map((c) => {
    const items = c.items.filter((i) => i.id !== move.cardId);
    if (c.id !== move.toColumnId) {
      return c.id === move.fromColumnId ? { ...c, items } : c;
    }
    const index = Math.max(0, Math.min(move.index, items.length));
    return {
      ...c,
      items: [...items.slice(0, index), card, ...items.slice(index)],
    };
  });
}

export function moveToColumn<
  T extends { id: string },
  C extends KanbanColumnData<T>,
>(columns: C[], cardId: string, toColumnId: string): C[] {
  const from = columns.find((c) => c.items.some((i) => i.id === cardId));
  const to = columns.find((c) => c.id === toColumnId);
  if (!from || !to || from.id === to.id) return columns;
  return applyKanbanMove(columns, {
    cardId,
    fromColumnId: from.id,
    toColumnId,
    index: to.items.length,
  });
}

export const kanbanColumnOf = <T extends { id: string }>(
  columns: KanbanColumnData<T>[],
  cardId: string,
) => columns.find((c) => c.items.some((i) => i.id === cardId))?.id;
