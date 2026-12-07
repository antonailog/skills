// 自建仿制：参考 https://coolors.co/generate，不是原作代码
// 还原要点：顶部主工具栏 + 5 栏满高配色画布（支持 2–8 栏增删、空格/按钮刷新未锁列、悬停竖向操作条与气泡提示、单栏原地展开 20 级 Shades 抽屉、按住拖拽重排、栏间 + 号插入混色列、HEX 原地编辑、色盲模拟、全局 HSL/色温微调、撤销重做、Contrast 检测、Color Info 与 Export 导出浮层）

import "./coolors-palette.css";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Check,
  Contrast,
  Copy,
  Eye,
  Glasses,
  Heart,
  Info,
  Lock,
  LockOpen,
  MoveHorizontal,
  Plus,
  Redo2,
  RotateCcw,
  Rows3,
  Share,
  SlidersHorizontal,
  Sparkles,
  Undo2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DEFAULT_ADJUSTMENTS,
  INITIAL_PALETTE,
  VISION_MODES,
  applyPaletteAdjustments,
  generateHarmoniousPalette,
  generateShades,
  getColorFormats,
  getColorName,
  getContrastInfo,
  isLightColor,
  mixHexColors,
  normalizeHex,
  simulateVision,
  type PaletteAdjustments,
  type PaletteColor,
  type VisionMode,
} from "./color-utils";

const MIN_COLUMNS = 2;
const MAX_COLUMNS = 8;

type OverlayMode =
  | null
  | { type: "export" }
  | { type: "view" }
  | { type: "info"; colorId: string }
  | { type: "contrast"; colorId: string };

type ToolbarPopover = null | "vision" | "adjust";

type ExportFormat = "css" | "tailwind" | "hex" | "json";

export default function CoolorsPaletteGeneratorDemo() {
  const [colors, setColors] = useState<PaletteColor[]>(INITIAL_PALETTE);
  const [past, setPast] = useState<PaletteColor[][]>([]);
  const [future, setFuture] = useState<PaletteColor[][]>([]);

  const [hoveredColId, setHoveredColId] = useState<string | null>(null);
  const [shadesColId, setShadesColId] = useState<string | null>(null);
  const [hoveredShadeHex, setHoveredShadeHex] = useState<string | null>(null);

  const [editingColId, setEditingColId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");

  const [visionMode, setVisionMode] = useState<VisionMode>("normal");
  const [adjustments, setAdjustments] =
    useState<PaletteAdjustments>(DEFAULT_ADJUSTMENTS);
  const [adjustBase, setAdjustBase] = useState<PaletteColor[] | null>(null);

  const [toolbarPopover, setToolbarPopover] = useState<ToolbarPopover>(null);
  const [overlay, setOverlay] = useState<OverlayMode>(null);
  const [exportFormat, setExportFormat] = useState<ExportFormat>("css");

  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Drag-to-reorder state (pointer-driven, scoped inside canvas)
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const idCounterRef = useRef(10);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 1800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const commitColors = useCallback((next: PaletteColor[]) => {
    setColors((prev) => {
      setPast((p) => [...p.slice(-29), prev]);
      setFuture([]);
      return next;
    });
  }, []);

  const handleGenerate = useCallback(() => {
    setShadesColId(null);
    setEditingColId(null);
    setToolbarPopover(null);
    setAdjustments(DEFAULT_ADJUSTMENTS);
    setAdjustBase(null);
    setColors((prev) => {
      if (prev.every((c) => c.locked)) {
        showToast("Unlock at least one color to generate");
        return prev;
      }
      setPast((p) => [...p.slice(-29), prev]);
      setFuture([]);
      return generateHarmoniousPalette(prev);
    });
  }, [showToast]);

  const handleUndo = useCallback(() => {
    setPast((prevPast) => {
      if (prevPast.length === 0) return prevPast;
      const previous = prevPast[prevPast.length - 1];
      setColors((curr) => {
        setFuture((f) => [curr, ...f.slice(0, 29)]);
        return previous;
      });
      setShadesColId(null);
      return prevPast.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setFuture((prevFuture) => {
      if (prevFuture.length === 0) return prevFuture;
      const next = prevFuture[0];
      setColors((curr) => {
        setPast((p) => [...p.slice(-29), curr]);
        return next;
      });
      setShadesColId(null);
      return prevFuture.slice(1);
    });
  }, []);

  const handleToggleLock = useCallback((id: string) => {
    setColors((prev) =>
      prev.map((c) => (c.id === id ? { ...c, locked: !c.locked } : c)),
    );
  }, []);

  const handleToggleLike = useCallback(
    (id: string) => {
      setColors((prev) =>
        prev.map((c) => {
          if (c.id !== id) return c;
          const nextLiked = !c.liked;
          showToast(nextLiked ? "Color saved to favorites" : "Removed from favorites");
          return { ...c, liked: nextLiked };
        }),
      );
    },
    [showToast],
  );

  const handleRemoveColor = useCallback(
    (id: string) => {
      if (colors.length <= MIN_COLUMNS) {
        showToast(`Minimum ${MIN_COLUMNS} colors required`);
        return;
      }
      if (shadesColId === id) setShadesColId(null);
      commitColors(colors.filter((c) => c.id !== id));
    },
    [colors, commitColors, shadesColId, showToast],
  );

  const handleInsertColor = useCallback(
    (insertIndex: number) => {
      if (colors.length >= MAX_COLUMNS) {
        showToast(`Maximum ${MAX_COLUMNS} colors reached`);
        return;
      }
      const leftHex = colors[insertIndex - 1]?.hex ?? colors[0].hex;
      const rightHex = colors[insertIndex]?.hex ?? colors[colors.length - 1].hex;
      const mixed = mixHexColors(leftHex, rightHex);
      idCounterRef.current += 1;
      const newColor: PaletteColor = {
        id: `c-${idCounterRef.current}`,
        hex: mixed,
        locked: false,
        liked: false,
      };
      const next = [...colors];
      next.splice(insertIndex, 0, newColor);
      commitColors(next);
    },
    [colors, commitColors, showToast],
  );

  const handleSelectShade = useCallback(
    (colId: string, hex: string) => {
      commitColors(
        colors.map((c) => (c.id === colId ? { ...c, hex: hex.toUpperCase() } : c)),
      );
      setShadesColId(null);
      setHoveredShadeHex(null);
    },
    [colors, commitColors],
  );

  const handleCopyText = useCallback(
    (text: string, message: string) => {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      showToast(message);
    },
    [showToast],
  );

  // Inline HEX edit
  const startHexEdit = useCallback((col: PaletteColor) => {
    setEditingColId(col.id);
    setEditDraft(col.hex.replace("#", ""));
  }, []);

  const commitHexEdit = useCallback(
    (colId: string) => {
      const normalized = normalizeHex(editDraft);
      if (normalized) {
        commitColors(
          colors.map((c) => (c.id === colId ? { ...c, hex: normalized } : c)),
        );
      }
      setEditingColId(null);
    },
    [colors, commitColors, editDraft],
  );

  // Scoped keyboard handler (no global window listener per guidelines)
  const handleRootKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.code === "Space" && !overlay) {
        e.preventDefault();
        handleGenerate();
      } else if (e.key === "Escape") {
        if (overlay) setOverlay(null);
        else if (toolbarPopover) setToolbarPopover(null);
        else if (shadesColId) setShadesColId(null);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      }
    },
    [handleGenerate, handleRedo, handleUndo, overlay, shadesColId, toolbarPopover],
  );

  // Drag-to-reorder pointer handlers
  const dragOriginColorsRef = useRef<PaletteColor[] | null>(null);
  const dragChangedRef = useRef(false);

  const handleDragStart = useCallback(
    (e: ReactPointerEvent<HTMLButtonElement>, colId: string) => {
      e.preventDefault();
      e.stopPropagation();
      setShadesColId(null);
      setDraggingId(colId);
      dragOriginColorsRef.current = colors;
      dragChangedRef.current = false;

      const onPointerMove = (moveEvent: PointerEvent) => {
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect || rect.width <= 0) return;
        const relX = Math.max(0, Math.min(rect.width - 1, moveEvent.clientX - rect.left));
        setColors((prev) => {
          const currentIndex = prev.findIndex((c) => c.id === colId);
          if (currentIndex === -1) return prev;
          const targetIndex = Math.min(
            prev.length - 1,
            Math.max(0, Math.floor((relX / rect.width) * prev.length)),
          );
          if (targetIndex === currentIndex) return prev;
          dragChangedRef.current = true;
          const next = [...prev];
          const [moved] = next.splice(currentIndex, 1);
          next.splice(targetIndex, 0, moved);
          return next;
        });
      };

      const onPointerUp = () => {
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
        setDraggingId(null);
        if (dragChangedRef.current && dragOriginColorsRef.current) {
          const snapshot = dragOriginColorsRef.current;
          setPast((p) => [...p.slice(-29), snapshot]);
          setFuture([]);
        }
        dragOriginColorsRef.current = null;
      };

      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
    },
    [colors],
  );

  // Global palette adjustments
  const toggleAdjustPopover = useCallback(() => {
    setOverlay(null);
    setToolbarPopover((prev) => {
      if (prev === "adjust") return null;
      setAdjustBase(colors);
      setAdjustments(DEFAULT_ADJUSTMENTS);
      return "adjust";
    });
  }, [colors]);

  const updateAdjustment = useCallback(
    (key: keyof PaletteAdjustments, value: number) => {
      setAdjustments((prev) => {
        const next = { ...prev, [key]: value };
        if (adjustBase) {
          setColors(
            adjustBase.map((c) =>
              c.locked ? c : { ...c, hex: applyPaletteAdjustments(c.hex, next) },
            ),
          );
        }
        return next;
      });
    },
    [adjustBase],
  );

  const resetAdjustments = useCallback(() => {
    setAdjustments(DEFAULT_ADJUSTMENTS);
    if (adjustBase) setColors(adjustBase);
  }, [adjustBase]);

  const applyAndCloseAdjustments = useCallback(() => {
    if (
      adjustBase &&
      (adjustments.hue !== 0 ||
        adjustments.saturation !== 0 ||
        adjustments.brightness !== 0 ||
        adjustments.temperature !== 0)
    ) {
      setPast((p) => [...p.slice(-29), adjustBase]);
      setFuture([]);
    }
    setAdjustBase(null);
    setAdjustments(DEFAULT_ADJUSTMENTS);
    setToolbarPopover(null);
  }, [adjustBase, adjustments]);

  const exportSnippet = useMemo(() => {
    const names = colors.map((c) =>
      getColorName(c.hex)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-"),
    );
    switch (exportFormat) {
      case "css":
        return `:root {\n${colors
          .map((c, i) => `  --color-${names[i]}: ${c.hex};`)
          .join("\n")}\n}`;
      case "tailwind":
        return `colors: {\n${colors
          .map((c, i) => `  "${names[i]}": "${c.hex}",`)
          .join("\n")}\n}`;
      case "hex":
        return colors.map((c) => c.hex).join(", ");
      case "json":
        return JSON.stringify(
          colors.map((c) => ({
            name: getColorName(c.hex),
            hex: c.hex,
          })),
          null,
          2,
        );
    }
  }, [colors, exportFormat]);

  const activeInfoColor = useMemo(() => {
    if (overlay?.type === "info" || overlay?.type === "contrast") {
      return colors.find((c) => c.id === overlay.colorId) ?? null;
    }
    return null;
  }, [colors, overlay]);

  // Responsive typography sizing based on column count
  const hexSizeClass =
    colors.length <= 4
      ? "text-[17px]"
      : colors.length === 5
        ? "text-[15px]"
        : colors.length === 6
          ? "text-[13px]"
          : "text-[11px]";

  const nameSizeClass =
    colors.length <= 5 ? "text-[10.5px]" : "text-[9.5px]";

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      onKeyDown={handleRootKeyDown}
      aria-label="Coolors 5-Column Palette Generator"
      className="coolors-palette-generator-root relative flex h-[460px] w-full flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white text-neutral-900 shadow-sm outline-none select-none focus-visible:ring-2 focus-visible:ring-blue-500/40 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
    >
      {/* Top Toolbar */}
      <div className="relative z-30 flex h-11 shrink-0 items-center justify-between gap-2 border-b border-neutral-200 bg-white px-3 text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
        {/* Left: Spacebar instruction + clickable generate pill */}
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={handleGenerate}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-neutral-900 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-neutral-700 active:scale-[0.98] dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
            title="Generate new palette (or press Spacebar)"
          >
            <Sparkles className="size-3.5" />
            <span>Generate</span>
          </button>
          <span className="truncate text-[12px] text-neutral-500 dark:text-neutral-400">
            <span className="coolors-palette-generator-hint-full">
              Press the spacebar to generate color palettes!
            </span>
            <span className="coolors-palette-generator-hint-short">
              Press spacebar
            </span>
          </span>
        </div>

        {/* Right: Coolors action icons */}
        <div className="flex shrink-0 items-center gap-0.5">
          {/* Vision / Color blindness */}
          <button
            type="button"
            aria-label="Color blindness simulator"
            title="Color blindness"
            onClick={() => {
              setOverlay(null);
              setToolbarPopover((p) => (p === "vision" ? null : "vision"));
            }}
            className={cn(
              "inline-flex size-8 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800",
              (toolbarPopover === "vision" || visionMode !== "normal") &&
                "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400",
            )}
          >
            <Glasses className="size-4" />
          </button>

          {/* Adjust Palette */}
          <button
            type="button"
            aria-label="Adjust palette"
            title="Adjust palette"
            onClick={toggleAdjustPopover}
            className={cn(
              "inline-flex size-8 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800",
              toolbarPopover === "adjust" &&
                "bg-neutral-100 text-neutral-950 dark:bg-neutral-800 dark:text-white",
            )}
          >
            <SlidersHorizontal className="size-4" />
          </button>

          <span className="mx-1 h-4 w-px bg-neutral-200 dark:bg-neutral-700" />

          {/* Undo / Redo */}
          <button
            type="button"
            aria-label="Undo"
            title="Undo"
            disabled={past.length === 0}
            onClick={handleUndo}
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-35 dark:hover:bg-neutral-800"
          >
            <Undo2 className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Redo"
            title="Redo"
            disabled={future.length === 0}
            onClick={handleRedo}
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-35 dark:hover:bg-neutral-800"
          >
            <Redo2 className="size-4" />
          </button>

          <span className="mx-1 h-4 w-px bg-neutral-200 dark:bg-neutral-700" />

          {/* Quick View */}
          <button
            type="button"
            aria-label="Quick view palette"
            title="Quick view"
            onClick={() => {
              setToolbarPopover(null);
              setOverlay((o) => (o?.type === "view" ? null : { type: "view" }));
            }}
            className={cn(
              "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2 text-xs font-medium transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800",
              overlay?.type === "view" &&
                "bg-neutral-100 text-neutral-950 dark:bg-neutral-800 dark:text-white",
            )}
          >
            <Eye className="size-3.5" />
            <span className="coolors-palette-generator-export-label">View</span>
          </button>

          {/* Export */}
          <button
            type="button"
            aria-label="Export palette"
            title="Export palette"
            onClick={() => {
              setToolbarPopover(null);
              setOverlay((o) =>
                o?.type === "export" ? null : { type: "export" },
              );
            }}
            className={cn(
              "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2 text-xs font-medium transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800",
              overlay?.type === "export" &&
                "bg-neutral-100 text-neutral-950 dark:bg-neutral-800 dark:text-white",
            )}
          >
            <Share className="size-3.5" />
            <span className="coolors-palette-generator-export-label">
              Export
            </span>
          </button>
        </div>
      </div>

      {/* Vision Simulation Banner (only when active) */}
      {visionMode !== "normal" && (
        <div className="z-20 flex items-center justify-between border-b border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-medium text-blue-800 dark:border-blue-900 dark:bg-blue-950/80 dark:text-blue-200">
          <span>
            Simulating:{" "}
            <strong>
              {VISION_MODES.find((m) => m.key === visionMode)?.label}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => setVisionMode("normal")}
            className="cursor-pointer underline hover:no-underline"
          >
            Reset to Normal
          </button>
        </div>
      )}

      {/* Toolbar Popovers (contained inside component, non-modal) */}
      <AnimatePresence>
        {toolbarPopover === "vision" && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="absolute top-12 right-24 z-40 w-56 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-xl dark:border-neutral-700 dark:bg-neutral-900"
          >
            <div className="flex items-center justify-between px-2 py-1">
              <span className="text-[11px] font-semibold tracking-wide text-neutral-500 uppercase">
                Color Blindness
              </span>
              <button
                type="button"
                aria-label="Close vision selector"
                onClick={() => setToolbarPopover(null)}
                className="cursor-pointer rounded p-0.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800"
              >
                <X className="size-3.5" />
              </button>
            </div>
            {VISION_MODES.map((m) => {
              const active = visionMode === m.key;
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => {
                    setVisionMode(m.key);
                    setToolbarPopover(null);
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors",
                    active
                      ? "bg-blue-50 font-medium text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                      : "text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800",
                  )}
                >
                  <div>
                    <div>{m.label}</div>
                    <div className="text-[10px] text-neutral-400">{m.desc}</div>
                  </div>
                  {active && <Check className="size-3.5 shrink-0" />}
                </button>
              );
            })}
          </motion.div>
        )}

        {toolbarPopover === "adjust" && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="absolute top-12 right-16 z-40 w-64 rounded-xl border border-neutral-200 bg-white p-3.5 shadow-xl dark:border-neutral-700 dark:bg-neutral-900"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                Adjust Palette
              </span>
              <button
                type="button"
                onClick={resetAdjustments}
                className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100"
              >
                <RotateCcw className="size-3" />
                Reset
              </button>
            </div>

            <div className="space-y-3">
              {(
                [
                  ["hue", "Hue", -180, 180, "°"],
                  ["saturation", "Saturation", -50, 50, "%"],
                  ["brightness", "Brightness", -40, 40, "%"],
                  ["temperature", "Temperature", -40, 40, ""],
                ] as const
              ).map(([key, label, min, max, unit]) => (
                <div key={key} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-neutral-600 dark:text-neutral-300">
                      {label}
                    </span>
                    <span className="font-mono text-neutral-500">
                      {adjustments[key] > 0 ? `+${adjustments[key]}` : adjustments[key]}
                      {unit}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={min}
                    max={max}
                    value={adjustments[key]}
                    onChange={(e) =>
                      updateAdjustment(key, Number(e.target.value))
                    }
                    className="coolors-palette-generator-slider w-full"
                  />
                </div>
              ))}
            </div>

            <div className="mt-3.5 flex items-center justify-end gap-1.5 border-t border-neutral-100 pt-2.5 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => {
                  resetAdjustments();
                  setToolbarPopover(null);
                  setAdjustBase(null);
                }}
                className="cursor-pointer rounded-md px-2.5 py-1 text-xs text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={applyAndCloseAdjustments}
                className="cursor-pointer rounded-md bg-neutral-900 px-3 py-1 text-xs font-medium text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-900"
              >
                Apply
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Full-Height Palette Columns Canvas */}
      <div
        ref={canvasRef}
        className="relative flex min-h-0 flex-1 overflow-hidden"
        onMouseLeave={() => setHoveredColId(null)}
      >
        {colors.map((col, idx) => {
          const displayHex = simulateVision(col.hex, visionMode);
          const light = isLightColor(displayHex);
          const fg = light ? "#111111" : "#FFFFFF";
          const fgMuted = light ? "rgba(17,17,17,0.68)" : "rgba(255,255,255,0.72)";
          const hoverBg = light
            ? "hover:bg-black/10 focus-visible:bg-black/10"
            : "hover:bg-white/15 focus-visible:bg-white/15";
          const isShadesOpen = shadesColId === col.id;
          const isHovered = hoveredColId === col.id;
          const isDragging = draggingId === col.id;
          const colorName = getColorName(col.hex);

          return (
            <motion.div
              key={col.id}
              layout
              transition={{
                layout: { type: "spring", stiffness: 460, damping: 36 },
              }}
              onMouseEnter={() => setHoveredColId(col.id)}
              style={{ backgroundColor: displayHex, color: fg }}
              className={cn(
                "relative flex h-full min-w-0 flex-1 flex-col justify-end transition-[background-color] duration-200",
                isDragging && "z-20 shadow-2xl ring-2 ring-white/70",
              )}
            >
              {/* Seam "+" Insert Button between column idx-1 and idx */}
              {idx > 0 && colors.length < MAX_COLUMNS && !shadesColId && !draggingId && (
                <div
                  className="coolors-palette-generator-seam absolute top-0 bottom-0 left-0 z-20 w-5 -translate-x-1/2"
                  onMouseEnter={() => setHoveredColId(null)}
                >
                  <button
                    type="button"
                    aria-label="Add color between columns"
                    title="Add color"
                    onClick={() => handleInsertColor(idx)}
                    className="coolors-palette-generator-seam-btn absolute top-1/2 left-1/2 inline-flex size-8 cursor-pointer items-center justify-center rounded-full bg-white text-neutral-900 shadow-lg ring-1 ring-black/10 hover:scale-110 active:scale-95"
                  >
                    <Plus className="size-4 stroke-[2.25]" />
                  </button>
                </div>
              )}

              {/* Mode A: Inline 20-step Vertical Shades Drawer */}
              {isShadesOpen ? (
                <ShadesDrawer
                  hex={col.hex}
                  visionMode={visionMode}
                  hoveredShadeHex={hoveredShadeHex}
                  onHoverShade={setHoveredShadeHex}
                  onSelect={(nextHex) => handleSelectShade(col.id, nextHex)}
                  onClose={() => {
                    setShadesColId(null);
                    setHoveredShadeHex(null);
                  }}
                />
              ) : (
                <>
                  {/* Center Vertical Action Stack (matching Coolors screenshot 1) */}
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-14">
                    <div
                      className={cn(
                        "flex flex-col items-center gap-0.5 transition-opacity duration-150",
                        isHovered || isDragging
                          ? "pointer-events-auto opacity-100"
                          : "pointer-events-none opacity-0",
                      )}
                    >
                      <ColumnActionButton
                        label={
                          colors.length <= MIN_COLUMNS
                            ? "Min 2 colors"
                            : "Remove color"
                        }
                        hoverBg={hoverBg}
                        disabled={colors.length <= MIN_COLUMNS}
                        onClick={() => handleRemoveColor(col.id)}
                      >
                        <X className="size-4" />
                      </ColumnActionButton>

                      <ColumnActionButton
                        label="Check contrast"
                        hoverBg={hoverBg}
                        onClick={() => {
                          setToolbarPopover(null);
                          setOverlay({ type: "contrast", colorId: col.id });
                        }}
                      >
                        <Contrast className="size-4" />
                      </ColumnActionButton>

                      <ColumnActionButton
                        label="View shades"
                        hoverBg={hoverBg}
                        onClick={() => setShadesColId(col.id)}
                      >
                        <Rows3 className="size-4" />
                      </ColumnActionButton>

                      <ColumnActionButton
                        label={col.liked ? "Saved color" : "Save color"}
                        hoverBg={hoverBg}
                        onClick={() => handleToggleLike(col.id)}
                      >
                        <Heart
                          className={cn(
                            "size-4",
                            col.liked && "fill-current",
                          )}
                        />
                      </ColumnActionButton>

                      <ColumnActionButton
                        label="Drag"
                        hoverBg={hoverBg}
                        className="cursor-grab active:cursor-grabbing"
                        onPointerDown={(e) => handleDragStart(e, col.id)}
                      >
                        <MoveHorizontal className="size-4" />
                      </ColumnActionButton>

                      <ColumnActionButton
                        label="Copy HEX"
                        hoverBg={hoverBg}
                        onClick={() =>
                          handleCopyText(
                            col.hex,
                            `Color ${col.hex} copied to the clipboard!`,
                          )
                        }
                      >
                        <Copy className="size-4" />
                      </ColumnActionButton>

                      <ColumnActionButton
                        label="Color info"
                        hoverBg={hoverBg}
                        onClick={() => {
                          setToolbarPopover(null);
                          setOverlay({ type: "info", colorId: col.id });
                        }}
                      >
                        <Info className="size-4" />
                      </ColumnActionButton>

                      <ColumnActionButton
                        label={col.locked ? "Unlock" : "Lock"}
                        hoverBg={hoverBg}
                        onClick={() => handleToggleLock(col.id)}
                      >
                        {col.locked ? (
                          <Lock className="size-4" />
                        ) : (
                          <LockOpen className="size-4" />
                        )}
                      </ColumnActionButton>
                    </div>

                    {/* Persistent Lock badge when column is locked and not hovered */}
                    {col.locked && !isHovered && !isDragging && (
                      <button
                        type="button"
                        aria-label="Unlock color"
                        onClick={() => handleToggleLock(col.id)}
                        className={cn(
                          "pointer-events-auto absolute bottom-[92px] inline-flex size-8 cursor-pointer items-center justify-center rounded-lg transition-colors",
                          hoverBg,
                        )}
                      >
                        <Lock className="size-4" />
                      </button>
                    )}
                  </div>

                  {/* Bottom HEX + Color Name */}
                  <div className="relative z-10 flex flex-col items-center px-1.5 pb-6 text-center">
                    {editingColId === col.id ? (
                      <input
                        type="text"
                        maxLength={7}
                        value={editDraft}
                        autoFocus
                        aria-label="Edit HEX color"
                        onChange={(e) => setEditDraft(e.target.value.toUpperCase())}
                        onBlur={() => commitHexEdit(col.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") commitHexEdit(col.id);
                          if (e.key === "Escape") setEditingColId(null);
                        }}
                        style={{
                          color: fg,
                          borderColor: fgMuted,
                        }}
                        className={cn(
                          "w-[86px] rounded-md border bg-transparent px-1 py-0.5 text-center font-bold tracking-tight uppercase outline-none",
                          hexSizeClass,
                        )}
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => startHexEdit(col)}
                        title="Click to edit HEX"
                        className={cn(
                          "cursor-pointer rounded-md px-1.5 py-0.5 font-bold tracking-tight uppercase transition-colors",
                          hexSizeClass,
                          hoverBg,
                        )}
                      >
                        {col.hex.replace("#", "")}
                      </button>
                    )}
                    <span
                      style={{ color: fgMuted }}
                      className={cn(
                        "mt-1 max-w-full truncate font-medium",
                        nameSizeClass,
                      )}
                      title={colorName}
                    >
                      {colorName}
                    </span>
                  </div>
                </>
              )}
            </motion.div>
          );
        })}

        {/* Contained Modals (Export / Quick View / Color Info / Contrast) */}
        <AnimatePresence>
          {overlay && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14 }}
              onClick={() => setOverlay(null)}
              className="absolute inset-0 z-40 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 8 }}
                transition={{ duration: 0.16 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[420px] overflow-hidden rounded-2xl border border-neutral-200 bg-white text-neutral-900 shadow-2xl dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
              >
                {/* Export Overlay */}
                {overlay.type === "export" && (
                  <>
                    <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3 dark:border-neutral-800">
                      <span className="text-sm font-semibold">
                        Export Palette
                      </span>
                      <button
                        type="button"
                        aria-label="Close export panel"
                        onClick={() => setOverlay(null)}
                        className="cursor-pointer rounded-md p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800"
                      >
                        <X className="size-4" />
                      </button>
                    </div>
                    <div className="space-y-3 p-4">
                      {/* Swatch Strip Preview */}
                      <div className="flex h-9 overflow-hidden rounded-lg border border-black/10">
                        {colors.map((c) => (
                          <div
                            key={c.id}
                            style={{ backgroundColor: c.hex }}
                            className="flex-1"
                            title={`${getColorName(c.hex)} (${c.hex})`}
                          />
                        ))}
                      </div>
                      {/* Format Tabs */}
                      <div className="flex gap-1 rounded-lg bg-neutral-100 p-1 dark:bg-neutral-800">
                        {(
                          [
                            ["css", "CSS"],
                            ["tailwind", "Tailwind"],
                            ["hex", "HEX"],
                            ["json", "JSON"],
                          ] as const
                        ).map(([fmt, label]) => (
                          <button
                            key={fmt}
                            type="button"
                            onClick={() => setExportFormat(fmt)}
                            className={cn(
                              "flex-1 cursor-pointer rounded-md py-1 text-xs font-medium transition-colors",
                              exportFormat === fmt
                                ? "bg-white text-neutral-900 shadow-xs dark:bg-neutral-950 dark:text-white"
                                : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400",
                            )}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                      <pre className="max-h-40 overflow-auto rounded-lg bg-neutral-950 p-3 font-mono text-[11px] leading-relaxed text-neutral-100">
                        {exportSnippet}
                      </pre>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(
                            exportSnippet,
                            "Export code copied to the clipboard!",
                          )
                        }
                        className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-neutral-900 py-2 text-xs font-medium text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-900"
                      >
                        <Copy className="size-3.5" />
                        Copy {exportFormat.toUpperCase()}
                      </button>
                    </div>
                  </>
                )}

                {/* Quick View Overlay */}
                {overlay.type === "view" && (
                  <>
                    <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3 dark:border-neutral-800">
                      <span className="text-sm font-semibold">Quick View</span>
                      <button
                        type="button"
                        aria-label="Close quick view"
                        onClick={() => setOverlay(null)}
                        className="cursor-pointer rounded-md p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800"
                      >
                        <X className="size-4" />
                      </button>
                    </div>
                    <div className="max-h-[300px] divide-y divide-neutral-100 overflow-y-auto p-3 dark:divide-neutral-800">
                      {colors.map((c) => {
                        const fmt = getColorFormats(c.hex);
                        return (
                          <div
                            key={c.id}
                            className="flex items-center gap-3 py-2 first:pt-0 last:pb-0"
                          >
                            <div
                              style={{ backgroundColor: c.hex }}
                              className="size-9 shrink-0 rounded-lg border border-black/10"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold">
                                  {fmt.hex}
                                </span>
                                <span className="truncate text-[11px] text-neutral-500">
                                  {getColorName(c.hex)}
                                </span>
                              </div>
                              <div className="truncate font-mono text-[10.5px] text-neutral-400">
                                RGB {fmt.rgb} · HSL {fmt.hsl}
                              </div>
                            </div>
                            <button
                              type="button"
                              aria-label={`Copy ${fmt.hex}`}
                              onClick={() =>
                                handleCopyText(
                                  fmt.hex,
                                  `Color ${fmt.hex} copied to the clipboard!`,
                                )
                              }
                              className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800"
                            >
                              <Copy className="size-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* Color Info Overlay */}
                {overlay.type === "info" && activeInfoColor && (() => {
                  const fmt = getColorFormats(activeInfoColor.hex);
                  const light = isLightColor(activeInfoColor.hex);
                  const rows: [string, string][] = [
                    ["HEX", fmt.hex],
                    ["RGB", fmt.rgb],
                    ["HSL", fmt.hsl],
                    ["HSB", fmt.hsb],
                    ["CMYK", fmt.cmyk],
                    ["OKLCH", fmt.oklch],
                  ];
                  return (
                    <>
                      <div
                        style={{
                          backgroundColor: activeInfoColor.hex,
                          color: light ? "#111111" : "#FFFFFF",
                        }}
                        className="flex items-center justify-between px-4 py-3.5"
                      >
                        <div>
                          <div className="text-base font-bold tracking-tight">
                            {fmt.hex}
                          </div>
                          <div className="text-xs opacity-75">
                            {getColorName(activeInfoColor.hex)}
                          </div>
                        </div>
                        <button
                          type="button"
                          aria-label="Close color info"
                          onClick={() => setOverlay(null)}
                          className="cursor-pointer rounded-md p-1 opacity-80 hover:opacity-100"
                        >
                          <X className="size-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2 p-4">
                        {rows.map(([label, val]) => (
                          <button
                            key={label}
                            type="button"
                            onClick={() =>
                              handleCopyText(val, `${label} (${val}) copied!`)
                            }
                            className="group flex cursor-pointer flex-col rounded-lg border border-neutral-200 px-2.5 py-2 text-left transition-colors hover:border-neutral-400 hover:bg-neutral-50 dark:border-neutral-800 dark:hover:bg-neutral-800"
                          >
                            <span className="text-[10px] font-semibold tracking-wider text-neutral-400 uppercase">
                              {label}
                            </span>
                            <span className="mt-0.5 truncate font-mono text-xs font-medium">
                              {val}
                            </span>
                          </button>
                        ))}
                      </div>
                    </>
                  );
                })()}

                {/* Contrast Checker Overlay */}
                {overlay.type === "contrast" && activeInfoColor && (() => {
                  const info = getContrastInfo(activeInfoColor.hex);
                  return (
                    <>
                      <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3 dark:border-neutral-800">
                        <div className="flex items-center gap-2">
                          <span
                            style={{ backgroundColor: activeInfoColor.hex }}
                            className="size-4 rounded border border-black/15"
                          />
                          <span className="text-sm font-semibold">
                            Contrast · {activeInfoColor.hex}
                          </span>
                        </div>
                        <button
                          type="button"
                          aria-label="Close contrast checker"
                          onClick={() => setOverlay(null)}
                          className="cursor-pointer rounded-md p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800"
                        >
                          <X className="size-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-3 p-4">
                        <div
                          style={{
                            backgroundColor: activeInfoColor.hex,
                            color: "#FFFFFF",
                          }}
                          className="flex flex-col justify-between rounded-xl p-3.5 shadow-inner"
                        >
                          <div className="text-xs font-semibold opacity-80">
                            White Text
                          </div>
                          <div className="my-2 text-2xl font-bold tracking-tight">
                            {info.onWhite}:1
                          </div>
                          <span className="inline-flex w-fit rounded-full bg-black/25 px-2 py-0.5 text-[10.5px] font-semibold">
                            WCAG {info.onWhiteGrade}
                          </span>
                        </div>
                        <div
                          style={{
                            backgroundColor: activeInfoColor.hex,
                            color: "#111111",
                          }}
                          className="flex flex-col justify-between rounded-xl p-3.5 shadow-inner"
                        >
                          <div className="text-xs font-semibold opacity-75">
                            Black Text
                          </div>
                          <div className="my-2 text-2xl font-bold tracking-tight">
                            {info.onBlack}:1
                          </div>
                          <span className="inline-flex w-fit rounded-full bg-white/40 px-2 py-0.5 text-[10.5px] font-semibold">
                            WCAG {info.onBlackGrade}
                          </span>
                        </div>
                      </div>
                    </>
                  );
                })()}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Coolors Floating Pill Toast */}
        {toast && (
          <div
            role="status"
            className="coolors-palette-generator-toast pointer-events-none absolute bottom-3 left-1/2 z-50 flex items-center gap-1.5 rounded-full bg-neutral-900 px-3.5 py-1.5 text-xs font-medium whitespace-nowrap text-white shadow-lg dark:bg-white dark:text-neutral-900"
          >
            <Check className="size-3.5 text-emerald-400 dark:text-emerald-600" />
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}

interface ColumnActionButtonProps {
  label: string;
  hoverBg: string;
  disabled?: boolean;
  className?: string;
  onClick?: () => void;
  onPointerDown?: (e: ReactPointerEvent<HTMLButtonElement>) => void;
  children: React.ReactNode;
}

function ColumnActionButton({
  label,
  hoverBg,
  disabled,
  className,
  onClick,
  onPointerDown,
  children,
}: ColumnActionButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={label}
      onClick={onClick}
      onPointerDown={onPointerDown}
      className={cn(
        "coolors-palette-generator-action-btn relative inline-flex size-8 cursor-pointer items-center justify-center rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-35",
        hoverBg,
        className,
      )}
    >
      {children}
      {/* Coolors-style dark tooltip above button */}
      <span
        aria-hidden="true"
        className="coolors-palette-generator-tip absolute bottom-full left-1/2 z-30 mb-1.5 rounded-md bg-neutral-900 px-2 py-1 text-[11px] font-medium whitespace-nowrap text-white shadow-md"
      >
        {label}
        <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-neutral-900" />
      </span>
    </button>
  );
}

interface ShadesDrawerProps {
  hex: string;
  visionMode: VisionMode;
  hoveredShadeHex: string | null;
  onHoverShade: (hex: string | null) => void;
  onSelect: (hex: string) => void;
  onClose: () => void;
}

function ShadesDrawer({
  hex,
  visionMode,
  hoveredShadeHex,
  onHoverShade,
  onSelect,
  onClose,
}: ShadesDrawerProps) {
  const { shades, activeIndex } = useMemo(() => generateShades(hex, 20), [hex]);

  return (
    <motion.div
      initial={{ opacity: 0.6 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.14 }}
      className="flex h-full w-full flex-col"
      onMouseLeave={() => onHoverShade(null)}
    >
      {shades.map((shadeHex, idx) => {
        const displayShade = simulateVision(shadeHex, visionMode);
        const light = isLightColor(displayShade);
        const isCurrent = idx === activeIndex;
        const isHovered = hoveredShadeHex === shadeHex;
        return (
          <button
            key={`${idx}-${shadeHex}`}
            type="button"
            aria-label={`Select shade ${shadeHex}`}
            onMouseEnter={() => onHoverShade(shadeHex)}
            onClick={() => (isCurrent ? onClose() : onSelect(shadeHex))}
            style={{
              backgroundColor: displayShade,
              color: light ? "#111111" : "#FFFFFF",
            }}
            className="relative flex flex-1 cursor-pointer items-center justify-center transition-transform focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-white"
          >
            {isHovered ? (
              <span className="text-[11px] font-bold tracking-tight uppercase">
                {shadeHex.replace("#", "")}
              </span>
            ) : isCurrent ? (
              <span
                aria-label="Current shade"
                className="size-1.5 rounded-full bg-current"
              />
            ) : null}
          </button>
        );
      })}
    </motion.div>
  );
}
