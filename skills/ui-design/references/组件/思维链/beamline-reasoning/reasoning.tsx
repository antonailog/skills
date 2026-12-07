// 原作 components/reasoning/reasoning.tsx：i18n 换成内联英文文案；作用域默认值和废弃 prop 提示去掉；
// Beamline 主题类（text-ink-2、bg-hover-2、enter-grow……）换成 .bl-r 作用域里的 CSS 变量和带前缀的类
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type Ref, type ReactNode } from "react";
import { Brain, Check, ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { MOTION, useComposedRef, useControllable, useNow, useReducedMotion, useWidthMorph } from "./hooks";
import { Spinner } from "./spinner";
import { SlotText } from "./slot-text";
import { TextShimmer } from "./text-shimmer";
import { RowAction } from "./row-action";

const plural = (n: number, one: string, other: string) => (n === 1 ? one : other).replaceAll("{count}", String(n)).replaceAll("{value}", String(n));
const english = {
  activeLabel: "Thinking",
  s: "s",
  trace: "Trace",
  searchedFor: "Searched for",
  lines: "lines",
  inProgress: ", in progress",
  done: ", done",
  thought: "Thought",
  finishedAfterSeconds: (n: number) => plural(n, "Finished after {value} second", "Finished after {value} seconds"),
  thoughtForSeconds: (n: number) => plural(n, "Thought for {count} second", "Thought for {count} seconds"),
  seconds: (n: number) => `, ${n} seconds`,
  more: (n: number) => `+${n} more`,
  summarySteps: (n: number) => plural(n, "{count} step", "{count} steps"),
  summarySources: (n: number) => plural(n, "{count} source", "{count} sources"),
  summaryCalls: (n: number) => plural(n, "{count} tool call", "{count} tool calls"),
  summaryDelta: (a: number, r: number) => `${a} lines added, ${r} removed`,
};

/** How the trace reads: a checklist of steps, prose thoughts, a search with its sources, or tool calls (reads, edits, commands). */
export type ReasoningVariant = "steps" | "reasoning" | "search" | "coding";

export interface ReasoningRow {
  /** Stable key; defaults to the row's position. */
  id?: string;
  /** Main text displayed for this reasoning row. Required. */
  primary: string;
  /** Secondary text displayed for this reasoning row. Omitted by default. */
  secondary?: string;
  /** Monospace secondary text (file names, commands). */
  mono?: boolean;
  /** Lines added and removed, for edits. */
  add?: number;
  /** Number of lines deleted by this coding step. Omitted by default. */
  del?: number;
  /** Source link, for search rows. */
  href?: string;
}

export type ReasoningClassNames = Partial<
  Record<
    | "root"
    | "trigger"
    | "icon"
    | "heading"
    | "label"
    | "elapsed"
    | "summary"
    | "chevron"
    | "disclosure"
    | "clip"
    | "trace"
    | "query"
    | "more"
    | "row"
    | "rowContent"
    | "primary"
    | "secondary"
    | "delta",
    string
  >
>;

export interface ReasoningProps {
  /** Inline styles on the documented visual root; no inline overrides by default. */
  style?: CSSProperties;
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: ReasoningClassNames;
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLDivElement>;
  /** Reasoning steps, prose, sources or tool calls displayed in order. Required. */
  rows: ReasoningRow[];
  /** Shows steps, prose reasoning, search sources or coding calls; defaults to steps. */
  mode?: ReasoningVariant;
  /** Legacy mode setting; omitted by default. @deprecated Use mode instead. */
  variant?: ReasoningVariant;
  /** `running` says the label in a shimmer and spins the last step; `done` settles and folds the trace. */
  status?: "running" | "done";
  /** Header while running, e.g. "Thinking", "Searching the web". */
  activeLabel?: string;
  /** Header once done. Defaults to "Thought for N seconds", timed from when the run started. */
  doneLabel?: string;
  /** When the run started (ms since epoch). Defaults to the moment `status` first became `running`. */
  startedAt?: number;
  /** Search query shown above search rows. */
  query?: string;
  /** Count of further rows not listed ("+7 more"). */
  more?: number;
  /** The trace open, controlled or not. Uncontrolled it is open while running and folds when done, until the person toggles it. */
  open?: boolean;
  /** Initial expansion override; omitted by default to open while running and fold after completion. */
  defaultOpen?: boolean;
  /** Reports open state after a change; no callback by default. */
  onOpenChange?: (open: boolean) => void;
  /** What a finished, folded trace says after its label, so the line tells what happened without opening it ("ran 5
   *  tests, 1 failed"). Defaults to a count of its insides: steps, sources, or tool calls with the lines they added and
   *  removed; prose has none. `false` shows nothing. Hidden while open, where the trace speaks for itself. */
  summary?: ReactNode | false;
  /** Header glyph; defaults to a brain. */
  icon?: ReactNode;
  /** Classes on the documented visual root; no override by default. */
  className?: string;
}

const host = (url?: string) => {
  try {
    return url ? new URL(url).hostname.replace(/^www\./, "") : "";
  } catch {
    return "";
  }
};

/** Whole seconds since the run started, ticking once a second while it runs; frozen when it ends. */
function useElapsed(running: boolean, startedAt?: number) {
  const start = useRef<number | null>(startedAt ?? null);
  // the clock is read in the browser only (lib/now): a server render shows no seconds yet
  const now = useNow(running);
  if (startedAt !== undefined) start.current = startedAt;
  // a run that starts later is timed from that moment, not from when the trace first showed
  useLayoutEffect(() => {
    if (running && start.current === null) start.current = Date.now();
  }, [running]);
  return start.current === null || now === null ? null : Math.max(0, Math.round((now - start.current) / 1000));
}

/**
 * The agent's trace, fed by your stream: what it is doing while it works (a shimmering label and the seconds so far),
 * then "Thought for N seconds" once it is done. The trace is open while the agent runs and folds itself away when it
 * finishes, unless the person opened or closed it; it can always be opened again.
 */
export function Reasoning({
  rows,
  mode: modeProp,
  variant: variantProp,
  status = "done",
  activeLabel: activeLabelProp,
  doneLabel,
  startedAt,
  query,
  more,
  open: openProp,
  defaultOpen,
  onOpenChange,
  summary,
  icon,
  className,
  classNames,
  style,
  ref,
}: ReasoningProps) {
  const activeLabel = activeLabelProp === undefined ? english.activeLabel : activeLabelProp;
  const variant = modeProp ?? variantProp ?? "steps";

  const running = status === "running";
  const elapsed = useElapsed(running, startedAt);
  // null hands the open state to the run (open while it runs); a new run hands it back without a report, so the
  // hook holds the choice and a toggle reports beside it
  const [chosen, setChosen] = useControllable<boolean | null>(openProp, defaultOpen ?? null);
  const open = chosen ?? running;
  const toggle = () => {
    setChosen(!open);
    onOpenChange?.(!open);
  };

  // A new run (the rows were cleared) hands the open state back to the run.
  const count = useRef(rows.length);
  useEffect(() => {
    if (rows.length < count.current) setChosen(defaultOpen ?? null);
    count.current = rows.length;
  }, [rows.length, defaultOpen, setChosen]);

  // say the result once a run this component saw has finished (not for history that mounts settled)
  const ran = useRef(running);
  if (running) ran.current = true;
  const settled = doneLabel ?? (elapsed === null ? english.thought : english.thoughtForSeconds(elapsed));
  // folded and finished, the line counts what is inside (or says the app's own summary); open, the trace says it
  const total = rows.length + (more ?? 0);
  const added = rows.reduce((sum, row) => sum + (row.add ?? 0), 0);
  const removed = rows.reduce((sum, row) => sum + (row.del ?? 0), 0);
  const counted =
    total === 0
      ? null
      : variant === "coding"
        ? english.summaryCalls(total)
        : variant === "search"
          ? english.summarySources(total)
          : variant === "steps"
            ? english.summarySteps(total)
            : null;
  const delta = variant === "coding" && summary === undefined && (added > 0 || removed > 0);
  const told = summary === false ? null : (summary ?? counted);
  const showSummary = !running && !open && told !== null && told !== "";
  const summaryWords =
    typeof told === "string"
      ? `${told}${delta ? `, ${english.summaryDelta(added, removed)}` : ""}`
      : "";
  // the label, its seconds and the summary ease to each new width, so the chevron after them glides instead of jumping
  const heading = useRef<HTMLSpanElement>(null);
  useWidthMorph(heading, running ? `${activeLabel} ${elapsed}` : `${settled}${showSummary ? "+" : ""}`);
  const root = useRef<HTMLDivElement>(null);
  const attach = useComposedRef(root, ref);
  return (
    <div
      ref={attach}
      style={style}
      data-slot="reasoning"
      data-state={running ? "running" : "done"}
      data-variant={variant}
      className={cn("@container flex w-full max-w-lg flex-col", classNames?.root, className)}
    >
      <RowAction
        plate={false}
        data-slot="reasoning-trigger"
        aria-expanded={open}
        onClick={toggle}
        aria-label={
          running
            ? `${activeLabel}${elapsed !== null ? english.seconds(elapsed) : ""}`
            : showSummary && summaryWords
              ? `${settled}, ${summaryWords}`
              : settled
        }
        className={cn(
          "-mx-1.5 flex w-fit items-center gap-2 px-1.5 py-1 text-(length:--pui-text-sm) font-medium hover:bg-(--pui-hover-2)",
          classNames?.trigger,
        )}
      >
        <span
          data-slot="reasoning-icon"
          aria-hidden
          className={cn("flex shrink-0 [&_svg]:size-4", running ? "text-(--pui-ink-2)" : "text-(--pui-ink-3)", classNames?.icon)}
        >
          {icon ?? <Brain />}
        </span>
        <span
          ref={heading}
          data-slot="reasoning-heading"
          className={cn("flex items-center gap-2 overflow-clip whitespace-nowrap", classNames?.heading)}
        >
          {running ? (
            <TextShimmer className={cn("whitespace-nowrap", classNames?.label)}>{activeLabel}</TextShimmer>
          ) : (
            // a run that ended here says so with a fade; history is simply there
            <span
              data-slot="reasoning-label"
              className={cn("whitespace-nowrap text-(--pui-ink-2)", ran.current && "bl-r-enter-fade", classNames?.label)}
            >
              {settled}
            </span>
          )}
          {showSummary && (
            <span
              data-slot="reasoning-summary"
              className={cn("flex bl-r-enter-fade items-center gap-1.5 font-normal text-(--pui-ink-3)", classNames?.summary)}
            >
              <span aria-hidden>·</span>
              {told}
              {delta && (
                <span className="font-(family-name:--pui-font-numeric) text-(length:--pui-text-2xs) tabular-nums">
                  <span className="text-(--pui-up)">+{added}</span> <span className="text-(--pui-down)">−{removed}</span>
                </span>
              )}
            </span>
          )}
          {running && elapsed !== null && (
            <span
              data-slot="reasoning-elapsed"
              aria-hidden
              className={cn("font-(family-name:--pui-font-numeric) text-(length:--pui-text-2xs) font-normal text-(--pui-ink-3) tabular-nums", classNames?.elapsed)}
            >
              <SlotText value={elapsed} duration={MOTION.duration.morph * 1000} stagger={0} />
              {english.s}
            </span>
          )}
        </span>
        <ChevronDown
          data-slot="reasoning-chevron"
          aria-hidden
          className={cn(
            "size-3.5 text-(--pui-ink-3) transition-transform duration-(--pui-motion-out)",
            open && "rotate-180",
            classNames?.chevron,
          )}
        />
      </RowAction>
      <span aria-live="polite" className="sr-only">
        {ran.current && !running ? english.finishedAfterSeconds(elapsed ?? 0) : ""}
      </span>

      <div
        data-slot="reasoning-disclosure"
        className={cn("bl-r-disclosure-panel", classNames?.disclosure)}
        data-open={open || undefined}
      >
        <div data-slot="reasoning-clip" className={classNames?.clip}>
          <ol
            data-slot="reasoning-trace"
            className={cn(
              "ms-[calc(var(--pui-icon-sm)/2)] mt-1 flex flex-col gap-0.5 border-s border-(--pui-line) py-1 ps-3.5",
              classNames?.trace,
            )}
            aria-label={english.trace}
          >
            {query && (
              <li
                data-slot="reasoning-query"
                className={cn("flex min-h-6 items-center gap-2 text-xs/[inherit] text-(--pui-ink-2)", classNames?.query)}
              >
                <Search aria-hidden className="size-3.5 shrink-0 text-(--pui-ink-3)" />
                <span className="sr-only">{english.searchedFor} </span>
                {query}
              </li>
            )}
            {rows.map((row, i) => (
              <TraceRow
                key={row.id ?? `${i}-${row.primary}`}
                classNames={classNames}
                row={row}
                variant={variant}
                live={running && i === rows.length - 1}
              />
            ))}
            {!!more && (
              // arriving at the end of a run it grows in like a step; in history it is simply there
              <li
                data-slot="reasoning-more"
                className={cn("text-xs/[inherit] text-(--pui-ink-3)", ran.current && "bl-r-enter-grow", classNames?.more)}
              >
                <span>{english.more(more)}</span>
              </li>
            )}
          </ol>
        </div>
      </div>
    </div>
  );
}

function TraceRow({
  row,
  variant,
  live,
  classNames,
}: {
  row: ReasoningRow;
  variant: ReasoningVariant;
  live: boolean;
  classNames?: ReasoningClassNames;
}) {
  const reduced = useReducedMotion();
  // a step that arrives while the agent works grows to its height, so what sits below glides down instead of jumping
  // a row; steps that mount with the trace (history) are simply there
  const [arrived] = useState(live);
  const site = host(row.href);
  const body = (
    <>
      {variant === "steps" &&
        (live ? (
          <span aria-hidden className="grid size-3.5 shrink-0 place-items-center">
            <Spinner size="sm" className="!size-3.5" />
          </span>
        ) : (
          <Check aria-hidden className="size-3.5 shrink-0 text-(--pui-ink-3)" />
        ))}
      {variant === "search" && (
        <span
          aria-hidden
          className="grid size-4 shrink-0 place-items-center rounded-(--pui-radius-chip) bg-(--pui-hover-2) text-(length:--pui-text-2xs) font-medium text-(--pui-ink-2) uppercase"
        >
          {(site || row.primary)[0]}
        </span>
      )}
      <span
        data-slot="reasoning-primary"
        className={cn(
          "min-w-0 text-xs/[inherit]",
          variant === "reasoning" ? "leading-relaxed text-(--pui-ink-2)" : "truncate text-(--pui-ink)",
          variant === "search" && "group-hover/row:underline",
          classNames?.primary,
        )}
      >
        {row.primary}
      </span>
      {row.secondary && (
        // the secondary gives way first when the row is short of room (a source's host folds away under 20rem)
        <span
          data-slot="reasoning-secondary"
          className={cn(
            "min-w-[3ch] shrink-[3] truncate text-(length:--pui-text-2xs) text-(--pui-ink-3)",
            row.mono && "font-mono",
            variant === "search" && "@max-xs:hidden",
            classNames?.secondary,
          )}
        >
          {row.secondary}
        </span>
      )}
      {row.add !== undefined && (
        <span
          data-slot="reasoning-delta"
          className={cn("shrink-0 font-(family-name:--pui-font-numeric) text-(length:--pui-text-2xs) tabular-nums", classNames?.delta)}
        >
          <span className="text-(--pui-up)">+{row.add}</span> <span className="text-(--pui-down)">−{row.del ?? 0}</span>
          <span className="sr-only"> {english.lines}</span>
        </span>
      )}
      {variant === "steps" && <span className="sr-only">{live ? english.inProgress : english.done}</span>}
    </>
  );
  const cls = cn(
    "group/row flex min-h-7 w-full items-center gap-2 rounded-(--pui-radius-chip) py-0.5 text-start",
    arrived && !reduced && "bl-r-enter-rise",
  );
  const full = [row.primary, row.secondary].filter(Boolean).join(" · ");
  return (
    <li data-slot="reasoning-row" className={cn(arrived && !reduced && "bl-r-enter-grow", classNames?.row)}>
      <div data-slot="reasoning-rowClip" className="min-w-0">
        {variant === "search" && row.href ? (
          <a
            data-slot="reasoning-rowContent"
            href={row.href}
            target="_blank"
            rel="noreferrer"
            title={full}
            className={cn(cls, "-ms-1.5 px-1.5 hover:bg-(--pui-hover)", classNames?.rowContent)}
          >
            {body}
          </a>
        ) : (
          <div
            data-slot="reasoning-rowContent"
            title={variant === "reasoning" ? undefined : full}
            className={cn(cls, classNames?.rowContent)}
          >
            {body}
          </div>
        )}
      </div>
    </li>
  );
}

