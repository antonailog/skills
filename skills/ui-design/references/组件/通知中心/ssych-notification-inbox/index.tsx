// 来源: https://ui.ssych.com/components/inbox | 许可证: MIT (savvasicevs/ssych-ui)
// 移植说明: 保留原作 row-action 冲刷与高度折叠退场引擎、80ms 指针悬停意图延迟、未读圆点缩隐与计数模糊切换动画；原演示依赖的本地 /lab-icons/avatars/*.svg 不存在，改用原作内置的分类色首字母头像（并局部声明 --ssych-chart-* 语义色），另补充重置按钮便于反复体验归档动效。

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { RotateCcw } from "lucide-react";

import { cn } from "@/lib/utils";
import { RowAction, rowExit, rowWash, useRowExit } from "./row-action";

const EASE = [0.16, 1, 0.3, 1] as const;
const INTENT_MS = 80;
const INK = "var(--foreground)";

const PEOPLE = [
  "var(--ssych-chart-1)",
  "var(--ssych-chart-5)",
  "var(--ssych-chart-3)",
  "var(--ssych-chart-amber)",
  "var(--ssych-chart-2)",
  "var(--ssych-chart-4)",
];
const OTHER = "color-mix(in srgb, var(--foreground) 22%, transparent)";

const CHART_VARS = {
  "--ssych-chart-1": "#3b82f6",
  "--ssych-chart-2": "#14b8a6",
  "--ssych-chart-3": "#10b981",
  "--ssych-chart-4": "#f43f5e",
  "--ssych-chart-5": "#8b5cf6",
  "--ssych-chart-amber": "#f59e0b",
} as CSSProperties;

export interface InboxItem {
  id: string;
  actor: string;
  text: string;
  time: string;
  image?: string;
}

const DEFAULT_ITEMS: InboxItem[] = [
  { id: "n1", actor: "Lena Novak", text: "on the risk desk flagged order 84133 on BTC-PERP", time: "2m" },
  { id: "n2", actor: "Marcus Hale", text: "in compliance asked you to review withdrawal W-2291", time: "18m" },
  { id: "n3", actor: "Evals", text: "finished the Atlas 3 run, 91.4% pass rate", time: "1h" },
  { id: "n4", actor: "Margin", text: "on BTC-PERP reached 82%", time: "3h" },
];

export function Inbox({
  items = DEFAULT_ITEMS,
  initiallyRead = ["n3"],
  title = "Inbox",
  onArchive,
  className,
}: {
  items?: InboxItem[];
  initiallyRead?: string[];
  title?: string;
  onArchive?: (id: string) => void;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const [read, setRead] = useState<Set<string>>(() => new Set(initiallyRead));
  const [archived, setArchived] = useState<Set<string>>(() => new Set());
  const [hot, setHot] = useState<string | null>(null);
  const [armed, setArmed] = useState<string | null>(null);
  const { leaving, start } = useRowExit();
  const intent = useRef<number | undefined>(undefined);
  const root = useRef<HTMLDivElement>(null);
  const rows = useRef(new Map<string, HTMLDivElement>());
  useEffect(() => () => window.clearTimeout(intent.current), []);

  const list = items.filter((i) => !archived.has(i.id));
  const unread = list.filter((i) => !read.has(i.id)).length;
  const actors = [...new Set(items.map((i) => i.actor))];
  const hueOf = (actor: string) => PEOPLE[actors.indexOf(actor)] ?? OTHER;

  const isDirty = archived.size > 0 || read.size !== initiallyRead.length;

  const point = (id: string) => {
    window.clearTimeout(intent.current);
    setHot(id);
    setArmed((a) => (a === id ? a : null));
    intent.current = window.setTimeout(() => setArmed(id), INTENT_MS);
  };
  const focus = (id: string) => {
    window.clearTimeout(intent.current);
    setHot(id);
    setArmed(id);
  };
  const rest = () => {
    window.clearTimeout(intent.current);
    setHot(null);
    setArmed(null);
  };
  const archive = (id: string) => {
    if (leaving) return;
    onArchive?.(id);
    start(id, () => {
      rest();
      const row = rows.current.get(id);
      if (row?.contains(row.ownerDocument.activeElement)) {
        const at = list.findIndex((i) => i.id === id);
        const next = list[at + 1] ?? list[at - 1];
        const to = next ? rows.current.get(next.id)?.querySelector("button") : root.current;
        to?.focus();
      }
      setArchived((prev) => new Set(prev).add(id));
    });
  };

  const reset = () => {
    rest();
    setRead(new Set(initiallyRead));
    setArchived(new Set());
  };

  return (
    <div
      ref={root}
      tabIndex={-1}
      style={CHART_VARS}
      className={cn("w-full max-w-[420px] tabular-nums outline-none", className)}
      role="group"
      aria-label={`${title}, ${unread} unread`}
    >
      <div className="flex items-baseline justify-between px-3 pb-2">
        <span className="flex items-baseline gap-2">
          <span className="text-[13px] font-medium text-foreground/90">{title}</span>
          <span role="status" className="text-[11px] text-foreground/45">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={unread}
                className="inline-block"
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4, filter: "blur(2px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(2px)" }}
                transition={{ duration: 0.15, ease: EASE }}
              >
                {unread > 0 ? `${unread} unread` : "All read"}
              </motion.span>
            </AnimatePresence>
          </span>
        </span>
        <div className="flex items-center gap-1">
          {isDirty && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1 rounded-[9.5px] px-2 py-1 text-[11px] font-medium text-foreground/45 outline-none transition-colors duration-150 hover:text-foreground/90 focus-visible:bg-foreground/[0.06]"
            >
              <RotateCcw className="size-3" />
              Reset
            </button>
          )}
          <button
            type="button"
            onClick={() => setRead(new Set(items.map((i) => i.id)))}
            disabled={unread === 0}
            className="-mr-2 rounded-[9.5px] px-2 py-1 text-[11px] font-medium text-foreground/45 outline-none transition-[color,background-color,transform,translate,scale,rotate] duration-150 hover:text-foreground/90 focus-visible:bg-foreground/[0.06] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-35 motion-reduce:active:scale-100"
          >
            Mark all read
          </button>
        </div>
      </div>

      <div onPointerLeave={rest}>
        <AnimatePresence>
          {list.map((it, i) => {
            const isRead = read.has(it.id);
            const first = it.actor.split(" ")[0];
            const gone = leaving === it.id;
            const lit = leaving ?? hot;
            return (
              <motion.div
                key={it.id}
                className="overflow-hidden"
                initial={reduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={rowExit(reduced)}
                transition={
                  reduced
                    ? { duration: 0 }
                    : { duration: 0.3, ease: EASE, delay: Math.min(i, 7) * 0.035 }
                }
              >
                <div
                  ref={(el) => {
                    if (el) rows.current.set(it.id, el);
                    else rows.current.delete(it.id);
                  }}
                  onPointerEnter={() => point(it.id)}
                  onFocus={() => focus(it.id)}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) rest();
                  }}
                  className={cn(
                    "flex w-full items-center rounded-[16.5px] transition-[opacity,background-color] duration-200 hover:bg-foreground/[0.04] has-[:focus-visible]:bg-foreground/[0.06]",
                    lit !== null && lit !== it.id && "opacity-50",
                  )}
                  style={{ background: gone ? rowWash(INK) : undefined }}
                >
                  <button
                    type="button"
                    aria-label={`${it.actor} ${it.text}, ${it.time} ago, ${isRead ? "read" : "unread"}`}
                    aria-pressed={isRead}
                    onClick={() => setRead((prev) => new Set(prev).add(it.id))}
                    className="flex min-w-0 flex-1 items-center gap-3 rounded-[16.5px] py-2.5 pl-3 text-left outline-none transition-[transform,translate,scale,rotate] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] motion-reduce:active:scale-100"
                  >
                    <motion.span
                      aria-hidden
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-foreground"
                      animate={{ opacity: isRead ? 0 : 1, scale: isRead ? 0.4 : 1 }}
                      transition={reduced ? { duration: 0 } : { duration: 0.3, ease: EASE }}
                    />
                    {it.image ? (
                      <img
                        src={it.image}
                        alt=""
                        className="h-6 w-6 shrink-0 rounded-full"
                        draggable={false}
                      />
                    ) : (
                      <span
                        aria-hidden
                        className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-medium"
                        style={
                          hueOf(it.actor) === OTHER
                            ? {
                                background: OTHER,
                                color: "color-mix(in srgb, var(--foreground) 90%, transparent)",
                              }
                            : {
                                background: `color-mix(in srgb, ${hueOf(it.actor)} 22%, transparent)`,
                                color: hueOf(it.actor),
                              }
                        }
                      >
                        {first[0]}
                      </span>
                    )}
                    <span
                      className={cn(
                        "min-w-0 flex-1 truncate text-[12px] transition-colors duration-200",
                        isRead ? "text-foreground/45" : "text-foreground/70",
                      )}
                    >
                      <span
                        className={cn(
                          "transition-colors duration-200",
                          !isRead && "font-medium text-foreground/90",
                        )}
                      >
                        {first}
                      </span>{" "}
                      {it.text}
                    </span>
                    <span className="shrink-0 text-[10px] text-foreground/35">{it.time}</span>
                  </button>
                  <span
                    className={cn(
                      "flex w-[96px] shrink-0 justify-end pr-3 motion-reduce:[&>button]:translate-y-0",
                      armed === it.id && "[&>button]:translate-y-0 [&>button]:opacity-100",
                    )}
                  >
                    <RowAction
                      done={gone}
                      disabled={leaving !== null && !gone}
                      onClick={() => archive(it.id)}
                      label="Archive"
                      doneLabel="Archived"
                      aria-label={`${gone ? "Archived" : "Archive"}: ${it.actor} ${it.text}`}
                    />
                  </span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {list.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center gap-2 py-8 text-center"
          >
            <p className="text-[12px] text-foreground/50">All notifications archived</p>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 rounded-[9px] bg-foreground/[0.08] px-3 py-1.5 text-[11px] font-medium text-foreground/85 transition-colors hover:bg-foreground/[0.14]"
            >
              <RotateCcw className="size-3" />
              Restore notifications
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default function SsychNotificationInboxDemo() {
  return (
    <div className="mx-auto flex w-full max-w-[468px] flex-col items-center rounded-2xl border border-border/60 bg-background px-4 py-5 shadow-xs">
      <Inbox />
    </div>
  );
}
