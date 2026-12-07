import {
  useEffect,
  useId,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  animate,
  motion,
  motionValue,
  useReducedMotion,
  type MotionValue,
} from "motion/react";
import { ArrowRight, RotateCcw } from "lucide-react";

import { cn } from "@/lib/utils";
import { ICON_BUTTON, RAISED, SURFACE } from "./control-classes";

const SPRING = { type: "spring", stiffness: 400, damping: 32 } as const;
const LIFT = { type: "spring", stiffness: 500, damping: 30 } as const;
const SLOP = 4;
const LIFTED =
  "inset 0 0 0 100px color-mix(in srgb, var(--foreground) 4%, transparent), 0 8px 24px var(--ssych-glide-kanban-card-shadow, rgba(0,0,0,0.35))";
const EASE = [0.16, 1, 0.3, 1] as const;

const STATE: Record<KanbanColumn, string> = {
  backlog: "color-mix(in srgb, var(--foreground) 35%, transparent)",
  progress: "var(--ssych-glide-kanban-chart-amber)",
  done: "var(--ssych-glide-kanban-chart-up)",
};

export type KanbanColumn = "backlog" | "progress" | "done";

export interface KanbanCard {
  id: string;
  title: string;
  tag: string;
  owner: string;
  col: KanbanColumn;
}

export interface KanbanBoardProps {
  cards?: KanbanCard[];
  onMove?: (id: string, to: KanbanColumn) => void;
  renderIcon?: (owner: string, size: number) => ReactNode;
  className?: string;
}

const COLUMNS: { key: KanbanColumn; label: string }[] = [
  { key: "backlog", label: "Backlog" },
  { key: "progress", label: "In progress" },
  { key: "done", label: "Done" },
];

const NEXT: Record<KanbanColumn, KanbanColumn> = {
  backlog: "progress",
  progress: "done",
  done: "backlog",
};
const NAME: Record<KanbanColumn, string> = {
  backlog: "Backlog",
  progress: "In progress",
  done: "Done",
};
const MOVE: Record<KanbanColumn, string> = {
  backlog: "Move to In progress",
  progress: "Move to Done",
  done: "Reopen",
};

const DEFAULT_CARDS: KanbanCard[] = [
  {
    id: "OPS-41",
    title: "List TAO-PERP",
    tag: "Listings",
    owner: "Listings lead",
    col: "backlog",
  },
  {
    id: "OPS-42",
    title: "Backfill March fills",
    tag: "Data",
    owner: "Data engineer",
    col: "backlog",
  },
  {
    id: "OPS-43",
    title: "Reconcile treasury wallets",
    tag: "Treasury",
    owner: "Treasury analyst",
    col: "backlog",
  },
  {
    id: "OPS-44",
    title: "Rotate exchange API keys",
    tag: "Security",
    owner: "Security engineer",
    col: "progress",
  },
  {
    id: "OPS-45",
    title: "Rerun evals on the new checkpoint",
    tag: "Models",
    owner: "ML engineer",
    col: "progress",
  },
  {
    id: "OPS-46",
    title: "Raise BTC-PERP position limits",
    tag: "Risk",
    owner: "Risk manager",
    col: "progress",
  },
  {
    id: "OPS-47",
    title: "Onboard a second market maker",
    tag: "Listings",
    owner: "Listings lead",
    col: "done",
  },
  {
    id: "OPS-48",
    title: "Fix gaps in book snapshots",
    tag: "Data",
    owner: "Data engineer",
    col: "done",
  },
];

const lettersOf = (owner: string) =>
  owner
    .split(/\s+/)
    .map((w) => w.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

interface Held {
  x: MotionValue<number>;
  y: MotionValue<number>;
  scale: MotionValue<number>;
}

function Tip({
  label,
  children,
  align = "right",
}: {
  label: string;
  children: ReactNode;
  align?: "right" | "center";
}) {
  return (
    <span className="group/tip relative inline-flex">
      {children}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute bottom-full z-20 mb-1.5 whitespace-nowrap rounded-[7.5px] px-2 py-0.5 text-[10.5px] text-foreground/90 opacity-0 shadow-[0_4px_12px_var(--ssych-glide-kanban-card-shadow,rgba(0,0,0,0.25))] transition-opacity duration-150 group-focus-within/tip:opacity-100 group-hover/tip:opacity-100",
          align === "right" ? "right-0" : "left-1/2 -translate-x-1/2",
          RAISED,
        )}
      >
        {label}
      </span>
    </span>
  );
}

function Card({
  card,
  at,
  order,
  dim,
  first,
  reduced,
  layoutId,
  held,
  lifted,
  top,
  refocus,
  renderIcon,
  onHot,
  onPress,
  onLift,
  onOver,
  onDrop,
  onFly,
}: {
  card: KanbanCard;
  at: KanbanColumn;
  order: number;
  dim: boolean;
  first: boolean;
  reduced: boolean;
  layoutId: string;
  held: Held;
  lifted: boolean;
  top: boolean;
  refocus: boolean;
  renderIcon?: (owner: string, size: number) => ReactNode;
  onHot: (on: boolean) => void;
  onPress: (keyboard: boolean) => void;
  onLift: (cancel: () => void) => boolean;
  onOver: (x: number, y: number) => void;
  onDrop: (commit: boolean) => void;
  onFly: () => void;
}) {
  const done = at === "done";
  const slot = useRef<HTMLDivElement>(null);
  const face = useRef<HTMLDivElement>(null);
  const arrow = useRef<HTMLButtonElement>(null);
  const grip = useRef<{
    id: number;
    x: number;
    y: number;
    dx: number;
    dy: number;
    k: number;
    up: boolean;
    off?: () => void;
  } | null>(null);
  const delay = first ? order * 0.035 : 0;

  useEffect(() => {
    if (refocus) arrow.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => () => grip.current?.off?.(), []);

  const end = (commit: boolean) => {
    const g = grip.current;
    if (!g) return;
    grip.current = null;
    g.off?.();
    const el = face.current;
    if (el?.hasPointerCapture(g.id)) el.releasePointerCapture(g.id);
    if (g.up) onDrop(commit);
  };

  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (
      grip.current ||
      !e.isPrimary ||
      e.button !== 0 ||
      (e.target as Element).closest("button")
    ) {
      return;
    }
    const el = slot.current;
    if (!el) return;
    const r = e.currentTarget.getBoundingClientRect();
    grip.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      dx: e.clientX - (r.left + r.width / 2),
      dy: e.clientY - (r.top + r.height / 2),
      k: el.getBoundingClientRect().width / (el.offsetWidth || 1) || 1,
      up: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    const g = grip.current;
    const el = slot.current;
    if (!g || !el || e.pointerId !== g.id) return;
    if (!g.up) {
      if (Math.hypot(e.clientX - g.x, e.clientY - g.y) < SLOP) return;
      if (!onLift(() => end(false))) {
        end(false);
        return;
      }
      g.up = true;
      held.x.stop();
      held.y.stop();
      if (!reduced) animate(held.scale, 1.02, LIFT);
      const doc = el.ownerDocument;
      const key = (k: KeyboardEvent) => {
        if (k.key === "Escape") end(false);
      };
      doc.addEventListener("keydown", key);
      g.off = () => doc.removeEventListener("keydown", key);
    }
    const r = el.getBoundingClientRect();
    held.x.set((e.clientX - g.dx - (r.left + r.width / 2)) / g.k);
    held.y.set((e.clientY - g.dy - (r.top + r.height / 2)) / g.k);
    onOver(e.clientX, e.clientY);
  };

  return (
    <motion.div
      ref={slot}
      role="group"
      layout={!reduced}
      layoutId={layoutId}
      initial={
        !first || order >= 8
          ? false
          : reduced
            ? { opacity: 0 }
            : { opacity: 0, y: 6 }
      }
      animate={{ opacity: dim ? 0.45 : 1, y: 0 }}
      transition={
        reduced
          ? { duration: 0.15, delay }
          : {
              ...SPRING,
              opacity: { duration: first ? 0.3 : 0.2, ease: EASE, delay },
              y: { duration: 0.3, ease: EASE, delay },
            }
      }
      onLayoutAnimationStart={onFly}
      onPointerEnter={() => onHot(true)}
      onFocus={() => onHot(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          onHot(false);
        }
      }}
      aria-label={`${card.id} ${card.title}, ${card.tag}, ${card.owner}, in ${NAME[at]}`}
      className={cn("relative", top && "z-30")}
    >
      <motion.div
        ref={face}
        style={{
          x: held.x,
          y: held.y,
          scale: held.scale,
          boxShadow: lifted ? LIFTED : undefined,
        }}
        onDragStart={(e) => e.preventDefault()}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={() => end(true)}
        onPointerCancel={() => end(false)}
        onLostPointerCapture={() => end(false)}
        className={cn(
          "group relative touch-pan-y select-none rounded-[9px] p-2.5 text-left transition-[box-shadow] duration-200 hover:shadow-[inset_0_0_0_100px_color-mix(in_srgb,var(--foreground)_4%,transparent)] motion-reduce:transition-none",
          lifted ? "cursor-grabbing" : "cursor-grab",
          RAISED,
        )}
      >
        <span
          className={cn(
            "block pr-6 text-[12px] leading-[1.4]",
            done ? "text-foreground/45" : "text-foreground/90",
          )}
        >
          {card.title}
        </span>
        <span className="mt-2 flex items-center gap-1.5">
          <span title={card.owner} className="inline-flex shrink-0">
            {renderIcon ? (
              renderIcon(card.owner, 16)
            ) : (
              <span
                aria-hidden
                className="grid h-4 w-4 place-items-center rounded-full bg-foreground/[0.12] text-[7px] font-semibold text-foreground/70"
              >
                {lettersOf(card.owner)}
              </span>
            )}
          </span>
          <span className="min-w-0 flex-1 truncate text-[10px] text-foreground/60">
            {card.tag}
          </span>
          <span className="text-[10px] text-foreground/45">{card.id}</span>
        </span>
        <span
          className={cn(
            "absolute right-1.5 top-1.5 opacity-0 transition-opacity duration-150",
            !lifted &&
              "focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100",
          )}
        >
          <Tip label={MOVE[at]}>
            <button
              ref={arrow}
              type="button"
              onClick={(e) => onPress(e.detail === 0)}
              aria-label={`${MOVE[at]}: ${card.title}`}
              className={cn(ICON_BUTTON, "h-6 w-6 cursor-pointer")}
            >
              {done ? (
                <RotateCcw size={12} strokeWidth={1.75} aria-hidden />
              ) : (
                <ArrowRight size={12} strokeWidth={1.75} aria-hidden />
              )}
            </button>
          </Tip>
        </span>
      </motion.div>
    </motion.div>
  );
}

export function KanbanBoard({
  cards = DEFAULT_CARDS,
  onMove,
  renderIcon,
  className,
}: KanbanBoardProps) {
  const reduced = useReducedMotion() ?? false;
  const ns = useId().replace(/:/g, "");
  const [col, setCol] = useState<Record<string, KanbanColumn>>(() =>
    Object.fromEntries(cards.map((c) => [c.id, c.col])),
  );
  const [hot, setHot] = useState<string | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const [top, setTop] = useState<string | null>(null);
  const [over, setOver] = useState<KanbanColumn | null>(null);
  const live = useRef<{
    drag: string | null;
    over: KanbanColumn | null;
    cancel: (() => void) | null;
    flying: string | null;
  }>({ drag: null, over: null, cancel: null, flying: null });
  const late = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(late.current), []);
  const held = useRef(new Map<string, Held>());
  const columns = useRef(new Map<KanbanColumn, HTMLDivElement>());
  const refocus = useRef<string | null>(null);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    refocus.current = null;
  });

  const at = (c: KanbanCard) => col[c.id] ?? c.col;
  const counts = COLUMNS.map(
    (k) => cards.filter((c) => at(c) === k.key).length,
  );
  const heldOf = (id: string) => {
    let h = held.current.get(id);
    if (!h) {
      h = { x: motionValue(0), y: motionValue(0), scale: motionValue(1) };
      held.current.set(id, h);
    }
    return h;
  };

  const send = (c: KanbanCard, to: KanbanColumn) => {
    setCol((prev) => ({ ...prev, [c.id]: to }));
    onMove?.(c.id, to);
  };
  const press = (c: KanbanCard, keyboard: boolean) => {
    if (keyboard) refocus.current = c.id;
    send(c, NEXT[at(c)]);
  };

  const lift = (c: KanbanCard, cancel: () => void) => {
    if (live.current.drag) return false;
    live.current = { ...live.current, drag: c.id, over: null, cancel };
    setDrag(c.id);
    setTop(c.id);
    setHot(c.id);
    return true;
  };

  const aim = (c: KanbanCard, x: number, y: number) => {
    let next: KanbanColumn | null = null;
    for (const [key, el] of columns.current) {
      const r = el.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
        next = key;
      }
    }
    if (next === at(c)) next = null;
    if (next === live.current.over) return;
    live.current.over = next;
    setOver(next);
  };

  const settle = (id: string) => {
    const h = heldOf(id);
    const how = reduced ? { duration: 0.15 } : SPRING;
    animate(h.scale, 1, how);
    Promise.all([animate(h.x, 0, how), animate(h.y, 0, how)]).then(() =>
      setTop((t) => (t === id && live.current.drag !== id ? null : t)),
    );
  };

  const fly = (id: string) => {
    if (live.current.flying !== id) return;
    live.current.flying = null;
    window.clearTimeout(late.current);
    settle(id);
  };

  const drop = (c: KanbanCard, commit: boolean) => {
    const to = commit ? live.current.over : null;
    live.current = { ...live.current, drag: null, over: null, cancel: null };
    setDrag(null);
    setOver(null);
    setHot(null);
    if (to) send(c, to);
    if (!to) {
      settle(c.id);
      return;
    }
    live.current.flying = c.id;
    window.clearTimeout(late.current);
    late.current = window.setTimeout(() => fly(c.id), 120);
  };

  const lost = drag !== null && !cards.some((c) => c.id === drag);
  useEffect(() => {
    if (!lost) return;
    live.current.cancel?.();
    live.current = { ...live.current, drag: null, over: null, cancel: null };
    setDrag(null);
    setTop(null);
    setOver(null);
  }, [lost]);

  return (
    <div
      className={cn("w-[520px] max-w-full tabular-nums", className)}
      role="group"
      aria-label={`Board, ${cards.length} cards: ${COLUMNS.map((k, i) => `${counts[i]} ${k.label.toLowerCase()}`).join(", ")}`}
    >
      <div className="grid grid-cols-3 gap-2" onPointerLeave={() => setHot(null)}>
        {COLUMNS.map((column, ci) => (
          <div
            key={column.key}
            ref={(el) => {
              if (el) columns.current.set(column.key, el);
              else columns.current.delete(column.key);
            }}
            role="group"
            aria-label={`${column.label}, ${counts[ci]} cards`}
            className={cn(
              "relative flex min-h-[280px] flex-col rounded-[13.5px] p-1.5",
              SURFACE,
            )}
          >
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-0 rounded-[inherit] bg-foreground/[0.04] transition-opacity duration-150",
                over === column.key ? "opacity-100" : "opacity-0",
              )}
            />
            <div className="relative flex items-baseline justify-between px-1.5 pb-2 pt-1">
              <span className="flex items-center gap-1.5 text-[11.5px] font-medium text-foreground/60">
                <span
                  aria-hidden
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: STATE[column.key] }}
                />
                {column.label}
              </span>
              <span className="text-[11px] font-medium text-foreground/90">
                {counts[ci]}
              </span>
            </div>
            <div className="relative flex flex-col gap-1.5">
              {cards
                .filter((c) => at(c) === column.key)
                .map((card) => (
                  <Card
                    key={card.id}
                    card={card}
                    at={column.key}
                    order={cards.indexOf(card)}
                    dim={hot !== null && hot !== card.id}
                    first={!mounted.current}
                    reduced={reduced}
                    layoutId={`${ns}-${card.id}`}
                    held={heldOf(card.id)}
                    lifted={drag === card.id}
                    top={top === card.id}
                    refocus={refocus.current === card.id}
                    renderIcon={renderIcon}
                    onHot={(on) => setHot(on ? card.id : null)}
                    onPress={(keyboard) => press(card, keyboard)}
                    onLift={(cancel) => lift(card, cancel)}
                    onOver={(x, y) => aim(card, x, y)}
                    onDrop={(commit) => drop(card, commit)}
                    onFly={() => fly(card.id)}
                  />
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
