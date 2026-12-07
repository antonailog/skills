// 自建仿制：参考 https://bencho.dev/blocks/tree-view，不是原作代码
import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronRight,
  File,
  Folder,
  FolderOpen,
  Play,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface FileNode {
  id: string;
  name: string;
  type: "folder" | "file";
  children?: FileNode[];
}

const TREE_DATA: FileNode[] = [
  {
    id: "project",
    name: "Project",
    type: "folder",
    children: [
      {
        id: "brand",
        name: "Brand",
        type: "folder",
        children: [
          { id: "logo-svg", name: "Logo.svg", type: "file" },
          { id: "colors-ts", name: "Colors.ts", type: "file" },
          { id: "typography-ts", name: "Typography.ts", type: "file" },
        ],
      },
      {
        id: "components",
        name: "Components",
        type: "folder",
        children: [
          { id: "button-tsx", name: "Button.tsx", type: "file" },
          { id: "dropdown-tsx", name: "Dropdown.tsx", type: "file" },
          { id: "tooltip-tsx", name: "Tooltip.tsx", type: "file" },
        ],
      },
      { id: "readme-md", name: "README.md", type: "file" },
    ],
  },
];

type FillMode = "light" | "subtle" | "none";
type SoundKind = "tap" | "bloom" | "tock";

function useMicroSound(volumePercent: number) {
  const ctxRef = React.useRef<AudioContext | null>(null);

  const play = React.useCallback(
    (kind: SoundKind) => {
      if (volumePercent <= 0 || typeof window === "undefined") return;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      try {
        if (!ctxRef.current) {
          ctxRef.current = new AudioCtx();
        }
        const ctx = ctxRef.current;
        if (ctx.state === "suspended") {
          void ctx.resume();
        }
        const now = ctx.currentTime;
        const gainVal = (volumePercent / 100) * 0.09;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        if (kind === "tap") {
          osc.type = "sine";
          osc.frequency.setValueAtTime(660, now);
          osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(gainVal, now + 0.005);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
          osc.start(now);
          osc.stop(now + 0.06);
        } else if (kind === "bloom") {
          osc.type = "triangle";
          osc.frequency.setValueAtTime(340, now);
          osc.frequency.exponentialRampToValueAtTime(580, now + 0.085);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(gainVal * 0.9, now + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
          osc.start(now);
          osc.stop(now + 0.1);
        } else {
          osc.type = "triangle";
          osc.frequency.setValueAtTime(480, now);
          osc.frequency.exponentialRampToValueAtTime(260, now + 0.07);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(gainVal * 0.85, now + 0.008);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
          osc.start(now);
          osc.stop(now + 0.085);
        }
      } catch {
        // Ignore audio errors if blocked by autoplay policy
      }
    },
    [volumePercent],
  );

  return play;
}

interface FlatItem {
  node: FileNode;
  parentId: string | null;
}

function flattenVisible(
  nodes: FileNode[],
  expanded: Set<string>,
  parentId: string | null = null,
): FlatItem[] {
  const result: FlatItem[] = [];
  for (const node of nodes) {
    result.push({ node, parentId });
    if (node.type === "folder" && node.children && expanded.has(node.id)) {
      result.push(...flattenVisible(node.children, expanded, node.id));
    }
  }
  return result;
}

interface TreeBranchProps {
  nodes: FileNode[];
  depth: number;
  expanded: Set<string>;
  selectedId: string;
  focusedId: string | null;
  guides: boolean;
  indent: number;
  pillLayoutId: string;
  onToggleFolder: (id: string) => void;
  onSelectFile: (id: string) => void;
  onFocusNode: (id: string) => void;
  rowRefs: React.MutableRefObject<Map<string, HTMLButtonElement>>;
}

function TreeBranch({
  nodes,
  depth,
  expanded,
  selectedId,
  focusedId,
  guides,
  indent,
  pillLayoutId,
  onToggleFolder,
  onSelectFile,
  onFocusNode,
  rowRefs,
}: TreeBranchProps) {
  return (
    <div role={depth === 0 ? undefined : "group"} className="flex flex-col">
      {nodes.map((node) => {
        const isFolder = node.type === "folder";
        const isOpen = isFolder && expanded.has(node.id);
        const isSelected = !isFolder && selectedId === node.id;
        const isFocused = focusedId === node.id;

        return (
          <div key={node.id} className="relative">
            <motion.button
              ref={(el) => {
                if (el) rowRefs.current.set(node.id, el);
                else rowRefs.current.delete(node.id);
              }}
              type="button"
              role="treeitem"
              aria-expanded={isFolder ? isOpen : undefined}
              aria-selected={isSelected}
              aria-level={depth + 1}
              whileTap={{ scale: 0.985 }}
              transition={{ type: "spring", stiffness: 600, damping: 35 }}
              onClick={() => {
                onFocusNode(node.id);
                if (isFolder) {
                  onToggleFolder(node.id);
                } else {
                  onSelectFile(node.id);
                }
              }}
              onFocus={() => onFocusNode(node.id)}
              style={{
                paddingLeft: isFolder ? 8 : 26,
              }}
              className={cn(
                "group relative flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-full pr-3 text-left text-[14px] tracking-[-0.01em] transition-colors outline-none select-none",
                isSelected
                  ? "font-medium text-neutral-950 dark:text-neutral-50"
                  : "font-normal text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100",
                isFocused &&
                  "focus-visible:ring-2 focus-visible:ring-neutral-400/70 dark:focus-visible:ring-neutral-500/70",
              )}
            >
              {isSelected && (
                <motion.span
                  layoutId={pillLayoutId}
                  transition={{
                    type: "spring",
                    stiffness: 460,
                    damping: 36,
                    mass: 0.7,
                  }}
                  className="pointer-events-none absolute inset-0 rounded-full bg-neutral-100 dark:bg-neutral-800/90"
                />
              )}

              {isFolder && (
                <motion.span
                  animate={{ rotate: isOpen ? 90 : 0 }}
                  transition={{ type: "spring", stiffness: 460, damping: 32 }}
                  className="relative z-10 flex size-3.5 shrink-0 items-center justify-center text-neutral-400 group-hover:text-neutral-600 dark:text-neutral-500 dark:group-hover:text-neutral-300"
                >
                  <ChevronRight className="size-3.5 stroke-[1.9]" />
                </motion.span>
              )}

              <span
                className={cn(
                  "relative z-10 flex size-4 shrink-0 items-center justify-center transition-colors",
                  isSelected
                    ? "text-neutral-950 dark:text-neutral-50"
                    : "text-neutral-400 group-hover:text-neutral-600 dark:text-neutral-500 dark:group-hover:text-neutral-300",
                )}
              >
                {isFolder ? (
                  isOpen ? (
                    <FolderOpen className="size-[15px] stroke-[1.75]" />
                  ) : (
                    <Folder className="size-[15px] stroke-[1.75]" />
                  )
                ) : (
                  <File className="size-[15px] stroke-[1.75]" />
                )}
              </span>

              <span className="relative z-10 truncate">{node.name}</span>
            </motion.button>

            {isFolder && node.children && (
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    key={`${node.id}-children`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{
                      height: { type: "spring", stiffness: 420, damping: 36 },
                      opacity: { duration: 0.16, ease: "easeOut" },
                    }}
                    className="relative overflow-hidden"
                  >
                    <motion.div
                      initial={{ y: -4 }}
                      animate={{ y: 0 }}
                      exit={{ y: -4 }}
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 36,
                      }}
                      className="relative"
                      style={{ paddingLeft: indent }}
                    >
                      <motion.span
                        aria-hidden="true"
                        animate={{
                          opacity: guides ? 1 : 0,
                          scaleY: guides ? 1 : 0.75,
                        }}
                        transition={{ duration: 0.16 }}
                        style={{ left: 14.5 }}
                        className="pointer-events-none absolute top-1 bottom-2 w-px origin-top bg-neutral-200 dark:bg-neutral-800"
                      />
                      <TreeBranch
                        nodes={node.children}
                        depth={depth + 1}
                        expanded={expanded}
                        selectedId={selectedId}
                        focusedId={focusedId}
                        guides={guides}
                        indent={indent}
                        pillLayoutId={pillLayoutId}
                        onToggleFolder={onToggleFolder}
                        onSelectFile={onSelectFile}
                        onFocusNode={onFocusNode}
                        rowRefs={rowRefs}
                      />
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        );
      })}
    </div>
  );
}

interface ScrubberControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  onChange: (next: number) => void;
}

function ScrubberControl({
  label,
  value,
  min,
  max,
  unit,
  onChange,
}: ScrubberControlProps) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label className="relative flex h-9 w-full cursor-pointer items-center justify-between overflow-hidden rounded-[10px] bg-neutral-100/90 px-3 text-[13px] select-none dark:bg-neutral-800/80">
      <span
        aria-hidden="true"
        style={{ width: `${pct}%` }}
        className="pointer-events-none absolute inset-y-0 left-0 bg-neutral-200/85 transition-[width] duration-75 dark:bg-neutral-700/80"
      />
      <span
        aria-hidden="true"
        style={{ left: `calc(${pct}% - 2px)` }}
        className="pointer-events-none absolute top-2 bottom-2 w-[2px] rounded-full bg-neutral-400/45 dark:bg-neutral-500/60"
      />
      <span className="relative z-10 text-neutral-500 dark:text-neutral-400">
        {label}
      </span>
      <span className="relative z-10 font-medium text-neutral-900 tabular-nums dark:text-neutral-100">
        {value}
        {unit}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
        className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
      />
    </label>
  );
}

export default function BenchoAnimatedFileTreeDemo() {
  const pillLayoutId = React.useId();
  const [expanded, setExpanded] = React.useState<Set<string>>(
    () => new Set(["project", "components"]),
  );
  const [selectedId, setSelectedId] = React.useState<string>("button-tsx");
  const [focusedId, setFocusedId] = React.useState<string | null>(null);

  // Inspector controls matching Bencho's live playground
  const [fill, setFill] = React.useState<FillMode>("light");
  const [stroke, setStroke] = React.useState<boolean>(false);
  const [guides, setGuides] = React.useState<boolean>(true);
  const [indent, setIndent] = React.useState<number>(22);
  const [corner, setCorner] = React.useState<number>(20);
  const [volume, setVolume] = React.useState<number>(100);
  const [isReplaying, setIsReplaying] = React.useState<boolean>(false);

  const timersRef = React.useRef<number[]>([]);
  const rowRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const playSound = useMicroSound(volume);

  const stopReplay = React.useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
    setIsReplaying(false);
  }, []);

  React.useEffect(() => stopReplay, [stopReplay]);

  const toggleFolder = React.useCallback(
    (id: string) => {
      stopReplay();
      setExpanded((prev) => {
        const next = new Set(prev);
        if (next.has(id)) {
          next.delete(id);
          playSound("tock");
        } else {
          next.add(id);
          playSound("bloom");
        }
        return next;
      });
    },
    [playSound, stopReplay],
  );

  const selectFile = React.useCallback(
    (id: string) => {
      stopReplay();
      setSelectedId(id);
      playSound("tap");
    },
    [playSound, stopReplay],
  );

  const runDemoSequence = React.useCallback(() => {
    stopReplay();
    setIsReplaying(true);

    const schedule = (ms: number, fn: () => void) => {
      const t = window.setTimeout(fn, ms);
      timersRef.current.push(t);
    };

    schedule(80, () => {
      setExpanded(new Set(["project", "brand", "components"]));
      playSound("bloom");
    });
    schedule(620, () => {
      setSelectedId("logo-svg");
      playSound("tap");
    });
    schedule(1150, () => {
      setSelectedId("dropdown-tsx");
      playSound("tap");
    });
    schedule(1700, () => {
      setExpanded(new Set(["project", "components"]));
      playSound("tock");
    });
    schedule(2250, () => {
      setSelectedId("tooltip-tsx");
      playSound("tap");
    });
    schedule(2750, () => {
      setSelectedId("button-tsx");
      playSound("tap");
      setIsReplaying(false);
    });
  }, [playSound, stopReplay]);

  const resetDefault = React.useCallback(() => {
    stopReplay();
    setExpanded(new Set(["project", "components"]));
    setSelectedId("button-tsx");
    setFill("light");
    setStroke(false);
    setGuides(true);
    setIndent(22);
    setCorner(20);
    setVolume(100);
  }, [stopReplay]);

  const handleTreeKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const flat = flattenVisible(TREE_DATA, expanded);
    if (flat.length === 0) return;
    const currentId = focusedId ?? selectedId;
    const idx = Math.max(
      0,
      flat.findIndex((item) => item.node.id === currentId),
    );
    const current = flat[idx];

    const moveTo = (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(flat.length - 1, nextIdx));
      const targetId = flat[clamped].node.id;
      setFocusedId(targetId);
      rowRefs.current.get(targetId)?.focus();
    };

    if (e.key === "ArrowDown") {
      e.preventDefault();
      moveTo(idx + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      moveTo(idx - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      if (current.node.type === "folder") {
        if (!expanded.has(current.node.id)) {
          toggleFolder(current.node.id);
        } else if (idx + 1 < flat.length) {
          moveTo(idx + 1);
        }
      }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      if (current.node.type === "folder" && expanded.has(current.node.id)) {
        toggleFolder(current.node.id);
      } else if (current.parentId) {
        const parentIdx = flat.findIndex((i) => i.node.id === current.parentId);
        if (parentIdx >= 0) moveTo(parentIdx);
      }
    } else if (e.key === "Home") {
      e.preventDefault();
      moveTo(0);
    } else if (e.key === "End") {
      e.preventDefault();
      moveTo(flat.length - 1);
    }
  };

  const cardFillClass =
    fill === "light"
      ? "bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03),0_12px_32px_-12px_rgba(0,0,0,0.06)] dark:bg-neutral-900 dark:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.45)]"
      : fill === "subtle"
        ? "bg-neutral-50/90 dark:bg-neutral-900/60"
        : "bg-transparent";

  return (
    <div className="w-full max-w-[616px] mx-auto">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_224px]">
        {/* Stage */}
        <div className="relative flex min-h-[372px] flex-col items-center justify-center rounded-2xl border border-neutral-200/80 bg-[#f4f4f5] px-6 pt-6 pb-14 dark:border-neutral-800 dark:bg-neutral-950">
          <motion.div
            layout
            transition={{ type: "spring", stiffness: 420, damping: 36 }}
            style={{ borderRadius: corner }}
            className={cn(
              "w-full max-w-[272px] px-3 py-3.5 transition-colors",
              cardFillClass,
              stroke &&
                "ring-1 ring-neutral-200/95 dark:ring-neutral-700/90",
            )}
          >
            <div
              role="tree"
              aria-label="Project file tree"
              onKeyDown={handleTreeKeyDown}
            >
              <TreeBranch
                nodes={TREE_DATA}
                depth={0}
                expanded={expanded}
                selectedId={selectedId}
                focusedId={focusedId}
                guides={guides}
                indent={indent}
                pillLayoutId={pillLayoutId}
                onToggleFolder={toggleFolder}
                onSelectFile={selectFile}
                onFocusNode={setFocusedId}
                rowRefs={rowRefs}
              />
            </div>
          </motion.div>

          {/* Bottom-right micro playback actions */}
          <div className="absolute right-3 bottom-3 flex items-center gap-1.5">
            <button
              type="button"
              onClick={runDemoSequence}
              disabled={isReplaying}
              title="演示动画"
              className={cn(
                "flex size-8 cursor-pointer items-center justify-center rounded-full border border-neutral-200/90 bg-white text-neutral-700 shadow-xs transition hover:bg-neutral-50 active:scale-95 disabled:opacity-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800",
              )}
            >
              <Play className="size-3.5 fill-current translate-x-[0.5px]" />
            </button>
            <button
              type="button"
              onClick={resetDefault}
              title="重置参数"
              className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-neutral-200/90 bg-white text-neutral-600 shadow-xs transition hover:bg-neutral-50 active:scale-95 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              <RotateCcw className="size-3.5" />
            </button>
          </div>
        </div>

        {/* Bencho-style Inspector Panel */}
        <div className="flex flex-col gap-2 rounded-2xl border border-neutral-200/80 bg-white p-3.5 dark:border-neutral-800 dark:bg-neutral-900">
          <div className="mb-0.5 flex items-center justify-between px-0.5">
            <span className="text-[13px] font-semibold text-neutral-900 dark:text-neutral-100">
              Tree view
            </span>
            <span className="text-[11px] text-neutral-400">Live</span>
          </div>

          {/* Fill selector */}
          <div className="flex h-9 items-center justify-between rounded-[10px] bg-neutral-100/90 px-3 text-[13px] dark:bg-neutral-800/80">
            <span className="text-neutral-500 dark:text-neutral-400">Fill</span>
            <select
              aria-label="Fill"
              value={fill}
              onChange={(e) => setFill(e.target.value as FillMode)}
              className="cursor-pointer bg-transparent text-right font-medium text-neutral-900 outline-none dark:text-neutral-100"
            >
              <option value="light">Light</option>
              <option value="subtle">Subtle</option>
              <option value="none">None</option>
            </select>
          </div>

          {/* Stroke toggle */}
          <button
            type="button"
            onClick={() => setStroke((v) => !v)}
            className="flex h-9 w-full cursor-pointer items-center justify-between rounded-[10px] bg-neutral-100/90 px-3 text-[13px] transition-colors hover:bg-neutral-200/60 dark:bg-neutral-800/80 dark:hover:bg-neutral-800"
          >
            <span className="text-neutral-500 dark:text-neutral-400">
              Stroke
            </span>
            <span className="font-medium text-neutral-900 dark:text-neutral-100">
              {stroke ? "On" : "Off"}
            </span>
          </button>

          {/* Guides switch */}
          <button
            type="button"
            role="switch"
            aria-checked={guides}
            onClick={() => setGuides((v) => !v)}
            className="flex h-9 w-full cursor-pointer items-center justify-between rounded-[10px] bg-neutral-100/90 px-3 text-[13px] dark:bg-neutral-800/80"
          >
            <span className="text-neutral-500 dark:text-neutral-400">
              Guides
            </span>
            <span
              className={cn(
                "relative inline-flex h-[18px] w-[32px] items-center rounded-full p-0.5 transition-colors",
                guides
                  ? "bg-neutral-900 dark:bg-neutral-100"
                  : "bg-neutral-300 dark:bg-neutral-600",
              )}
            >
              <motion.span
                layout
                transition={{ type: "spring", stiffness: 550, damping: 35 }}
                className={cn(
                  "block size-3.5 rounded-full bg-white shadow-xs dark:bg-neutral-950",
                  guides ? "ml-auto" : "ml-0",
                )}
              />
            </span>
          </button>

          <ScrubberControl
            label="Indent"
            value={indent}
            min={18}
            max={32}
            unit="px"
            onChange={setIndent}
          />
          <ScrubberControl
            label="Corner"
            value={corner}
            min={8}
            max={24}
            unit="px"
            onChange={setCorner}
          />
          <ScrubberControl
            label="Volume"
            value={volume}
            min={0}
            max={100}
            unit="%"
            onChange={setVolume}
          />
        </div>
      </div>
    </div>
  );
}
