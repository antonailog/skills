"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Download,
  Layers,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Route,
  Search,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import type {
  MessageVariant,
  ParticipantType,
  SequenceDiagramSpec,
  SequenceMessage,
  SequenceParticipant,
  VisualPreset,
} from "./sequence-data";

const PRESET_OPTIONS: { value: VisualPreset; label: string }[] = [
  { value: "classic", label: "Classic" },
  { value: "signal-flow", label: "Signal Flow" },
  { value: "blueprint", label: "Blueprint" },
  { value: "editorial", label: "Editorial" },
];

const TYPE_STYLE: Record<
  ParticipantType,
  { fill: string; stroke: string; badge: string }
> = {
  external: { fill: "var(--as-external-fill)", stroke: "var(--as-external-stroke)", badge: "External" },
  frontend: { fill: "var(--as-frontend-fill)", stroke: "var(--as-frontend-stroke)", badge: "Frontend" },
  backend: { fill: "var(--as-backend-fill)", stroke: "var(--as-backend-stroke)", badge: "Backend" },
  security: { fill: "var(--as-security-fill)", stroke: "var(--as-security-stroke)", badge: "Security" },
  database: { fill: "var(--as-database-fill)", stroke: "var(--as-database-stroke)", badge: "Database" },
  messagebus: { fill: "var(--as-messagebus-fill)", stroke: "var(--as-messagebus-stroke)", badge: "Message Bus" },
  cloud: { fill: "var(--as-cloud-fill)", stroke: "var(--as-cloud-stroke)", badge: "Cloud" },
};

const VARIANT_META: Record<
  MessageVariant,
  { stroke: string; labelColor: string; marker: string; width: number; dash?: string; legend: string }
> = {
  emphasis: {
    stroke: "var(--as-arrow-emphasis)",
    labelColor: "var(--as-arrow-emphasis)",
    marker: "as-arrow-emphasis",
    width: 1.9,
    legend: "Main path",
  },
  return: {
    stroke: "var(--as-arrow)",
    labelColor: "var(--as-text-muted)",
    marker: "as-arrow-default",
    width: 1.4,
    dash: "3,5",
    legend: "Return",
  },
  security: {
    stroke: "var(--as-arrow-security)",
    labelColor: "var(--as-arrow-security)",
    marker: "as-arrow-security",
    width: 1.5,
    legend: "Security",
  },
  dashed: {
    stroke: "var(--as-arrow-dashed)",
    labelColor: "var(--as-arrow-dashed)",
    marker: "as-arrow-dashed",
    width: 1.4,
    dash: "6,4",
    legend: "Async",
  },
  default: {
    stroke: "var(--as-arrow)",
    labelColor: "var(--as-text-muted)",
    marker: "as-arrow-default",
    width: 1.4,
    legend: "Call",
  },
};

function SemanticSigil({ type, x, y }: { type: ParticipantType; x: number; y: number }) {
  const stroke = TYPE_STYLE[type].stroke;
  const scale = 11 / 16;
  return (
    <g
      aria-hidden="true"
      transform={`translate(${x} ${y}) scale(${scale})`}
      fill="none"
      stroke={stroke}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={0.88}
    >
      {type === "frontend" && (
        <>
          <rect x="2" y="3" width="12" height="10" rx="2" />
          <path d="M2 6.5h12" />
          <circle cx="4.1" cy="4.8" r=".7" fill={stroke} stroke="none" />
          <circle cx="6.3" cy="4.8" r=".7" fill={stroke} stroke="none" />
        </>
      )}
      {type === "backend" && <path d="M6 3 3 8l3 5M10 3l3 5-3 5" />}
      {type === "database" && (
        <>
          <ellipse cx="8" cy="4" rx="5" ry="2" />
          <path d="M3 4v8c0 1.1 2.2 2 5 2s5-.9 5-2V4M3 8c0 1.1 2.2 2 5 2s5-.9 5-2" />
        </>
      )}
      {type === "cloud" && (
        <path d="M4.3 12.5h7.3a2.4 2.4 0 0 0 .2-4.8 4 4 0 0 0-7.5-1.3A3.1 3.1 0 0 0 4.3 12.5Z" />
      )}
      {type === "security" && (
        <>
          <path d="M8 2.2 13 4v3.5c0 3.1-1.8 5.4-5 6.5-3.2-1.1-5-3.4-5-6.5V4Z" />
          <path d="m5.8 8 1.5 1.5 3-3" />
        </>
      )}
      {type === "messagebus" && (
        <>
          <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />
          <circle cx="5" cy="4.5" r="1" fill={stroke} stroke="none" />
          <circle cx="10.5" cy="8" r="1" fill={stroke} stroke="none" />
          <circle cx="7" cy="11.5" r="1" fill={stroke} stroke="none" />
        </>
      )}
      {type === "external" && (
        <>
          <rect x="2.5" y="5" width="8.5" height="8" rx="1.5" />
          <path d="M8 2.5h5.5V8M13.5 2.5 7.5 8.5" />
        </>
      )}
    </g>
  );
}

function computeRouteSet(
  messages: SequenceMessage[],
  route: [string, string] | null,
): { nodes: Set<string>; messageIds: Set<string> } | null {
  if (!route) return null;
  const [start, end] = route;
  // BFS undirected graph of participants to find shortest chain, then include
  // all roundtrip messages traveling along that chain.
  const adj = new Map<string, Set<string>>();
  for (const m of messages) {
    if (!adj.has(m.from)) adj.set(m.from, new Set());
    if (!adj.has(m.to)) adj.set(m.to, new Set());
    adj.get(m.from)!.add(m.to);
    adj.get(m.to)!.add(m.from);
  }
  const queue: string[][] = [[start]];
  const visited = new Set<string>([start]);
  let path: string[] | null = null;
  while (queue.length) {
    const cur = queue.shift()!;
    const last = cur[cur.length - 1]!;
    if (last === end) {
      path = cur;
      break;
    }
    for (const next of adj.get(last) ?? []) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push([...cur, next]);
      }
    }
  }
  if (!path) return null;
  const nodes = new Set(path);
  const pairs = new Set<string>();
  for (let i = 0; i < path.length - 1; i++) {
    pairs.add(`${path[i]}->${path[i + 1]}`);
    pairs.add(`${path[i + 1]}->${path[i]}`);
  }
  const messageIds = new Set(
    messages
      .filter((m) => pairs.has(`${m.from}->${m.to}`))
      .map((m) => m.id),
  );
  return { nodes, messageIds };
}

export function ArchifySequenceViewer({
  spec,
}: {
  spec: SequenceDiagramSpec;
}) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [preset, setPreset] = useState<VisualPreset>(spec.defaultPreset);
  const [live, setLive] = useState(true);
  const [route, setRoute] = useState<[string, string] | null>(
    spec.defaultRoute ?? null,
  );
  const [selectedParticipant, setSelectedParticipant] =
    useState<SequenceParticipant | null>(null);
  const [selectedMessage, setSelectedMessage] =
    useState<SequenceMessage | null>(null);
  const [search, setSearch] = useState("");
  const [showCards, setShowCards] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [activeStep, setActiveStep] = useState(0);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    setPreset(spec.defaultPreset);
    setRoute(spec.defaultRoute ?? null);
    setSelectedParticipant(null);
    setSelectedMessage(null);
    setSearch("");
    setZoom(1);
    setActiveStep(0);
  }, [spec]);

  // Choreographed sequential pulse across messages while Live is enabled
  useEffect(() => {
    if (!live) return;
    const id = window.setInterval(() => {
      setActiveStep((s) => (s + 1) % spec.messages.length);
    }, 900);
    return () => window.clearInterval(id);
  }, [live, spec.messages.length]);

  const [vbW, vbH] = spec.viewBox;
  const count = spec.participants.length;
  const participantW = Math.max(
    86,
    Math.min(190, Math.round((vbW - 124) / Math.max(1, count)) - 24),
  );
  const span = count * participantW + (count - 1) * 16;
  const sideMargin = Math.max(40, Math.min(62, vbW - 40 - span));
  const colGap =
    count > 1
      ? Math.max(participantW + 16, (vbW - 40 - sideMargin - participantW) / (count - 1))
      : 108;
  const leftX = sideMargin + participantW / 2;
  const topY = 56;
  const participantH = 58;
  const lifelineTop = topY + participantH + 10;
  const lifelineBottom = vbH - 64;
  const legendY = vbH - 28;

  const participantMap = useMemo(() => {
    const map = new Map<
      string,
      SequenceParticipant & { index: number; cx: number; x: number }
    >();
    spec.participants.forEach((p, idx) => {
      const cx = leftX + idx * colGap;
      map.set(p.id, { ...p, index: idx, cx, x: cx - participantW / 2 });
    });
    return map;
  }, [spec.participants, leftX, colGap, participantW]);

  const routeSet = useMemo(
    () => computeRouteSet(spec.messages, route),
    [spec.messages, route],
  );

  const q = search.trim().toLowerCase();

  const isParticipantLit = (p: SequenceParticipant) => {
    if (q) {
      return (
        p.label.toLowerCase().includes(q) ||
        (p.sublabel?.toLowerCase().includes(q) ?? false) ||
        p.id.toLowerCase().includes(q)
      );
    }
    if (routeSet) return routeSet.nodes.has(p.id);
    if (selectedParticipant) {
      if (selectedParticipant.id === p.id) return true;
      return spec.messages.some(
        (m) =>
          (m.from === selectedParticipant.id && m.to === p.id) ||
          (m.to === selectedParticipant.id && m.from === p.id),
      );
    }
    if (selectedMessage) {
      return selectedMessage.from === p.id || selectedMessage.to === p.id;
    }
    return true;
  };

  const isMessageLit = (m: SequenceMessage) => {
    if (q) {
      return (
        m.label.toLowerCase().includes(q) ||
        m.from.toLowerCase().includes(q) ||
        m.to.toLowerCase().includes(q)
      );
    }
    if (routeSet) return routeSet.messageIds.has(m.id);
    if (selectedParticipant) {
      return (
        m.from === selectedParticipant.id || m.to === selectedParticipant.id
      );
    }
    if (selectedMessage) return selectedMessage.id === m.id;
    return true;
  };

  const handleExportSvg = () => {
    const svg = svgRef.current;
    if (!svg) return;
    const blob = new Blob([svg.outerHTML], {
      type: "image/svg+xml;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${spec.id}.sequence.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const presentLegendVariants = useMemo(() => {
    const order: MessageVariant[] = [
      "emphasis",
      "return",
      "security",
      "dashed",
      "default",
    ];
    const present = new Set(spec.messages.map((m) => m.variant));
    return order.filter((k) => present.has(k));
  }, [spec.messages]);

  return (
    <div
      className="archify-seq-scope flex min-h-0 flex-1 flex-col overflow-hidden"
      data-theme={theme}
      data-preset={preset}
    >
      {/* Archify Floating Toolbar Strip */}
      <div
        className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-3.5 py-2"
        style={{
          background: "var(--as-toolbar-bg)",
          borderColor: "var(--as-panel-border)",
          color: "var(--as-toolbar-text)",
        }}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="archify-seq-pulse-dot shrink-0" data-live={live} />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-[13px] font-semibold" style={{ color: "var(--as-text)" }}>
                {spec.title}
              </span>
              <span
                className="hidden rounded-full border px-2 py-0.5 font-mono text-[10px] tracking-wider uppercase sm:inline-block"
                style={{
                  borderColor: "var(--as-frontend-stroke)",
                  color: "var(--as-frontend-stroke)",
                }}
              >
                {preset}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Search */}
          <label className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-2 size-3"
              style={{ color: "var(--as-text-muted)" }}
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search node / msg"
              aria-label="Search participants or messages"
              className="h-7 w-36 rounded-md border pr-2 pl-6 text-[11px] outline-none"
              style={{
                background: "var(--as-bg)",
                borderColor: "var(--as-toolbar-border)",
                color: "var(--as-text)",
              }}
            />
          </label>

          {/* Preset switcher */}
          <div
            className="inline-flex items-center rounded-md border p-0.5 text-[11px]"
            style={{ borderColor: "var(--as-toolbar-border)", background: "var(--as-bg)" }}
          >
            {PRESET_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setPreset(opt.value)}
                className="cursor-pointer rounded px-2 py-0.5 transition-colors"
                style={{
                  background: preset === opt.value ? "var(--as-panel-border)" : "transparent",
                  color: preset === opt.value ? "var(--as-text)" : "var(--as-text-muted)",
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Live / Still */}
          <button
            type="button"
            onClick={() => setLive((v) => !v)}
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border px-2 text-[11px] font-medium"
            style={{
              borderColor: live ? "var(--as-arrow-emphasis)" : "var(--as-toolbar-border)",
              color: live ? "var(--as-arrow-emphasis)" : "var(--as-toolbar-text)",
              background: "var(--as-bg)",
            }}
          >
            {live ? <Pause className="size-3" /> : <Play className="size-3" />}
            {live ? "Live" : "Still"}
          </button>

          {/* Cards drawer */}
          <button
            type="button"
            onClick={() => setShowCards((v) => !v)}
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border px-2 text-[11px] font-medium"
            style={{
              borderColor: showCards ? "var(--as-frontend-stroke)" : "var(--as-toolbar-border)",
              color: showCards ? "var(--as-frontend-stroke)" : "var(--as-toolbar-text)",
              background: "var(--as-bg)",
            }}
          >
            <Layers className="size-3" />
            Notes ({spec.cards.length})
          </button>

          {/* Theme toggle */}
          <button
            type="button"
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            aria-label="Toggle diagram theme"
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border px-2 text-[11px] font-medium"
            style={{
              borderColor: "var(--as-toolbar-border)",
              color: "var(--as-toolbar-text)",
              background: "var(--as-bg)",
            }}
          >
            {theme === "dark" ? <Sun className="size-3" /> : <Moon className="size-3" />}
            {theme === "dark" ? "Dark" : "Light"}
          </button>

          {/* Export SVG */}
          <button
            type="button"
            onClick={handleExportSvg}
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border px-2 text-[11px] font-medium"
            style={{
              borderColor: "var(--as-toolbar-border)",
              color: "var(--as-toolbar-text)",
              background: "var(--as-bg)",
            }}
          >
            <Download className="size-3" />
            SVG
          </button>
        </div>
      </div>

      {/* Route Chips Bar (#route=web~db) */}
      <div
        className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-3.5 py-1.5 text-[11px]"
        style={{
          background: "var(--as-bg)",
          borderColor: "var(--as-panel-border)",
          color: "var(--as-text-muted)",
        }}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider">
            <Route className="size-3" style={{ color: "var(--as-frontend-stroke)" }} />
            Route Probe:
          </span>
          {spec.quickRoutes.map((qr) => {
            const active = route?.[0] === qr.from && route?.[1] === qr.to;
            return (
              <button
                key={qr.label}
                type="button"
                onClick={() => {
                  setSelectedParticipant(null);
                  setSelectedMessage(null);
                  setRoute(active ? null : [qr.from, qr.to]);
                }}
                className="cursor-pointer rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] transition-colors"
                style={{
                  borderColor: active
                    ? "var(--as-frontend-stroke)"
                    : "var(--as-toolbar-border)",
                  background: active
                    ? "color-mix(in srgb, var(--as-frontend-stroke) 16%, transparent)"
                    : "transparent",
                  color: active ? "var(--as-frontend-stroke)" : "var(--as-text-muted)",
                }}
              >
                {qr.label}
              </button>
            );
          })}
          {(route || selectedParticipant || selectedMessage || q) && (
            <button
              type="button"
              onClick={() => {
                setRoute(null);
                setSelectedParticipant(null);
                setSelectedMessage(null);
                setSearch("");
              }}
              className="inline-flex cursor-pointer items-center gap-0.5 rounded-full px-2 py-0.5 text-[10.5px] hover:underline"
              style={{ color: "var(--as-text)" }}
            >
              <X className="size-3" />
              清除聚焦
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 font-mono text-[10.5px]">
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.15).toFixed(2)))}
            className="grid size-6 cursor-pointer place-items-center rounded border"
            style={{ borderColor: "var(--as-toolbar-border)", color: "var(--as-text)" }}
          >
            <Minus className="size-3" />
          </button>
          <span className="w-10 text-center tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
            className="grid size-6 cursor-pointer place-items-center rounded border"
            style={{ borderColor: "var(--as-toolbar-border)", color: "var(--as-text)" }}
          >
            <Plus className="size-3" />
          </button>
          <button
            type="button"
            aria-label="Reset zoom"
            onClick={() => setZoom(1)}
            className="grid size-6 cursor-pointer place-items-center rounded border"
            style={{ borderColor: "var(--as-toolbar-border)", color: "var(--as-text)" }}
          >
            <RotateCcw className="size-3" />
          </button>
        </div>
      </div>

      {/* Main Sequence Canvas */}
      <div className="archify-seq-canvas relative flex min-h-0 flex-1 overflow-auto p-2.5">
        <div
          className="m-auto w-full rounded-xl border p-1.5 transition-transform duration-200"
          style={{
            maxWidth: `${Math.round(Math.max(740, Math.min(1100, (vbW / vbH) * 392)) * zoom)}px`,
            background: "var(--as-panel)",
            borderColor: "var(--as-panel-border)",
          }}
        >
          <svg
            ref={svgRef}
            viewBox={`0 0 ${vbW} ${vbH}`}
            className="block h-auto w-full select-none"
            role="img"
            aria-label={spec.title}
          >
            <defs>
              <marker
                id={`as-arrow-default-${spec.id}`}
                markerWidth="9"
                markerHeight="6"
                refX="8"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 9 3, 0 6" fill="var(--as-arrow)" />
              </marker>
              <marker
                id={`as-arrow-emphasis-${spec.id}`}
                markerWidth="9"
                markerHeight="6"
                refX="8"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 9 3, 0 6" fill="var(--as-arrow-emphasis)" />
              </marker>
              <marker
                id={`as-arrow-security-${spec.id}`}
                markerWidth="9"
                markerHeight="6"
                refX="8"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 9 3, 0 6" fill="var(--as-arrow-security)" />
              </marker>
              <marker
                id={`as-arrow-dashed-${spec.id}`}
                markerWidth="9"
                markerHeight="6"
                refX="8"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 9 3, 0 6" fill="var(--as-arrow-dashed)" />
              </marker>
              <pattern
                id={`as-grid-${spec.id}`}
                width="40"
                height="40"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="var(--as-grid)"
                  strokeWidth="0.55"
                />
              </pattern>
            </defs>

            {/* Background Grid */}
            <rect width="100%" height="100%" fill={`url(#as-grid-${spec.id})`} />

            {/* Time Segments */}
            {spec.segments.map((seg, idx) => (
              <g key={seg.label}>
                <rect
                  x={44}
                  y={seg.from}
                  width={vbW - 88}
                  height={seg.to - seg.from}
                  rx={10}
                  fill="var(--as-lane-fill)"
                  stroke="var(--as-lane-stroke)"
                  strokeWidth={1}
                />
                <g>
                  <rect
                    x={56}
                    y={seg.from - 10}
                    width={Math.max(54, seg.label.length * 6.4 + 16)}
                    height={18}
                    rx={4}
                    fill="var(--as-mask)"
                    stroke="var(--as-lane-stroke)"
                    strokeWidth={0.75}
                  />
                  <text
                    x={64}
                    y={seg.from + 2}
                    fill="var(--as-text-muted)"
                    fontSize={9.5}
                    fontWeight={600}
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  >
                    {idx + 1}. {seg.label}
                  </text>
                </g>
              </g>
            ))}

            {/* Lifelines */}
            {spec.participants.map((p) => {
              const geo = participantMap.get(p.id)!;
              const lit = isParticipantLit(p);
              return (
                <path
                  key={`life-${p.id}`}
                  d={`M ${geo.cx} ${lifelineTop} L ${geo.cx} ${lifelineBottom}`}
                  stroke="var(--as-arrow)"
                  strokeWidth={0.9}
                  strokeDasharray="3,6"
                  opacity={lit ? 0.55 : 0.14}
                />
              );
            })}

            {/* Activations */}
            {spec.activations.map((act, idx) => {
              const geo = participantMap.get(act.participant);
              if (!geo) return null;
              const st = TYPE_STYLE[act.type];
              const lit = isParticipantLit(geo);
              return (
                <g key={`act-${idx}`} opacity={lit ? 1 : 0.2}>
                  <rect
                    x={geo.cx - 5}
                    y={act.from}
                    width={10}
                    height={act.to - act.from}
                    rx={3}
                    fill="var(--as-mask)"
                  />
                  <rect
                    x={geo.cx - 5}
                    y={act.from}
                    width={10}
                    height={act.to - act.from}
                    rx={3}
                    fill={st.fill}
                    stroke={st.stroke}
                    strokeWidth={1.1}
                  />
                </g>
              );
            })}

            {/* Messages */}
            {spec.messages.map((msg, idx) => {
              const from = participantMap.get(msg.from);
              const to = participantMap.get(msg.to);
              if (!from || !to) return null;
              const dir = to.cx > from.cx ? 1 : -1;
              const startX = from.cx + dir * 7;
              const endX = to.cx - dir * 7;
              const center = (startX + endX) / 2;
              const meta = VARIANT_META[msg.variant];
              const lit = isMessageLit(msg);
              const isSelected = selectedMessage?.id === msg.id;
              const isPulseStep = live && lit && activeStep === idx;
              const labelW = Math.max(46, msg.label.length * 6.5 + 16);

              return (
                <g
                  key={msg.id}
                  className="archify-seq-edge"
                  opacity={lit ? 1 : 0.16}
                  onClick={() => {
                    setSelectedParticipant(null);
                    setSelectedMessage(isSelected ? null : msg);
                  }}
                >
                  {/* Invisible wider hit target */}
                  <line
                    x1={startX}
                    y1={msg.y}
                    x2={endX}
                    y2={msg.y}
                    stroke="transparent"
                    strokeWidth={14}
                  />
                  <path
                    d={`M ${startX} ${msg.y} L ${endX} ${msg.y}`}
                    stroke={meta.stroke}
                    strokeWidth={isSelected ? meta.width + 1 : meta.width}
                    strokeDasharray={meta.dash}
                    fill="none"
                    markerEnd={`url(#${meta.marker}-${spec.id})`}
                    className={
                      isPulseStep && !meta.dash ? "archify-seq-edge-live" : undefined
                    }
                  />
                  {isPulseStep && (
                    <circle
                      cx={center}
                      cy={msg.y}
                      r={3.8}
                      fill={meta.stroke}
                      opacity={0.95}
                    />
                  )}
                  <rect
                    x={center - labelW / 2}
                    y={msg.y - 19}
                    width={labelW}
                    height={16}
                    rx={3}
                    fill="var(--as-mask)"
                    stroke={isSelected ? meta.stroke : "none"}
                    strokeWidth={isSelected ? 1 : 0}
                  />
                  <text
                    x={center}
                    y={msg.y - 8}
                    fill={meta.labelColor}
                    fontSize={10.5}
                    fontWeight={msg.variant === "emphasis" || isSelected ? 600 : 500}
                    textAnchor="middle"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  >
                    {msg.label}
                  </text>
                </g>
              );
            })}

            {/* Participants */}
            {spec.participants.map((p) => {
              const geo = participantMap.get(p.id)!;
              const st = TYPE_STYLE[p.type];
              const lit = isParticipantLit(p);
              const isSelected = selectedParticipant?.id === p.id;
              return (
                <g
                  key={p.id}
                  className="archify-seq-node"
                  opacity={lit ? 1 : 0.22}
                  onClick={() => {
                    setSelectedMessage(null);
                    setSelectedParticipant(isSelected ? null : p);
                  }}
                >
                  <rect
                    x={geo.x}
                    y={topY}
                    width={participantW}
                    height={participantH}
                    rx={7}
                    fill="var(--as-mask)"
                  />
                  <rect
                    x={geo.x}
                    y={topY}
                    width={participantW}
                    height={participantH}
                    rx={7}
                    fill={st.fill}
                    stroke={st.stroke}
                    strokeWidth={isSelected ? 2.4 : 1.5}
                  />
                  <SemanticSigil type={p.type} x={geo.x + 6} y={topY + 6} />
                  <text
                    x={geo.cx}
                    y={topY + 28}
                    fill="var(--as-text)"
                    fontSize={11.5}
                    fontWeight={600}
                    textAnchor="middle"
                  >
                    {p.label}
                  </text>
                  {p.sublabel && (
                    <text
                      x={geo.cx}
                      y={topY + 43}
                      fill="var(--as-text-muted)"
                      fontSize={8.5}
                      textAnchor="middle"
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    >
                      {p.sublabel}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Legend */}
            <g transform={`translate(44, ${legendY})`}>
              {presentLegendVariants.map((variant, i) => {
                const meta = VARIANT_META[variant];
                const offsetX = i * 116;
                return (
                  <g key={variant} transform={`translate(${offsetX}, 0)`}>
                    <line
                      x1={0}
                      y1={0}
                      x2={28}
                      y2={0}
                      stroke={meta.stroke}
                      strokeWidth={meta.width}
                      strokeDasharray={meta.dash}
                      markerEnd={`url(#${meta.marker}-${spec.id})`}
                    />
                    <text
                      x={36}
                      y={3.5}
                      fill="var(--as-text-muted)"
                      fontSize={9.5}
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    >
                      {meta.legend}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        {/* Floating Inspector: Semantic Passport or Message Payload */}
        {(selectedParticipant || selectedMessage) && (
          <aside
            className="absolute right-4 bottom-4 z-20 w-72 rounded-xl border p-3.5 shadow-xl backdrop-blur"
            style={{
              background: "var(--as-toolbar-bg)",
              borderColor: "var(--as-toolbar-border)",
              color: "var(--as-text)",
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div
                  className="font-mono text-[10px] uppercase tracking-wider"
                  style={{ color: "var(--as-frontend-stroke)" }}
                >
                  {selectedParticipant ? "Semantic Passport" : "Message Step"}
                </div>
                <div className="truncate text-sm font-semibold">
                  {selectedParticipant
                    ? selectedParticipant.label
                    : selectedMessage?.label}
                </div>
              </div>
              <button
                type="button"
                aria-label="Close inspector"
                onClick={() => {
                  setSelectedParticipant(null);
                  setSelectedMessage(null);
                }}
                className="grid size-6 cursor-pointer place-items-center rounded hover:bg-white/10"
              >
                <X className="size-3.5" />
              </button>
            </div>

            {selectedParticipant && (
              <div className="mt-2.5 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span style={{ color: "var(--as-text-muted)" }}>Role</span>
                  <span className="font-mono">
                    {TYPE_STYLE[selectedParticipant.type].badge}
                  </span>
                </div>
                {selectedParticipant.sublabel && (
                  <div className="flex items-center justify-between">
                    <span style={{ color: "var(--as-text-muted)" }}>Sublabel</span>
                    <span className="font-mono">{selectedParticipant.sublabel}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span style={{ color: "var(--as-text-muted)" }}>Interactions</span>
                  <span className="font-mono">
                    {
                      spec.messages.filter(
                        (m) =>
                          m.from === selectedParticipant.id ||
                          m.to === selectedParticipant.id,
                      ).length
                    }{" "}
                    messages
                  </span>
                </div>
              </div>
            )}

            {selectedMessage && (
              <div className="mt-2.5 space-y-2 text-xs">
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span style={{ color: "var(--as-text-muted)" }}>Route</span>
                  <span>
                    {selectedMessage.from} → {selectedMessage.to}
                  </span>
                </div>
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span style={{ color: "var(--as-text-muted)" }}>Variant</span>
                  <span style={{ color: VARIANT_META[selectedMessage.variant].stroke }}>
                    {selectedMessage.variant}
                  </span>
                </div>
                {selectedMessage.payload && (
                  <pre
                    className="max-h-32 overflow-auto rounded-lg border p-2 font-mono text-[10.5px] leading-relaxed"
                    style={{
                      background: "var(--as-bg)",
                      borderColor: "var(--as-panel-border)",
                      color: "var(--as-text-muted)",
                    }}
                  >
                    {JSON.stringify(selectedMessage.payload, null, 2)}
                  </pre>
                )}
              </div>
            )}
          </aside>
        )}

        {/* Info Cards Overlay Drawer */}
        {showCards && (
          <div
            className="absolute inset-x-4 bottom-4 z-20 grid gap-2.5 rounded-xl border p-3 shadow-xl backdrop-blur sm:grid-cols-3"
            style={{
              background: "var(--as-toolbar-bg)",
              borderColor: "var(--as-toolbar-border)",
              color: "var(--as-text)",
            }}
          >
            {spec.cards.map((card) => (
              <div
                key={card.title}
                className="rounded-lg border p-2.5 text-xs"
                style={{
                  background: "var(--as-bg)",
                  borderColor: "var(--as-panel-border)",
                }}
              >
                <div className="mb-1.5 flex items-center gap-1.5 font-semibold">
                  <Sparkles
                    className="size-3"
                    style={{
                      color:
                        card.dot === "emerald"
                          ? "var(--as-backend-stroke)"
                          : card.dot === "rose"
                            ? "var(--as-security-stroke)"
                            : card.dot === "cyan"
                              ? "var(--as-frontend-stroke)"
                              : "var(--as-messagebus-stroke)",
                    }}
                  />
                  {card.title}
                </div>
                <ul
                  className="space-y-1 text-[11px] leading-snug"
                  style={{ color: "var(--as-text-muted)" }}
                >
                  {card.items.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
