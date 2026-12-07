// 自建仿制：参考 https://openrouter.ai/chat，不是原作代码
// 照原站截图与实时交互自建：顶栏 Add Model（⌘J）触发可搜索与筛选的模型弹层、模型胶囊增删、4 组预设模型包、
// Side by side / List 视图切换、工具与设置小弹层、4 张快捷测试题卡片，以及多模型并排流式回答。

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUp,
  Check,
  ChevronDown,
  Copy,
  Ghost,
  ListFilter,
  MessageCircle,
  Mic,
  Plus,
  RefreshCw,
  Search,
  Settings,
  TrendingUp,
  BarChart2,
  Wrench,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  OR_MODELS,
  PRESET_PACKS,
  PROMPT_CARDS,
  TOTAL_CATALOG_COUNT,
  type ORModel,
} from "./data";
import { ORProviderIcon, type ORProvider } from "./icons";

const VARIANTS = [
  { key: "picker", label: "房间与加模型" },
  { key: "compare", label: "并排回答" },
] as const;
type Variant = (typeof VARIANTS)[number]["key"];

type LayoutMode = "side-by-side" | "list";

interface RoomReply {
  modelId: string;
  text: string;
  fullText: string;
  streaming: boolean;
  latencyMs: number;
}

const PROVIDER_FILTERS: { id: "all" | "free" | ORProvider; label: string }[] = [
  { id: "all", label: "All" },
  { id: "free", label: "Free" },
  { id: "openai", label: "OpenAI" },
  { id: "google", label: "Google" },
  { id: "anthropic", label: "Anthropic" },
  { id: "xai", label: "xAI" },
  { id: "mistral", label: "Mistral" },
];

/** Render lightweight inline **bold**, *italic*, and `code` spans */
function RichInlineText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={i} className="font-semibold text-neutral-900 dark:text-neutral-100">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith("`") && part.endsWith("`")) {
          return (
            <code
              key={i}
              className="rounded bg-neutral-200/70 px-1 py-0.2 font-mono text-[10.5px] text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith("*") && part.endsWith("*")) {
          return (
            <em key={i} className="italic text-neutral-500 dark:text-neutral-400">
              {part.slice(1, -1)}
            </em>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("picker");
  const [selectedIds, setSelectedIds] = useState<string[]>([
    "gpt-6.2-sol",
    "gemini-4-neon",
    "inkling-2-mini",
  ]);
  const [pickerOpen, setPickerOpen] = useState(true);
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [providerFilter, setProviderFilter] = useState<"all" | "free" | ORProvider>("all");
  const [quickTab, setQuickTab] = useState<"trending" | "popular">("trending");
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("side-by-side");
  const [layoutMenuOpen, setLayoutMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [ghostMode, setGhostMode] = useState(false);
  const [toolsEnabled, setToolsEnabled] = useState(true);
  const [temperature, setTemperature] = useState(0.7);
  const [input, setInput] = useState("");
  const [activePrompt, setActivePrompt] = useState<string | null>(null);
  const [replies, setReplies] = useState<RoomReply[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const selectedModels = useMemo(
    () =>
      selectedIds
        .map((id) => OR_MODELS.find((m) => m.id === id))
        .filter((m): m is ORModel => Boolean(m)),
    [selectedIds],
  );

  const filteredModels = useMemo(() => {
    const q = search.trim().toLowerCase();
    return OR_MODELS.filter((m) => {
      if (providerFilter === "free" && !m.free) return false;
      if (providerFilter !== "all" && providerFilter !== "free" && m.provider !== providerFilter) {
        return false;
      }
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.providerName.toLowerCase().includes(q) ||
        m.group.toLowerCase().includes(q)
      );
    });
  }, [search, providerFilter]);

  const quickPills = useMemo(
    () => OR_MODELS.filter((m) => (quickTab === "trending" ? m.trending : m.popular)).slice(0, 5),
    [quickTab],
  );

  const runPrompt = (promptText: string, modelIdsOverride?: string[]) => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    const ids = modelIdsOverride ?? (selectedIds.length > 0 ? selectedIds : ["gpt-6.2-sol", "gemini-4-neon"]);
    if (selectedIds.length === 0) setSelectedIds(ids);

    setPickerOpen(false);
    setActivePrompt(promptText);

    const matchedKey =
      PROMPT_CARDS.find(
        (c) =>
          promptText.toLowerCase().includes(c.title.toLowerCase()) ||
          c.title.toLowerCase().includes(promptText.toLowerCase()),
      )?.title ?? null;

    const initial: RoomReply[] = ids.map((id) => {
      const m = OR_MODELS.find((x) => x.id === id) ?? OR_MODELS[0];
      const fullText = matchedKey
        ? m.answers[matchedKey]
        : `**${m.name}**: Here is a concise response to “${promptText}”. Comparing perspectives side by side helps highlight accuracy, tone, and latency differences.`;
      return {
        modelId: id,
        text: "",
        fullText,
        streaming: true,
        latencyMs: m.speedMs,
      };
    });
    setReplies(initial);

    const startedAt = performance.now();
    timerRef.current = window.setInterval(() => {
      const elapsed = performance.now() - startedAt;
      setReplies((prev) => {
        let stillGoing = false;
        const next = prev.map((r) => {
          if (!r.streaming) return r;
          const progress = Math.min(1, elapsed / r.latencyMs);
          const chars = Math.max(1, Math.floor(r.fullText.length * progress));
          const done = progress >= 1;
          if (!done) stillGoing = true;
          return {
            ...r,
            text: r.fullText.slice(0, chars),
            streaming: !done,
          };
        });
        if (!stillGoing && timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        return next;
      });
    }, 45);
  };

  const handleVariantChange = (next: Variant) => {
    setVariant(next);
    if (next === "compare") {
      const ids = selectedIds.length >= 2 ? selectedIds.slice(0, 3) : ["gpt-6.2-sol", "gemini-4-neon", "inkling-2-mini"];
      setSelectedIds(ids);
      setPickerOpen(false);
      setActivePrompt("9.9 vs 9.11 — Which one is larger?");
      setReplies(
        ids.map((id) => {
          const m = OR_MODELS.find((x) => x.id === id) ?? OR_MODELS[0];
          const txt = m.answers["9.9 vs 9.11"];
          return {
            modelId: id,
            text: txt,
            fullText: txt,
            streaming: false,
            latencyMs: m.speedMs,
          };
        }),
      );
    } else {
      setActivePrompt(null);
      setReplies([]);
      setPickerOpen(true);
    }
  };

  const toggleModelInRoom = (id: string) => {
    setSelectedIds((prev) => {
      const exists = prev.includes(id);
      if (exists) {
        return prev.filter((x) => x !== id);
      }
      return [...prev, id];
    });
    // Also add/remove from active replies if already chatting
    setReplies((prev) => {
      if (!activePrompt) return prev;
      if (prev.some((r) => r.modelId === id)) {
        return prev.filter((r) => r.modelId !== id);
      }
      const m = OR_MODELS.find((x) => x.id === id);
      if (!m) return prev;
      const txt = m.answers["9.9 vs 9.11"];
      return [
        ...prev,
        { modelId: id, text: txt, fullText: txt, streaming: false, latencyMs: m.speedMs },
      ];
    });
  };

  const loadPresetPack = (packId: string) => {
    const pack = PRESET_PACKS.find((p) => p.id === packId);
    if (!pack) return;
    setSelectedIds(pack.modelIds);
    setPickerOpen(false);
  };

  const displayedCount =
    search.trim() || providerFilter !== "all" ? filteredModels.length : TOTAL_CATALOG_COUNT;

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={handleVariantChange} />

      {/* OpenRouter Chat Playground Shell */}
      <div className="relative flex w-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
        {/* Top Bar: Add Model + Selected Model Chips + Layout Selector */}
        <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200/90 px-3 py-2 dark:border-neutral-800">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
            {/* Add Model / + Button */}
            <button
              type="button"
              aria-expanded={pickerOpen}
              onClick={() => {
                setPickerOpen((v) => !v);
                setLayoutMenuOpen(false);
                setSettingsOpen(false);
              }}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-1 text-xs font-medium transition",
                pickerOpen
                  ? "border-violet-300 bg-violet-50/70 text-violet-700 dark:border-violet-700 dark:bg-violet-950/50 dark:text-violet-300"
                  : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200",
              )}
            >
              {selectedModels.length === 0 ? (
                <span className="text-violet-600 dark:text-violet-400">Add Model</span>
              ) : (
                <Plus className="size-3.5" />
              )}
              <span className="inline-flex items-center gap-0.5 text-[10px] text-neutral-400">
                <kbd className="rounded border border-neutral-200 bg-neutral-50 px-1 font-sans dark:border-neutral-700 dark:bg-neutral-800">
                  ⌘
                </kbd>
                <kbd className="rounded border border-neutral-200 bg-neutral-50 px-1 font-sans dark:border-neutral-700 dark:bg-neutral-800">
                  J
                </kbd>
              </span>
            </button>

            {/* Added Model Chips */}
            {selectedModels.map((m) => (
              <span
                key={m.id}
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white py-0.5 pr-1.5 pl-1.5 text-xs font-medium text-neutral-800 shadow-2xs dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
              >
                <ORProviderIcon provider={m.provider} size="xs" />
                <span className="max-w-[110px] truncate">{m.name}</span>
                <button
                  type="button"
                  aria-label={`Remove ${m.name}`}
                  onClick={() => toggleModelInRoom(m.id)}
                  className="cursor-pointer rounded p-0.5 text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
          </div>

          {/* Right Controls: Side by side / List + Ghost + Settings */}
          <div className="relative flex shrink-0 items-center gap-1">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setLayoutMenuOpen((v) => !v);
                  setSettingsOpen(false);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
              >
                <span>{layoutMode === "side-by-side" ? "Side by side" : "List"}</span>
                <ChevronDown className="size-3 text-neutral-400" />
              </button>
              {layoutMenuOpen && (
                <div className="absolute top-full right-0 z-30 mt-1 w-32 rounded-xl border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
                  {(
                    [
                      { key: "side-by-side", label: "Side by side" },
                      { key: "list", label: "List" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => {
                        setLayoutMode(opt.key);
                        setLayoutMenuOpen(false);
                      }}
                      className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    >
                      <span>{opt.label}</span>
                      {layoutMode === opt.key && <Check className="size-3.5 text-violet-600" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              title="Toggle incognito room"
              aria-pressed={ghostMode}
              onClick={() => setGhostMode((v) => !v)}
              className={cn(
                "inline-flex size-7 cursor-pointer items-center justify-center rounded-lg transition",
                ghostMode
                  ? "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300"
                  : "text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800",
              )}
            >
              <Ghost className="size-3.5" />
            </button>

            <button
              type="button"
              title="Room parameters"
              onClick={() => {
                setSettingsOpen((v) => !v);
                setLayoutMenuOpen(false);
              }}
              className={cn(
                "inline-flex size-7 cursor-pointer items-center justify-center rounded-lg transition",
                settingsOpen
                  ? "bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-white"
                  : "text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800",
              )}
            >
              <Settings className="size-3.5" />
            </button>

            {settingsOpen && (
              <div className="absolute top-full right-0 z-30 mt-1 w-48 rounded-xl border border-neutral-200 bg-white p-3 shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span>Temperature</span>
                  <span className="font-mono text-[11px]">{temperature.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1.5}
                  step={0.1}
                  value={temperature}
                  onChange={(e) => setTemperature(Number(e.target.value))}
                  className="mt-1.5 w-full accent-violet-600"
                />
                <p className="mt-1.5 text-[10.5px] text-neutral-400">
                  Applies to all {selectedIds.length} models in this room.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Main Workspace Stage (contains Add Model Popover + Room Content) */}
        <div className="relative min-h-[340px] flex-1 bg-white px-3.5 py-3.5 dark:bg-neutral-950">
          {/* Add Model Popover (non-modal, absolute inside stage) */}
          <AnimatePresence initial={false}>
            {pickerOpen && (
              <motion.div
                initial={{ opacity: 0, y: -4, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.99 }}
                transition={{ duration: 0.14 }}
                className="absolute top-2 left-3 z-20 w-[min(365px,calc(100%-24px))] overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-[0_14px_38px_rgba(0,0,0,0.12)] dark:border-neutral-800 dark:bg-neutral-950 dark:shadow-[0_14px_38px_rgba(0,0,0,0.5)]"
              >
                {/* Search Header */}
                <div className="border-b border-neutral-100 p-2.5 dark:border-neutral-800">
                  <div className="flex items-center gap-1.5">
                    <div className="flex flex-1 items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50/70 px-2.5 py-1.5 dark:border-neutral-800 dark:bg-neutral-900">
                      <Search className="size-3.5 shrink-0 text-neutral-400" />
                      <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search models"
                        aria-label="Search models"
                        className="min-w-0 flex-1 bg-transparent text-xs text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-neutral-100"
                      />
                      <span className="shrink-0 text-[11px] text-neutral-400 tabular-nums">
                        {displayedCount} models
                      </span>
                    </div>
                    <button
                      type="button"
                      aria-label="Filter models"
                      aria-pressed={showFilters}
                      onClick={() => setShowFilters((v) => !v)}
                      className={cn(
                        "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition",
                        showFilters || providerFilter !== "all"
                          ? "border-violet-300 bg-violet-50 text-violet-700 dark:border-violet-700 dark:bg-violet-950 dark:text-violet-300"
                          : "border-transparent text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800",
                      )}
                    >
                      <ListFilter className="size-4" />
                    </button>
                  </div>

                  {/* Provider / Free Filter Chips */}
                  {showFilters && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {PROVIDER_FILTERS.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setProviderFilter(f.id)}
                          className={cn(
                            "cursor-pointer rounded-full px-2 py-0.5 text-[11px] font-medium transition",
                            providerFilter === f.id
                              ? "bg-violet-600 text-white"
                              : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300",
                          )}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Trending / Popular quick pills */}
                  {!search.trim() && providerFilter === "all" && (
                    <div className="mt-2.5 space-y-1.5">
                      <div className="flex items-center gap-3 text-[11px] font-medium">
                        <button
                          type="button"
                          onClick={() => setQuickTab("trending")}
                          className={cn(
                            "inline-flex cursor-pointer items-center gap-1 border-b-2 pb-0.5 transition",
                            quickTab === "trending"
                              ? "border-violet-600 text-violet-600 dark:border-violet-400 dark:text-violet-400"
                              : "border-transparent text-neutral-500 hover:text-neutral-800 dark:text-neutral-400",
                          )}
                        >
                          <TrendingUp className="size-3" />
                          Trending
                        </button>
                        <button
                          type="button"
                          onClick={() => setQuickTab("popular")}
                          className={cn(
                            "inline-flex cursor-pointer items-center gap-1 border-b-2 pb-0.5 transition",
                            quickTab === "popular"
                              ? "border-violet-600 text-violet-600 dark:border-violet-400 dark:text-violet-400"
                              : "border-transparent text-neutral-500 hover:text-neutral-800 dark:text-neutral-400",
                          )}
                        >
                          <BarChart2 className="size-3" />
                          Popular
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {quickPills.map((m) => {
                          const added = selectedIds.includes(m.id);
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => toggleModelInRoom(m.id)}
                              className={cn(
                                "inline-flex cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium transition",
                                added
                                  ? "border-violet-300 bg-violet-50 text-violet-800 dark:border-violet-700 dark:bg-violet-950/60 dark:text-violet-200"
                                  : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300",
                              )}
                            >
                              <ORProviderIcon provider={m.provider} size="xs" />
                              <span>{m.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Grouped Model List */}
                <div className="max-h-[168px] overflow-y-auto p-1.5">
                  {filteredModels.length === 0 ? (
                    <div className="py-8 text-center text-xs text-neutral-400">
                      No models match “{search}”
                    </div>
                  ) : (
                    (["November 2026", "Flagship & Reasoning"] as const).map((group) => {
                      const items = filteredModels.filter((m) => m.group === group);
                      if (items.length === 0) return null;
                      return (
                        <div key={group} className="mb-1.5">
                          <div className="px-2 py-1 text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                            {group}
                          </div>
                          {items.map((m) => {
                            const added = selectedIds.includes(m.id);
                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => toggleModelInRoom(m.id)}
                                className={cn(
                                  "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition",
                                  added
                                    ? "bg-violet-50 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300"
                                    : "text-neutral-800 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-900",
                                )}
                              >
                                <span className="flex min-w-0 items-center gap-2">
                                  <ORProviderIcon provider={m.provider} size="sm" />
                                  <span className="truncate font-medium">{m.name}</span>
                                </span>
                                <span className="flex shrink-0 items-center gap-2 text-[10.5px] text-neutral-400">
                                  <span className="font-mono">{m.context}</span>
                                  <span>{m.price}</span>
                                  {added && <Check className="size-3.5 text-violet-600 dark:text-violet-400" />}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Footer bar */}
                <div className="flex items-center justify-between border-t border-neutral-100 bg-neutral-50/70 px-3 py-1.5 text-[10.5px] text-neutral-400 dark:border-neutral-800 dark:bg-neutral-900/50">
                  <span>Click any model to toggle in room</span>
                  <button
                    type="button"
                    onClick={() => setPickerOpen(false)}
                    className="cursor-pointer font-medium text-violet-600 hover:underline dark:text-violet-400"
                  >
                    Done
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Room Body: Empty Preset Grid OR Active Side-by-Side / List Replies */}
          {!activePrompt ? (
            <div className="flex h-full min-h-[290px] flex-col items-center justify-center py-6">
              <div className="grid w-full max-w-[440px] grid-cols-2 gap-2.5">
                {PRESET_PACKS.map((pack) => (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={() => loadPresetPack(pack.id)}
                    className="group flex h-24 cursor-pointer flex-col justify-between rounded-xl border border-neutral-200 bg-white p-3 text-left transition hover:border-violet-300 hover:shadow-xs dark:border-neutral-800 dark:bg-neutral-900/60 dark:hover:border-violet-700"
                  >
                    <span className="text-[12.5px] font-semibold text-neutral-900 group-hover:text-violet-700 dark:text-neutral-100 dark:group-hover:text-violet-300">
                      {pack.title}
                    </span>
                    <div className="flex items-center justify-end -space-x-1">
                      {pack.providers.map((prov, idx) => (
                        <ORProviderIcon
                          key={`${pack.id}-${prov}-${idx}`}
                          provider={prov}
                          size="xs"
                          className="rounded-full ring-2 ring-white dark:ring-neutral-900"
                        />
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {/* User message header */}
              <div className="flex items-center justify-between gap-2">
                <div className="rounded-2xl bg-neutral-100 px-3 py-1.5 text-xs font-medium text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100">
                  {activePrompt}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActivePrompt(null);
                    setReplies([]);
                  }}
                  className="shrink-0 cursor-pointer text-[11px] text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                >
                  Clear room
                </button>
              </div>

              {/* Side-by-side or List responses */}
              <div
                className={cn(
                  "grid gap-2.5",
                  layoutMode === "list"
                    ? "grid-cols-1"
                    : replies.length <= 1
                      ? "grid-cols-1"
                      : replies.length === 2
                        ? "grid-cols-2"
                        : "grid-cols-3",
                )}
              >
                {replies.map((r) => {
                  const m = OR_MODELS.find((x) => x.id === r.modelId) ?? OR_MODELS[0];
                  return (
                    <div
                      key={r.modelId}
                      className="flex min-w-0 flex-col rounded-xl border border-neutral-200 bg-neutral-50/40 p-2.5 dark:border-neutral-800 dark:bg-neutral-900/40"
                    >
                      <div className="mb-2 flex items-center justify-between gap-1 border-b border-neutral-100 pb-1.5 dark:border-neutral-800">
                        <span className="flex min-w-0 items-center gap-1.5">
                          <ORProviderIcon provider={m.provider} size="xs" />
                          <span className="truncate text-[11.5px] font-semibold text-neutral-900 dark:text-neutral-100">
                            {m.name}
                          </span>
                        </span>
                        <button
                          type="button"
                          aria-label={`Remove ${m.name}`}
                          onClick={() => toggleModelInRoom(m.id)}
                          className="cursor-pointer rounded p-0.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                        >
                          <X className="size-3" />
                        </button>
                      </div>

                      <div className="min-h-[110px] flex-1 text-[11.5px] leading-relaxed whitespace-pre-line text-neutral-700 dark:text-neutral-300">
                        <RichInlineText text={r.text} />
                        {r.streaming && (
                          <span className="ml-0.5 inline-block h-3 w-1.5 animate-pulse rounded-[1px] bg-violet-500 align-middle" />
                        )}
                      </div>

                      <div className="mt-2 flex items-center justify-between border-t border-neutral-100 pt-1.5 text-[10px] text-neutral-400 dark:border-neutral-800">
                        <span className="font-mono tabular-nums">
                          {r.streaming ? "Streaming..." : `${(r.latencyMs / 1000).toFixed(2)}s · ${m.price}`}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="Copy"
                            onClick={() => {
                              navigator.clipboard?.writeText(r.fullText).catch(() => {});
                              setCopiedId(r.modelId);
                              setTimeout(() => setCopiedId(null), 1200);
                            }}
                            className="cursor-pointer rounded p-0.5 hover:bg-neutral-200/70 hover:text-neutral-700 dark:hover:bg-neutral-800"
                          >
                            {copiedId === r.modelId ? (
                              <Check className="size-3 text-emerald-600" />
                            ) : (
                              <Copy className="size-3" />
                            )}
                          </button>
                          <button
                            type="button"
                            title="Regenerate"
                            onClick={() => runPrompt(activePrompt)}
                            className="cursor-pointer rounded p-0.5 hover:bg-neutral-200/70 hover:text-neutral-700 dark:hover:bg-neutral-800"
                          >
                            <RefreshCw className="size-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Prompt Suggestions + Composer */}
        <div className="space-y-2 border-t border-neutral-100 bg-white px-3.5 pt-2.5 pb-2.5 dark:border-neutral-900 dark:bg-neutral-950">
          {/* Prompt Suggestion Chips */}
          {!activePrompt && (
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {PROMPT_CARDS.map((card) => (
                <button
                  key={card.title}
                  type="button"
                  onClick={() => runPrompt(`${card.title} — ${card.subtitle}`)}
                  className="cursor-pointer rounded-xl bg-neutral-100/80 px-2.5 py-2 text-left transition hover:bg-neutral-200/70 dark:bg-neutral-900 dark:hover:bg-neutral-800"
                >
                  <div className="truncate text-[11.5px] font-semibold text-neutral-900 dark:text-neutral-100">
                    {card.title}
                  </div>
                  <div className="truncate text-[10.5px] text-neutral-500 dark:text-neutral-400">
                    {card.subtitle}
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Composer Input */}
          <div className="rounded-2xl border border-neutral-200 bg-white px-3 py-2 shadow-2xs dark:border-neutral-800 dark:bg-neutral-900/70">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && input.trim()) {
                  e.preventDefault();
                  runPrompt(input.trim());
                  setInput("");
                }
              }}
              placeholder="Ask anything..."
              className="mb-2 block w-full bg-transparent text-xs text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-neutral-100"
            />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Add model"
                  onClick={() => setPickerOpen((v) => !v)}
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
                >
                  <Plus className="size-3.5" />
                </button>
                <button
                  type="button"
                  aria-pressed={toolsEnabled}
                  onClick={() => setToolsEnabled((v) => !v)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium transition",
                    toolsEnabled
                      ? "bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-100"
                      : "text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800",
                  )}
                >
                  <Wrench className="size-3" />
                  <span className="inline-flex size-4 items-center justify-center rounded-full bg-neutral-900 text-[10px] font-bold text-white dark:bg-white dark:text-neutral-900">
                    2
                  </span>
                </button>
                <button
                  type="button"
                  aria-label="Reasoning mode"
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
                >
                  <MessageCircle className="size-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Voice input"
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
                >
                  <Mic className="size-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Send prompt"
                  onClick={() => {
                    runPrompt(input.trim() || "9.9 vs 9.11 — Which one is larger?");
                    setInput("");
                  }}
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-violet-500 text-white transition hover:bg-violet-600"
                >
                  <ArrowUp className="size-3.5" />
                </button>
              </div>
            </div>
          </div>

          <p className="text-center text-[10px] text-neutral-400 dark:text-neutral-500">
            Responses are AI-generated and can be inaccurate. Review all outputs before relying on them.
          </p>
        </div>
      </div>
    </div>
  );
}
