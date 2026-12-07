"use client";

import { MoreHorizontal } from "lucide-react";
import { useId, useRef, type ReactNode } from "react";
import { Button } from "@/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu";
import { DEFAULT_LABELS, useKanbanMoveNotice } from "./kanban";

export interface KanbanMoveTarget {
  id: string;
  label: string;
}

export interface KanbanMoveToMenuLabels {
  moveTo: string;
  actions: (title: string) => string;
  current: (column: string) => string;
}

export interface KanbanMoveToMenuProps {
  title: string;
  targets: KanbanMoveTarget[];
  currentId: string;
  onMove: (targetId: string) => void;
  children?: ReactNode;
  labels?: Partial<KanbanMoveToMenuLabels>;
}

const KanbanMoveToMenu = ({
  title,
  targets,
  currentId,
  onMove,
  children,
  labels,
}: KanbanMoveToMenuProps) => {
  const labelId = useId();
  const moveTo = labels?.moveTo ?? DEFAULT_LABELS.kanbanMoveTo;
  const actions = labels?.actions ?? DEFAULT_LABELS.kanbanCardActions;
  const current = labels?.current ?? DEFAULT_LABELS.kanbanCurrentColumn;
  const noteMove = useKanbanMoveNotice();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const movedRef = useRef(false);

  const select = (target: KanbanMoveTarget) => {
    const cardId = triggerRef.current?.closest<HTMLElement>(
      "[data-kanban-card]",
    )?.dataset.cardId;
    if (cardId) {
      movedRef.current = true;
      noteMove(cardId, target.label);
    }
    onMove(target.id);
  };

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          ref={triggerRef}
          variant="ghost"
          size="icon-xs"
          aria-label={actions(title)}
          className="text-muted-foreground hover:text-foreground"
        >
          <MoreHorizontal aria-hidden="true" className="size-3.5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        onCloseAutoFocus={(event) => {
          if (movedRef.current && !triggerRef.current?.isConnected) {
            event.preventDefault();
          }
          movedRef.current = false;
        }}
      >
        <DropdownMenuLabel id={labelId}>{moveTo}</DropdownMenuLabel>
        <DropdownMenuGroup aria-labelledby={labelId}>
          {targets.map((t) => (
            <DropdownMenuItem
              key={t.id}
              disabled={t.id === currentId}
              onSelect={() => select(t)}
            >
              {t.id === currentId ? current(t.label) : t.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
KanbanMoveToMenu.displayName = "KanbanMoveToMenu";

export { KanbanMoveToMenu };
