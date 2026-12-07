"use client";

import {
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import {
  Ban,
  Bot,
  ChevronRight,
  CircleCheck,
  CircleX,
  Database,
  Hourglass,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  createFormatters,
  FALLBACK_LOCALE,
  numberFormatter,
  useActive,
  useComposedRef,
  useControllable,
  useFlip,
  useLocale,
  useMessages,
  useNow,
  useWidthAs,
  type MessageDefinitions,
  type Translator,
} from "./runtime";
import { Spinner } from "./spinner";
import styles from "./run-trace.module.css";

const englishMessages = {
  running: "Running",
  failed: "Failed",
  succeeded: "Succeeded",
  time: "Time",
  steps: "Steps",
  failed2: "· {errors} failed",
  tokens: "Tokens",
  inOut: "{value} in · {value2} out",
  notReported: "Not reported",
  cost: "Cost",
  noStepsYetTheyAppearHereAs: "No steps yet. They appear here as the run starts them.",
  trace: "Trace: {title}",
  runTrace: "Run trace",
  close: "Close {name}",
  open: "Open {name}",
  failed3: "failed",
  running2: "running",
  cancelled: "cancelled",
  done: "done",
  attempts: ", {value} attempts",
  details: "{name} details",
  kind: "Kind",
  started: "Started",
  at: "at {value}",
  took: "Took",
  soFar: " so far",
  attempts2: "Attempts",
  after: "after {value}",
  input: "Input",
  error: "Error",
  output: "Output",
  agent: "Agent",
  model: "Model",
  tool: "Tool",
  retrieval: "Retrieval",
  check: "Check",
  wait: "Wait",
  ghostSays: "ghost {value}",
  same: "same",
  notRun: "not run",
  ghostOnly: "ghost only",
  queued: "not started",
  noDifference: "no difference",
} satisfies MessageDefinitions;

export type TraceSpanKind =
  | "agent"
  | "llm"
  | "tool"
  | "retrieval"
  | "guardrail"
  | "wait";
export type TraceSpanStatus =
  | "ok"
  | "error"
  | "running"
  | "cancelled"
  | "queued";

export interface TraceSpan {
  id: string;
  parentId?: string | null;
  name: string;
  kind?: TraceSpanKind;
  start: number;
  end?: number | null;
  status?: TraceSpanStatus;
  attempts?: { start: number; end: number; error?: string }[];
  tokens?: { input: number; output: number } | null;
  cost?: number | null;
  model?: string;
  input?: unknown;
  output?: unknown;
  error?: string;
}

export interface TraceGhost {
  spans: TraceSpan[];
  from: string;
  notes?: Record<string, string>;
}

export type RunTraceClassNames = Partial<
  Record<
    | "root"
    | "summary"
    | "axis"
    | "row"
    | "name"
    | "bar"
    | "attempt"
    | "duration"
    | "detail"
    | "ghost"
    | "delta",
    string
  >
>;

export interface RunTraceProps {
  spans: TraceSpan[];
  now?: number;
  extent?: number;
  title?: ReactNode;
  selected?: string | null;
  defaultSelected?: string | null;
  onSelectedChange?: (id: string | null) => void;
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  density?: "compact" | "default";
  currency?: string;
  ghost?: TraceGhost;
  criticalPath?: boolean;
  detailExtra?: (span: TraceSpan) => ReactNode;
  className?: string;
  classNames?: RunTraceClassNames;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

function localizedKIND(
  i18n: Translator<typeof englishMessages>,
): Record<TraceSpanKind, { label: string; icon: ReactNode }> {
  return {
    agent: { label: i18n("agent"), icon: <Bot /> },
    llm: { label: i18n("model"), icon: <Sparkles /> },
    tool: { label: i18n("tool"), icon: <Wrench /> },
    retrieval: { label: i18n("retrieval"), icon: <Database /> },
    guardrail: { label: i18n("check"), icon: <ShieldCheck /> },
    wait: { label: i18n("wait"), icon: <Hourglass /> },
  };
}

const duration = (ms: number, locale = FALLBACK_LOCALE) => {
  const n = createFormatters(locale).number;
  if (ms < 1000)
    return n(Math.round(ms), {
      style: "unit",
      unit: "millisecond",
      unitDisplay: "narrow",
    });
  if (ms < 60000)
    return n(ms / 1000, {
      style: "unit",
      unit: "second",
      unitDisplay: "narrow",
      minimumFractionDigits: ms < 10000 ? 2 : 1,
      maximumFractionDigits: ms < 10000 ? 2 : 1,
    });
  return (
    n(Math.floor(ms / 60000), {
      style: "unit",
      unit: "minute",
      unitDisplay: "narrow",
    }) +
    " " +
    n(Math.round((ms % 60000) / 1000), {
      style: "unit",
      unit: "second",
      unitDisplay: "narrow",
    })
  );
};

function tickStep(span: number, n: number) {
  const raw = span / Math.max(1, n);
  const pow = 10 ** Math.floor(Math.log10(raw));
  const m = raw / pow;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * pow;
}

const show = (v: unknown) =>
  v == null ? null : typeof v === "string" ? v : JSON.stringify(v, null, 2);

export function RunTrace({
  spans,
  now: nowProp,
  extent,
  title,
  selected: selectedProp,
  defaultSelected = null,
  onSelectedChange,
  expanded: expandedProp,
  defaultExpanded,
  onExpandedChange,
  density = "compact",
  currency = "$",
  ghost,
  criticalPath = false,
  detailExtra,
  className,
  classNames,
  style,
  ref,
}: RunTraceProps) {
  const i18n = useMessages("run-trace", englishMessages);
  const kinds = useMemo(() => localizedKIND(i18n), [i18n]);
  const locale = useLocale();
  const compact = useMemo(
    () => numberFormatter(locale, { notation: "compact", maximumFractionDigits: 1 }),
    [locale],
  );

  const root = useRef<HTMLDivElement>(null);
  const attach = useComposedRef(root, ref);
  const active = useActive(root);
  const running = spans.some(
    (s) => s.end == null && s.status !== "cancelled" && s.status !== "error" && s.status !== "queued",
  );
  const anchor = useRef<{ at: number; base: number } | null>(null);
  const known = Math.max(0, ...spans.map((s) => s.end ?? s.start));
  const wall = useNow(nowProp === undefined && running && active, 100);
  if (wall != null && (!anchor.current || known > anchor.current.base))
    anchor.current = { at: wall, base: known };
  const now =
    nowProp ??
    (running && wall != null && anchor.current
      ? anchor.current.base + (wall - anchor.current.at)
      : known);

  const [selected, select] = useControllable<string | null>(
    selectedProp,
    defaultSelected,
    onSelectedChange,
  );
  const realIds = useMemo(() => new Set(spans.map((s) => s.id)), [spans]);
  const ghostById = useMemo(
    () => new Map((ghost?.spans ?? []).map((s) => [s.id, s])),
    [ghost],
  );
  const ghostOnly = useMemo(
    () => (ghost?.spans ?? []).filter((s) => !realIds.has(s.id)),
    [ghost, realIds],
  );
  const childrenOf = useMemo(() => {
    const m = new Map<string | null, TraceSpan[]>();
    for (const s of [...spans, ...ghostOnly]) {
      const k = s.parentId ?? null;
      m.set(k, [...(m.get(k) ?? []), s]);
    }
    for (const list of m.values()) list.sort((a, b) => a.start - b.start);
    return m;
  }, [spans, ghostOnly]);

  const [openIds, setOpenIds] = useControllable<string[] | null, string[]>(
    expandedProp,
    defaultExpanded ?? null,
    onExpandedChange,
  );
  const isOpen = (id: string) => openIds === null || openIds.includes(id);
  const setOpen = (id: string, open: boolean) => {
    const all =
      openIds ??
      spans.filter((s) => childrenOf.has(s.id)).map((s) => s.id);
    const next = open
      ? [...new Set([...all, id])]
      : all.filter((x) => x !== id);
    setOpenIds(next);
  };

  const rows = useMemo(() => {
    const out: { span: TraceSpan; depth: number }[] = [];
    const walk = (parent: string | null, depth: number) => {
      for (const s of childrenOf.get(parent) ?? []) {
        out.push({ span: s, depth });
        if (isOpen(s.id)) walk(s.id, depth + 1);
      }
    };
    walk(null, 0);
    return out;
  }, [childrenOf, openIds]); // eslint-disable-line react-hooks/exhaustive-deps

  const byId = useMemo(() => new Map(spans.map((s) => [s.id, s])), [spans]);
  const endOf = (s: TraceSpan) =>
    s.end ?? (s.status === "cancelled" || s.status === "error" ? s.start : now);
  const statusOf = (s: TraceSpan): TraceSpanStatus =>
    s.status ?? (s.end == null ? "running" : "ok");
  const elapsed = Math.max(
    1,
    now,
    ...spans.filter((s) => s.status !== "queued").map(endOf),
  );
  const ghostEnd = (s: TraceSpan) =>
    s.end ?? (s.status === "cancelled" || s.status === "error" ? s.start : now);
  const total = Math.max(
    elapsed,
    extent ?? 0,
    ...(ghost?.spans ?? []).map(ghostEnd),
  );
  const fromStart = ghost
    ? (byId.get(ghost.from)?.start ?? ghostById.get(ghost.from)?.start ?? 0)
    : 0;

  const critical = (list: TraceSpan[], end: (s: TraceSpan) => number) => {
    const kids = new Map<string | null, TraceSpan[]>();
    for (const s of list)
      kids.set(s.parentId ?? null, [...(kids.get(s.parentId ?? null) ?? []), s]);
    const out = new Set<string>();
    let level = kids.get(null) ?? [];
    while (level.length) {
      const last = level.reduce((a, b) => (end(b) > end(a) ? b : a));
      out.add(last.id);
      level = kids.get(last.id) ?? [];
    }
    return out;
  };
  const realCritical = useMemo(
    () => (criticalPath ? critical(spans, endOf) : new Set<string>()),
    [criticalPath, spans, now], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const ghostCritical = useMemo(
    () => (criticalPath && ghost ? critical(ghost.spans, ghostEnd) : new Set<string>()),
    [criticalPath, ghost, now], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const failedBelow = useMemo(() => {
    const set = new Set<string>();
    for (const s of spans)
      if (statusOf(s) === "error") {
        let p = s.parentId;
        while (p) {
          set.add(p);
          p = byId.get(p)?.parentId;
        }
      }
    return set;
  }, [spans, byId]);

  const room = useWidthAs(
    root,
    (w) => (w < 560 ? "narrow" : w < 860 ? "mid" : "wide"),
    "wide",
  );
  const laneRef = useRef<HTMLSpanElement>(null);
  const lane = useWidthAs(laneRef, (w) => Math.floor(w / 64), -1);
  const step = tickStep(
    total,
    Math.max(1, Math.min(room === "narrow" ? 3 : 5, lane < 0 ? Infinity : lane)),
  );
  const ticks = Array.from(
    { length: Math.floor(total / step) + 1 },
    (_, i) => i * step,
  );
  const pct = (ms: number) => `${(ms / total) * 100}%`;
  const mark = (start: number, length: number) =>
    ({
      "--s": start / total,
      "--w": Math.max(length, total / 400) / total,
    }) as CSSProperties;

  const errors = spans.filter((s) => statusOf(s) === "error").length;
  const tokens = spans.reduce(
    (t, s) =>
      s.tokens
        ? {
            input: t.input + s.tokens.input,
            output: t.output + s.tokens.output,
            any: true,
          }
        : t,
    { input: 0, output: 0, any: false },
  );
  const reportedCost = spans.filter((s) => s.cost != null);
  const cost = reportedCost.reduce((c, s) => c + (s.cost ?? 0), 0);
  const runStatus: TraceSpanStatus = running
    ? "running"
    : errors
      ? "error"
      : "ok";

  const list = useRef<HTMLDivElement>(null);
  useFlip(list);
  const [cursor, setCursor] = useState<string | null>(null);
  const at =
    rows.find((r) => r.span.id === (cursor ?? selected))?.span.id ??
    rows[0]?.span.id ??
    null;

  const focusRow = (id: string) => {
    setCursor(id);
    requestAnimationFrame(() =>
      list.current
        ?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)
        ?.focus(),
    );
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!at) return;
    const i = rows.findIndex((r) => r.span.id === at);
    const span = rows[i]?.span;
    if (e.key === "ArrowDown" && rows[i + 1]) focusRow(rows[i + 1].span.id);
    else if (e.key === "ArrowUp" && rows[i - 1]) focusRow(rows[i - 1].span.id);
    else if (e.key === "Home" && rows[0]) focusRow(rows[0].span.id);
    else if (e.key === "End" && rows.length)
      focusRow(rows[rows.length - 1].span.id);
    else if (e.key === "ArrowRight" && span) {
      if (childrenOf.has(span.id) && !isOpen(span.id)) setOpen(span.id, true);
      else if (childrenOf.has(span.id) && rows[i + 1])
        focusRow(rows[i + 1].span.id);
    } else if (e.key === "ArrowLeft" && span) {
      if (childrenOf.has(span.id) && isOpen(span.id)) setOpen(span.id, false);
      else if (span.parentId) focusRow(span.parentId);
    } else if ((e.key === "Enter" || e.key === " ") && span)
      select(selected === span.id ? null : span.id);
    else if (e.key === "Escape" && selected) select(null);
    else return;
    e.preventDefault();
  };

  const chosen = selected ? byId.get(selected) : undefined;

  return (
    <div
      ref={attach}
      data-slot="run-trace"
      data-room={room}
      data-density={density}
      data-state={runStatus}
      data-ghosted={ghost ? "" : undefined}
      style={style}
      className={cn("beamline-rt-surface", styles.root, classNames?.root, className)}
    >
      <div
        data-slot="run-trace-summary"
        className={cn(styles.summary, classNames?.summary)}
      >
        <span className={styles.runStatus} data-status={runStatus}>
          {runStatus === "running" ? (
            <Spinner size="sm" label={i18n("running")} />
          ) : runStatus === "error" ? (
            <CircleX aria-hidden />
          ) : (
            <CircleCheck aria-hidden />
          )}
          {runStatus === "running"
            ? i18n("running")
            : runStatus === "error"
              ? i18n("failed")
              : i18n("succeeded")}
        </span>
        {title && <span className={styles.title}>{title}</span>}
        <dl className={styles.facts}>
          <div>
            <dt>{i18n("time")}</dt>
            <dd className="tabular-nums">{duration(elapsed, i18n.locale)}</dd>
          </div>
          <div>
            <dt>{i18n("steps")}</dt>
            <dd>
              {spans.length}
              {errors > 0 && (
                <span className={styles.errCount}>
                  {" "}
                  {i18n("failed2", { errors })}
                </span>
              )}
            </dd>
          </div>
          <div>
            <dt>{i18n("tokens")}</dt>
            <dd className="tabular-nums">
              {tokens.any
                ? i18n("inOut", {
                    value: compact.format(tokens.input),
                    value2: compact.format(tokens.output),
                  })
                : i18n("notReported")}
            </dd>
          </div>
          <div>
            <dt>{i18n("cost")}</dt>
            <dd className="tabular-nums">
              {reportedCost.length
                ? `${currency}${i18n.number(cost, {
                    minimumFractionDigits: cost < 1 ? 4 : 2,
                    maximumFractionDigits: cost < 1 ? 4 : 2,
                  })}`
                : i18n("notReported")}
            </dd>
          </div>
        </dl>
      </div>

      <div className={styles.body}>
        <div className={styles.trace}>
          <div
            aria-hidden
            data-slot="run-trace-axis"
            className={cn(styles.axis, classNames?.axis)}
          >
            <span />
            <span ref={laneRef} className={styles.lane}>
              {ticks.map((t) => (
                <span
                  key={t}
                  className={styles.tick}
                  style={{ insetInlineStart: pct(t) }}
                >
                  {duration(t, i18n.locale)}
                </span>
              ))}
            </span>
          </div>
          {rows.length === 0 ? (
            <p className={styles.empty}>
              {i18n("noStepsYetTheyAppearHereAs")}
            </p>
          ) : (
            <div
              ref={list}
              role="treegrid"
              aria-label={
                typeof title === "string"
                  ? i18n("trace", { title })
                  : i18n("runTrace")
              }
              aria-readonly
              className={styles.rows}
              onKeyDown={onKey}
            >
              {running && (
                <div aria-hidden className={styles.nowOverlay}>
                  <span />
                  <span className={styles.lane}>
                    <span
                      className={styles.nowLine}
                      style={{ "--s": now / total } as CSSProperties}
                    />
                  </span>
                </div>
              )}
              {rows.map(({ span: s, depth }) => {
                const g = ghost ? ghostById.get(s.id) : undefined;
                const onlyGhost = !!ghost && !realIds.has(s.id);
                const shared =
                  !!ghost &&
                  !onlyGhost &&
                  endOf(s) <= fromStart &&
                  s.id !== ghost.from;
                const skipped =
                  !!ghost &&
                  !onlyGhost &&
                  !shared &&
                  !g &&
                  s.start >= fromStart;
                const gms = g ? Math.max(0, ghostEnd(g) - g.start) : 0;
                const st = statusOf(s);
                const kind = s.kind ?? "tool";
                const hasKids = childrenOf.has(s.id);
                const end = endOf(s);
                const ms = Math.max(0, end - s.start);
                const open = hasKids && isOpen(s.id);
                return (
                  <div
                    key={s.id}
                    data-flip={s.id}
                    data-id={s.id}
                    role="row"
                    aria-level={depth + 1}
                    aria-expanded={hasKids ? open : undefined}
                    aria-selected={selected === s.id}
                    tabIndex={s.id === at ? 0 : -1}
                    data-slot="run-trace-row"
                    data-status={st}
                    data-kind={kind}
                    data-below={failedBelow.has(s.id) && !open ? "" : undefined}
                    data-ghost={
                      g || onlyGhost ? (onlyGhost ? "only" : "") : undefined
                    }
                    data-shared={shared ? "" : undefined}
                    data-critical={realCritical.has(s.id) ? "" : undefined}
                    className={cn(styles.row, classNames?.row)}
                    style={{ "--_depth": depth } as CSSProperties}
                    onClick={() => {
                      setCursor(s.id);
                      select(selected === s.id ? null : s.id);
                    }}
                    onFocus={() => setCursor(s.id)}
                  >
                    <span
                      role="gridcell"
                      data-slot="run-trace-name"
                      className={cn(styles.name, classNames?.name)}
                    >
                      <span className={styles.indent} />
                      {hasKids ? (
                        <button
                          type="button"
                          tabIndex={-1}
                          aria-label={
                            open
                              ? i18n("close", { name: s.name })
                              : i18n("open", { name: s.name })
                          }
                          className={styles.chevron}
                          data-open={open || undefined}
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpen(s.id, !open);
                          }}
                        >
                          <ChevronRight aria-hidden />
                        </button>
                      ) : (
                        <span className={styles.chevronSpace} />
                      )}
                      <span aria-hidden className={styles.kindIcon}>
                        {kinds[kind].icon}
                      </span>
                      <span className={styles.label}>{s.name}</span>
                      {s.model && <span className={styles.model}>{s.model}</span>}
                    </span>
                    <span role="gridcell" aria-hidden className={styles.lane}>
                      {g && (
                        <span
                          data-slot="run-trace-ghost"
                          data-critical={
                            ghostCritical.has(s.id) ? "" : undefined
                          }
                          className={cn(styles.ghostBar, classNames?.ghost)}
                          style={mark(g.start, gms)}
                        />
                      )}
                      {!onlyGhost &&
                        s.attempts?.map((a, i) => (
                          <span
                            key={i}
                            data-slot="run-trace-attempt"
                            className={cn(styles.attempt, classNames?.attempt)}
                            style={mark(a.start, a.end - a.start)}
                            title={a.error}
                          />
                        ))}
                      {!onlyGhost && st !== "queued" && (
                        <span
                          data-slot="run-trace-bar"
                          className={cn(styles.bar, classNames?.bar)}
                          style={mark(s.start, ms)}
                        />
                      )}
                    </span>
                    <span
                      role="gridcell"
                      data-slot="run-trace-duration"
                      className={cn(styles.duration, classNames?.duration)}
                    >
                      {st === "error" ? (
                        <span className={styles.failedWord}>
                          {i18n("failed")}
                        </span>
                      ) : st === "cancelled" ? (
                        <Ban aria-hidden className="size-3" />
                      ) : null}
                      {st === "queued" && !onlyGhost ? (
                        <span className={styles.ghostWord}>
                          {i18n("queued")}
                        </span>
                      ) : (
                        <span className="tabular-nums">
                          {duration(onlyGhost ? gms : ms, i18n.locale)}
                        </span>
                      )}
                      {g && !onlyGhost && g.end != null && s.end != null && (
                        <Delta
                          ms={gms - ms}
                          cost={
                            g.cost != null && s.cost != null
                              ? g.cost - s.cost
                              : null
                          }
                          note={ghost?.notes?.[s.id]}
                          currency={currency}
                          className={classNames?.delta}
                        />
                      )}
                      {onlyGhost && (
                        <span className={styles.ghostWord}>
                          {i18n("ghostOnly")}
                        </span>
                      )}
                      {shared && (
                        <span className={styles.sameWord}>{i18n("same")}</span>
                      )}
                      {skipped && (
                        <span className={styles.ghostWord}>
                          {i18n("notRun")}
                        </span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        {chosen && (
          <Detail
            span={chosen}
            end={endOf(chosen)}
            status={statusOf(chosen)}
            currency={currency}
            className={classNames?.detail}
            extra={detailExtra?.(chosen)}
          />
        )}
      </div>
    </div>
  );
}

function Delta({
  ms,
  cost,
  note,
  currency,
  className,
}: {
  ms: number;
  cost: number | null;
  note?: string;
  currency: string;
  className?: string;
}) {
  const i18n = useMessages("run-trace", englishMessages);
  const sign = (n: number) => (n > 0 ? "+" : n < 0 ? "−" : "±");
  const time =
    Math.abs(ms) < 50 ? null : `${sign(ms)}${duration(Math.abs(ms), i18n.locale)}`;
  const money =
    cost == null || Math.abs(cost) < 0.00005
      ? null
      : `${sign(cost)}${currency}${i18n.number(Math.abs(cost), {
          minimumFractionDigits: 2,
          maximumFractionDigits: Math.abs(cost) < 0.01 ? 4 : 2,
        })}`;
  const better = ms <= 0 && (cost == null || cost <= 0);
  const worse = ms >= 0 && (cost == null || cost >= 0) && (time || money);
  return (
    <span
      data-slot="run-trace-delta"
      data-tone={better ? "good" : worse ? "warn" : "mixed"}
      className={cn(styles.delta, className)}
    >
      {[time, money].filter(Boolean).join(" · ") || i18n("noDifference")}
      {note && <span className={styles.ghostWord}> · {note}</span>}
    </span>
  );
}

function Detail({
  span,
  end,
  status,
  currency,
  className,
  extra,
}: {
  span: TraceSpan;
  end: number;
  status: TraceSpanStatus;
  currency: string;
  className?: string;
  extra?: ReactNode;
}) {
  const i18n = useMessages("run-trace", englishMessages);
  const kinds = useMemo(() => localizedKIND(i18n), [i18n]);
  const locale = useLocale();
  const kind = span.kind ?? "tool";
  const input = show(span.input);
  const output = show(span.error ?? span.output);

  return (
    <aside
      data-slot="run-trace-detail"
      aria-label={i18n("details", { name: span.name })}
      className={cn(styles.detail, className)}
    >
      <div key={span.id} data-kind={kind} className={styles.detailBody}>
        <p className={styles.detailTitle}>
          <span aria-hidden className={styles.kindIcon}>
            {kinds[kind].icon}
          </span>
          {span.name}
        </p>
        <dl className={styles.detailFacts}>
          <dt>{i18n("kind")}</dt>
          <dd>
            {kinds[kind].label}
            {span.model ? ` · ${span.model}` : ""}
          </dd>
          <dt>{i18n("started")}</dt>
          <dd className="tabular-nums">
            {i18n("at", { value: duration(span.start, i18n.locale) })}
          </dd>
          <dt>{i18n("took")}</dt>
          <dd className="tabular-nums">
            {duration(Math.max(0, end - span.start), i18n.locale)}
            {status === "running" ? i18n("soFar") : ""}
          </dd>
          <dt>{i18n("tokens")}</dt>
          <dd className="tabular-nums">
            {span.tokens
              ? i18n("inOut", {
                  value: numberFormatter(locale).format(span.tokens.input),
                  value2: numberFormatter(locale).format(span.tokens.output),
                })
              : span.kind === "llm"
                ? i18n("notReported")
                : "—"}
          </dd>
          <dt>{i18n("cost")}</dt>
          <dd className="tabular-nums">
            {span.cost != null
              ? `${currency}${i18n.number(span.cost, {
                  minimumFractionDigits: 4,
                  maximumFractionDigits: 4,
                })}`
              : span.kind === "llm"
                ? i18n("notReported")
                : "—"}
          </dd>
        </dl>
        {!!span.attempts?.length && (
          <div className={styles.attempts}>
            <p className={styles.blockLabel}>{i18n("attempts2")}</p>
            <ol>
              {span.attempts.map((a, i) => (
                <li key={i}>
                  <span className={styles.failedWord}>{i18n("failed")}</span>{" "}
                  {i18n("after", { value: duration(a.end - a.start, i18n.locale) })}
                  {a.error ? `: ${a.error}` : ""}
                </li>
              ))}
              <li>
                {status === "error" ? (
                  <span className={styles.failedWord}>{i18n("failed")}</span>
                ) : status === "running" ? (
                  i18n("running")
                ) : (
                  i18n("succeeded")
                )}{" "}
                {i18n("after", {
                  value: duration(Math.max(0, end - span.start), i18n.locale),
                })}
              </li>
            </ol>
          </div>
        )}
        {input && (
          <div>
            <p className={styles.blockLabel}>{i18n("input")}</p>
            <pre dir="ltr" className={cn("beamline-rt-inset", styles.block)}>
              {input}
            </pre>
          </div>
        )}
        {output && (
          <div>
            <p className={styles.blockLabel}>
              {span.error ? i18n("error") : i18n("output")}
            </p>
            <pre
              dir="ltr"
              className={cn("beamline-rt-inset", styles.block)}
              data-error={span.error ? "" : undefined}
            >
              {output}
            </pre>
          </div>
        )}
        {extra}
      </div>
    </aside>
  );
}

export default RunTrace;
