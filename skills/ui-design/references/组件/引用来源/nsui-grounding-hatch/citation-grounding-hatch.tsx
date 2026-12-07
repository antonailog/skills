import { useEffect, useMemo, useRef, useState } from "react";

export type TraceStatus = "grounded" | "unsupported" | "contradicted";

export interface TraceSource {
  id: string;
  label: string;
  excerpt: string;
  match?: [number, number];
}

export interface TraceSentence {
  id: string;
  text: string;
  status: TraceStatus;
  sourceId?: string;
}

export interface BedrockTraceProps {
  sentences: TraceSentence[];
  sources?: TraceSource[];
  streaming?: boolean;
  className?: string;
}

const REVEAL_LAG_MS = 300;
const STAGGER_MS = 220;
const HATCH_TEETH = 4;

const LEGEND: { status: TraceStatus; label: string }[] = [
  { status: "grounded", label: "Grounded" },
  { status: "unsupported", label: "Unsupported" },
  { status: "contradicted", label: "Contradicted" },
];

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function segmentLabel(
  index: number,
  s: TraceSentence,
  source: TraceSource | undefined,
): string {
  const n = index + 1;
  if (s.status === "grounded") {
    return `Sentence ${n}: supported by ${source ? source.label : "a source"}`;
  }
  if (s.status === "contradicted") {
    return `Sentence ${n}: contradicted by ${source ? source.label : "a source"}`;
  }
  return `Sentence ${n}: no source`;
}

function detailLine(
  s: TraceSentence,
  source: TraceSource | undefined,
): string {
  if (s.status === "grounded") {
    return `Grounded — supported by ${source ? source.label : "a retrieved source"}.`;
  }
  if (s.status === "contradicted") {
    return `Contradicted — conflicts with ${source ? source.label : "a retrieved source"}.`;
  }
  return "Unsupported — the model is inferring, no retrieved source backs this claim.";
}

function TraceMark({
  status,
  revealed,
}: {
  status: TraceStatus;
  revealed: boolean;
}) {
  const baseline = (
    <line
      x1="0"
      y1="1.5"
      x2="100"
      y2="1.5"
      stroke="currentColor"
      className="text-border"
      strokeWidth="1"
      strokeLinecap="round"
    />
  );

  if (status === "grounded") {
    return (
      <svg
        viewBox="0 0 100 3"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        aria-hidden
      >
        {baseline}
        <line
          x1="0"
          y1="1.5"
          x2="100"
          y2="1.5"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={revealed ? 0 : 1}
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          className="nsui-gh-mark text-foreground transition-[stroke-dashoffset] duration-500 ease-out"
        />
      </svg>
    );
  }

  if (status === "contradicted") {
    const teeth = Array.from({ length: HATCH_TEETH }, (_, i) => {
      const cell = 100 / HATCH_TEETH;
      const cx = i * cell + cell / 2;
      const half = cell / 2.4;
      return (
        <line
          key={i}
          x1={cx - half}
          y1="3"
          x2={cx + half}
          y2="0"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={revealed ? 0 : 1}
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          style={{ transitionDelay: `${i * 40}ms` }}
          className="nsui-gh-mark text-foreground transition-[stroke-dashoffset] duration-300 ease-out"
        />
      );
    });
    return (
      <svg
        viewBox="0 0 100 3"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        aria-hidden
      >
        {baseline}
        {teeth}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 100 3"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full"
      aria-hidden
    >
      {baseline}
    </svg>
  );
}

function LegendSwatch({ status }: { status: TraceStatus }) {
  return (
    <span className="nsui-gh-legend-mark relative inline-block h-3 w-7 shrink-0 align-middle">
      <TraceMark status={status} revealed />
    </span>
  );
}

export function BedrockTrace({
  sentences,
  sources = [],
  streaming = false,
  className = "",
}: BedrockTraceProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());

  const seenRef = useRef<Set<string>>(new Set());
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map(),
  );

  const idsKey = sentences.map((s) => s.id).join("|");

  useEffect(() => {
    const seen = seenRef.current;
    const timers = timersRef.current;
    let batchIndex = 0;
    sentences.forEach((s, i) => {
      if (seen.has(s.id)) return;
      seen.add(s.id);
      const delay = streaming
        ? REVEAL_LAG_MS + batchIndex * STAGGER_MS
        : Math.min(i * 40, 400);
      batchIndex += 1;
      const t = setTimeout(() => {
        setRevealed((prev) => {
          if (prev.has(s.id)) return prev;
          const next = new Set(prev);
          next.add(s.id);
          return next;
        });
        timers.delete(s.id);
      }, delay);
      timers.set(s.id, t);
    });
  }, [idsKey, streaming, sentences]);

  useEffect(() => {
    const timers = timersRef.current;
    const seen = seenRef.current;
    return () => {
      timers.forEach((t) => clearTimeout(t));
      timers.clear();
      seen.clear();
    };
  }, []);

  const sourceById = useMemo(
    () => new Map(sources.map((s) => [s.id, s] as const)),
    [sources],
  );

  const summaryText = useMemo(() => {
    const total = sentences.length;
    const grounded = sentences.filter((s) => s.status === "grounded").length;
    const contradicted = sentences.filter(
      (s) => s.status === "contradicted",
    ).length;
    const unsupported = sentences.filter(
      (s) => s.status === "unsupported",
    ).length;
    const parts = [
      `${grounded} of ${total} sentence${total === 1 ? "" : "s"} grounded`,
    ];
    if (contradicted > 0) {
      parts.push(
        `${contradicted} contradiction${contradicted === 1 ? "" : "s"}`,
      );
    }
    if (unsupported > 0) parts.push(`${unsupported} unsupported`);
    return parts.join(", ");
  }, [sentences]);

  if (sentences.length === 0) return null;

  const activeSentence = activeId
    ? sentences.find((s) => s.id === activeId)
    : undefined;
  const activeSource = activeSentence?.sourceId
    ? sourceById.get(activeSentence.sourceId)
    : undefined;
  const panelSource = panelOpen ? activeSource : undefined;

  const handleSelect = (id: string) => {
    const target = sentences.find((s) => s.id === id);
    setActiveId(id);
    setPanelOpen(!!target && target.status !== "unsupported");
  };

  const handleDismiss = () => {
    setActiveId(null);
    setPanelOpen(false);
  };

  const clearHover = (id: string) =>
    setHoveredId((h) => (h === id ? null : h));

  let matchBefore = "";
  let matchSpan = "";
  let matchAfter = "";
  if (panelSource) {
    const excerpt = panelSource.excerpt;
    if (panelSource.match) {
      const start = clamp(panelSource.match[0], 0, excerpt.length);
      const end = clamp(panelSource.match[1], start, excerpt.length);
      matchBefore = excerpt.slice(0, start);
      matchSpan = excerpt.slice(start, end);
      matchAfter = excerpt.slice(end);
    } else {
      matchBefore = excerpt;
    }
  }

  return (
    <div className={className}>
      <p className="text-sm leading-relaxed text-foreground">
        {sentences.map((s, i) => (
          <span key={s.id}>
            <span
              data-sentence-id={s.id}
              data-active={activeId === s.id ? "true" : undefined}
              onMouseEnter={() => setHoveredId(s.id)}
              onMouseLeave={() => clearHover(s.id)}
              onClick={() => handleSelect(s.id)}
              className={[
                "nsui-gh-sentence nsui-gh-highlight cursor-pointer rounded-sm transition-opacity duration-200 ease-out",
                hoveredId === s.id || activeId === s.id
                  ? "opacity-100"
                  : hoveredId
                    ? "opacity-45"
                    : "opacity-90",
              ].join(" ")}
            >
              {s.text}
            </span>
            {i < sentences.length - 1 ? " " : ""}
          </span>
        ))}
      </p>

      <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] tracking-[0.08em] text-(--nsui-gh-muted) uppercase">
        {LEGEND.map(({ status, label }) => (
          <span key={status} className="inline-flex items-center gap-1.5">
            <LegendSwatch status={status} />
            {label}
          </span>
        ))}
      </div>

      <div
        role="group"
        aria-label="Grounding trace"
        className="mt-1.5 flex h-5 items-stretch gap-[3px]"
      >
        {sentences.map((s, i) => {
          const source = s.sourceId ? sourceById.get(s.sourceId) : undefined;
          const isActive = activeId === s.id;
          const isHovered = hoveredId === s.id;
          const canOpen = s.status !== "unsupported";
          return (
            <button
              key={s.id}
              type="button"
              data-sentence-id={s.id}
              data-status={s.status}
              aria-label={segmentLabel(i, s, source)}
              aria-haspopup={canOpen ? "true" : undefined}
              aria-expanded={canOpen ? isActive && panelOpen : undefined}
              onMouseEnter={() => setHoveredId(s.id)}
              onMouseLeave={() => clearHover(s.id)}
              onFocus={() => setHoveredId(s.id)}
              onBlur={() => clearHover(s.id)}
              onClick={() => handleSelect(s.id)}
              onKeyDown={(e) => {
                if (e.key === "Escape" && activeId === s.id) {
                  e.preventDefault();
                  handleDismiss();
                }
              }}
              style={{
                flexGrow: Math.max(s.text.length, 8),
                flexBasis: 0,
                minWidth: 22,
              }}
              className={[
                "relative cursor-pointer rounded-sm",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--nsui-gh-accent)",
                isActive || isHovered
                  ? "opacity-100"
                  : "opacity-80 hover:opacity-100",
              ].join(" ")}
            >
              <TraceMark status={s.status} revealed={revealed.has(s.id)} />
            </button>
          );
        })}
      </div>

      <p
        aria-live="polite"
        className="mt-2 font-mono text-[11px] tracking-wide text-(--nsui-gh-muted)"
      >
        {summaryText}
      </p>

      {activeSentence && (
        <div className="mt-1 flex items-center justify-between gap-2">
          <p className="text-xs leading-snug text-(--nsui-gh-muted)">
            {detailLine(activeSentence, activeSource)}
          </p>
          <button
            type="button"
            onClick={handleDismiss}
            className="shrink-0 cursor-pointer font-mono text-[10px] tracking-wider text-(--nsui-gh-muted) uppercase hover:text-foreground"
          >
            Clear
          </button>
        </div>
      )}

      <div
        className="nsui-gh-panel-rows grid transition-[grid-template-rows] duration-300 ease-out"
        style={{ gridTemplateRows: panelOpen ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          {panelSource && (
            <div
              role="region"
              aria-label={`Source excerpt: ${panelSource.label}`}
              className="mt-3 rounded-md border border-border p-3 backdrop-blur-md"
              style={{
                backgroundColor:
                  "color-mix(in srgb, var(--background) 78%, transparent)",
              }}
            >
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] tracking-[0.14em] text-(--nsui-gh-muted) uppercase">
                  {panelSource.label}
                </span>
                <span className="font-mono text-[10px] tracking-[0.1em] text-(--nsui-gh-muted) uppercase">
                  {activeSentence?.status === "contradicted"
                    ? "Contradicts"
                    : "Supports"}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-foreground">
                {matchBefore}
                {matchSpan && (
                  <mark
                    className="rounded-sm px-0.5 text-foreground"
                    style={{
                      backgroundColor:
                        "color-mix(in srgb, var(--nsui-gh-accent) 18%, transparent)",
                    }}
                  >
                    {matchSpan}
                  </mark>
                )}
                {matchAfter}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
