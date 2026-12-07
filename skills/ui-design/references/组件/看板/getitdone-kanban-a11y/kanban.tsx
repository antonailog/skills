"use client";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useDraggable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragMoveEvent,
  type DragStartEvent,
  type PointerSensorOptions,
} from "@dnd-kit/core";
import { AlertCircle, Plus, RefreshCw } from "lucide-react";
import {
  Children,
  createContext,
  Fragment,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";

export type HeadingTag = "h2" | "h3" | "h4" | "h5" | "h6";

const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1";
const transitionBase = "transition-colors duration-150";

export const DEFAULT_LABELS = {
  add: "Add card",
  kanbanErrorTitle: "Could not load board",
  kanbanErrorDescription:
    "There was a problem loading the pipeline columns. Try again.",
  kanbanLoading: "Loading kanban board",
  kanbanEmptyColumn: "No cards yet",
  kanbanMoveTo: "Move to",
  kanbanCardActions: (title: string) => `Actions for ${title}`,
  kanbanCurrentColumn: (column: string) => `${column} (current)`,
  kanbanPosition: (column: string, position: number) =>
    `${column}, position ${position}`,
  kanbanPickedUp: (title: string | undefined, pos: string) =>
    `Picked up "${title ?? "card"}" at ${pos}. Use arrow keys to move, Space or Enter to drop, Escape to cancel.`,
  kanbanMoveCancelled: "Move cancelled. Card returned to its original column.",
  kanbanDropped: (title: string | undefined, pos: string) =>
    `Dropped "${title ?? "card"}" at ${pos}.`,
  kanbanDroppedInPlace: "Dropped card back in its original position.",
  kanbanMovedTo: (columnLabel: string) => `Moved card to ${columnLabel}.`,
  kanbanMoveReverted: (title: string) =>
    `Save failed. Restored "${title}" and returned focus.`,
};

export interface KanbanMove {
  cardId: string;
  fromColumnId: string;
  toColumnId: string;
  index: number;
}

interface DropTarget {
  columnId: string;
  index: number;
}

type KanbanColumnWidth = "fixed" | "fluid";

interface KanbanContextValue {
  columnWidth: KanbanColumnWidth;
  movable: boolean;
  grabbedId: string | null;
  target: DropTarget | null;
  setTarget: (target: DropTarget | null) => void;
  grab: (id: string) => void;
  commit: () => void;
  cancel: () => void;
  getBoard: () => HTMLElement | null;
  registerFace: (id: string, face: ReactNode) => void;
  noteMove: (cardId: string, columnLabel: string) => void;
}

const KanbanContext = createContext<KanbanContextValue | null>(null);

const useKanban = () => {
  const ctx = useContext(KanbanContext);
  if (!ctx) throw new Error("KanbanColumn must be rendered inside <Kanban>");
  return ctx;
};

const standaloneKanban: KanbanContextValue = {
  columnWidth: "fixed",
  movable: false,
  grabbedId: null,
  target: null,
  setTarget: () => undefined,
  grab: () => undefined,
  commit: () => undefined,
  cancel: () => undefined,
  getBoard: () => null,
  registerFace: () => undefined,
  noteMove: () => undefined,
};

export const useKanbanMoveNotice = () =>
  useContext(KanbanContext)?.noteMove ?? standaloneKanban.noteMove;

export const KANBAN_POINTER_ACTIVATION = { distance: 4 } as const;
export const KANBAN_TOUCH_ACTIVATION = { delay: 250, tolerance: 12 } as const;

const suspendSnapWhileTouching = (board: HTMLElement) => {
  board.dataset.touching = "true";
  const release = () => {
    delete board.dataset.touching;
    document.removeEventListener("pointerup", release, true);
    document.removeEventListener("pointercancel", release, true);
    document.removeEventListener("touchend", release, true);
    document.removeEventListener("touchcancel", release, true);
  };
  document.addEventListener("pointerup", release, true);
  document.addEventListener("pointercancel", release, true);
  document.addEventListener("touchend", release, true);
  document.addEventListener("touchcancel", release, true);
};

export const KANBAN_AUTOSCROLL_ARM_DISTANCE = 16;

export const KANBAN_AUTOSCROLL = {
  acceleration: 4,
  threshold: { x: 0.15, y: 0.15 },
} as const;
export const kanbanAutoScroll = KANBAN_AUTOSCROLL;

export const KANBAN_FOCUS_WAIT_MS = 5000;
export const KANBAN_REVERT_WATCH_MS = 15000;

class KanbanPointerSensor extends PointerSensor {
  static activators = [
    {
      eventName: "onPointerDown" as const,
      handler: (
        event: { nativeEvent: PointerEvent },
        options: PointerSensorOptions,
      ) => {
        if (event.nativeEvent.pointerType === "touch") return false;
        return PointerSensor.activators[0].handler(
          event as never,
          options as never,
        );
      },
    },
  ];
}

export const useKanbanSensors = () =>
  useSensors(
    useSensor(KanbanPointerSensor, {
      activationConstraint: KANBAN_POINTER_ACTIVATION,
    }),
    useSensor(TouchSensor, { activationConstraint: KANBAN_TOUCH_ACTIVATION }),
  );

const columnElements = (board: HTMLElement) =>
  Array.from(board.querySelectorAll<HTMLElement>("[data-kanban-column]"));
const cardElements = (column: HTMLElement) =>
  Array.from(column.querySelectorAll<HTMLElement>("[data-kanban-card]"));

export const resolveKanbanTarget = (
  board: HTMLElement,
  point: { x: number; y: number },
  grabbedId: string | null,
): DropTarget | null => {
  const rect = board.getBoundingClientRect();
  if (
    point.x < rect.left ||
    point.x > rect.right ||
    point.y < rect.top ||
    point.y > rect.bottom
  )
    return null;
  const columns = columnElements(board);
  if (columns.length === 0) return null;
  const distance = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    return point.x < r.left
      ? r.left - point.x
      : point.x > r.right
        ? point.x - r.right
        : 0;
  };
  const column = columns.reduce(
    (best, el) => (distance(el) < distance(best) ? el : best),
    columns[0],
  );
  const items = cardElements(column).filter(
    (el) => el.dataset.cardId !== grabbedId,
  );
  const at = items.findIndex((el) => {
    const r = el.getBoundingClientRect();
    return point.y < r.top + r.height / 2;
  });
  return {
    columnId: column.dataset.columnId ?? "",
    index: at === -1 ? items.length : at,
  };
};

const pointerOf = (
  event: Event | null | undefined,
): { x: number; y: number } | null => {
  if (!event) return null;
  const touch =
    (event as TouchEvent).touches?.[0] ??
    (event as TouchEvent).changedTouches?.[0];
  const source = touch ?? (event as MouseEvent);
  return typeof source.clientX === "number"
    ? { x: source.clientX, y: source.clientY }
    : null;
};

const columnWidthClass = (width: KanbanColumnWidth, grow: boolean) =>
  width === "fluid"
    ? "min-w-[228px] flex-1 basis-[228px]"
    : cn("w-[288px] min-w-[288px] shrink-0", grow && "grow");

const useReducedMotion = () => {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    query.addEventListener?.("change", onChange);
    return () => query.removeEventListener?.("change", onChange);
  }, []);
  return reduced;
};

export interface KanbanProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  "aria-label": string;
  state?: "default" | "loading" | "error";
  onMove?: (move: KanbanMove) => void;
  onRetry?: () => void;
  onAnnouncement?: (text: string) => void;
  errorTitle?: string;
  errorDescription?: string;
  loadingLabel?: string;
  loadingColumns?: number;
  columnWidth?: KanbanColumnWidth;
  overflowHint?: boolean;
}

const Kanban = forwardRef<HTMLDivElement, KanbanProps>(
  (
    {
      className,
      children,
      state = "default",
      onMove,
      onRetry,
      onAnnouncement,
      errorTitle = DEFAULT_LABELS.kanbanErrorTitle,
      errorDescription = DEFAULT_LABELS.kanbanErrorDescription,
      loadingLabel = DEFAULT_LABELS.kanbanLoading,
      loadingColumns = 4,
      columnWidth = "fixed",
      overflowHint = false,
      ...props
    },
    ref,
  ) => {
    const boardRef = useRef<HTMLDivElement | null>(null);
    const [grabbedId, setGrabbedId] = useState<string | null>(null);
    const [target, setTarget] = useState<DropTarget | null>(null);
    const [announcement, setAnnouncementState] = useState("");
    const [focusAfterMove, setFocusAfterMove] = useState<{
      id: string;
      fromColumnId?: string;
    } | null>(null);
    const [revertWatch, setRevertWatch] = useState<{
      id: string;
      columnId: string;
      index: number;
      nonce: number;
      node: HTMLElement | null;
    } | null>(null);
    const leftOrigin = useRef(false);
    const interactingRef = useRef(false);
    const movable = Boolean(onMove);
    const dndId = useId();
    const reducedMotion = useReducedMotion();
    const targetRef = useRef<DropTarget | null>(null);
    const pointerRef = useRef<{ x: number; y: number } | null>(null);
    const faces = useRef(new Map<string, ReactNode>());
    const [dragId, setDragId] = useState<string | null>(null);
    interactingRef.current = Boolean(dragId || grabbedId);
    const [scrollArmed, setScrollArmed] = useState(false);
    const dragOriginRef = useRef<{ x: number; y: number } | null>(null);
    const [dndContainer] = useState<HTMLElement | undefined>(() =>
      typeof document === "undefined"
        ? undefined
        : document.createElement("div"),
    );
    const sensors = useKanbanSensors();

    const setAnnouncement = useCallback(
      (text: string) => {
        setAnnouncementState(text);
        onAnnouncement?.(text);
      },
      [onAnnouncement],
    );

    const setRefs = (node: HTMLDivElement | null) => {
      boardRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as { current: HTMLDivElement | null }).current = node;
    };

    const findCard = useCallback((id: string) => {
      const board = boardRef.current;
      if (!board) return null;
      const el = board.querySelector<HTMLElement>(
        `[data-kanban-card][data-card-id="${CSS.escape(id)}"]`,
      );
      const column = el?.closest<HTMLElement>("[data-kanban-column]");
      if (!el || !column) return null;
      const siblings = cardElements(column).filter((c) => c !== el);
      return {
        el,
        column,
        columnId: column.dataset.columnId ?? "",
        index: cardElements(column).indexOf(el),
        others: siblings,
      };
    }, []);

    const describe = useCallback((t: DropTarget) => {
      const board = boardRef.current;
      if (!board) return "";
      const column = columnElements(board).find(
        (c) => c.dataset.columnId === t.columnId,
      );
      return column
        ? DEFAULT_LABELS.kanbanPosition(
            column.getAttribute("aria-label") ?? t.columnId,
            t.index + 1,
          )
        : "";
    }, []);

    const grab = useCallback(
      (id: string) => {
        const info = findCard(id);
        if (!info) return;
        setGrabbedId(id);
        const initial = { columnId: info.columnId, index: info.index };
        targetRef.current = initial;
        setTarget(initial);
        setAnnouncement(
          DEFAULT_LABELS.kanbanPickedUp(
            info.el.dataset.cardTitle,
            describe(initial),
          ),
        );
      },
      [describe, findCard, setAnnouncement],
    );

    const cancel = useCallback(() => {
      if (grabbedId) setAnnouncement(DEFAULT_LABELS.kanbanMoveCancelled);
      setFocusAfterMove(grabbedId ? { id: grabbedId } : null);
      setGrabbedId(null);
      targetRef.current = null;
      setTarget(null);
    }, [grabbedId, setAnnouncement]);

    const finish = useCallback(
      (id: string, next: DropTarget) => {
        const info = findCard(id);
        if (info && onMove) {
          const unchanged =
            info.columnId === next.columnId && info.index === next.index;
          if (!unchanged) {
            leftOrigin.current = false;
            setRevertWatch({
              id,
              columnId: info.columnId,
              index: info.index,
              nonce: Date.now(),
              node: info.el.querySelector<HTMLElement>("[data-kanban-handle]"),
            });
            onMove({
              cardId: id,
              fromColumnId: info.columnId,
              toColumnId: next.columnId,
              index: next.index,
            });
            setAnnouncement(
              DEFAULT_LABELS.kanbanDropped(
                info.el.dataset.cardTitle,
                describe(next),
              ),
            );
          } else {
            setAnnouncement(DEFAULT_LABELS.kanbanDroppedInPlace);
          }
        }
        setFocusAfterMove({
          id,
          fromColumnId:
            info && info.columnId !== next.columnId ? info.columnId : undefined,
        });
        setGrabbedId(null);
        targetRef.current = null;
        setTarget(null);
      },
      [describe, findCard, onMove, setAnnouncement],
    );

    const commit = useCallback(() => {
      if (grabbedId && target) finish(grabbedId, target);
    }, [finish, grabbedId, target]);

    const updateTarget = useCallback(
      (next: DropTarget | null) => {
        const prev = targetRef.current;
        if (prev?.columnId === next?.columnId && prev?.index === next?.index)
          return;
        targetRef.current = next;
        setTarget(next);
        if (next && grabbedId) setAnnouncement(describe(next));
      },
      [describe, grabbedId, setAnnouncement],
    );

    const registerFace = useCallback((id: string, face: ReactNode) => {
      faces.current.set(id, face);
    }, []);

    const noteMove = useCallback(
      (cardId: string, columnLabel: string) => {
        setAnnouncement(DEFAULT_LABELS.kanbanMovedTo(columnLabel));
        const origin = findCard(cardId);
        leftOrigin.current = false;
        if (origin) {
          setRevertWatch({
            id: cardId,
            columnId: origin.columnId,
            index: origin.index,
            nonce: Date.now(),
            node: origin.el.querySelector<HTMLElement>("[data-kanban-handle]"),
          });
        }
        setFocusAfterMove({ id: cardId, fromColumnId: origin?.columnId });
      },
      [findCard, setAnnouncement],
    );

    useEffect(() => {
      if (!dragId) return;
      const track = (event: Event) => {
        const point = pointerOf(event);
        if (!point) return;
        pointerRef.current = point;
        const origin = dragOriginRef.current;
        if (
          origin &&
          Math.hypot(point.x - origin.x, point.y - origin.y) >=
            KANBAN_AUTOSCROLL_ARM_DISTANCE
        ) {
          dragOriginRef.current = null;
          setScrollArmed(true);
        }
      };
      document.addEventListener("pointermove", track, {
        capture: true,
        passive: true,
      });
      document.addEventListener("touchmove", track, {
        capture: true,
        passive: true,
      });
      return () => {
        document.removeEventListener("pointermove", track, { capture: true });
        document.removeEventListener("touchmove", track, { capture: true });
      };
    }, [dragId]);

    const pointerTarget = (event: DragMoveEvent) => {
      const point = pointerRef.current ?? pointerOf(event.activatorEvent);
      const board = boardRef.current;
      if (!point || !board) return null;
      return resolveKanbanTarget(board, point, String(event.active.id));
    };

    const handleDragStart = (event: DragStartEvent) => {
      const id = String(event.active.id);
      setDragId(id);
      dragOriginRef.current = pointerOf(event.activatorEvent);
      setScrollArmed(false);
      grab(id);
    };

    const handleDragMove = (event: DragMoveEvent) => {
      if (grabbedId !== String(event.active.id)) return;
      updateTarget(pointerTarget(event));
    };

    const handleDragEnd = (event: DragEndEvent) => {
      const id = String(event.active.id);
      const next = pointerTarget(event as DragMoveEvent) ?? targetRef.current;
      setDragId(null);
      if (next) finish(id, next);
      else cancel();
    };

    const handleDragCancel = () => {
      setDragId(null);
      cancel();
    };

    useEffect(() => {
      if (!focusAfterMove) return undefined;
      const board = boardRef.current;
      const mayTakeFocus = () => {
        const active = document.activeElement;
        return (
          !active || active === document.body || Boolean(board?.contains(active))
        );
      };
      const busy = () =>
        interactingRef.current || Boolean(board?.dataset.touching);
      const tryFocus = () => {
        if (busy()) return false;
        const info = findCard(focusAfterMove.id);
        const handle = info?.el.querySelector<HTMLElement>(
          "[data-kanban-handle]",
        );
        if (
          focusAfterMove.fromColumnId &&
          info?.columnId === focusAfterMove.fromColumnId
        ) {
          const active = document.activeElement;
          if (handle && (!active || active === document.body)) {
            handle.focus({ preventScroll: true });
          }
          return false;
        }
        if (!handle) return false;
        if (mayTakeFocus()) handle.focus({ preventScroll: true });
        setFocusAfterMove(null);
        return true;
      };
      if (tryFocus()) return undefined;
      const observer = new MutationObserver(() => {
        if (tryFocus()) observer.disconnect();
      });
      if (board) observer.observe(board, { childList: true, subtree: true });
      const timer = setTimeout(
        () => setFocusAfterMove(null),
        KANBAN_FOCUS_WAIT_MS,
      );
      return () => {
        observer.disconnect();
        clearTimeout(timer);
      };
    }, [focusAfterMove, findCard, children]);

    useEffect(() => {
      if (!revertWatch) return undefined;
      const board = boardRef.current;
      const atOrigin = () => {
        const info = findCard(revertWatch.id);
        return info
          ? info.columnId === revertWatch.columnId &&
              info.index === revertWatch.index
          : null;
      };
      const check = () => {
        if (interactingRef.current || board?.dataset.touching) return false;
        const here = atOrigin();
        if (here === null) return false;
        if (!here) {
          leftOrigin.current = true;
          return false;
        }
        if (
          !leftOrigin.current &&
          (!revertWatch.node || revertWatch.node.isConnected)
        ) {
          return false;
        }
        const active = document.activeElement;
        const handle = findCard(revertWatch.id)?.el.querySelector<HTMLElement>(
          "[data-kanban-handle]",
        );
        if (
          handle &&
          (!active ||
            active === document.body ||
            Boolean(board?.contains(active)))
        ) {
          handle.focus({ preventScroll: true });
          setAnnouncement(
            DEFAULT_LABELS.kanbanMoveReverted(
              handle.closest<HTMLElement>("[data-kanban-card]")?.dataset
                .cardTitle ?? "",
            ),
          );
        }
        setRevertWatch(null);
        return true;
      };
      if (check()) return undefined;
      const observer = new MutationObserver(() => {
        if (check()) observer.disconnect();
      });
      if (board) observer.observe(board, { childList: true, subtree: true });
      const timer = setTimeout(
        () => setRevertWatch(null),
        KANBAN_REVERT_WATCH_MS,
      );
      return () => {
        observer.disconnect();
        clearTimeout(timer);
      };
    }, [revertWatch, findCard, setAnnouncement]);

    const pendingId = focusAfterMove?.id ?? revertWatch?.id ?? null;
    const armed = Boolean(focusAfterMove || revertWatch);
    useEffect(() => {
      if (!armed) return undefined;
      const insidePending = (t: EventTarget | null) => {
        const card =
          t instanceof Element
            ? t.closest<HTMLElement>("[data-kanban-card]")
            : null;
        return Boolean(card && card.dataset.cardId === pendingId);
      };
      const disarm = () => {
        setFocusAfterMove(null);
        setRevertWatch(null);
      };
      const onPress = () => disarm();
      const onKey = (event: Event) => {
        if (!insidePending(event.target)) disarm();
      };
      const onFocusIn = (event: Event) => {
        const t = event.target;
        if (
          t === document.body ||
          t === document.documentElement ||
          insidePending(t)
        )
          return;
        disarm();
      };
      document.addEventListener("pointerdown", onPress, true);
      document.addEventListener("touchstart", onPress, true);
      document.addEventListener("keydown", onKey, true);
      document.addEventListener("focusin", onFocusIn, true);
      return () => {
        document.removeEventListener("pointerdown", onPress, true);
        document.removeEventListener("touchstart", onPress, true);
        document.removeEventListener("keydown", onKey, true);
        document.removeEventListener("focusin", onFocusIn, true);
      };
    }, [armed, pendingId]);

    const [needsTabStop, setNeedsTabStop] = useState(false);
    useEffect(() => {
      const board = boardRef.current;
      if (!board) return undefined;
      const measure = () => {
        const scrollable = board.scrollWidth - board.clientWidth > 1;
        const focusable = board.querySelector(
          'button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        setNeedsTabStop(scrollable && !focusable);
      };
      measure();
      const observer =
        typeof ResizeObserver === "undefined"
          ? null
          : new ResizeObserver(measure);
      observer?.observe(board);
      Array.from(board.children).forEach((child) => observer?.observe(child));
      return () => observer?.disconnect();
    });

    const [overflowSides, setOverflowSides] = useState({
      start: false,
      end: false,
    });
    useEffect(() => {
      const board = boardRef.current;
      if (!overflowHint || !board) return;
      const measure = () => {
        const max = board.scrollWidth - board.clientWidth;
        const start = max > 1 && board.scrollLeft > 1;
        const end = max > 1 && board.scrollLeft < max - 1;
        setOverflowSides((prev) =>
          prev.start === start && prev.end === end ? prev : { start, end },
        );
      };
      measure();
      board.addEventListener("scroll", measure, { passive: true });
      const observer =
        typeof ResizeObserver === "undefined"
          ? null
          : new ResizeObserver(measure);
      observer?.observe(board);
      Array.from(board.children).forEach((child) => observer?.observe(child));
      return () => {
        board.removeEventListener("scroll", measure);
        observer?.disconnect();
      };
    }, [overflowHint, state, children]);

    const value = useMemo<KanbanContextValue>(
      () => ({
        columnWidth,
        movable,
        grabbedId,
        target,
        setTarget: updateTarget,
        grab,
        commit,
        cancel,
        getBoard: () => boardRef.current,
        registerFace,
        noteMove,
      }),
      [
        columnWidth,
        movable,
        grabbedId,
        target,
        updateTarget,
        grab,
        commit,
        cancel,
        registerFace,
        noteMove,
      ],
    );

    if (state === "loading") {
      return (
        <div
          ref={setRefs}
          className={cn(
            "flex h-full min-w-0 max-w-full snap-x gap-3 overflow-x-auto overscroll-x-contain pb-1",
            className,
          )}
          {...props}
          role="status"
          aria-label={loadingLabel}
          aria-busy="true"
        >
          {Array.from({ length: loadingColumns }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "flex flex-col gap-2 rounded-lg bg-muted/60 p-2.5",
                columnWidthClass(columnWidth, true),
              )}
            >
              <div className="mx-1 my-1 h-3.5 w-1/3 animate-pulse rounded bg-muted-foreground/20" />
              {[0, 1, 2].map((c) => (
                <div
                  key={c}
                  className="flex flex-col gap-2 rounded-lg border bg-card p-3"
                >
                  <div className="h-3.5 w-2/3 animate-pulse rounded bg-muted-foreground/20" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-muted-foreground/15" />
                </div>
              ))}
            </div>
          ))}
        </div>
      );
    }

    if (state === "error") {
      return (
        <div
          ref={setRefs}
          className={cn(
            "flex h-full items-center justify-center p-6",
            className,
          )}
          {...props}
        >
          <div className="flex max-w-sm flex-col items-center gap-3 rounded-xl border bg-card p-6 text-center shadow-xs">
            <div className="flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="size-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold">{errorTitle}</h3>
              <p className="text-xs text-muted-foreground">
                {errorDescription}
              </p>
            </div>
            {onRetry && (
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5"
                onClick={onRetry}
              >
                <RefreshCw className="size-3.5" />
                Retry
              </Button>
            )}
          </div>
        </div>
      );
    }

    return (
      <KanbanContext.Provider value={value}>
        <DndContext
          id={dndId}
          sensors={movable ? sensors : []}
          autoScroll={movable && scrollArmed ? kanbanAutoScroll : false}
          accessibility={{
            container: dndContainer,
            announcements: {
              onDragStart: () => undefined,
              onDragOver: () => undefined,
              onDragEnd: () => undefined,
              onDragCancel: () => undefined,
            },
            screenReaderInstructions: { draggable: "" },
          }}
          onDragStart={handleDragStart}
          onDragMove={handleDragMove}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <div
            ref={setRefs}
            role="group"
            tabIndex={needsTabStop ? 0 : undefined}
            data-overflow-start={
              overflowHint && overflowSides.start ? "true" : undefined
            }
            data-overflow-end={
              overflowHint && overflowSides.end ? "true" : undefined
            }
            data-autoscroll={
              dragId ? (scrollArmed ? "armed" : "pending") : undefined
            }
            className={cn(
              "relative flex h-full min-w-0 max-w-full snap-x gap-3 overflow-x-auto overscroll-x-contain pb-1 data-[touching=true]:snap-none",
              dragId && "snap-none",
              overflowHint &&
                "[--kanban-fade:2rem] data-[overflow-end=true]:[mask-image:linear-gradient(to_right,#000_calc(100%-var(--kanban-fade)),transparent)] data-[overflow-start=true]:[mask-image:linear-gradient(to_left,#000_calc(100%-var(--kanban-fade)),transparent)] data-[overflow-start=true]:data-[overflow-end=true]:[mask-image:linear-gradient(to_right,transparent,#000_var(--kanban-fade),#000_calc(100%-var(--kanban-fade)),transparent)]",
              className,
            )}
            {...props}
            onTouchStartCapture={(event) => {
              suspendSnapWhileTouching(event.currentTarget);
              pointerRef.current = pointerOf(event.nativeEvent);
              props.onTouchStartCapture?.(event);
            }}
            onPointerDownCapture={(event) => {
              if (event.pointerType === "touch") {
                suspendSnapWhileTouching(event.currentTarget);
              }
              pointerRef.current = pointerOf(event.nativeEvent);
              props.onPointerDownCapture?.(event);
            }}
          >
            {children}
            <div aria-live="assertive" role="status" className="sr-only">
              {announcement}
            </div>
          </div>
          <DragOverlay dropAnimation={reducedMotion ? null : undefined}>
            {dragId ? faces.current.get(dragId) : null}
          </DragOverlay>
        </DndContext>
      </KanbanContext.Provider>
    );
  },
);
Kanban.displayName = "Kanban";

const stageDot = {
  1: "bg-slate-500",
  2: "bg-blue-500",
  3: "bg-amber-500",
  4: "bg-violet-500",
  5: "bg-emerald-500",
  internal: "bg-zinc-400",
} as const;

export interface KanbanColumnProps
  extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  id: string;
  title: ReactNode;
  titleAs?: HeadingTag;
  label?: string;
  count?: number;
  meta?: ReactNode;
  headerExtra?: ReactNode;
  emptyLabel?: ReactNode;
  emptyText?: ReactNode;
  addText?: string;
  onAdd?: () => void;
  selected?: boolean;
  stage?: keyof typeof stageDot;
  dotColor?: string;
  getItemId?: (child: ReactElement) => string | undefined;
}

const KanbanColumn = forwardRef<HTMLElement, KanbanColumnProps>(
  (
    {
      className,
      id,
      title,
      titleAs: Title = "h3",
      label,
      count,
      meta,
      headerExtra,
      emptyLabel: emptyLabelProp,
      emptyText,
      addText,
      onAdd,
      selected,
      stage,
      dotColor,
      getItemId,
      children,
      ...props
    },
    ref,
  ) => {
    const emptyLabel =
      emptyText ?? emptyLabelProp ?? DEFAULT_LABELS.kanbanEmptyColumn;
    const ctx = useKanban();
    const cards = Children.toArray(children).filter(
      isValidElement,
    ) as ReactElement<{ id?: string }>[];
    const isTarget = ctx.target?.columnId === id && ctx.grabbedId != null;
    const name = label ?? (typeof title === "string" ? title : id);
    const listRef = useRef<HTMLUListElement | null>(null);
    const [domGrabbed, setDomGrabbed] = useState(-1);
    useLayoutEffect(() => {
      const grabbedId = ctx.grabbedId;
      if (grabbedId == null) {
        setDomGrabbed(-1);
        return;
      }
      const items = Array.from(
        listRef.current?.querySelectorAll<HTMLElement>(
          ":scope > [data-kanban-card]",
        ) ?? [],
      );
      setDomGrabbed(items.findIndex((el) => el.dataset.cardId === grabbedId));
    }, [ctx.grabbedId, cards.length]);

    const idOf = (card: ReactElement<{ id?: string }>) =>
      getItemId?.(card) ??
      (typeof card.props.id === "string" ? card.props.id : undefined);
    const propGrabbed =
      ctx.grabbedId == null
        ? -1
        : cards.findIndex((card) => idOf(card) === ctx.grabbedId);
    const grabbedIndex = propGrabbed >= 0 ? propGrabbed : domGrabbed;

    const emptySlot =
      cards.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
          {emptyLabel}
        </div>
      ) : null;

    const rendered: ReactNode[] = [];
    let slot = 0;
    cards.forEach((card, position) => {
      const grabbed = position === grabbedIndex;
      if (isTarget && !grabbed && ctx.target?.index === slot) {
        rendered.push(<DropMarker key="drop-marker" />);
      }
      rendered.push(card);
      if (!grabbed) slot += 1;
    });
    if (isTarget && ctx.target && ctx.target.index >= slot) {
      rendered.push(<DropMarker key="drop-marker" />);
    }

    return (
      <section
        ref={ref}
        aria-label={name}
        data-kanban-column=""
        data-column-id={id}
        data-selected={selected || undefined}
        data-stage={stage}
        data-drop-target={isTarget || undefined}
        className={cn(
          "flex h-full snap-start flex-col gap-2 rounded-lg border border-transparent bg-muted/60 p-2.5 transition-colors dark:bg-muted/35",
          columnWidthClass(ctx.columnWidth, false),
          "data-[selected=true]:border-primary data-[drop-target=true]:border-primary data-[drop-target=true]:bg-muted",
          className,
        )}
        {...props}
      >
        <header className="mx-1 mt-0.5 flex flex-col gap-0.5 text-foreground">
          <div className="flex items-center gap-2 text-sm font-semibold">
            {dotColor ? (
              <span
                aria-hidden="true"
                data-column-dot=""
                className={cn(
                  "h-2 w-2 shrink-0 rounded-full",
                  dotColor.startsWith("bg-") ? dotColor : "bg-current",
                )}
                style={
                  dotColor.startsWith("bg-")
                    ? undefined
                    : { backgroundColor: dotColor }
                }
              />
            ) : stage ? (
              <span
                aria-hidden="true"
                data-column-dot=""
                className={cn("h-2 w-2 shrink-0 rounded-full", stageDot[stage])}
              />
            ) : null}
            <Title className="truncate text-sm font-semibold">{title}</Title>
            {count != null ? (
              <span className="text-xs font-normal text-muted-foreground tabular-nums">
                {count}
              </span>
            ) : null}
            {meta != null ? (
              <span className="ml-auto text-xs font-normal text-muted-foreground tabular-nums">
                {meta}
              </span>
            ) : null}
          </div>
          {headerExtra != null ? (
            <div
              className="text-[11px] text-muted-foreground"
              data-kanban-header-extra=""
            >
              {headerExtra}
            </div>
          ) : null}
        </header>

        {emptySlot}
        <ul
          ref={listRef}
          className="-m-1 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-1"
        >
          {rendered}
        </ul>

        {onAdd ? (
          <button
            type="button"
            onClick={onAdd}
            className={cn(
              "flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-left text-xs text-muted-foreground hover:bg-muted hover:text-foreground",
              transitionBase,
              focusRing,
            )}
          >
            <Plus aria-hidden="true" className="size-3.5" />
            {addText ?? DEFAULT_LABELS.add}
          </button>
        ) : null}
      </section>
    );
  },
);
KanbanColumn.displayName = "KanbanColumn";

const flattenActions = (node: ReactNode): ReactNode[] =>
  Children.toArray(node).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? flattenActions(child.props.children)
      : [child],
  );

const DropMarker = () => (
  <li
    aria-hidden="true"
    data-kanban-drop-marker=""
    className="h-1 shrink-0 rounded-full bg-primary"
  />
);

export interface KanbanCardProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  id: string;
  title: string;
  subtitle?: ReactNode;
  code?: string;
  leading?: ReactNode;
  selected?: boolean;
  actions?: ReactNode;
  actionsPlacement?: "top" | "bottom" | "inline";
  titleLines?: 1 | 2;
}

const KanbanCard = forwardRef<HTMLDivElement, KanbanCardProps>(
  (
    {
      className,
      id,
      title,
      subtitle,
      code,
      leading,
      selected,
      actions,
      actionsPlacement = "top",
      titleLines = 1,
      children,
      onClick,
      onKeyDown,
      ...props
    },
    ref,
  ) => {
    const boardCtx = useContext(KanbanContext);
    const standalone = boardCtx === null;
    const ctx = boardCtx ?? standaloneKanban;
    const grabbed = ctx.grabbedId === id;
    const { setNodeRef, listeners } = useDraggable({
      id,
      disabled: !ctx.movable,
    });
    const setRefs = (node: HTMLDivElement | null) => {
      setNodeRef(node);
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as { current: HTMLDivElement | null }).current = node;
    };

    const composed: Record<string, (event: never) => void> = {};
    Object.entries(listeners ?? {}).forEach(([name, handler]) => {
      const own = (props as Record<string, unknown>)[name] as
        | ((event: unknown) => void)
        | undefined;
      composed[name] = (event: never) => {
        own?.(event);
        (handler as (event: never) => void)(event);
      };
    });

    const move = (dx: number, dy: number) => {
      const board = ctx.getBoard();
      const t = ctx.target;
      if (!board || !t) return;
      const columns = columnElements(board);
      const at = Math.max(
        0,
        columns.findIndex((c) => c.dataset.columnId === t.columnId),
      );
      const nextColumn = Math.min(columns.length - 1, Math.max(0, at + dx));
      const col = columns[nextColumn];
      const count = cardElements(col).filter(
        (c) => c.dataset.cardId !== id,
      ).length;
      const index =
        dx !== 0
          ? Math.min(t.index, count)
          : Math.min(count, Math.max(0, t.index + dy));
      ctx.setTarget({ columnId: col.dataset.columnId ?? t.columnId, index });
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;
      if (event.key === "Enter") {
        event.preventDefault();
        if (grabbed) ctx.commit();
        else event.currentTarget.click();
        return;
      }
      if (!ctx.movable) {
        if (event.key === " " && onClick) {
          event.preventDefault();
          event.currentTarget.click();
        }
        return;
      }
      if (event.key === " ") {
        event.preventDefault();
        if (grabbed) ctx.commit();
        else ctx.grab(id);
        return;
      }
      if (!grabbed) return;
      const keys: Record<string, [number, number]> = {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
      };
      if (keys[event.key]) {
        event.preventDefault();
        move(keys[event.key][0], keys[event.key][1]);
      } else if (event.key === "Escape") {
        event.preventDefault();
        ctx.cancel();
      }
    };

    const actionCount = actions ? flattenActions(actions).length : 0;
    const inlineActions = actionsPlacement === "inline" && actionCount > 0;
    const inlineActionsPad = inlineActions
      ? actionCount === 1
        ? "pr-7"
        : "pr-16"
      : undefined;

    const content = (
      <>
        <div className={cn("flex items-start gap-2.5", inlineActionsPad)}>
          {leading}
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <p
                className={cn(
                  "text-sm font-medium",
                  titleLines === 2 ? "line-clamp-2 break-words" : "truncate",
                )}
              >
                {title}
              </p>
              {code ? (
                <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                  {code}
                </span>
              ) : null}
            </div>
            {subtitle ? (
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {subtitle}
              </p>
            ) : null}
          </div>
        </div>
        {children ? (
          <div className="flex flex-wrap items-center gap-1.5">{children}</div>
        ) : null}
      </>
    );

    const bottomActions = actionsPlacement === "bottom" && actionCount > 0;
    const faceBase = cn(
      "flex flex-col gap-2 rounded-lg border border-border bg-card p-3 text-foreground shadow-xs",
      bottomActions && "pb-10",
      !bottomActions &&
        actionsPlacement !== "inline" &&
        actionCount === 1 &&
        "pr-10",
      !bottomActions &&
        actionsPlacement !== "inline" &&
        actionCount > 1 &&
        "pr-20",
    );

    const { registerFace } = ctx;
    useEffect(() => {
      registerFace(
        id,
        <div
          data-kanban-overlay=""
          className={cn(
            faceBase,
            "w-[268px] cursor-grabbing border-primary shadow-md select-none",
            className,
          )}
        >
          {content}
        </div>,
      );
    });

    const touchStyle: CSSProperties | undefined = ctx.movable
      ? { WebkitTouchCallout: "none" }
      : undefined;

    const inert = standalone && !onClick;
    const Wrapper = standalone ? "div" : "li";
    return (
      <Wrapper
        data-kanban-card=""
        data-card-id={id}
        data-card-title={title}
        data-grabbed={grabbed || undefined}
        className="relative list-none"
      >
        <div
          data-kanban-handle=""
          role={inert ? undefined : "button"}
          tabIndex={inert ? undefined : 0}
          aria-pressed={inert ? undefined : ctx.movable ? grabbed : selected}
          aria-roledescription={ctx.movable ? "draggable card" : undefined}
          data-selected={selected || undefined}
          {...props}
          {...composed}
          style={{ ...touchStyle, ...props.style }}
          ref={setRefs}
          onClick={onClick}
          onKeyDown={handleKeyDown}
          className={cn(
            faceBase,
            !inert && "cursor-grab",
            ctx.movable && "select-none",
            "hover:border-foreground/30 data-[selected=true]:border-primary data-[selected=true]:ring-2 data-[selected=true]:ring-ring/30 aria-[pressed=true]:border-primary aria-[pressed=true]:shadow-md",
            grabbed && "border-dashed border-primary opacity-60",
            transitionBase,
            focusRing,
            className,
          )}
        >
          {content}
        </div>
        {actions ? (
          <div
            data-kanban-actions=""
            data-placement={
              bottomActions
                ? "bottom"
                : actionsPlacement === "inline"
                  ? "inline"
                  : "top"
            }
            className={cn(
              "absolute flex items-center gap-1",
              bottomActions
                ? "right-2 bottom-2"
                : actionsPlacement === "inline"
                  ? "top-3 right-3 h-5"
                  : "top-2 right-2",
            )}
          >
            {actions}
          </div>
        ) : null}
      </Wrapper>
    );
  },
);
KanbanCard.displayName = "KanbanCard";

export { Kanban, KanbanCard, KanbanColumn };
