import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import "./nsui-tree-root-trace.css";

export type TaprootNode = {
  id: string;
  label: string;
  children?: TaprootNode[];
};

export interface TaprootTraceProps {
  /** Accessible name for the tree, e.g. "Project files". */
  label: string;
  /** Root-level nodes of the tree. */
  nodes: TaprootNode[];
  /** Node ids expanded on first render, statically — no draw-in animation for these. */
  defaultExpandedIds?: string[];
  /** extra classes merged onto the rendered root element */
  className?: string;
  /** id placed on the root element */
  id?: string;
}

type Phase = "open" | "closed" | "entering" | "leaving";

const DRAW_MS = 240;
const CLOSE_MS = 200;
const BASE_INDENT = 8;
const ROW_INDENT = 20;
const CHEVRON_HALF = 6;
const ELBOW_R = 6;
const STEM_WIDTH = 1.5;
const DRAW_EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const TYPEAHEAD_MS = 600;

function easeOutExpoInverse(f: number): number {
  const c = Math.min(0.995, Math.max(0, f));
  return -Math.log2(1 - c) / 10;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

type VisibleEntry = { node: TaprootNode; parent: TaprootNode | null; depth: number };

function flattenVisible(nodes: TaprootNode[], expandedIds: Set<string>): VisibleEntry[] {
  const out: VisibleEntry[] = [];
  const walk = (list: TaprootNode[], parent: TaprootNode | null, depth: number) => {
    for (const node of list) {
      out.push({ node, parent, depth });
      if (node.children?.length && expandedIds.has(node.id)) walk(node.children, node, depth + 1);
    }
  };
  walk(nodes, null, 0);
  return out;
}

export function TaprootTrace({
  label,
  nodes,
  defaultExpandedIds = [],
  className = "",
  id,
}: TaprootTraceProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set(defaultExpandedIds));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focusedId, setFocusedId] = useState<string>(() => nodes[0]?.id ?? "");
  const treeRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const typeahead = useRef({ buffer: "", timer: 0 });
  const autoId = useId();

  const toggle = useCallback((nodeId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  }, []);

  const select = useCallback((nodeId: string) => {
    setSelectedId(nodeId);
    setFocusedId(nodeId);
  }, []);

  const visible = useMemo(() => flattenVisible(nodes, expandedIds), [nodes, expandedIds]);

  const focusItem = useCallback((nodeId: string) => {
    setFocusedId(nodeId);
    treeRef.current
      ?.querySelector<HTMLElement>(`[data-taproot-row="${CSS.escape(nodeId)}"]`)
      ?.focus();
  }, []);

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const i = visible.findIndex((v) => v.node.id === focusedId);
    if (i === -1) return;
    const { node, parent } = visible[i];
    let handled = true;
    switch (e.key) {
      case "ArrowDown":
        if (i < visible.length - 1) focusItem(visible[i + 1].node.id);
        break;
      case "ArrowUp":
        if (i > 0) focusItem(visible[i - 1].node.id);
        break;
      case "ArrowRight":
        if (node.children?.length) {
          if (!expandedIds.has(node.id)) toggle(node.id);
          else focusItem(node.children[0].id);
        }
        break;
      case "ArrowLeft":
        if (node.children?.length && expandedIds.has(node.id)) toggle(node.id);
        else if (parent) focusItem(parent.id);
        break;
      case "Home":
        if (visible.length) focusItem(visible[0].node.id);
        break;
      case "End":
        if (visible.length) focusItem(visible[visible.length - 1].node.id);
        break;
      case "Enter":
      case " ":
        if (node.children?.length) toggle(node.id);
        select(node.id);
        break;
      default: {
        if (e.key.length === 1 && /[a-z0-9]/i.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const ta = typeahead.current;
          window.clearTimeout(ta.timer);
          ta.buffer += e.key.toLowerCase();
          ta.timer = window.setTimeout(() => {
            ta.buffer = "";
          }, TYPEAHEAD_MS);
          const n = visible.length;
          for (let step = 1; step <= n; step++) {
            const idx = (i + step) % n;
            if (visible[idx].node.label.toLowerCase().startsWith(ta.buffer)) {
              focusItem(visible[idx].node.id);
              break;
            }
          }
        } else {
          handled = false;
        }
      }
    }
    if (handled) e.preventDefault();
  };

  useEffect(() => {
    const ta = typeahead.current;
    return () => window.clearTimeout(ta.timer);
  }, []);

  return (
    <div id={id} className={`nsui-trt-scope ${className}`}>
      <div
        ref={treeRef}
        id={autoId}
        role="tree"
        aria-label={label}
        className="select-none font-mono text-[13px] leading-5 text-foreground"
        onKeyDown={onKeyDown}
      >
        {nodes.map((node) => (
          <TreeItem
            key={node.id}
            node={node}
            depth={0}
            expandedIds={expandedIds}
            selectedId={selectedId}
            focusedId={focusedId}
            reducedMotion={reducedMotion}
            onToggle={toggle}
            onSelect={select}
            revealDelayMs={0}
            revealPhase="open"
            onRowRef={undefined}
          />
        ))}
      </div>
    </div>
  );
}

interface TreeItemProps {
  node: TaprootNode;
  depth: number;
  expandedIds: Set<string>;
  selectedId: string | null;
  focusedId: string;
  reducedMotion: boolean;
  onToggle: (id: string) => void;
  onSelect: (id: string) => void;
  revealDelayMs: number;
  revealPhase: Phase;
  onRowRef: ((el: HTMLDivElement | null) => void) | undefined;
}

function TreeItem({
  node,
  depth,
  expandedIds,
  selectedId,
  focusedId,
  reducedMotion,
  onToggle,
  onSelect,
  revealDelayMs,
  revealPhase,
  onRowRef,
}: TreeItemProps) {
  const hasChildren = !!node.children?.length;
  const isOpenTarget = hasChildren && expandedIds.has(node.id);
  const isSelected = selectedId === node.id;
  const isFocused = focusedId === node.id;
  const highlightBranch = hasChildren && node.children!.some((c) => c.id === focusedId);

  const [mounted, setMounted] = useState(isOpenTarget);
  const [phase, setPhase] = useState<Phase>(isOpenTarget ? "open" : "closed");
  const didMount = useRef(false);
  const mountedRef = useRef(isOpenTarget);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const rafId = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    if (isOpenTarget) {
      window.clearTimeout(closeTimer.current);
      if (!mountedRef.current) {
        mountedRef.current = true;
        setMounted(true);
        if (reducedMotion) {
          setPhase("open");
        } else {
          setPhase("entering");
          rafId.current = requestAnimationFrame(() => {
            rafId.current = requestAnimationFrame(() => setPhase("open"));
          });
        }
      } else {
        setPhase("open");
      }
    } else if (mountedRef.current) {
      if (reducedMotion) {
        mountedRef.current = false;
        setMounted(false);
        setPhase("closed");
      } else {
        setPhase("leaving");
        closeTimer.current = setTimeout(() => {
          mountedRef.current = false;
          setMounted(false);
          setPhase("closed");
        }, CLOSE_MS);
      }
    }
    return () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, [isOpenTarget, reducedMotion]);

  useEffect(
    () => () => {
      window.clearTimeout(closeTimer.current);
      if (rafId.current) cancelAnimationFrame(rafId.current);
    },
    [],
  );

  const rowRef = useRef<HTMLDivElement>(null);
  const blockRef = useRef<HTMLDivElement>(null);
  const childRowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [centers, setCenters] = useState<number[]>([]);

  const measure = useCallback(() => {
    const wrap = blockRef.current;
    if (!wrap) return;
    const wrapTop = wrap.getBoundingClientRect().top;
    const next = childRowRefs.current.map((el) => {
      if (!el) return 0;
      const rowEl = el.querySelector<HTMLElement>(".nsui-trt-row") ?? el;
      const r = rowEl.getBoundingClientRect();
      return r.top - wrapTop + r.height / 2;
    });
    setCenters((prev) => {
      if (prev.length === next.length && prev.every((v, idx) => Math.abs(v - next[idx]) < 0.5)) {
        return prev;
      }
      return next;
    });
  }, []);

  useLayoutEffect(() => {
    if (!mounted || !hasChildren) return;
    measure();
    const wrap = blockRef.current;
    if (!wrap || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [mounted, hasChildren, measure, node.children?.length]);

  const stemX = BASE_INDENT + depth * ROW_INDENT + CHEVRON_HALF;

  const geometry = useMemo(() => {
    if (centers.length === 0) return { stemD: "", ticks: [] as { d: string; delayMs: number }[] };
    let prevY = 0;
    let cum = 0;
    const stemParts: string[] = [`M ${stemX} 0`];
    const rawTicks: { d: string; cum: number }[] = [];
    for (const cy of centers) {
      const bendY = Math.max(prevY, cy - ELBOW_R);
      stemParts.push(`L ${stemX} ${bendY}`);
      cum += bendY - prevY;
      const tickD = `M ${stemX} ${bendY} Q ${stemX} ${cy} ${stemX + ELBOW_R} ${cy}`;
      cum += ELBOW_R * 1.05;
      rawTicks.push({ d: tickD, cum });
      prevY = cy;
    }
    const total = cum || 1;
    return {
      stemD: stemParts.join(" "),
      ticks: rawTicks.map((t) => ({
        d: t.d,
        delayMs: DRAW_MS * easeOutExpoInverse(t.cum / total),
      })),
    };
  }, [centers, stemX]);

  const dashOffset = phase === "open" ? 0 : 1;
  const stemStyle: CSSProperties | undefined = reducedMotion
    ? undefined
    : {
        transitionProperty: "stroke-dashoffset",
        transitionDuration: `${phase === "leaving" ? CLOSE_MS : DRAW_MS}ms`,
        transitionTimingFunction: phase === "leaving" ? "ease-in" : DRAW_EASE,
      };

  const rowStyle: CSSProperties = {
    paddingLeft: BASE_INDENT + depth * ROW_INDENT,
  };
  const revealStyle: CSSProperties = reducedMotion
    ? {}
    : {
        opacity: revealPhase === "open" ? 1 : 0,
        transform: revealPhase === "open" ? "translateY(0)" : "translateY(-4px)",
        transitionProperty: "opacity, transform",
        transitionDuration: revealPhase === "leaving" ? "120ms" : "180ms",
        transitionDelay: revealPhase === "open" ? `${revealDelayMs}ms` : "0ms",
        transitionTimingFunction: DRAW_EASE,
      };

  const handleClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.focus();
    onSelect(node.id);
    if (hasChildren) onToggle(node.id);
  };

  return (
    <div
      ref={(el) => {
        rowRef.current = el;
        onRowRef?.(el);
      }}
      data-taproot-row={node.id}
      role="treeitem"
      aria-expanded={hasChildren ? isOpenTarget : undefined}
      aria-selected={isSelected}
      aria-level={depth + 1}
      tabIndex={isFocused ? 0 : -1}
      onClick={handleClick}
      className="nsui-trt-item rounded-sm"
      style={{ ...revealStyle }}
    >
      <div
        className={[
          "nsui-trt-row flex cursor-pointer items-center gap-1.5 rounded-sm py-1 pr-2 transition-colors duration-150 ease-out",
          isSelected
            ? "bg-(--nsui-trt-surface) text-foreground"
            : "text-(--nsui-trt-muted) hover:bg-(--nsui-trt-surface) hover:text-foreground",
        ].join(" ")}
        style={rowStyle}
      >
        {hasChildren ? (
          <svg
            viewBox="0 0 12 12"
            aria-hidden="true"
            className="nsui-trt-chevron h-3 w-3 shrink-0 transition-transform duration-200 ease-out"
            style={{ transform: isOpenTarget ? "rotate(90deg)" : "rotate(0deg)" }}
          >
            <path
              d="M4.5 2.5 8 6l-3.5 3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <span aria-hidden="true" className="block h-1 w-1 shrink-0 rounded-full bg-(--nsui-trt-stroke)" />
        )}
        <span className="truncate">{node.label}</span>
      </div>

      {mounted && hasChildren && (
        <div ref={blockRef} role="group" className="relative">
          <svg
            aria-hidden="true"
            focusable="false"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          >
            <path
              d={geometry.stemD}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={dashOffset}
              fill="none"
              stroke="currentColor"
              strokeWidth={STEM_WIDTH}
              strokeLinecap="round"
              className={[
                "nsui-trt-path",
                highlightBranch ? "text-(--nsui-trt-muted)" : "text-(--nsui-trt-stroke)",
              ].join(" ")}
              style={stemStyle}
            />
            {geometry.ticks.map((t, i) => (
              <path
                key={i}
                d={t.d}
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={dashOffset}
                fill="none"
                stroke="currentColor"
                strokeWidth={STEM_WIDTH}
                strokeLinecap="round"
                className={[
                  "nsui-trt-path",
                  highlightBranch ? "text-(--nsui-trt-muted)" : "text-(--nsui-trt-stroke)",
                ].join(" ")}
                style={
                  reducedMotion
                    ? undefined
                    : {
                        transitionProperty: "stroke-dashoffset",
                        transitionDuration: "110ms",
                        transitionTimingFunction: DRAW_EASE,
                        transitionDelay: phase === "open" ? `${t.delayMs}ms` : "0ms",
                      }
                }
              />
            ))}
          </svg>
          {node.children!.map((child, i) => (
            <TreeItem
              key={child.id}
              node={child}
              depth={depth + 1}
              expandedIds={expandedIds}
              selectedId={selectedId}
              focusedId={focusedId}
              reducedMotion={reducedMotion}
              onToggle={onToggle}
              onSelect={onSelect}
              revealDelayMs={geometry.ticks[i]?.delayMs ?? 0}
              revealPhase={phase}
              onRowRef={(el) => {
                childRowRefs.current[i] = el;
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
