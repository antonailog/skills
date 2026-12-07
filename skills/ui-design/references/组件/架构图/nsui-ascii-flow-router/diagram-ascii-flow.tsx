import { useEffect, useMemo, useRef, useState } from "react";
import "./diagram-ascii-flow.css";

export interface FlowNode {
  id: string;
  label: string;
}

export interface FlowEdge {
  from: string;
  to: string;
}

export type GridPos = { col: number; row: number };

export interface AsciiFlowDiagramProps {
  /** the diagram's boxes */
  nodes?: FlowNode[];
  /** the connections between nodes */
  edges?: FlowEdge[];
  /** initial grid coordinates for nodes */
  initialPositions?: Record<string, GridPos>;
  /** extra classes merged onto the rendered root element */
  className?: string;
  /** notify parent when rendered ASCII text changes */
  onAsciiChange?: (ascii: string) => void;
}

export const COLS = 30;
export const ROWS = 13;
const CELL_W = 12;
const CELL_H = 17;
const NODE_W = 7;
const NODE_H = 3;
const COL_MIN = 1;
const COL_MAX = COLS - NODE_W - 2;
const ROW_MIN = 1;
const ROW_MAX = ROWS - NODE_H - 2;

export const DEFAULT_NODES: FlowNode[] = [
  { id: "ingest", label: "Ingest" },
  { id: "parse", label: "Parse" },
  { id: "route", label: "Route" },
  { id: "cache", label: "Cache" },
  { id: "merge", label: "Merge" },
  { id: "emit", label: "Emit" },
];

export const DEFAULT_EDGES: FlowEdge[] = [
  { from: "ingest", to: "parse" },
  { from: "route", to: "cache" },
  { from: "merge", to: "emit" },
  { from: "ingest", to: "route" },
  { from: "parse", to: "cache" },
  { from: "route", to: "merge" },
  { from: "cache", to: "emit" },
];

export const INITIAL_POS: Record<string, GridPos> = {
  ingest: { col: 1, row: 1 },
  parse: { col: 1, row: 7 },
  route: { col: 11, row: 1 },
  cache: { col: 11, row: 7 },
  merge: { col: 21, row: 1 },
  emit: { col: 21, row: 7 },
};

// Direction bits: North / East / South / West.
const N = 1;
const E = 2;
const S = 4;
const W = 8;

const GLYPH: Record<number, string> = {
  0: " ",
  1: "│",
  2: "─",
  4: "│",
  8: "─",
  5: "│", // N+S
  10: "─", // E+W
  3: "└", // N+E
  9: "┘", // N+W
  6: "┌", // S+E
  12: "┐", // S+W
  7: "├", // N+E+S
  13: "┤", // N+W+S
  14: "┬", // E+W+S
  11: "┴", // E+W+N
  15: "┼", // all four
};

function dirBit(dx: number, dy: number): number {
  if (dx === 1) return E;
  if (dx === -1) return W;
  if (dy === 1) return S;
  if (dy === -1) return N;
  return 0;
}

const OPPOSITE: Record<number, number> = { [N]: S, [S]: N, [E]: W, [W]: E };

function tracePolyline(points: [number, number][], grid: Map<string, number>) {
  for (let s = 0; s < points.length - 1; s++) {
    let [x, y] = points[s];
    const [ex, ey] = points[s + 1];
    const dx = Math.sign(ex - x);
    const dy = Math.sign(ey - y);
    if (dx !== 0 && dy !== 0) continue;
    while (x !== ex || y !== ey) {
      const nx = x + dx;
      const ny = y + dy;
      const out = dirBit(dx, dy);
      const into = OPPOSITE[out];
      const key1 = `${x},${y}`;
      const key2 = `${nx},${ny}`;
      grid.set(key1, (grid.get(key1) ?? 0) | out);
      grid.set(key2, (grid.get(key2) ?? 0) | into);
      x = nx;
      y = ny;
    }
  }
}

function edgePath(src: GridPos, dst: GridPos): [number, number][] {
  const colsOverlap = !(
    dst.col + NODE_W <= src.col || src.col + NODE_W <= dst.col
  );
  if (!colsOverlap) {
    const srcRight = dst.col > src.col;
    const ex = srcRight ? src.col + NODE_W : src.col - 1;
    const ey = src.row + 1;
    const tx = srcRight ? dst.col - 1 : dst.col + NODE_W;
    const ty = dst.row + 1;
    if (ey === ty) return [[ex, ey], [tx, ty]];
    const midX = Math.round((ex + tx) / 2);
    return [
      [ex, ey],
      [midX, ey],
      [midX, ty],
      [tx, ty],
    ];
  }
  const srcBelow = dst.row > src.row;
  const midCol = Math.floor(NODE_W / 2);
  const ex = src.col + midCol;
  const ey = srcBelow ? src.row + NODE_H : src.row - 1;
  const tx = dst.col + midCol;
  const ty = srcBelow ? dst.row - 1 : dst.row + NODE_H;
  if (ex === tx) return [[ex, ey], [tx, ty]];
  const midY = Math.round((ey + ty) / 2);
  return [
    [ex, ey],
    [ex, midY],
    [tx, midY],
    [tx, ty],
  ];
}

function rectsOverlap(a: GridPos, b: GridPos, buffer: number): boolean {
  return !(
    a.col + NODE_W + buffer <= b.col ||
    b.col + NODE_W + buffer <= a.col ||
    a.row + NODE_H + buffer <= b.row ||
    b.row + NODE_H + buffer <= a.row
  );
}

function buildPlainAscii(
  grid: Map<string, number>,
  nodes: FlowNode[],
  positions: Record<string, GridPos>,
): string {
  // Expand each column to 2 characters wide so monospace box proportions match
  // the visual canvas and 6-char labels like "Ingest" never truncate.
  const canvas: string[][] = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS * 2 }, () => " "),
  );

  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const mask = grid.get(`${x},${y}`) ?? 0;
      if (!mask) continue;
      const glyph = GLYPH[mask] ?? " ";
      const hasE = (mask & E) !== 0;
      canvas[y][x * 2] = glyph;
      canvas[y][x * 2 + 1] = hasE ? "─" : " ";
    }
  }

  for (const node of nodes) {
    const pos = positions[node.id];
    if (!pos) continue;
    const x0 = pos.col * 2;
    const w = NODE_W * 2;
    const innerW = w - 2;
    const text = node.label.slice(0, innerW);
    const padLeft = Math.floor((innerW - text.length) / 2);
    const padded = text.padStart(padLeft + text.length, " ").padEnd(innerW, " ");

    const boxLines = [
      `┌${"─".repeat(innerW)}┐`,
      `│${padded}│`,
      `└${"─".repeat(innerW)}┘`,
    ];

    for (let dy = 0; dy < NODE_H; dy++) {
      const y = pos.row + dy;
      if (y < 0 || y >= ROWS) continue;
      for (let dx = 0; dx < w; dx++) {
        const x = x0 + dx;
        if (x < 0 || x >= COLS * 2) continue;
        canvas[y][x] = boxLines[dy][dx];
      }
    }
  }

  const lines = canvas.map((r) => r.join("").replace(/\s+$/, ""));
  while (lines.length > 0 && lines[0] === "") lines.shift();
  while (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
  return lines.join("\n");
}

export function AsciiFlowDiagram({
  nodes = DEFAULT_NODES,
  edges = DEFAULT_EDGES,
  initialPositions = INITIAL_POS,
  className = "",
  onAsciiChange,
}: AsciiFlowDiagramProps) {
  const [positions, setPositions] = useState<Record<string, GridPos>>(() => {
    const init: Record<string, GridPos> = {};
    nodes.forEach((n) => {
      init[n.id] = initialPositions[n.id] ?? { col: 1, row: 1 };
    });
    return init;
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);

  const dragState = useRef<{
    id: string;
    startClientX: number;
    startClientY: number;
    startCol: number;
    startRow: number;
    moved: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);

  const grid = useMemo(() => {
    const g = new Map<string, number>();
    for (const edge of edges) {
      const src = positions[edge.from];
      const dst = positions[edge.to];
      if (!src || !dst) continue;
      tracePolyline(edgePath(src, dst), g);
    }
    return g;
  }, [positions, edges]);

  const rows = useMemo(() => {
    const out: string[] = [];
    for (let y = 0; y < ROWS; y++) {
      let line = "";
      for (let x = 0; x < COLS; x++) {
        const mask = grid.get(`${x},${y}`) ?? 0;
        line += GLYPH[mask] ?? " ";
      }
      out.push(line);
    }
    return out;
  }, [grid]);

  const plainAscii = useMemo(
    () => buildPlainAscii(grid, nodes, positions),
    [grid, nodes, positions],
  );

  useEffect(() => {
    onAsciiChange?.(plainAscii);
  }, [plainAscii, onAsciiChange]);

  const connectionsFor = (id: string) =>
    edges.filter((e) => e.from === id || e.to === id).length;

  const clampPos = (col: number, row: number, id: string): GridPos => {
    const nc = Math.max(COL_MIN, Math.min(COL_MAX, col));
    const nr = Math.max(ROW_MIN, Math.min(ROW_MAX, row));
    const candidate = { col: nc, row: nr };
    for (const other of nodes) {
      if (other.id === id) continue;
      const op = positions[other.id];
      if (op && rectsOverlap(candidate, op, 1)) {
        return positions[id];
      }
    }
    return candidate;
  };

  const onPointerDown =
    (id: string) => (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.button !== 0) return;
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      dragState.current = {
        id,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startCol: positions[id].col,
        startRow: positions[id].row,
        moved: false,
      };
    };

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragState.current;
    if (!drag) return;
    const dCol = Math.round((e.clientX - drag.startClientX) / CELL_W);
    const dRow = Math.round((e.clientY - drag.startClientY) / CELL_H);
    if (dCol === 0 && dRow === 0) return;
    drag.moved = true;
    const next = clampPos(drag.startCol + dCol, drag.startRow + dRow, drag.id);
    setPositions((p) =>
      p[drag.id].col === next.col && p[drag.id].row === next.row
        ? p
        : { ...p, [drag.id]: next },
    );
  };

  const endDrag = () => {
    suppressClickRef.current = dragState.current?.moved ?? false;
    dragState.current = null;
  };

  const nudge = (id: string, dCol: number, dRow: number) => {
    const cur = positions[id];
    const next = clampPos(cur.col + dCol, cur.row + dRow, id);
    setPositions((p) => ({ ...p, [id]: next }));
  };

  return (
    <div className={`nsui-afr-root font-mono ${className}`}>
      <div
        className="nsui-afr-canvas relative select-none"
        style={{ width: COLS * CELL_W, height: ROWS * CELL_H, maxWidth: "100%" }}
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) setSelectedId(null);
        }}
      >
        <div
          aria-hidden
          className="nsui-afr-muted pointer-events-none absolute inset-0"
          style={{ fontSize: 11 }}
        >
          {rows.map((line, y) => (
            <div
              key={y}
              style={{
                height: CELL_H,
                lineHeight: `${CELL_H}px`,
                whiteSpace: "nowrap",
              }}
            >
              {line.split("").map((ch, x) => (
                <span
                  key={x}
                  style={{
                    display: "inline-block",
                    width: CELL_W,
                    textAlign: "center",
                  }}
                >
                  {ch}
                </span>
              ))}
            </div>
          ))}
        </div>

        {nodes.map((n) => {
          const pos = positions[n.id];
          const selected = selectedId === n.id;
          const hovered = hoverId === n.id;
          return (
            <button
              key={n.id}
              type="button"
              data-diagram-node={n.id}
              data-selected={selected ? "true" : undefined}
              data-hovered={!selected && hovered ? "true" : undefined}
              className="nsui-afr-node absolute flex items-center justify-center border bg-background text-[11px] transition-colors duration-150 motion-reduce:transition-none"
              style={{
                left: pos.col * CELL_W,
                top: pos.row * CELL_H,
                width: NODE_W * CELL_W,
                height: NODE_H * CELL_H,
                cursor: "grab",
              }}
              aria-label={`${n.label} node, ${connectionsFor(n.id)} connection${connectionsFor(n.id) === 1 ? "" : "s"}. Press Enter to select, arrow keys to move.`}
              aria-pressed={selected}
              onPointerEnter={() => setHoverId(n.id)}
              onPointerLeave={() =>
                setHoverId((c) => (c === n.id ? null : c))
              }
              onPointerDown={onPointerDown(n.id)}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={() => {
                dragState.current = null;
              }}
              onClick={() => {
                if (suppressClickRef.current) {
                  suppressClickRef.current = false;
                  return;
                }
                setSelectedId(n.id);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowUp") {
                  e.preventDefault();
                  nudge(n.id, 0, -1);
                } else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  nudge(n.id, 0, 1);
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  nudge(n.id, -1, 0);
                } else if (e.key === "ArrowRight") {
                  e.preventDefault();
                  nudge(n.id, 1, 0);
                } else if (e.key === "Escape") {
                  setSelectedId(null);
                }
              }}
            >
              {n.label}
            </button>
          );
        })}
      </div>

      <div className="nsui-afr-muted mt-3 min-h-[1.5em] font-mono text-xs">
        {selectedId ? (
          <span data-diagram-selection>
            Selected:{" "}
            <strong className="text-foreground">
              {nodes.find((n) => n.id === selectedId)?.label}
            </strong>{" "}
            — {connectionsFor(selectedId)} connection
            {connectionsFor(selectedId) === 1 ? "" : "s"}
          </span>
        ) : (
          <span>Click or select a node to inspect its connections.</span>
        )}
      </div>
    </div>
  );
}
