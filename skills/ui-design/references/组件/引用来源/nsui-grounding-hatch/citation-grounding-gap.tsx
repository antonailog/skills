import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

export interface TrestleSource {
  title: string;
  excerpt: string;
  url?: string;
}

export interface TrestleSentence {
  id: string;
  text: string;
  source?: TrestleSource | null;
}

export interface TrestleGapProps {
  sentences: TrestleSentence[];
  findSupport?: (
    sentence: TrestleSentence,
  ) => Promise<TrestleSource | null | undefined>;
  className?: string;
}

type Status = "grounded" | "gap" | "searching" | "drawing";

type Row = {
  id: string;
  text: string;
  source: TrestleSource | null;
  status: Status;
};

type LocalRect = { left: number; right: number; bottom: number };

const INSET = 3;
const BASELINE_GAP = 6;
const DASH_W = 6;
const DASH_GAP = 5;
const FADE = [0.62, 0.34, 0.15];
const MIN_SPAN_FOR_FADE = 2 * (3 * DASH_W + 2 * DASH_GAP) + 14;
const DRAW_MS = 620;

function toRow(s: TrestleSentence): Row {
  const source = s.source ?? null;
  return {
    id: s.id,
    text: s.text,
    source,
    status: source ? "grounded" : "gap",
  };
}

function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url.replace(/^https?:\/\//, "").split("/")[0];
  }
}

function truncate(text: string, n = 60): string {
  return text.length > n ? `${text.slice(0, n - 1).trimEnd()}…` : text;
}

function defaultFindSupport(
  sentence: TrestleSentence,
): Promise<TrestleSource | null> {
  const hash = Array.from(sentence.id).reduce(
    (h, c) => (h * 31 + c.charCodeAt(0)) >>> 0,
    7,
  );
  const found = hash % 5 !== 0;
  return new Promise((resolve) => {
    setTimeout(
      () =>
        resolve(
          found
            ? {
                title: `Retrieval match — ${sentence.id}`,
                excerpt: `${sentence.text} This passage was located during a follow-up retrieval pass over the indexed corpus.`,
              }
            : null,
        ),
      750,
    );
  });
}

const STOPWORDS = new Set([
  "a",
  "an",
  "the",
  "of",
  "in",
  "on",
  "at",
  "to",
  "for",
  "and",
  "or",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "it",
  "its",
  "that",
  "this",
  "as",
  "by",
  "with",
  "from",
  "but",
  "not",
  "than",
  "so",
  "if",
  "into",
  "over",
]);

function significantWords(text: string): Set<string> {
  const words = text.toLowerCase().match(/[a-z0-9']+/g) ?? [];
  return new Set(words.filter((w) => w.length > 2 && !STOPWORDS.has(w)));
}

function matchSpans(excerpt: string, claim: string): Array<[number, number]> {
  const keep = significantWords(claim);
  if (keep.size === 0) return [];
  const spans: Array<[number, number]> = [];
  const re = /[A-Za-z0-9']+/g;
  let m: RegExpExecArray | null;
  let pending: [number, number] | null = null;
  while ((m = re.exec(excerpt))) {
    const word = m[0].toLowerCase();
    const isMatch = word.length > 2 && keep.has(word);
    if (isMatch) {
      if (pending && m.index - pending[1] <= 2) {
        pending[1] = m.index + m[0].length;
      } else {
        if (pending) spans.push(pending);
        pending = [m.index, m.index + m[0].length];
      }
    }
  }
  if (pending) spans.push(pending);
  return spans;
}

function elementLineRects(el: Element): DOMRect[] {
  const range = document.createRange();
  range.selectNodeContents(el);
  return Array.from(range.getClientRects());
}

function textNodeSpanRects(
  node: Text,
  spans: Array<[number, number]>,
): DOMRect[][] {
  const len = node.data.length;
  return spans.map(([start, end]) => {
    const s = Math.max(0, Math.min(start, len));
    const e = Math.max(s, Math.min(end, len));
    if (s === e) return [];
    const range = document.createRange();
    try {
      range.setStart(node, s);
      range.setEnd(node, e);
      return Array.from(range.getClientRects());
    } catch {
      return [];
    }
  });
}

function toLocal(
  rects: DOMRect[],
  originLeft: number,
  originTop: number,
): LocalRect[] {
  return rects
    .filter((r) => r.width > 0 && r.height > 0)
    .map((r) => ({
      left: r.left - originLeft,
      right: r.right - originLeft,
      bottom: r.bottom - originTop,
    }));
}

function PlankMarks({
  id,
  rects,
  status,
}: {
  id: string;
  rects: LocalRect[];
  status: Status;
}) {
  if (status === "grounded" || status === "drawing") {
    return (
      <g data-sentence-mark={id} data-status={status}>
        {rects.map((r, i) => {
          const x1 = r.left + INSET;
          const x2 = r.right - INSET;
          const y = r.bottom + BASELINE_GAP;
          if (x2 <= x1) return null;
          if (status === "drawing") {
            return (
              <line
                key={i}
                x1={x1}
                y1={y}
                x2={x2}
                y2={y}
                pathLength={1}
                strokeDasharray={1}
                className="nsui-gh-trestle-draw text-foreground"
                stroke="currentColor"
                strokeWidth={1.2}
                strokeLinecap="round"
              />
            );
          }
          return (
            <line
              key={i}
              x1={x1}
              y1={y}
              x2={x2}
              y2={y}
              className="text-foreground/45"
              stroke="currentColor"
              strokeWidth={1}
            />
          );
        })}
      </g>
    );
  }

  return (
    <g
      data-sentence-mark={id}
      data-status={status}
      className={
        status === "searching"
          ? "nsui-gh-trestle-searching text-foreground/60"
          : "text-foreground/45"
      }
    >
      {rects.map((r, i) => {
        const left = r.left + INSET;
        const right = r.right - INSET;
        const y = r.bottom + BASELINE_GAP;
        const span = right - left;
        if (span <= 0) return null;
        if (span < MIN_SPAN_FOR_FADE) {
          const w = Math.min(10, span);
          const cx = (left + right) / 2;
          return (
            <line
              key={i}
              x1={cx - w / 2}
              y1={y}
              x2={cx + w / 2}
              y2={y}
              stroke="currentColor"
              strokeWidth={1}
              opacity={0.28}
            />
          );
        }
        const dashes = [];
        for (let d = 0; d < 3; d++) {
          const x1 = left + d * (DASH_W + DASH_GAP);
          dashes.push(
            <line
              key={`l${d}`}
              x1={x1}
              y1={y}
              x2={x1 + DASH_W}
              y2={y}
              stroke="currentColor"
              strokeWidth={1}
              opacity={FADE[d]}
            />,
          );
          const x2e = right - d * (DASH_W + DASH_GAP);
          dashes.push(
            <line
              key={`r${d}`}
              x1={x2e - DASH_W}
              y1={y}
              x2={x2e}
              y2={y}
              stroke="currentColor"
              strokeWidth={1}
              opacity={FADE[d]}
            />,
          );
        }
        return <g key={i}>{dashes}</g>;
      })}
    </g>
  );
}

/**
 * Ported from ns-ui TrestleGap (citation-grounding-gap.tsx).
 * Native <dialog>.showModal() + fixed + autoFocus + body overflow lock are replaced with
 * a container-scoped absolute bottom sheet so it stays inside the demo card without stealing global focus.
 */
export function TrestleGap({
  sentences,
  findSupport,
  className = "",
}: TrestleGapProps) {
  const [rows, setRows] = useState<Row[]>(() => sentences.map(toRow));
  const [lineRects, setLineRects] = useState<Record<string, LocalRect[]>>({});
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [liveMessage, setLiveMessage] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const restoreFocusRef = useRef<HTMLButtonElement | null>(null);
  const drawTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map(),
  );

  const excerptRef = useRef<HTMLParagraphElement>(null);
  const excerptWrapRef = useRef<HTMLDivElement>(null);
  const [excerptMarks, setExcerptMarks] = useState<LocalRect[][]>([]);
  const [excerptSize, setExcerptSize] = useState({ width: 0, height: 0 });

  const titleId = useId();

  const measurePlanks = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const box = container.getBoundingClientRect();
    const next: Record<string, LocalRect[]> = {};
    buttonRefs.current.forEach((el, id) => {
      next[id] = toLocal(elementLineRects(el), box.left, box.top);
    });
    setLineRects(next);
    setSize({ width: box.width, height: box.height });
  }, []);

  useLayoutEffect(() => {
    measurePlanks();
    const container = containerRef.current;
    if (!container) return;
    const ro = new ResizeObserver(() => measurePlanks());
    ro.observe(container);
    const onResize = () => measurePlanks();
    window.addEventListener("resize", onResize);
    document.fonts?.ready?.then(() => measurePlanks()).catch(() => {});
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [measurePlanks, rows]);

  useEffect(() => {
    const timers = drawTimers.current;
    return () => {
      timers.forEach((t) => clearTimeout(t));
      timers.clear();
    };
  }, []);

  const measureExcerpt = useCallback(() => {
    const wrap = excerptWrapRef.current;
    const p = excerptRef.current;
    if (!wrap || !p) return;
    const box = wrap.getBoundingClientRect();
    setExcerptSize({ width: box.width, height: box.height });
    const node = p.firstChild;
    if (!(node instanceof Text)) {
      setExcerptMarks([]);
      return;
    }
    const active = rows.find((r) => r.id === activeId);
    const spans = active?.source
      ? matchSpans(active.source.excerpt, active.text)
      : [];
    const rectsPerSpan = textNodeSpanRects(node, spans);
    setExcerptMarks(rectsPerSpan.map((rs) => toLocal(rs, box.left, box.top)));
  }, [rows, activeId]);

  useLayoutEffect(() => {
    if (!activeId) return;
    const raf = requestAnimationFrame(() => {
      setSheetOpen(true);
      measureExcerpt();
    });
    const wrap = excerptWrapRef.current;
    if (!wrap) return () => cancelAnimationFrame(raf);
    const ro = new ResizeObserver(() => measureExcerpt());
    ro.observe(wrap);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [activeId, measureExcerpt]);

  const closeSheet = () => {
    setSheetOpen(false);
    setActiveId(null);
    restoreFocusRef.current?.focus();
  };

  const openSheet = (id: string) => {
    restoreFocusRef.current = buttonRefs.current.get(id) ?? null;
    setSheetOpen(false);
    setActiveId(id);
  };

  const runFindSupport = useCallback(
    (id: string) => {
      setRows((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: "searching" } : r)),
      );
      const row = rows.find((r) => r.id === id);
      setLiveMessage(`Searching for support: “${truncate(row?.text ?? "", 50)}”`);
      const resolver = findSupport ?? defaultFindSupport;
      const sentence: TrestleSentence = {
        id,
        text: row?.text ?? "",
        source: row?.source ?? null,
      };
      resolver(sentence)
        .then((found) => {
          if (found) {
            setRows((prev) =>
              prev.map((r) =>
                r.id === id ? { ...r, source: found, status: "drawing" } : r,
              ),
            );
            setLiveMessage(`Support found: ${found.title}.`);
            const t = setTimeout(() => {
              setRows((prev) =>
                prev.map((r) =>
                  r.id === id ? { ...r, status: "grounded" } : r,
                ),
              );
              drawTimers.current.delete(id);
            }, DRAW_MS);
            drawTimers.current.set(id, t);
          } else {
            setRows((prev) =>
              prev.map((r) => (r.id === id ? { ...r, status: "gap" } : r)),
            );
            setLiveMessage("No source found for this claim.");
          }
        })
        .catch(() => {
          setRows((prev) =>
            prev.map((r) => (r.id === id ? { ...r, status: "gap" } : r)),
          );
          setLiveMessage("No source found for this claim.");
        });
    },
    [findSupport, rows],
  );

  const activate = (row: Row) => {
    if (row.status === "grounded" || row.status === "drawing")
      openSheet(row.id);
    else if (row.status === "gap") runFindSupport(row.id);
  };

  const onSentenceKeyDown = (e: KeyboardEvent<HTMLButtonElement>, row: Row) => {
    if ((e.key === "f" || e.key === "F") && row.status === "gap") {
      e.preventDefault();
      runFindSupport(row.id);
    }
  };

  const active = rows.find((r) => r.id === activeId) ?? null;
  const activeSource = active?.source ?? null;

  return (
    <div className={["relative overflow-hidden", className].filter(Boolean).join(" ")}>
      <div ref={containerRef} className="relative pb-2">
        <p className="text-[15px] leading-[2.15] text-foreground">
          {rows.map((row, i) => (
            <span key={row.id}>
              <button
                type="button"
                ref={(el) => {
                  if (el) buttonRefs.current.set(row.id, el);
                  else buttonRefs.current.delete(row.id);
                }}
                data-sentence
                data-status={
                  row.status === "drawing" ? "grounded" : row.status
                }
                aria-description={
                  row.status === "searching"
                    ? "searching for support"
                    : row.source
                      ? `supported by ${row.source.title}`
                      : "no source found"
                }
                aria-keyshortcuts={row.status === "gap" ? "f" : undefined}
                onClick={() => activate(row)}
                onKeyDown={(e) => onSentenceKeyDown(e, row)}
                style={{ font: "inherit", color: "inherit" }}
                className="nsui-gh-trestle-sentence m-0 inline cursor-pointer rounded-[3px] border-0 bg-transparent p-0 text-left outline-none"
              >
                {row.text}
              </button>
              {i < rows.length - 1 ? " " : ""}
            </span>
          ))}
        </p>

        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          viewBox={`0 0 ${Math.max(size.width, 1)} ${Math.max(size.height, 1)}`}
          preserveAspectRatio="none"
        >
          {rows.map((row) => (
            <PlankMarks
              key={row.id}
              id={row.id}
              rects={lineRects[row.id] ?? []}
              status={row.status}
            />
          ))}
        </svg>
      </div>

      <p
        role="status"
        aria-live="polite"
        className="mt-2 font-mono text-[11px] text-(--nsui-gh-muted)"
      >
        {liveMessage ||
          "Solid line = grounded (click to open source) · Fading dashed gap = ungrounded (click to find support)"}
      </p>

      {active && activeSource && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation();
              closeSheet();
            }
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeSheet();
          }}
          style={{ backgroundColor: "var(--nsui-gh-scrim)" }}
          className="absolute inset-0 z-20 flex items-end justify-center px-3 pt-6"
        >
          <div
            data-open={sheetOpen ? "true" : "false"}
            className="nsui-gh-trestle-sheet w-full max-w-[32rem] rounded-t-lg border-x border-t border-border bg-background text-foreground shadow-lg"
          >
            <div className="flex max-h-[240px] flex-col gap-3 overflow-y-auto p-4 outline-none">
              <div className="flex items-start justify-between gap-4">
                <h2
                  id={titleId}
                  className="text-sm font-semibold tracking-tight text-foreground"
                >
                  {activeSource.title}
                </h2>
                <button
                  type="button"
                  onClick={closeSheet}
                  aria-label="Close source"
                  className="nsui-gh-trestle-sentence shrink-0 cursor-pointer rounded-[3px] border-0 bg-transparent p-1 text-(--nsui-gh-muted) outline-none hover:text-foreground"
                >
                  <svg
                    viewBox="0 0 16 16"
                    className="size-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  >
                    <path
                      d="M3.5 3.5 12.5 12.5M12.5 3.5 3.5 12.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </div>

              <div ref={excerptWrapRef} className="relative">
                <p
                  ref={excerptRef}
                  className="text-sm leading-relaxed text-(--nsui-gh-muted)"
                >
                  {activeSource.excerpt}
                </p>
                <svg
                  aria-hidden
                  className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                  viewBox={`0 0 ${Math.max(excerptSize.width, 1)} ${Math.max(excerptSize.height, 1)}`}
                  preserveAspectRatio="none"
                >
                  {excerptMarks.flat().map((r, i) => (
                    <line
                      key={i}
                      x1={r.left}
                      y1={r.bottom + 1}
                      x2={r.right}
                      y2={r.bottom + 1}
                      stroke="currentColor"
                      className="text-foreground/60"
                      strokeWidth={1}
                    />
                  ))}
                </svg>
              </div>

              {activeSource.url && (
                <a
                  href={activeSource.url}
                  target="_blank"
                  rel="noreferrer"
                  className="nsui-gh-trestle-sentence inline-block w-fit rounded-[3px] font-mono text-xs text-(--nsui-gh-muted) underline decoration-border underline-offset-4 outline-none hover:text-foreground"
                >
                  {hostnameOf(activeSource.url)}
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
