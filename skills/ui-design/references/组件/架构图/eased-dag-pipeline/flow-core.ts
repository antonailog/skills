import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/* ============================================================================
   Eased Motion tokens (from eased-motion registry)
   ============================================================================ */

export const snappy = { type: "spring", stiffness: 520, damping: 38 } as const;
export const smooth = { type: "spring", visualDuration: 0.4, bounce: 0 } as const;

export const ease = {
  enter: [0.16, 1, 0.3, 1],
  standard: [0.22, 1, 0.36, 1],
  exit: [0.7, 0, 0.84, 0],
  inOut: [0.65, 0, 0.35, 1],
} as const;

const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (onChange: () => void) => {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

export function useSafeReducedMotion() {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCE).matches,
    () => false,
  );
}

/* ============================================================================
   Thinking Core types & helpers (from eased-thinking-core registry)
   ============================================================================ */

export type StepStatus = "pending" | "active" | "complete" | "error" | "skipped";

export const SETTLED_STEP: ReadonlySet<StepStatus> = new Set([
  "complete",
  "error",
  "skipped",
]);

export type Step = {
  id: string;
  label: string;
  status: StepStatus;
  detail?: string;
  startedAt?: number;
  endedAt?: number;
  steps?: Step[];
};

export type StepSummary = {
  total: number;
  settled: number;
  completed: number;
  errored: number;
  progress: number;
  current: Step | undefined;
  status: StepStatus;
  durationMs: number | undefined;
};

export function summarizeSteps(steps: readonly Step[]): StepSummary {
  let settled = 0;
  let completed = 0;
  let errored = 0;
  let current: Step | undefined;
  let firstPending: Step | undefined;
  let start = Infinity;
  let end = -Infinity;
  for (const s of steps) {
    if (SETTLED_STEP.has(s.status)) settled++;
    if (s.status === "complete") completed++;
    if (s.status === "error") errored++;
    if (s.status === "active" && !current) current = s;
    if (s.status === "pending" && !firstPending) firstPending = s;
    if (s.startedAt !== undefined) start = Math.min(start, s.startedAt);
    if (s.endedAt !== undefined) end = Math.max(end, s.endedAt);
  }
  const total = steps.length;
  const running = settled < total;
  return {
    total,
    settled,
    completed,
    errored,
    progress: total ? settled / total : 0,
    current: current ?? firstPending,
    status:
      total === 0
        ? "pending"
        : running
          ? current || settled
            ? "active"
            : "pending"
          : errored
            ? "error"
            : "complete",
    durationMs:
      Number.isFinite(start) && Number.isFinite(end) && end >= start
        ? end - start
        : undefined,
  };
}

export function useElapsed({
  running = true,
  startedAt,
  endedAt,
}: {
  running?: boolean;
  startedAt?: number;
  endedAt?: number;
} = {}): number {
  const start = useRef<number | undefined>(startedAt);
  const frozen = useRef<number | undefined>(undefined);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (startedAt !== undefined) start.current = startedAt;
    const from = () => start.current ?? Date.now();
    if (!running) {
      if (start.current === undefined && endedAt === undefined) {
        setSeconds(0);
        return;
      }
      const stop = endedAt ?? frozen.current ?? Date.now();
      frozen.current = stop;
      setSeconds(Math.max(0, Math.floor((stop - from()) / 1000)));
      return;
    }
    if (
      startedAt === undefined &&
      (start.current === undefined || frozen.current !== undefined)
    ) {
      start.current = Date.now();
    }
    frozen.current = undefined;
    let timer = 0;
    const tick = () => {
      const elapsed = Date.now() - from();
      setSeconds(Math.max(0, Math.floor(elapsed / 1000)));
      timer = window.setTimeout(
        tick,
        1000 - (((elapsed % 1000) + 1000) % 1000) + 4,
      );
    };
    tick();
    return () => clearTimeout(timer);
  }, [running, startedAt, endedAt]);

  return seconds;
}

export function formatElapsed(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${s % 60}s`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

/* ============================================================================
   Flow Core types, layout & status engine (from eased-flow-core registry)
   ============================================================================ */

export type FlowNode<D = unknown> = {
  id: string;
  label: string;
  status?: StepStatus;
  detail?: string;
  startedAt?: number;
  endedAt?: number;
  width?: number;
  height?: number;
  data?: D;
};

export type FlowEdge = {
  id?: string;
  from: string;
  to: string;
  label?: string;
  status?: StepStatus;
};

export type FlowGraph<D = unknown> = {
  nodes: FlowNode<D>[];
  edges: FlowEdge[];
};

export const edgeId = (e: FlowEdge) => e.id ?? `${e.from}->${e.to}`;

export type FlowDirection = "LR" | "TB";

export type FlowLayoutOptions = {
  direction?: FlowDirection;
  nodeWidth?: number;
  nodeHeight?: number;
  rankGap?: number;
  nodeGap?: number;
  padding?: number;
  edgeShape?: "curve" | "step";
  cornerRadius?: number;
};

export type PlacedNode<D = unknown> = {
  node: FlowNode<D>;
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rank: number;
  order: number;
};

export type PlacedEdge = {
  edge: FlowEdge;
  id: string;
  from: string;
  to: string;
  path: string;
  start: { x: number; y: number };
  end: { x: number; y: number };
  back: boolean;
};

export type FlowLayout<D = unknown> = {
  nodes: PlacedNode<D>[];
  edges: PlacedEdge[];
  ranks: string[][];
  width: number;
  height: number;
  byId: Map<string, PlacedNode<D>>;
};

export function layoutFlow<D>(
  graph: FlowGraph<D>,
  options: FlowLayoutOptions = {},
): FlowLayout<D> {
  const {
    direction = "LR",
    nodeWidth = 152,
    nodeHeight = 40,
    rankGap = 40,
    nodeGap = 12,
    padding = 0,
    edgeShape = "curve",
    cornerRadius = 8,
  } = options;
  const lr = direction === "LR";
  const nodes = graph.nodes;
  const index = new Map(nodes.map((n, i) => [n.id, i]));
  const edges = graph.edges.filter(
    (e) => index.has(e.from) && index.has(e.to) && e.from !== e.to,
  );

  // 1. Break cycles
  const out: number[][] = nodes.map(() => []);
  edges.forEach((e, i) => out[index.get(e.from)!].push(i));
  const back = new Set<number>();
  const state = new Uint8Array(nodes.length);
  const visit = (v: number) => {
    state[v] = 1;
    for (const ei of out[v]) {
      const w = index.get(edges[ei].to)!;
      if (state[w] === 1) back.add(ei);
      else if (state[w] === 0) visit(w);
    }
    state[v] = 2;
  };
  nodes.forEach((_, v) => state[v] === 0 && visit(v));
  const forward = edges
    .map((e, i) => ({ e, i, from: index.get(e.from)!, to: index.get(e.to)! }))
    .filter((x) => !back.has(x.i));

  // 2. Longest-path ranks (Kahn's order)
  const preds: number[][] = nodes.map(() => []);
  const succs: number[][] = nodes.map(() => []);
  for (const f of forward) {
    preds[f.to].push(f.from);
    succs[f.from].push(f.to);
  }
  const rank = new Array<number>(nodes.length).fill(0);
  const indeg = preds.map((p) => p.length);
  const queue = nodes.map((_, i) => i).filter((i) => indeg[i] === 0);
  for (let q = 0; q < queue.length; q++) {
    const v = queue[q];
    for (const w of succs[v]) {
      rank[w] = Math.max(rank[w], rank[v] + 1);
      if (--indeg[w] === 0) queue.push(w);
    }
  }
  for (let i = queue.length - 1; i >= 0; i--) {
    const v = queue[i];
    if (preds[v].length === 0 && succs[v].length) {
      rank[v] = Math.min(...succs[v].map((w) => rank[w])) - 1;
    }
  }

  const rankCount = nodes.length ? Math.max(...rank) + 1 : 0;
  const ranks: number[][] = Array.from({ length: rankCount }, () => []);
  nodes.forEach((_, v) => ranks[rank[v]].push(v));

  // 3. Crossing reduction: barycentre sweeps
  const pos = new Array<number>(nodes.length);
  const setPos = () => ranks.forEach((r) => r.forEach((v, i) => (pos[v] = i)));
  setPos();
  const sweep = (r: number[], neighbours: number[][]) => {
    const bary = new Map<number, number>();
    for (const v of r) {
      const ns = neighbours[v];
      bary.set(
        v,
        ns.length ? ns.reduce((s, w) => s + pos[w], 0) / ns.length : pos[v],
      );
    }
    r.sort((a, b) => bary.get(a)! - bary.get(b)! || pos[a] - pos[b]);
    r.forEach((v, i) => (pos[v] = i));
  };
  for (let iter = 0; iter < 4; iter++) {
    for (let r = 1; r < rankCount; r++) sweep(ranks[r], preds);
    for (let r = rankCount - 2; r >= 0; r--) sweep(ranks[r], succs);
  }

  // 4. Coordinates
  const size = (v: number) => ({
    w: nodes[v].width ?? nodeWidth,
    h: nodes[v].height ?? nodeHeight,
  });
  const alongSize = (v: number) => (lr ? size(v).w : size(v).h);
  const acrossSize = (v: number) => (lr ? size(v).h : size(v).w);
  const rankDepth = ranks.map((r) => Math.max(0, ...r.map(alongSize)));
  const rankSpan = ranks.map(
    (r) =>
      r.reduce((s, v) => s + acrossSize(v), 0) +
      Math.max(0, r.length - 1) * nodeGap,
  );
  const maxSpan = Math.max(0, ...rankSpan);
  const placed: PlacedNode<D>[] = new Array(nodes.length);
  let along = padding;
  ranks.forEach((r, ri) => {
    let across = padding + (maxSpan - rankSpan[ri]) / 2;
    for (const v of r) {
      const { w, h } = size(v);
      const a = along + (rankDepth[ri] - alongSize(v)) / 2;
      placed[v] = {
        node: nodes[v],
        id: nodes[v].id,
        x: lr ? a : across,
        y: lr ? across : a,
        width: w,
        height: h,
        rank: ri,
        order: pos[v],
      };
      across += acrossSize(v) + nodeGap;
    }
    along += rankDepth[ri] + rankGap;
  });
  const totalAlong = rankCount ? along - rankGap + padding : 2 * padding;
  const width = lr ? totalAlong : maxSpan + 2 * padding;
  const height = lr ? maxSpan + 2 * padding : totalAlong;

  // 5. Edges
  const placedEdges: PlacedEdge[] = edges.map((e, i) => {
    const a = placed[index.get(e.from)!];
    const b = placed[index.get(e.to)!];
    const isBack = back.has(i);
    const start = lr
      ? { x: a.x + a.width, y: a.y + a.height / 2 }
      : { x: a.x + a.width / 2, y: a.y + a.height };
    const end = lr
      ? { x: b.x, y: b.y + b.height / 2 }
      : { x: b.x + b.width / 2, y: b.y };
    return {
      edge: e,
      id: edgeId(e),
      from: e.from,
      to: e.to,
      start,
      end,
      back: isBack,
      path:
        edgeShape === "step"
          ? stepPath(start, end, lr, cornerRadius)
          : curvePath(start, end, lr),
    };
  });

  return {
    nodes: placed,
    edges: placedEdges,
    ranks: ranks.map((r) => r.map((v) => nodes[v].id)),
    width,
    height,
    byId: new Map(placed.map((p) => [p.id, p])),
  };
}

type Pt = { x: number; y: number };
const f = (n: number) => Math.round(n * 100) / 100;

export function curvePath(a: Pt, b: Pt, lr = true): string {
  if (lr) {
    const dx = Math.max(16, Math.abs(b.x - a.x) / 2);
    return `M${f(a.x)},${f(a.y)} C${f(a.x + dx)},${f(a.y)} ${f(b.x - dx)},${f(b.y)} ${f(b.x)},${f(b.y)}`;
  }
  const dy = Math.max(16, Math.abs(b.y - a.y) / 2);
  return `M${f(a.x)},${f(a.y)} C${f(a.x)},${f(a.y + dy)} ${f(b.x)},${f(b.y - dy)} ${f(b.x)},${f(b.y)}`;
}

export function stepPath(a: Pt, b: Pt, lr = true, radius = 8): string {
  const A = lr ? [a.x, a.y] : [a.y, a.x];
  const B = lr ? [b.x, b.y] : [b.y, b.x];
  const pt = (al: number, ac: number) =>
    lr ? `${f(al)},${f(ac)}` : `${f(ac)},${f(al)}`;
  const d = B[1] - A[1];
  if (Math.abs(d) < 0.5) return `M${pt(A[0], A[1])} L${pt(B[0], B[1])}`;
  const mid = (A[0] + B[0]) / 2;
  const s = Math.sign(d);
  const r = Math.max(
    0,
    Math.min(radius, Math.abs(d) / 2, Math.abs(B[0] - A[0]) / 2),
  );
  return [
    `M${pt(A[0], A[1])}`,
    `L${pt(mid - r, A[1])}`,
    `Q${pt(mid, A[1])} ${pt(mid, A[1] + s * r)}`,
    `L${pt(mid, B[1] - s * r)}`,
    `Q${pt(mid, B[1])} ${pt(mid + r, B[1])}`,
    `L${pt(B[0], B[1])}`,
  ].join(" ");
}

export function fitView(
  layout: Pick<FlowLayout, "width" | "height" | "byId">,
  viewport: { width: number; height: number },
  {
    focus,
    padding = 16,
    maxScale = 1,
    minScale = 0.25,
  }: {
    focus?: string;
    padding?: number;
    maxScale?: number;
    minScale?: number;
  } = {},
) {
  const fit = Math.min(
    (viewport.width - 2 * padding) / Math.max(1, layout.width),
    (viewport.height - 2 * padding) / Math.max(1, layout.height),
  );
  const scale = Math.max(minScale, Math.min(maxScale, fit));
  const node = focus ? layout.byId.get(focus) : undefined;
  const cx = node ? node.x + node.width / 2 : layout.width / 2;
  const cy = node ? node.y + node.height / 2 : layout.height / 2;
  return {
    scale,
    x: viewport.width / 2 - cx * scale,
    y: viewport.height / 2 - cy * scale,
  };
}

const statusOf = (n: FlowNode | undefined): StepStatus => n?.status ?? "pending";

export function edgeStatus(from: StepStatus, to: StepStatus): StepStatus {
  if (from === "complete") {
    return to === "active"
      ? "active"
      : to === "skipped"
        ? "skipped"
        : "complete";
  }
  if (from === "error" || from === "skipped") return "skipped";
  return "pending";
}

export function resolveEdgeStatus(
  graph: FlowGraph,
  edge: FlowEdge,
  byId = nodeMap(graph),
): StepStatus {
  return (
    edge.status ??
    edgeStatus(statusOf(byId.get(edge.from)), statusOf(byId.get(edge.to)))
  );
}

export function edgeProgressTarget(status: StepStatus): number {
  return status === "active" || status === "complete" ? 1 : 0;
}

export const nodeMap = <D,>(graph: FlowGraph<D>) =>
  new Map(graph.nodes.map((n) => [n.id, n]));

export function predecessors(graph: FlowGraph, id: string): string[] {
  return graph.edges.filter((e) => e.to === id).map((e) => e.from);
}

export function ancestors(graph: FlowGraph, id: string): Set<string> {
  const seen = new Set<string>();
  const stack = [id];
  while (stack.length) {
    const v = stack.pop()!;
    for (const e of graph.edges) {
      if (e.to !== v || seen.has(e.from) || e.from === id) continue;
      seen.add(e.from);
      stack.push(e.from);
    }
  }
  return seen;
}

export function descendants(graph: FlowGraph, id: string): Set<string> {
  const seen = new Set<string>();
  const stack = [id];
  while (stack.length) {
    const v = stack.pop()!;
    for (const e of graph.edges) {
      if (e.from !== v || seen.has(e.to) || e.to === id) continue;
      seen.add(e.to);
      stack.push(e.to);
    }
  }
  return seen;
}

export function readyNodes<D>(graph: FlowGraph<D>): FlowNode<D>[] {
  const byId = nodeMap(graph);
  return graph.nodes.filter(
    (n) =>
      statusOf(n) === "pending" &&
      predecessors(graph, n.id).every((p) => {
        const s = statusOf(byId.get(p));
        return s === "complete" || s === "skipped";
      }) &&
      !predecessors(graph, n.id).some((p) => statusOf(byId.get(p)) === "error"),
  );
}

function stamp<D>(n: FlowNode<D>, status: StepStatus, now: number): FlowNode<D> {
  const prev = statusOf(n);
  if (prev === status) return n;
  const next = { ...n, status };
  if (status === "active" || status === "pending") {
    next.startedAt = status === "active" ? now : undefined;
    next.endedAt = undefined;
  }
  if (SETTLED_STEP.has(status) && !SETTLED_STEP.has(prev)) next.endedAt = now;
  return next;
}

export function setNodeStatus<D>(
  graph: FlowGraph<D>,
  id: string,
  status: StepStatus,
  { now = Date.now(), skipDownstream = true } = {},
): FlowGraph<D> {
  const downstream =
    status === "error" && skipDownstream
      ? descendants(graph, id)
      : new Set<string>();
  return {
    ...graph,
    nodes: graph.nodes.map((n) => {
      if (n.id === id) return stamp(n, status, now);
      if (downstream.has(n.id) && !SETTLED_STEP.has(statusOf(n))) {
        return stamp(n, "skipped", now);
      }
      return n;
    }),
  };
}

export function stepFlow<D>(
  graph: FlowGraph<D>,
  {
    outcome = () => "complete",
    now = Date.now(),
  }: {
    outcome?: (node: FlowNode<D>) => "complete" | "error" | "skipped";
    now?: number;
  } = {},
): FlowGraph<D> {
  let g = graph;
  const active = g.nodes.filter((n) => statusOf(n) === "active");
  for (const n of active) g = setNodeStatus(g, n.id, outcome(n), { now });
  for (const n of readyNodes(g)) g = setNodeStatus(g, n.id, "active", { now });
  return g;
}

export function resetFlow<D>(graph: FlowGraph<D>): FlowGraph<D> {
  return {
    ...graph,
    nodes: graph.nodes.map((n) => ({
      ...n,
      status: "pending",
      startedAt: undefined,
      endedAt: undefined,
    })),
  };
}

export function summarizeFlow(graph: FlowGraph): StepSummary {
  return summarizeSteps(
    graph.nodes.map((n) => ({
      id: n.id,
      label: n.label,
      status: statusOf(n),
      startedAt: n.startedAt,
      endedAt: n.endedAt,
    })),
  );
}
