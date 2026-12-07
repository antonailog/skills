// 自建仿制：参考 https://hextaui.com/blocks/model-compare，不是原作代码
// 照原站截图与实时交互自建：2–4 列多模型并排对比、窄屏 A/B/C 页签自适应、单输入框多速流式输出、每列独立选模型与参数、
// 底部安静状态行 + 悬停遥测波形、Fastest/Cheapest/Longest 汇总 + 耗时瀑布图、词级 Diff 视图、盲评投票揭晓、卡顿停止与限流重试态。

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Equal,
  EyeOff,
  Link2,
  Loader2,
  MessageSquarePlus,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Square,
  SquarePen,
  ThumbsDown,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  COMPARE_MODELS,
  DEFAULT_PROMPT,
  SLOT_BADGE_CLASS,
  SLOT_LETTERS,
  STARTER_PROMPTS,
  computeWordHighlights,
  formatResponsePlain,
  type CompareModelDef,
  type SlotLetter,
} from "./data";

const VIEW_MODES = [
  { key: "columns", label: "并排对比" },
  { key: "tabs", label: "窄屏页签" },
] as const;
type ViewMode = (typeof VIEW_MODES)[number]["key"];

type ColumnStatus = "idle" | "waiting" | "writing" | "done" | "stalled" | "error";

interface ColumnState {
  slot: SlotLetter;
  modelId: string;
  temperature: number;
  status: ColumnStatus;
  elapsedSec: number;
  ttftSec: number;
  shownChars: number;
  fullText: string;
  tokensOut: number;
  tokensIn: number;
  tokPerSec: number;
  cost: number;
  errorMsg?: string;
  retryInSec?: number;
}

function buildInitialColumns(completed: boolean, prompt: string): ColumnState[] {
  const initialIds = ["nova-3", "atlas-2", "sol-5-mini"];
  const presetStats = [
    { elapsed: 4.6, ttft: 0.7, tokPerSec: 57.5, cost: 0.0024, tokensOut: 264 },
    { elapsed: 6.8, ttft: 1.5, tokPerSec: 46.8, cost: 0.0038, tokensOut: 248 },
    { elapsed: 2.6, ttft: 0.35, tokPerSec: 136, cost: 0.0002, tokensOut: 314 },
  ];
  return initialIds.map((id, idx) => {
    const def = COMPARE_MODELS.find((m) => m.id === id) ?? COMPARE_MODELS[0];
    const text = formatResponsePlain(def, prompt);
    const stat = presetStats[idx];
    return {
      slot: SLOT_LETTERS[idx],
      modelId: def.id,
      temperature: 0.7,
      status: completed ? "done" : "idle",
      elapsedSec: completed ? stat.elapsed : 0,
      ttftSec: stat.ttft,
      shownChars: completed ? text.length : 0,
      fullText: text,
      tokensOut: completed ? stat.tokensOut : 0,
      tokensIn: 48,
      tokPerSec: stat.tokPerSec,
      cost: completed ? stat.cost : 0,
    };
  });
}

function Sparkline({ points }: { points: number[] }) {
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const span = Math.max(max - min, 1);
  const coords = points
    .map((p, i) => {
      const x = (i / Math.max(points.length - 1, 1)) * 96;
      const y = 20 - ((p - min) / span) * 16;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg viewBox="0 0 96 24" className="h-6 w-24 text-neutral-800 dark:text-neutral-200">
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords}
      />
    </svg>
  );
}

export default function Demo() {
  const [viewMode, setViewMode] = useState<ViewMode>("columns");
  const [activeTab, setActiveTab] = useState<SlotLetter>("A");
  const [promptTitle, setPromptTitle] = useState<string>(DEFAULT_PROMPT);
  const [runNumber, setRunNumber] = useState(1);
  const [columns, setColumns] = useState<ColumnState[]>(() =>
    buildInitialColumns(true, DEFAULT_PROMPT),
  );
  const [blind, setBlind] = useState(false);
  const [diffBase, setDiffBase] = useState<SlotLetter | null>(null);
  const [diffMenuOpen, setDiffMenuOpen] = useState(false);
  const [syncScroll, setSyncScroll] = useState(true);
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [vote, setVote] = useState<SlotLetter | "tie" | "bad" | null>(null);
  const [showReason, setShowReason] = useState(false);
  const [reason, setReason] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [openPickerSlot, setOpenPickerSlot] = useState<SlotLetter | null>(null);
  const [openParamsSlot, setOpenParamsSlot] = useState<SlotLetter | null>(null);
  const [hoveredMetricSlot, setHoveredMetricSlot] = useState<SlotLetter | null>(null);

  const scrollRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const syncingRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const isStreaming = columns.some((c) => c.status === "waiting" || c.status === "writing");
  const allFinished =
    columns.length > 0 &&
    columns.every((c) => c.status === "done" || c.status === "error" || c.status === "stalled");
  const answeredCount = columns.filter((c) => c.status === "done").length;

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  // Multi-speed streaming engine
  const startRun = (nextPrompt: string, simulateIssues = false) => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    const trimmed = nextPrompt.trim() || DEFAULT_PROMPT;
    setPromptTitle(trimmed);
    setRunNumber((n) => n + 1);
    setVote(null);
    setShowReason(false);
    setReason("");

    setColumns((prev) =>
      prev.map((col, idx) => {
        const def = COMPARE_MODELS.find((m) => m.id === col.modelId) ?? COMPARE_MODELS[0];
        const fullText = formatResponsePlain(def, trimmed);
        if (simulateIssues && idx === 2) {
          return {
            ...col,
            status: "error",
            elapsedSec: 0.4,
            ttftSec: 0.4,
            shownChars: 0,
            fullText,
            tokensOut: 0,
            tokPerSec: 0,
            cost: 0,
            errorMsg: "429 Rate limit reached on this provider.",
            retryInSec: 12,
          };
        }
        return {
          ...col,
          status: "waiting",
          elapsedSec: 0,
          ttftSec: def.ttftSec,
          shownChars: 0,
          fullText,
          tokensOut: 0,
          tokPerSec: def.tokPerSec,
          cost: 0,
          errorMsg: undefined,
          retryInSec: undefined,
        };
      }),
    );

    const startTime = performance.now();
    timerRef.current = window.setInterval(() => {
      const dt = (performance.now() - startTime) / 1000;
      setColumns((prev) => {
        let anyActive = false;
        const next = prev.map((col, idx) => {
          if (col.status === "error") {
            const left = Math.max(0, 12 - Math.floor(dt));
            if (left > 0) anyActive = true;
            return { ...col, retryInSec: left };
          }
          if (col.status === "done" || col.status === "stalled" || col.status === "idle") {
            return col;
          }
          const def = COMPARE_MODELS.find((m) => m.id === col.modelId) ?? COMPARE_MODELS[0];
          // Simulate stall on column B when requested
          if (simulateIssues && idx === 1 && dt >= 1.6) {
            return {
              ...col,
              status: "stalled" as const,
              elapsedSec: Number(dt.toFixed(1)),
            };
          }
          if (dt < def.ttftSec * 0.65) {
            anyActive = true;
            return {
              ...col,
              status: "waiting" as const,
              elapsedSec: Number(dt.toFixed(1)),
            };
          }
          const writingSec = Math.max(0.05, dt - def.ttftSec * 0.65);
          // Speed up demo slightly (~2.2x) so user sees full completion quickly
          const charsPerSec = def.tokPerSec * 2.6;
          const chars = Math.min(col.fullText.length, Math.floor(writingSec * charsPerSec));
          const done = chars >= col.fullText.length;
          if (!done) anyActive = true;
          const estTokens = Math.max(1, Math.round(chars / 1.45));
          const cost = Number(((estTokens / 1000) * def.costPer1kOut).toFixed(4));
          return {
            ...col,
            status: done ? ("done" as const) : ("writing" as const),
            elapsedSec: Number(dt.toFixed(1)),
            shownChars: chars,
            tokensOut: estTokens,
            tokPerSec: def.tokPerSec,
            cost,
          };
        });
        if (!anyActive && timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        return next;
      });
    }, 80);
  };

  const stopColumn = (slot: SlotLetter) => {
    setColumns((prev) =>
      prev.map((c) =>
        c.slot === slot && (c.status === "waiting" || c.status === "writing" || c.status === "stalled")
          ? { ...c, status: "done" }
          : c,
      ),
    );
  };

  const retryColumn = (slot: SlotLetter) => {
    setColumns((prev) =>
      prev.map((c) => {
        if (c.slot !== slot) return c;
        const def = COMPARE_MODELS.find((m) => m.id === c.modelId) ?? COMPARE_MODELS[0];
        return {
          ...c,
          status: "done",
          elapsedSec: Number((def.ttftSec + 2.4).toFixed(1)),
          shownChars: c.fullText.length,
          tokensOut: Math.round(c.fullText.length / 1.45),
          tokPerSec: def.tokPerSec,
          cost: Number((((c.fullText.length / 1.45) / 1000) * def.costPer1kOut).toFixed(4)),
          errorMsg: undefined,
          retryInSec: undefined,
        };
      }),
    );
  };

  const handleAddColumn = () => {
    if (columns.length >= 4) return;
    const nextSlot = SLOT_LETTERS[columns.length];
    const unused =
      COMPARE_MODELS.find((m) => !columns.some((c) => c.modelId === m.id)) ?? COMPARE_MODELS[3];
    const fullText = formatResponsePlain(unused, promptTitle);
    setColumns((prev) => [
      ...prev,
      {
        slot: nextSlot,
        modelId: unused.id,
        temperature: 0.7,
        status: allFinished ? "done" : "idle",
        elapsedSec: allFinished ? 3.5 : 0,
        ttftSec: unused.ttftSec,
        shownChars: allFinished ? fullText.length : 0,
        fullText,
        tokensOut: allFinished ? Math.round(fullText.length / 1.45) : 0,
        tokensIn: 48,
        tokPerSec: unused.tokPerSec,
        cost: allFinished ? 0.0011 : 0,
      },
    ]);
  };

  const handleRemoveColumn = (slot: SlotLetter) => {
    if (columns.length <= 2) return;
    setColumns((prev) => {
      const remaining = prev.filter((c) => c.slot !== slot);
      return remaining.map((c, idx) => ({ ...c, slot: SLOT_LETTERS[idx] }));
    });
    if (diffBase === slot) setDiffBase(null);
    if (activeTab === slot) setActiveTab("A");
  };

  const handleReset = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setPromptTitle("");
    setVote(null);
    setTimelineOpen(false);
    setColumns((prev) =>
      prev.map((c) => ({
        ...c,
        status: "idle",
        elapsedSec: 0,
        shownChars: 0,
        tokensOut: 0,
        cost: 0,
        errorMsg: undefined,
      })),
    );
  };

  const handleSyncScroll = (sourceSlot: SlotLetter) => {
    if (!syncScroll || syncingRef.current) return;
    const src = scrollRefs.current[sourceSlot];
    if (!src) return;
    const maxScroll = Math.max(1, src.scrollHeight - src.clientHeight);
    const ratio = src.scrollTop / maxScroll;
    syncingRef.current = true;
    for (const col of columns) {
      if (col.slot === sourceSlot) continue;
      const el = scrollRefs.current[col.slot];
      if (!el) continue;
      const targetMax = Math.max(0, el.scrollHeight - el.clientHeight);
      el.scrollTop = ratio * targetMax;
    }
    requestAnimationFrame(() => {
      syncingRef.current = false;
    });
  };

  // Summary metrics
  const summary = useMemo(() => {
    const doneCols = columns.filter((c) => c.status === "done");
    if (doneCols.length === 0) return null;
    const fastest = [...doneCols].sort((a, b) => a.elapsedSec - b.elapsedSec)[0];
    const cheapest = [...doneCols].sort((a, b) => a.cost - b.cost)[0];
    const longest = [...doneCols].sort((a, b) => b.tokensOut - a.tokensOut)[0];
    const ranked = [...doneCols].sort((a, b) => a.elapsedSec - b.elapsedSec);
    const maxTime = Math.max(...doneCols.map((c) => c.elapsedSec), 1);
    return { fastest, cheapest, longest, ranked, maxTime };
  }, [columns]);

  const isRevealed = !blind || vote !== null;
  const baselineText = diffBase
    ? columns.find((c) => c.slot === diffBase)?.fullText ?? ""
    : "";

  const visibleColumns =
    viewMode === "tabs"
      ? columns.filter((c) => c.slot === activeTab)
      : columns;

  return (
    <div className="flex w-full flex-col gap-3">
      {/* Demo top controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VIEW_MODES} value={viewMode} onChange={setViewMode} />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => startRun(promptTitle || DEFAULT_PROMPT, false)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 shadow-2xs transition hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <RotateCcw className="size-3.5" />
            重放流式
          </button>
          <button
            type="button"
            onClick={() => startRun(promptTitle || DEFAULT_PROMPT, true)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-900 shadow-2xs transition hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
          >
            <AlertTriangle className="size-3.5" />
            模拟卡顿/限流
          </button>
        </div>
      </div>

      {/* Main HextaUI Model Compare Frame */}
      <div
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
          if (!allFinished || !promptTitle) return;
          const idx = Number(e.key) - 1;
          if (idx >= 0 && idx < columns.length) {
            setVote(columns[idx].slot);
          } else if (e.key.toLowerCase() === "t") {
            setVote("tie");
          } else if (e.key.toLowerCase() === "x") {
            setVote("bad");
          }
        }}
        className="w-full overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm outline-none dark:border-neutral-800 dark:bg-neutral-950"
      >
        {/* Top Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 px-3 py-2 dark:border-neutral-800">
          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            <div className="flex shrink-0 items-center gap-1">
              {columns.map((c) => (
                <span
                  key={c.slot}
                  className={cn(
                    "inline-flex size-5 items-center justify-center rounded-md text-[10.5px] font-semibold",
                    SLOT_BADGE_CLASS[c.slot],
                  )}
                >
                  {c.slot}
                </span>
              ))}
            </div>
            <span className="truncate text-xs font-medium text-neutral-700 dark:text-neutral-300">
              {promptTitle || `${columns.length} models side by side`}
            </span>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            {/* Segmented Blind / Diff / Sync scroll pill */}
            <div className="relative inline-flex items-center rounded-lg bg-neutral-100 p-0.5 text-[11px] dark:bg-neutral-900">
              <button
                type="button"
                aria-pressed={blind}
                onClick={() => {
                  setBlind((v) => !v);
                  setVote(null);
                }}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 font-medium transition",
                  blind
                    ? "bg-white text-neutral-900 shadow-2xs dark:bg-neutral-800 dark:text-white"
                    : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200",
                )}
              >
                <EyeOff className="size-3" />
                <span>Blind</span>
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setDiffMenuOpen((v) => !v)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 font-medium transition",
                    diffBase
                      ? "bg-white text-neutral-900 shadow-2xs dark:bg-neutral-800 dark:text-white"
                      : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200",
                  )}
                >
                  <ArrowLeftRight className="size-3" />
                  <span>{diffBase ? `Diff vs ${diffBase}` : "Diff"}</span>
                  <ChevronDown className="size-2.5" />
                </button>
                {diffMenuOpen && (
                  <div className="absolute top-full right-0 z-30 mt-1 w-32 rounded-lg border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
                    <button
                      type="button"
                      onClick={() => {
                        setDiffBase(null);
                        setDiffMenuOpen(false);
                      }}
                      className="flex w-full cursor-pointer items-center justify-between rounded px-2 py-1 text-left text-[11px] hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    >
                      <span>Off</span>
                      {diffBase === null && <Check className="size-3" />}
                    </button>
                    {columns.map((c) => (
                      <button
                        key={c.slot}
                        type="button"
                        onClick={() => {
                          setDiffBase(c.slot);
                          setDiffMenuOpen(false);
                        }}
                        className="flex w-full cursor-pointer items-center justify-between rounded px-2 py-1 text-left text-[11px] hover:bg-neutral-100 dark:hover:bg-neutral-800"
                      >
                        <span>Compare vs {c.slot}</span>
                        {diffBase === c.slot && <Check className="size-3" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                aria-pressed={syncScroll}
                onClick={() => setSyncScroll((v) => !v)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 font-medium transition",
                  syncScroll
                    ? "bg-white text-neutral-900 shadow-2xs dark:bg-neutral-800 dark:text-white"
                    : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200",
                )}
              >
                <Link2 className="size-3" />
                <span className="hidden sm:inline">Sync scroll</span>
              </button>
            </div>

            <button
              type="button"
              title="New comparison"
              onClick={handleReset}
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 text-neutral-500 transition hover:bg-neutral-50 hover:text-neutral-900 dark:border-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-900"
            >
              <SquarePen className="size-3.5" />
            </button>

            <button
              type="button"
              disabled={columns.length >= 4}
              onClick={handleAddColumn}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2 py-1 text-[11.5px] font-medium text-neutral-800 transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
            >
              <Plus className="size-3" />
              <span>Add model</span>
            </button>
          </div>
        </div>

        {/* Narrow-mode A/B/C Tab Switcher */}
        {viewMode === "tabs" && (
          <div className="flex gap-1 border-b border-neutral-200 bg-neutral-50/70 p-1.5 dark:border-neutral-800 dark:bg-neutral-900/50">
            {columns.map((c) => (
              <button
                key={c.slot}
                type="button"
                onClick={() => setActiveTab(c.slot)}
                className={cn(
                  "flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition",
                  activeTab === c.slot
                    ? "bg-white shadow-2xs dark:bg-neutral-800"
                    : "text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800/60",
                )}
              >
                <span
                  className={cn(
                    "inline-flex size-5 items-center justify-center rounded-md text-[10.5px] font-semibold",
                    SLOT_BADGE_CLASS[c.slot],
                  )}
                >
                  {c.slot}
                </span>
                {isRevealed && (
                  <span className="truncate text-[11px] text-neutral-700 dark:text-neutral-300">
                    {COMPARE_MODELS.find((m) => m.id === c.modelId)?.name}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        {/* Side-by-side Columns Grid */}
        <div
          className={cn(
            "grid divide-x divide-neutral-200 dark:divide-neutral-800",
            viewMode === "tabs"
              ? "grid-cols-1"
              : columns.length === 2
                ? "grid-cols-2"
                : columns.length === 3
                  ? "grid-cols-3"
                  : "grid-cols-2",
          )}
        >
          {visibleColumns.map((col) => {
            const def = COMPARE_MODELS.find((m) => m.id === col.modelId) ?? COMPARE_MODELS[0];
            const visibleText = col.fullText.slice(0, col.shownChars);
            const isWinner = vote === col.slot;
            const showDiff = diffBase !== null && diffBase !== col.slot && col.status === "done";

            return (
              <div
                key={col.slot}
                className={cn(
                  "flex min-w-0 flex-col",
                  isWinner && "bg-emerald-50/30 dark:bg-emerald-950/15",
                )}
              >
                {/* Column Header */}
                <div className="relative flex items-center justify-between gap-1 border-b border-neutral-200 px-2.5 py-2 dark:border-neutral-800">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span
                      className={cn(
                        "inline-flex size-5 shrink-0 items-center justify-center rounded-md text-[10.5px] font-semibold",
                        SLOT_BADGE_CLASS[col.slot],
                      )}
                    >
                      {col.slot}
                    </span>

                    {isRevealed ? (
                      <button
                        type="button"
                        onClick={() =>
                          setOpenPickerSlot((cur) => (cur === col.slot ? null : col.slot))
                        }
                        className="inline-flex min-w-0 cursor-pointer items-center gap-0.5 rounded px-1 py-0.5 text-xs font-medium text-neutral-900 transition hover:bg-neutral-100 dark:text-neutral-100 dark:hover:bg-neutral-800"
                      >
                        <span className="truncate">{def.name}</span>
                        <ChevronDown className="size-3 shrink-0 text-neutral-400" />
                      </button>
                    ) : (
                      <span className="text-xs font-medium text-neutral-400">Hidden</span>
                    )}

                    {isWinner && (
                      <span className="shrink-0 rounded bg-emerald-100 px-1 py-0.5 text-[9.5px] font-semibold text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200">
                        Picked
                      </span>
                    )}
                  </div>

                  {/* Per-column actions: Stop when streaming, otherwise Params + Remove */}
                  <div className="flex shrink-0 items-center gap-0.5">
                    {col.status === "waiting" || col.status === "writing" ? (
                      <button
                        type="button"
                        aria-label={`Stop ${col.slot}`}
                        onClick={() => stopColumn(col.slot)}
                        className="inline-flex size-5 cursor-pointer items-center justify-center rounded text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                      >
                        <Square className="size-2.5 fill-current" />
                      </button>
                    ) : (
                      <>
                        {isRevealed && (
                          <button
                            type="button"
                            title="Model parameters"
                            onClick={() =>
                              setOpenParamsSlot((cur) => (cur === col.slot ? null : col.slot))
                            }
                            className="inline-flex size-5 cursor-pointer items-center justify-center rounded text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800"
                          >
                            <SlidersHorizontal className="size-3" />
                          </button>
                        )}
                        {columns.length > 2 && (
                          <button
                            type="button"
                            title="Remove column"
                            onClick={() => handleRemoveColumn(col.slot)}
                            className="inline-flex size-5 cursor-pointer items-center justify-center rounded text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800"
                          >
                            <X className="size-3" />
                          </button>
                        )}
                      </>
                    )}
                  </div>

                  {/* Column Model Selector Popover */}
                  {openPickerSlot === col.slot && (
                    <div className="absolute top-full left-2 z-30 mt-1 w-36 rounded-lg border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
                      {COMPARE_MODELS.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            const txt = formatResponsePlain(m, promptTitle || DEFAULT_PROMPT);
                            setColumns((prev) =>
                              prev.map((c) =>
                                c.slot === col.slot
                                  ? {
                                      ...c,
                                      modelId: m.id,
                                      fullText: txt,
                                      shownChars: c.status === "done" ? txt.length : 0,
                                      tokPerSec: m.tokPerSec,
                                    }
                                  : c,
                              ),
                            );
                            setOpenPickerSlot(null);
                          }}
                          className="flex w-full cursor-pointer items-center justify-between rounded px-2 py-1 text-left text-xs hover:bg-neutral-100 dark:hover:bg-neutral-800"
                        >
                          <span>{m.name}</span>
                          {m.id === col.modelId && <Check className="size-3" />}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Column Params Popover */}
                  {openParamsSlot === col.slot && (
                    <div className="absolute top-full right-2 z-30 mt-1 w-40 rounded-lg border border-neutral-200 bg-white p-2.5 shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
                      <div className="flex items-center justify-between text-[11px] font-medium">
                        <span>Temperature</span>
                        <span className="font-mono">{col.temperature.toFixed(1)}</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.1}
                        value={col.temperature}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setColumns((prev) =>
                            prev.map((c) => (c.slot === col.slot ? { ...c, temperature: val } : c)),
                          );
                        }}
                        className="mt-1.5 w-full accent-neutral-900 dark:accent-white"
                      />
                    </div>
                  )}
                </div>

                {/* Column Scrollable Content */}
                <div
                  ref={(el) => {
                    scrollRefs.current[col.slot] = el;
                  }}
                  onScroll={() => handleSyncScroll(col.slot)}
                  className="h-[228px] overflow-y-auto px-2.5 py-2.5 text-[11.5px] leading-relaxed text-neutral-800 dark:text-neutral-200"
                >
                  {col.status === "idle" ? (
                    <div className="flex h-full flex-col items-center justify-center gap-1 text-center text-neutral-400">
                      {!isRevealed ? (
                        <>
                          <EyeOff className="size-4" />
                          <span className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
                            Model {col.slot}
                          </span>
                          <span className="text-[11px]">Hidden until you vote</span>
                        </>
                      ) : (
                        <>
                          <span className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
                            {def.name}
                          </span>
                          <span className="text-[11px]">Ready for your prompt</span>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {/* User message bubble */}
                      <div className="ml-4 rounded-xl bg-neutral-100 px-2.5 py-1.5 text-[11px] text-neutral-700 dark:bg-neutral-900 dark:text-neutral-300">
                        {promptTitle}
                      </div>

                      {col.status === "error" ? (
                        <div className="space-y-2 rounded-xl border border-red-200 bg-red-50/70 p-2.5 text-[11px] text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-200">
                          <div className="font-medium">{col.errorMsg}</div>
                          <div className="text-[10.5px] opacity-80">
                            {col.retryInSec && col.retryInSec > 0
                              ? `Retry available in ${col.retryInSec}s`
                              : "Ready to retry"}
                          </div>
                          <button
                            type="button"
                            onClick={() => retryColumn(col.slot)}
                            className="cursor-pointer rounded-md border border-red-300 bg-white px-2 py-0.5 text-[11px] font-medium text-red-700 hover:bg-red-50 dark:border-red-800 dark:bg-neutral-900 dark:text-red-300"
                          >
                            Retry now
                          </button>
                        </div>
                      ) : (
                        <>
                          {showDiff ? (
                            <p className="whitespace-pre-line">
                              {computeWordHighlights(visibleText, baselineText).map((tok, i) =>
                                tok.unique ? (
                                  <mark
                                    key={i}
                                    className="rounded-[2px] bg-emerald-100 px-0.5 text-emerald-950 dark:bg-emerald-900/50 dark:text-emerald-100"
                                  >
                                    {tok.word}
                                  </mark>
                                ) : (
                                  <span key={i}>{tok.word}</span>
                                ),
                              )}
                            </p>
                          ) : (
                            <div className="space-y-1">
                              {visibleText.split("\n").map((line, idx, arr) => {
                                const isHeading =
                                  line.length > 0 &&
                                  line.length < 36 &&
                                  !line.startsWith("•") &&
                                  !line.endsWith(".") &&
                                  !line.endsWith("!") &&
                                  idx > 0;
                                const isLast = idx === arr.length - 1;
                                if (!line.trim()) return <div key={idx} className="h-1" />;
                                return (
                                  <div
                                    key={idx}
                                    className={
                                      isHeading
                                        ? "pt-1 font-semibold text-neutral-900 dark:text-neutral-100"
                                        : undefined
                                    }
                                  >
                                    {line}
                                    {isLast && (col.status === "waiting" || col.status === "writing") && (
                                      <span className="ml-0.5 inline-block h-3 w-1.5 animate-pulse rounded-[1px] bg-neutral-500 align-middle" />
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {col.status === "stalled" && (
                            <div className="space-y-1.5 rounded-lg border border-amber-300/80 bg-amber-50 p-2 text-[11px] text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
                              <div className="font-medium">No new tokens — stream stalled</div>
                              <div className="flex gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => stopColumn(col.slot)}
                                  className="cursor-pointer rounded border border-amber-300 bg-white px-2 py-0.5 text-[10.5px] font-medium dark:border-amber-700 dark:bg-neutral-900"
                                >
                                  Stop
                                </button>
                                <button
                                  type="button"
                                  onClick={() => retryColumn(col.slot)}
                                  className="cursor-pointer rounded bg-amber-900 px-2 py-0.5 text-[10.5px] font-medium text-white dark:bg-amber-500 dark:text-neutral-950"
                                >
                                  Retry
                                </button>
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>

                {/* Quiet Footer Telemetry Row */}
                <div
                  onMouseEnter={() => col.status === "done" && setHoveredMetricSlot(col.slot)}
                  onMouseLeave={() => setHoveredMetricSlot((cur) => (cur === col.slot ? null : cur))}
                  className="relative flex min-h-[28px] items-center gap-1 border-t border-neutral-100 px-2.5 py-1 text-[10.5px] text-neutral-500 tabular-nums dark:border-neutral-900 dark:text-neutral-400"
                >
                  {col.status === "waiting" || col.status === "writing" ? (
                    <>
                      <Loader2 className="size-3 animate-spin text-neutral-400" />
                      <span className="truncate">
                        Writing {col.elapsedSec.toFixed(1)}s · {col.tokPerSec} tok/s
                        {isRevealed ? ` · ~$${col.cost.toFixed(4)}` : ""}
                      </span>
                    </>
                  ) : col.status === "done" ? (
                    <>
                      <Check className="size-3 shrink-0 text-neutral-500" />
                      <span className="truncate">
                        {col.elapsedSec.toFixed(1)}s · {col.tokPerSec} tok/s
                        {isRevealed ? ` · $${col.cost.toFixed(4)}` : ""}
                      </span>
                    </>
                  ) : col.status === "stalled" ? (
                    <span className="text-amber-600 dark:text-amber-400">Stalled at {col.elapsedSec.toFixed(1)}s</span>
                  ) : col.status === "error" ? (
                    <span className="text-red-500">Rate limited</span>
                  ) : (
                    <span className="text-neutral-300 dark:text-neutral-700">—</span>
                  )}

                  {/* Hover Telemetry Popover */}
                  {hoveredMetricSlot === col.slot && col.status === "done" && (
                    <div className="absolute bottom-full left-2 z-30 mb-1.5 w-48 rounded-xl border border-neutral-200 bg-white p-2.5 text-[11px] text-neutral-700 shadow-lg dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
                      <div className="mb-1 flex items-center justify-between font-medium">
                        <span>{isRevealed ? def.name : `Model ${col.slot}`}</span>
                        <span className="text-[10px] text-neutral-400">TTFT {col.ttftSec}s</span>
                      </div>
                      <Sparkline points={def.sparkline} />
                      <div className="mt-1.5 flex items-center justify-between text-[10.5px] text-neutral-500">
                        <span>{col.tokensIn} in · {col.tokensOut} out</span>
                        {isRevealed && <span>${col.cost.toFixed(4)}</span>}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Run Summary & Collapsible Timeline Waterfall */}
        {promptTitle && (
          <div className="border-t border-neutral-200 bg-neutral-50/40 px-3 py-2 dark:border-neutral-800 dark:bg-neutral-900/30">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-neutral-600 dark:text-neutral-400">
                <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                  Run {runNumber}
                </span>
                {isStreaming ? (
                  <span>
                    {answeredCount} of {columns.length} answered
                  </span>
                ) : summary ? (
                  <>
                    <span>
                      Fastest{" "}
                      <strong className="text-neutral-900 dark:text-neutral-100">
                        {summary.fastest.slot}
                      </strong>{" "}
                      {summary.fastest.elapsedSec.toFixed(1)}s
                    </span>
                    {isRevealed && (
                      <span>
                        Cheapest{" "}
                        <strong className="text-neutral-900 dark:text-neutral-100">
                          {summary.cheapest.slot}
                        </strong>{" "}
                        ${summary.cheapest.cost.toFixed(4)}
                      </span>
                    )}
                    <span>
                      Longest{" "}
                      <strong className="text-neutral-900 dark:text-neutral-100">
                        {summary.longest.slot}
                      </strong>{" "}
                      {summary.longest.tokensOut} tokens
                    </span>
                  </>
                ) : null}
              </div>

              <button
                type="button"
                onClick={() => setTimelineOpen((v) => !v)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium transition",
                  timelineOpen
                    ? "bg-neutral-200/80 text-neutral-900 dark:bg-neutral-800 dark:text-white"
                    : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800",
                )}
              >
                <span>Timeline</span>
                {timelineOpen ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
              </button>
            </div>

            {/* Expandable Waterfall */}
            <AnimatePresence initial={false}>
              {timelineOpen && summary && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  className="overflow-hidden"
                >
                  <div className="mt-2.5 space-y-2 border-t border-neutral-200/70 pt-2.5 dark:border-neutral-800">
                    {columns.map((c) => {
                      const def = COMPARE_MODELS.find((m) => m.id === c.modelId) ?? COMPARE_MODELS[0];
                      const rankIdx = summary.ranked.findIndex((r) => r.slot === c.slot);
                      const rankLabel =
                        rankIdx === 0 ? "1st" : rankIdx === 1 ? "2nd" : rankIdx === 2 ? "3rd" : rankIdx === 3 ? "4th" : "—";
                      const ttftPct = Math.min(35, (c.ttftSec / summary.maxTime) * 100);
                      const writePct = Math.max(
                        6,
                        Math.min(100 - ttftPct, ((c.elapsedSec - c.ttftSec) / summary.maxTime) * 100),
                      );
                      return (
                        <div key={c.slot} className="flex items-center gap-2 text-[11px]">
                          <span
                            className={cn(
                              "inline-flex size-5 shrink-0 items-center justify-center rounded-md text-[10px] font-semibold",
                              SLOT_BADGE_CLASS[c.slot],
                            )}
                          >
                            {c.slot}
                          </span>
                          <span className="w-20 shrink-0 truncate font-medium text-neutral-800 dark:text-neutral-200">
                            {isRevealed ? def.name : `Model ${c.slot}`}
                          </span>
                          <div className="flex h-2 flex-1 items-center gap-0.5 overflow-hidden rounded-full bg-neutral-200/70 dark:bg-neutral-800">
                            <span
                              className="h-full rounded-full bg-neutral-400/70 dark:bg-neutral-600"
                              style={{ width: `${ttftPct}%` }}
                            />
                            <span
                              className="h-full rounded-full bg-neutral-900 dark:bg-neutral-200"
                              style={{ width: `${writePct}%` }}
                            />
                          </div>
                          <span className="w-16 shrink-0 text-right font-mono text-[10.5px] text-neutral-600 tabular-nums dark:text-neutral-400">
                            {c.elapsedSec.toFixed(1)}s{" "}
                            <span className="text-neutral-400">{rankLabel}</span>
                          </span>
                        </div>
                      );
                    })}
                    <div className="flex items-center gap-4 pt-1 text-[10.5px] text-neutral-500">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-1.5 w-3 rounded-full bg-neutral-400/70 dark:bg-neutral-600" />
                        Waiting for the first token
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-1.5 w-3 rounded-full bg-neutral-900 dark:bg-neutral-200" />
                        Writing
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Voting / Blind Eval Row */}
            {allFinished && (
              <div className="mt-2.5 border-t border-neutral-200/70 pt-2.5 dark:border-neutral-800">
                <div className="mb-1.5 flex items-center justify-between text-[11px]">
                  <span className="font-medium text-neutral-800 dark:text-neutral-200">
                    {vote
                      ? vote === "tie"
                        ? "Voted: Tie"
                        : vote === "bad"
                          ? "Voted: All bad"
                          : `Voted: ${vote} (${COMPARE_MODELS.find((m) => m.id === columns.find((c) => c.slot === vote)?.modelId)?.name ?? ""})`
                      : "Which answer is better?"}
                  </span>
                  <span className="hidden items-center gap-1 text-[10px] text-neutral-400 sm:inline-flex">
                    <kbd className="rounded border border-neutral-200 px-1 py-0.2 dark:border-neutral-700">1</kbd>
                    –
                    <kbd className="rounded border border-neutral-200 px-1 py-0.2 dark:border-neutral-700">{columns.length}</kbd>
                    pick
                    <kbd className="ml-1 rounded border border-neutral-200 px-1 py-0.2 dark:border-neutral-700">T</kbd>
                    tie
                    <kbd className="ml-1 rounded border border-neutral-200 px-1 py-0.2 dark:border-neutral-700">X</kbd>
                    all bad
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="inline-flex flex-wrap items-center gap-1 rounded-full bg-neutral-100 p-1 dark:bg-neutral-900">
                    {columns.map((c) => (
                      <button
                        key={c.slot}
                        type="button"
                        onClick={() => setVote(c.slot)}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium transition",
                          vote === c.slot
                            ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                            : "text-neutral-700 hover:bg-white dark:text-neutral-300 dark:hover:bg-neutral-800",
                        )}
                      >
                        <span
                          className={cn(
                            "inline-flex size-4 items-center justify-center rounded text-[9.5px] font-bold",
                            vote === c.slot ? "bg-white/20 text-current" : SLOT_BADGE_CLASS[c.slot],
                          )}
                        >
                          {c.slot}
                        </span>
                        <span>is better</span>
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setVote("tie")}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-[11px] transition",
                      vote === "tie"
                        ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                        : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800",
                    )}
                  >
                    <Equal className="size-3" />
                    Tie
                  </button>

                  <button
                    type="button"
                    onClick={() => setVote("bad")}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-[11px] transition",
                      vote === "bad"
                        ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                        : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800",
                    )}
                  >
                    <ThumbsDown className="size-3" />
                    All bad
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowReason((v) => !v)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-[11px] text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800"
                  >
                    <MessageSquarePlus className="size-3" />
                    Add a reason
                  </button>
                </div>

                {showReason && (
                  <div className="mt-2 flex items-center gap-1.5">
                    <input
                      type="text"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Why did you prefer this answer?"
                      className="flex-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs outline-none focus:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900"
                    />
                    <button
                      type="button"
                      onClick={() => setShowReason(false)}
                      className="cursor-pointer rounded-lg bg-neutral-900 px-2.5 py-1 text-xs font-medium text-white dark:bg-white dark:text-neutral-900"
                    >
                      Save
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Bottom Composer */}
        <div className="border-t border-neutral-200 bg-white px-3 py-2.5 dark:border-neutral-800 dark:bg-neutral-950">
          {!promptTitle && (
            <div className="mb-2 flex flex-wrap justify-center gap-1.5">
              {STARTER_PROMPTS.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => startRun(sp, false)}
                  className="cursor-pointer rounded-full border border-neutral-200 bg-white px-2.5 py-1 text-[11px] font-medium text-neutral-700 transition hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
                >
                  {sp}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50/70 py-1 pr-1.5 pl-3.5 dark:border-neutral-800 dark:bg-neutral-900">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && inputValue.trim()) {
                  e.preventDefault();
                  startRun(inputValue, false);
                  setInputValue("");
                }
              }}
              placeholder={
                promptTitle
                  ? `Follow up with all ${columns.length} models`
                  : `Ask ${columns.length} models at once`
              }
              className="min-w-0 flex-1 bg-transparent text-xs text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-neutral-100"
            />
            <button
              type="button"
              aria-label="Send to all models"
              onClick={() => {
                startRun(inputValue || DEFAULT_PROMPT, false);
                setInputValue("");
              }}
              className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-neutral-200 text-neutral-700 transition hover:bg-neutral-900 hover:text-white dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-white dark:hover:text-neutral-900"
            >
              <ArrowUp className="size-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
