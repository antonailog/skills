// 自建仿制：参考 https://chatcn.dev/docs/components/canvas-chat，不是原作代码
// 还原 chatcn Pro Canvas Chat 无限缩放画布分叉对话：可平移缩放画布、节点卡片拖拽、贝塞尔连线与当前分支蓝线高亮、Show all 折叠展开、Branch from here 实时分叉流式回答、右上缩放与自适应控件、右下交互小地图与底部浮窗输入条

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from "react";
import {
  ArrowUp,
  CornerDownRight,
  GitBranch,
  Maximize2,
  Minus,
  Plus,
  RotateCcw,
  Square,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  INITIAL_NODES,
  NODE_WIDTH,
  generateBranchAnswer,
  type AnswerBlock,
  type CanvasNode,
} from "./data";

interface Viewport {
  x: number;
  y: number;
  scale: number;
}

const MIN_SCALE = 0.35;
const MAX_SCALE = 1.6;
const DEFAULT_PROMPT_H = 68;
const DEFAULT_ANSWER_H = 216;

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function renderAnswerBlocks(blocks: AnswerBlock[], visibleChars?: number) {
  let remaining = visibleChars ?? Number.POSITIVE_INFINITY;
  const takeText = (str: string) => {
    if (remaining <= 0) return "";
    const out = str.slice(0, remaining);
    remaining -= out.length;
    return out;
  };

  return (
    <div className="space-y-2.5 text-[13px] leading-[1.58] text-neutral-800 dark:text-neutral-200">
      {blocks.map((block, idx) => {
        if (remaining <= 0) return null;
        if (block.type === "paragraph" && block.text) {
          const text = takeText(block.text);
          if (!text) return null;
          return <p key={idx}>{text}</p>;
        }
        if (block.type === "code" && block.code) {
          const code = takeText(block.code);
          if (!code) return null;
          const segments = code.split(":");
          return (
            <div
              key={idx}
              className="rounded-md bg-neutral-100 px-2.5 py-1.5 font-mono text-[12px] leading-snug break-words text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100"
            >
              {segments.map((seg, sIdx) => (
                <span key={sIdx}>
                  {seg}
                  {sIdx < segments.length - 1 ? (
                    <>
                      :<wbr />
                    </>
                  ) : null}
                </span>
              ))}
            </div>
          );
        }
        if (block.type === "numbered" && block.items) {
          return (
            <ol key={idx} className="list-decimal space-y-2 pl-4.5">
              {block.items.map((item, j) => {
                if (remaining <= 0) return null;
                const b = item.bold ? takeText(item.bold) : "";
                const t = takeText(item.text);
                if (!b && !t) return null;
                return (
                  <li key={j} className="pl-0.5">
                    {b && <strong className="font-semibold text-neutral-950 dark:text-white">{b} </strong>}
                    {t}
                  </li>
                );
              })}
            </ol>
          );
        }
        if (block.type === "bullets" && block.items) {
          return (
            <ul key={idx} className="list-disc space-y-1.5 pl-4.5">
              {block.items.map((item, j) => {
                if (remaining <= 0) return null;
                const b = item.bold ? takeText(item.bold) : "";
                const t = takeText(item.text);
                if (!b && !t) return null;
                return (
                  <li key={j}>
                    {b && <strong className="font-semibold text-neutral-950 dark:text-white">{b} </strong>}
                    {t}
                  </li>
                );
              })}
            </ul>
          );
        }
        return null;
      })}
    </div>
  );
}

function countBlockChars(blocks?: AnswerBlock[]) {
  if (!blocks) return 0;
  return blocks.reduce((sum, b) => {
    if (b.text) return sum + b.text.length;
    if (b.code) return sum + b.code.length;
    if (b.items) {
      return sum + b.items.reduce((s, it) => s + (it.bold?.length ?? 0) + it.text.length, 0);
    }
    return sum;
  }, 0);
}

export default function ChatcnCanvasChatDemo() {
  const containerRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [nodes, setNodes] = useState<CanvasNode[]>(INITIAL_NODES);
  const [selectedId, setSelectedId] = useState<string>("a-precompute");
  const [branchTargetId, setBranchTargetId] = useState<string | null>("a-precompute");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [nodeSizes, setNodeSizes] = useState<Record<string, { w: number; h: number }>>({});
  const [viewport, setViewport] = useState<Viewport>({ x: 170, y: -145, scale: 0.85 });
  const [isPanning, setIsPanning] = useState(false);
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [streamingNodeId, setStreamingNodeId] = useState<string | null>(null);
  const [streamChars, setStreamChars] = useState<number>(0);

  const panStartRef = useRef<{ px: number; py: number; vx: number; vy: number } | null>(null);
  const nodeDragRef = useRef<{
    id: string;
    px: number;
    py: number;
    nx: number;
    ny: number;
    moved: boolean;
  } | null>(null);
  const replayTimersRef = useRef<number[]>([]);

  // Measure actual rendered card heights so SVG bezier connectors always attach cleanly
  useLayoutEffect(() => {
    const next: Record<string, { w: number; h: number }> = {};
    let changed = false;
    for (const node of nodes) {
      const el = nodeRefs.current[node.id];
      if (!el) continue;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      next[node.id] = { w, h };
      const prev = nodeSizes[node.id];
      if (!prev || Math.abs(prev.w - w) > 1 || Math.abs(prev.h - h) > 1) {
        changed = true;
      }
    }
    if (changed) setNodeSizes(next);
  }, [nodes, expandedIds, streamChars]);

  const getSize = useCallback(
    (node: CanvasNode) =>
      nodeSizes[node.id] ?? {
        w: node.width,
        h: node.role === "prompt" ? DEFAULT_PROMPT_H : DEFAULT_ANSWER_H,
      },
    [nodeSizes],
  );

  // Center initial framing once container width is known
  const fitAllNodes = useCallback(
    (targetNodes: CanvasNode[] = nodes, padX = 72, padTop = 36, padBottom = 104) => {
      const box = containerRef.current?.getBoundingClientRect();
      if (!box || targetNodes.length === 0) return;

      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      for (const n of targetNodes) {
        const s = nodeSizes[n.id] ?? {
          w: n.width,
          h: n.role === "prompt" ? DEFAULT_PROMPT_H : DEFAULT_ANSWER_H,
        };
        minX = Math.min(minX, n.x);
        minY = Math.min(minY, n.y);
        maxX = Math.max(maxX, n.x + s.w);
        maxY = Math.max(maxY, n.y + s.h);
      }

      const graphW = Math.max(1, maxX - minX);
      const graphH = Math.max(1, maxY - minY);
      const availW = Math.max(200, box.width - padX * 2);
      const availH = Math.max(180, box.height - padTop - padBottom);
      const scale = clamp(Math.min(availW / graphW, availH / graphH, 0.85), MIN_SCALE, 1);

      const x = (box.width - graphW * scale) / 2 - minX * scale;
      const y = padTop + (availH - graphH * scale) / 2 - minY * scale;
      setViewport({ x, y, scale: Number(scale.toFixed(2)) });
    },
    [nodes, nodeSizes],
  );

  // Focus nicely on the two lower branches at 85% zoom on initial mount (matching original screenshot)
  useEffect(() => {
    const box = containerRef.current?.getBoundingClientRect();
    if (!box) return;
    const scale = 0.85;
    const centerGraphX = 572; // midpoint between left (224..528) and right (616..920)
    const x = box.width / 2 - centerGraphX * scale;
    const y = -268; // frames the lower branch split + bottom of root answer cleanly
    setViewport({ x, y, scale });
  }, []);

  // Streaming effect for newly created answer nodes
  useEffect(() => {
    if (!streamingNodeId) return;
    const node = nodes.find((n) => n.id === streamingNodeId);
    if (!node?.blocks) {
      setStreamingNodeId(null);
      return;
    }
    const total = countBlockChars(node.blocks);
    if (streamChars >= total) {
      setStreamingNodeId(null);
      return;
    }
    const t = window.setTimeout(() => {
      setStreamChars((c) => Math.min(total, c + 6));
    }, 28);
    return () => window.clearTimeout(t);
  }, [streamingNodeId, streamChars, nodes]);

  useEffect(() => {
    return () => {
      replayTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  // Compute active path from root to selectedId (or branchTargetId)
  const activePathIds = useMemo(() => {
    const set = new Set<string>();
    const map = new Map(nodes.map((n) => [n.id, n]));
    let cur = map.get(branchTargetId ?? selectedId);
    while (cur) {
      set.add(cur.id);
      cur = cur.parentId ? map.get(cur.parentId) : undefined;
    }
    return set;
  }, [nodes, selectedId, branchTargetId]);

  const childCountById = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const n of nodes) {
      if (n.parentId) counts[n.parentId] = (counts[n.parentId] ?? 0) + 1;
    }
    return counts;
  }, [nodes]);

  const panToNode = useCallback(
    (node: CanvasNode, targetScale?: number) => {
      const box = containerRef.current?.getBoundingClientRect();
      if (!box) return;
      const s = targetScale ?? viewport.scale;
      const size = getSize(node);
      const x = box.width / 2 - (node.x + size.w / 2) * s;
      const y = box.height * 0.44 - (node.y + size.h / 2) * s;
      setViewport({ x, y, scale: s });
    },
    [viewport.scale, getSize],
  );

  const handleZoomBy = (delta: number) => {
    const box = containerRef.current?.getBoundingClientRect();
    if (!box) return;
    const cx = box.width / 2;
    const cy = box.height / 2;
    setViewport((prev) => {
      const nextScale = clamp(Number((prev.scale + delta).toFixed(2)), MIN_SCALE, MAX_SCALE);
      const ratio = nextScale / prev.scale;
      return {
        scale: nextScale,
        x: cx - (cx - prev.x) * ratio,
        y: cy - (cy - prev.y) * ratio,
      };
    });
  };

  const handleWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const box = containerRef.current?.getBoundingClientRect();
    if (!box) return;
    const cx = e.clientX - box.left;
    const cy = e.clientY - box.top;
    const factor = e.deltaY < 0 ? 1.08 : 0.92;
    setViewport((prev) => {
      const nextScale = clamp(Number((prev.scale * factor).toFixed(2)), MIN_SCALE, MAX_SCALE);
      const ratio = nextScale / prev.scale;
      return {
        scale: nextScale,
        x: cx - (cx - prev.x) * ratio,
        y: cy - (cy - prev.y) * ratio,
      };
    });
  };

  // Canvas background pan handlers
  const handleCanvasPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest("[data-canvas-ui]")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsPanning(true);
    panStartRef.current = { px: e.clientX, py: e.clientY, vx: viewport.x, vy: viewport.y };
  };

  const handleCanvasPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (panStartRef.current) {
      const dx = e.clientX - panStartRef.current.px;
      const dy = e.clientY - panStartRef.current.py;
      setViewport((prev) => ({
        ...prev,
        x: panStartRef.current!.vx + dx,
        y: panStartRef.current!.vy + dy,
      }));
      return;
    }
    if (nodeDragRef.current) {
      const drag = nodeDragRef.current;
      const dx = (e.clientX - drag.px) / viewport.scale;
      const dy = (e.clientY - drag.py) / viewport.scale;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) drag.moved = true;
      setNodes((prev) =>
        prev.map((n) =>
          n.id === drag.id ? { ...n, x: Math.round(drag.nx + dx), y: Math.round(drag.ny + dy) } : n,
        ),
      );
    }
  };

  const handleCanvasPointerUp = () => {
    setIsPanning(false);
    setDraggingNodeId(null);
    panStartRef.current = null;
    nodeDragRef.current = null;
  };

  const handleNodePointerDown = (e: ReactPointerEvent<HTMLDivElement>, node: CanvasNode) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    if ((e.target as HTMLElement).closest("button")) return;
    setSelectedId(node.id);
    setBranchTargetId(node.id);
    setDraggingNodeId(node.id);
    nodeDragRef.current = {
      id: node.id,
      px: e.clientX,
      py: e.clientY,
      nx: node.x,
      ny: node.y,
      moved: false,
    };
  };

  // Keyboard tree navigation when canvas itself is focused (scoped, never global window)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).tagName === "INPUT") return;
    const current = nodes.find((n) => n.id === selectedId);
    if (!current) return;

    if (e.key === "ArrowUp" && current.parentId) {
      e.preventDefault();
      const parent = nodes.find((n) => n.id === current.parentId);
      if (parent) {
        setSelectedId(parent.id);
        setBranchTargetId(parent.id);
        panToNode(parent);
      }
    } else if (e.key === "ArrowDown") {
      const firstChild = nodes.find((n) => n.parentId === current.id);
      if (firstChild) {
        e.preventDefault();
        setSelectedId(firstChild.id);
        setBranchTargetId(firstChild.id);
        panToNode(firstChild);
      }
    } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      const siblings = nodes.filter((n) => n.parentId === current.parentId);
      if (siblings.length > 1) {
        e.preventDefault();
        const idx = siblings.findIndex((s) => s.id === current.id);
        const next = siblings[(idx + (e.key === "ArrowRight" ? 1 : -1) + siblings.length) % siblings.length];
        setSelectedId(next.id);
        setBranchTargetId(next.id);
        panToNode(next);
      }
    }
  };

  // Create a new branch from the active target node
  const handleSubmitFollowUp = () => {
    const clean = input.trim();
    if (!clean) return;

    const targetNode =
      nodes.find((n) => n.id === (branchTargetId ?? selectedId)) ?? nodes[nodes.length - 1];
    // If user selected a prompt node, branch as a sibling from its parent answer (another take)
    const parentAnswer =
      targetNode.role === "prompt" && targetNode.parentId
        ? nodes.find((n) => n.id === targetNode.parentId) ?? targetNode
        : targetNode;

    const parentSize = getSize(parentAnswer);
    const existingChildren = nodes.filter((n) => n.parentId === parentAnswer.id);

    // Position new branch cleanly below parent without overlapping existing siblings
    let newX = parentAnswer.x;
    if (existingChildren.length > 0) {
      const rightmost = Math.max(...existingChildren.map((c) => c.x));
      newX = rightmost + NODE_WIDTH + 48;
    }
    const promptY = parentAnswer.y + parentSize.h + 56;
    const answerY = promptY + 108;

    const promptId = `p-${Date.now()}`;
    const answerId = `a-${Date.now()}`;
    const generated = generateBranchAnswer(clean);

    const newPrompt: CanvasNode = {
      id: promptId,
      parentId: parentAnswer.id,
      role: "prompt",
      x: newX,
      y: promptY,
      width: NODE_WIDTH,
      promptText: clean,
      snippet: clean.length > 42 ? `${clean.slice(0, 42)}...` : clean,
    };

    const newAnswer: CanvasNode = {
      id: answerId,
      parentId: promptId,
      role: "answer",
      x: newX,
      y: answerY,
      width: NODE_WIDTH,
      blocks: generated.blocks,
      snippet: generated.snippet,
      collapsible: false,
    };

    setNodes((prev) => [...prev, newPrompt, newAnswer]);
    setInput("");
    setSelectedId(answerId);
    setBranchTargetId(answerId);
    setStreamChars(0);
    setStreamingNodeId(answerId);
    panToNode(newAnswer);
  };

  // Replay the step-by-step branching animation like the original site
  const handleReplay = () => {
    replayTimersRef.current.forEach((id) => window.clearTimeout(id));
    replayTimersRef.current = [];
    setExpandedIds({});
    setInput("");
    setNodes([INITIAL_NODES[0]]);
    setSelectedId("p-root");
    setBranchTargetId("p-root");
    setStreamingNodeId(null);

    const box = containerRef.current?.getBoundingClientRect();
    if (box) {
      setViewport({ x: box.width / 2 - (420 + NODE_WIDTH / 2) * 0.9, y: 36, scale: 0.9 });
    }

    const schedule = (ms: number, fn: () => void) => {
      replayTimersRef.current.push(window.setTimeout(fn, ms));
    };

    schedule(450, () => {
      setNodes(INITIAL_NODES.slice(0, 2));
      setSelectedId("a-root");
      setBranchTargetId("a-root");
      setStreamChars(0);
      setStreamingNodeId("a-root");
    });

    schedule(1900, () => {
      setStreamingNodeId(null);
      setNodes(INITIAL_NODES.slice(0, 4));
      setSelectedId("a-cache");
      setBranchTargetId("a-cache");
      if (box) {
        setViewport({ x: box.width / 2 - 420 * 0.85, y: -230, scale: 0.85 });
      }
    });

    schedule(3000, () => {
      setNodes(INITIAL_NODES);
      setSelectedId("a-precompute");
      setBranchTargetId("a-precompute");
      setStreamChars(0);
      setStreamingNodeId("a-precompute");
      if (box) {
        setViewport({ x: box.width / 2 - 572 * 0.85, y: -268, scale: 0.85 });
      }
    });
  };

  // Compute graph bounds for minimap
  const graphBounds = useMemo(() => {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const n of nodes) {
      const s = getSize(n);
      minX = Math.min(minX, n.x);
      minY = Math.min(minY, n.y);
      maxX = Math.max(maxX, n.x + s.w);
      maxY = Math.max(maxY, n.y + s.h);
    }
    const pad = 60;
    return {
      minX: minX - pad,
      minY: minY - pad,
      width: Math.max(300, maxX - minX + pad * 2),
      height: Math.max(300, maxY - minY + pad * 2),
    };
  }, [nodes, getSize]);

  const minimapW = 136;
  const minimapH = 94;
  const miniScale = Math.min((minimapW - 14) / graphBounds.width, (minimapH - 14) / graphBounds.height);
  const miniOffsetX = (minimapW - graphBounds.width * miniScale) / 2;
  const miniOffsetY = (minimapH - graphBounds.height * miniScale) / 2;

  const boxRect = containerRef.current?.getBoundingClientRect();
  const viewW = boxRect?.width ?? 1200;
  const viewH = boxRect?.height ?? 560;

  // Viewport rectangle in graph coordinates
  const vpGraphX = -viewport.x / viewport.scale;
  const vpGraphY = -viewport.y / viewport.scale;
  const vpGraphW = viewW / viewport.scale;
  const vpGraphH = viewH / viewport.scale;

  const handleMinimapPointer = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const gx = (mx - miniOffsetX) / miniScale + graphBounds.minX;
    const gy = (my - miniOffsetY) / miniScale + graphBounds.minY;
    setViewport((prev) => ({
      ...prev,
      x: viewW / 2 - gx * prev.scale,
      y: viewH / 2 - gy * prev.scale,
    }));
  };

  const branchTargetNode = nodes.find((n) => n.id === branchTargetId);
  const nodeById = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onWheel={handleWheel}
      onPointerDown={handleCanvasPointerDown}
      onPointerMove={handleCanvasPointerMove}
      onPointerUp={handleCanvasPointerUp}
      onPointerCancel={handleCanvasPointerUp}
      className={cn(
        "relative h-[560px] w-full overflow-hidden rounded-xl border border-border bg-[#fcfcfd] text-foreground outline-none select-none dark:bg-neutral-950",
        isPanning ? "cursor-grabbing" : "cursor-grab",
      )}
    >
      {/* Infinite transformable canvas layer */}
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{
          transform: `translate3d(${viewport.x}px, ${viewport.y}px, 0) scale(${viewport.scale})`,
          transition: isPanning || draggingNodeId ? "none" : "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {/* SVG Edges Layer */}
        <svg
          className="pointer-events-none absolute top-0 left-0 overflow-visible"
          width="1"
          height="1"
          aria-hidden="true"
        >
          {nodes.map((node) => {
            if (!node.parentId) return null;
            const parent = nodeById.get(node.parentId);
            if (!parent) return null;

            const ps = getSize(parent);
            const cs = getSize(node);
            const x1 = parent.x + ps.w / 2;
            const y1 = parent.y + ps.h;
            const x2 = node.x + cs.w / 2;
            const y2 = node.y;

            const isActiveEdge = activePathIds.has(parent.id) && activePathIds.has(node.id);
            const midY = y1 + (y2 - y1) * 0.55;
            const isVertical = Math.abs(x1 - x2) < 2;
            const d = isVertical
              ? `M ${x1} ${y1} L ${x2} ${y2}`
              : `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${y1 + (y2 - y1) * 0.45}, ${x2} ${y2}`;

            return (
              <g key={`${parent.id}-${node.id}`}>
                <path
                  d={d}
                  fill="none"
                  stroke={isActiveEdge ? "#2563eb" : "currentColor"}
                  className={cn(!isActiveEdge && "text-neutral-300 dark:text-neutral-700")}
                  strokeWidth={isActiveEdge ? 1.8 : 1.4}
                  strokeLinecap="round"
                />
                {isVertical && (
                  <circle
                    cx={x1}
                    cy={y1 + 2}
                    r={2.2}
                    fill={isActiveEdge ? "#2563eb" : "currentColor"}
                    className={cn(!isActiveEdge && "text-neutral-300 dark:text-neutral-700")}
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* Nodes Layer */}
        {nodes.map((node) => {
          const isSelected = selectedId === node.id;
          const isExpanded = !!expandedIds[node.id];
          const isStreamingHere = streamingNodeId === node.id;
          const branches = childCountById[node.id] ?? 0;

          if (node.role === "prompt") {
            return (
              <div
                key={node.id}
                ref={(el) => {
                  nodeRefs.current[node.id] = el;
                }}
                onPointerDown={(e) => handleNodePointerDown(e, node)}
                style={{ left: node.x, top: node.y, width: node.width }}
                className={cn(
                  "absolute cursor-grab rounded-2xl border px-4 py-3 text-[13px] leading-[1.5] text-neutral-800 transition-[border-color,box-shadow,background-color] active:cursor-grabbing dark:text-neutral-100",
                  isSelected
                    ? "border-blue-600 bg-white ring-1 ring-blue-600/30 dark:bg-neutral-900"
                    : "border-transparent bg-neutral-100/95 hover:border-neutral-300 dark:bg-neutral-800/90 dark:hover:border-neutral-700",
                )}
              >
                {node.promptText}
              </div>
            );
          }

          return (
            <div
              key={node.id}
              ref={(el) => {
                nodeRefs.current[node.id] = el;
              }}
              onPointerDown={(e) => handleNodePointerDown(e, node)}
              style={{ left: node.x, top: node.y, width: node.width }}
              className={cn(
                "group absolute cursor-grab rounded-2xl border bg-white px-4 pt-3.5 pb-3 shadow-[0_2px_10px_rgba(0,0,0,0.03)] transition-[border-color,box-shadow] active:cursor-grabbing dark:bg-neutral-900",
                isSelected
                  ? "border-neutral-300 shadow-[0_4px_18px_rgba(37,99,235,0.08)] dark:border-neutral-700"
                  : "border-neutral-200/90 hover:border-neutral-300 dark:border-neutral-800 dark:hover:border-neutral-700",
              )}
            >
              <div
                className={cn(
                  "relative overflow-hidden transition-[max-height] duration-200",
                  node.collapsible && !isExpanded && !isStreamingHere ? "max-h-[154px]" : "max-h-[700px]",
                )}
              >
                {node.blocks && renderAnswerBlocks(node.blocks, isStreamingHere ? streamChars : undefined)}
                {isStreamingHere && (
                  <span className="ml-1 inline-block size-2 animate-pulse rounded-[2px] bg-blue-600 align-middle" />
                )}
                {node.collapsible && !isExpanded && !isStreamingHere && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-white via-white/85 to-transparent dark:from-neutral-900 dark:via-neutral-900/85" />
                )}
              </div>

              {!isStreamingHere && (
                <div className="mt-2.5 flex items-center justify-between gap-2 pt-0.5 text-[11.5px]">
                  <div className="flex items-center gap-2.5">
                    {node.collapsible && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedIds((prev) => ({ ...prev, [node.id]: !prev[node.id] }));
                        }}
                        className="cursor-pointer font-medium text-neutral-700 transition-colors hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white"
                      >
                        {isExpanded ? "Show less" : "Show all"}
                      </button>
                    )}
                    {branches > 0 && (
                      <span className="text-neutral-400 dark:text-neutral-500">
                        {branches} {branches === 1 ? "branch" : "branches"}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedId(node.id);
                      setBranchTargetId(node.id);
                    }}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 font-medium transition-opacity",
                      isSelected || branches === 0
                        ? "text-neutral-600 opacity-100 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-800"
                        : "text-neutral-500 opacity-0 group-hover:opacity-100 hover:bg-neutral-100 hover:text-neutral-950 dark:hover:bg-neutral-800",
                    )}
                  >
                    <GitBranch className="size-3.5" />
                    <span>Branch from here</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Top-right Zoom & Fit Control Pill */}
      <div
        data-canvas-ui
        className="absolute top-3.5 right-3.5 z-20 flex items-center rounded-xl border border-neutral-200/90 bg-white/95 p-1 shadow-xs backdrop-blur-sm dark:border-neutral-800 dark:bg-neutral-900/95"
      >
        <button
          type="button"
          aria-label="Zoom out"
          onClick={() => handleZoomBy(-0.15)}
          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-800"
        >
          <Minus className="size-3.5" />
        </button>
        <button
          type="button"
          title="Reset to 100%"
          onClick={() => setViewport((prev) => ({ ...prev, scale: 1 }))}
          className="w-11 cursor-pointer text-center text-xs font-medium text-neutral-700 tabular-nums hover:text-neutral-950 dark:text-neutral-200"
        >
          {Math.round(viewport.scale * 100)}%
        </button>
        <button
          type="button"
          aria-label="Zoom in"
          onClick={() => handleZoomBy(0.15)}
          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-800"
        >
          <Plus className="size-3.5" />
        </button>
        <span className="mx-1 h-4 w-px bg-neutral-200 dark:bg-neutral-700" />
        <button
          type="button"
          aria-label="Fit entire tree to view"
          title="Fit to view"
          onClick={() => fitAllNodes()}
          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-800"
        >
          <Maximize2 className="size-3.5" />
        </button>
      </div>

      {/* Top-left Replay & Hint Pill */}
      <div
        data-canvas-ui
        className="absolute top-3.5 left-3.5 z-20 flex items-center gap-2"
      >
        <button
          type="button"
          onClick={handleReplay}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-neutral-200/90 bg-white/95 px-2.5 text-xs font-medium text-neutral-600 shadow-xs backdrop-blur-sm transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900/95 dark:text-neutral-300 dark:hover:bg-neutral-800"
        >
          <RotateCcw className="size-3.5" />
          <span>Replay</span>
        </button>
      </div>

      {/* Bottom-left subtle controls hint */}
      <div
        data-canvas-ui
        className="pointer-events-none absolute bottom-3.5 left-4 z-10 hidden text-[11px] text-neutral-400 sm:block dark:text-neutral-500"
      >
        Drag to pan · Ctrl+scroll to zoom · Drag nodes
      </div>

      {/* Bottom-center floating follow-up composer */}
      <div
        data-canvas-ui
        className="absolute bottom-3.5 left-1/2 z-20 flex w-[min(430px,calc(100%-320px))] min-w-[260px] -translate-x-1/2 flex-col items-center gap-1.5"
      >
        {branchTargetNode && (
          <div className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-neutral-200/90 bg-white/95 px-2.5 py-1 text-[11px] text-neutral-600 shadow-xs backdrop-blur-sm dark:border-neutral-800 dark:bg-neutral-900/95 dark:text-neutral-300">
            <CornerDownRight className="size-3 shrink-0 text-neutral-400" />
            <span className="truncate">
              {branchTargetNode.role === "prompt" ? "Another take on" : "Branching from"} “
              {branchTargetNode.snippet}”
            </span>
            <button
              type="button"
              aria-label="Clear branch target"
              onClick={() => setBranchTargetId(null)}
              className="ml-0.5 cursor-pointer rounded p-0.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800"
            >
              <X className="size-3" />
            </button>
          </div>
        )}

        <div className="flex w-full items-center gap-2 rounded-2xl border border-neutral-200/90 bg-white/95 py-1.5 pr-1.5 pl-4 shadow-[0_6px_22px_rgba(0,0,0,0.06)] backdrop-blur-sm transition-colors focus-within:border-blue-600/50 dark:border-neutral-800 dark:bg-neutral-900/95">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (!streamingNodeId) handleSubmitFollowUp();
              }
            }}
            placeholder="Ask a follow up on this branch..."
            className="min-w-0 flex-1 bg-transparent text-[13px] text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-neutral-100"
          />
          {streamingNodeId ? (
            <button
              type="button"
              aria-label="Stop streaming"
              onClick={() => {
                const node = nodes.find((n) => n.id === streamingNodeId);
                setStreamChars(countBlockChars(node?.blocks));
                setStreamingNodeId(null);
              }}
              className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-blue-600 text-white transition-colors hover:bg-blue-700"
            >
              <Square className="size-2.5 fill-current" />
            </button>
          ) : (
            <button
              type="button"
              aria-label="Send follow up"
              disabled={!input.trim()}
              onClick={handleSubmitFollowUp}
              className={cn(
                "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors",
                input.trim()
                  ? "bg-blue-600 text-white hover:bg-blue-700"
                  : "bg-neutral-100 text-neutral-400 dark:bg-neutral-800 dark:text-neutral-500",
              )}
            >
              <ArrowUp className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Bottom-right Interactive Minimap */}
      <div
        data-canvas-ui
        onPointerDown={(e) => {
          e.stopPropagation();
          handleMinimapPointer(e);
        }}
        title="Click minimap to pan"
        className="absolute right-3.5 bottom-3.5 z-20 cursor-pointer overflow-hidden rounded-xl border border-neutral-200/90 bg-white/95 shadow-xs backdrop-blur-sm dark:border-neutral-800 dark:bg-neutral-900/95"
        style={{ width: minimapW, height: minimapH }}
      >
        {/* Minimap node blocks */}
        {nodes.map((node) => {
          const s = getSize(node);
          const left = miniOffsetX + (node.x - graphBounds.minX) * miniScale;
          const top = miniOffsetY + (node.y - graphBounds.minY) * miniScale;
          const width = Math.max(6, s.w * miniScale);
          const height = Math.max(4, s.h * miniScale);
          const isActive = activePathIds.has(node.id);
          return (
            <div
              key={`mini-${node.id}`}
              style={{ left, top, width, height }}
              className={cn(
                "pointer-events-none absolute rounded-[2px] transition-colors",
                isActive
                  ? "bg-neutral-600 dark:bg-neutral-300"
                  : "bg-neutral-300/90 dark:bg-neutral-700",
              )}
            />
          );
        })}

        {/* Minimap viewport indicator */}
        {(() => {
          const rawLeft = miniOffsetX + (vpGraphX - graphBounds.minX) * miniScale;
          const rawTop = miniOffsetY + (vpGraphY - graphBounds.minY) * miniScale;
          const rawRight = rawLeft + vpGraphW * miniScale;
          const rawBottom = rawTop + vpGraphH * miniScale;
          const left = clamp(rawLeft, 2, minimapW - 18);
          const top = clamp(rawTop, 2, minimapH - 14);
          const right = clamp(rawRight, left + 16, minimapW - 2);
          const bottom = clamp(rawBottom, top + 12, minimapH - 2);
          return (
            <div
              className="pointer-events-none absolute rounded-[3px] border-[1.5px] border-blue-600 bg-blue-500/8"
              style={{
                left,
                top,
                width: right - left,
                height: bottom - top,
              }}
            />
          );
        })()}
      </div>
    </div>
  );
}
