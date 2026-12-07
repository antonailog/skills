// 自建仿制：参考 https://shadcnuikit.com/blocks/application-ui/ai-chat，不是原作代码
// 照 AI Chat 8 截图与原站效果自建：带预附文件的输入框、默认展开的模型弹层、搜索过滤、Auto / Multiple models 开关、
// More models 二级页（含 Soon 禁用项与 Ask for a model 入口）、Temporary chat 开关。

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUp,
  AudioLines,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDashed,
  CircleHelp,
  Globe,
  Layers,
  MoreHorizontal,
  Paperclip,
  Plus,
  Search,
  Sparkles,
  Video,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Switch } from "@/ui/switch";
import { BrandLogo, type BrandProvider } from "./icons";

interface Chat8Model {
  id: string;
  name: string;
  provider: BrandProvider;
  badge?: string;
  section: "primary" | "more";
  soon?: boolean;
}

const MODELS: Chat8Model[] = [
  { id: "claude-opus-5-5", name: "Claude Opus 5.5", provider: "anthropic", section: "primary" },
  { id: "gemini-3-pro", name: "Gemini 3 Pro", provider: "gemini", badge: "Beta", section: "primary" },
  { id: "gpt-5-6", name: "GPT 5.6", provider: "openai", section: "primary" },
  { id: "claude-sonnet-5", name: "Claude Sonnet 5", provider: "anthropic", section: "more" },
  { id: "gemini-3-flash", name: "Gemini 3 Flash", provider: "gemini", section: "more" },
  { id: "gpt-5-6-mini", name: "GPT 5.6 Mini", provider: "openai", section: "more" },
  { id: "gpt-5-6-thinking", name: "GPT 5.6 Thinking", provider: "openai", section: "more" },
  { id: "grok-5", name: "Grok 5", provider: "xai", section: "more", soon: true },
];

export default function Demo() {
  const [popoverOpen, setPopoverOpen] = useState(true);
  const [page, setPage] = useState<"main" | "more" | "ask">("main");
  const [search, setSearch] = useState("");
  const [autoMode, setAutoMode] = useState(false);
  const [multiMode, setMultiMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>(["gemini-3-pro"]);
  const [temporaryChat, setTemporaryChat] = useState(true);
  const [webSearch, setWebSearch] = useState(false);
  const [attachment, setAttachment] = useState<string | null>("Onboarding meeting");
  const [prompt, setPrompt] = useState("");
  const [lastSent, setLastSent] = useState<string | null>(null);
  const [requestedModel, setRequestedModel] = useState("");
  const [requestSubmitted, setRequestSubmitted] = useState(false);

  const selectedModels = useMemo(
    () => MODELS.filter((m) => selectedIds.includes(m.id)),
    [selectedIds],
  );

  const primaryFiltered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return MODELS.filter((m) => m.section === "primary");
    return MODELS.filter((m) => m.name.toLowerCase().includes(q));
  }, [search]);

  const moreFiltered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MODELS.filter(
      (m) => m.section === "more" && (!q || m.name.toLowerCase().includes(q)),
    );
  }, [search]);

  const handleToggleAuto = (checked: boolean) => {
    setAutoMode(checked);
    if (checked) {
      setMultiMode(false);
    }
  };

  const handleToggleMulti = (checked: boolean) => {
    setMultiMode(checked);
    if (checked) {
      setAutoMode(false);
    } else if (selectedIds.length > 1) {
      setSelectedIds([selectedIds[0]]);
    }
  };

  const handleSelectModel = (model: Chat8Model) => {
    if (model.soon) return;
    setAutoMode(false);
    if (multiMode) {
      setSelectedIds((prev) => {
        if (prev.includes(model.id)) {
          return prev.length > 1 ? prev.filter((id) => id !== model.id) : prev;
        }
        return [...prev, model.id];
      });
    } else {
      setSelectedIds([model.id]);
    }
  };

  const handleSend = () => {
    const text = prompt.trim() || "Get a detailed report from the onboarding meeting";
    const target = autoMode
      ? "Auto routing"
      : selectedModels.map((m) => m.name).join(" + ");
    setLastSent(
      `Sent “${text.slice(0, 42)}${text.length > 42 ? "…" : ""}” → ${target}${temporaryChat ? " (Temporary chat)" : ""}`,
    );
    setPrompt("");
  };

  const renderModelRow = (model: Chat8Model) => {
    const isSelected = !autoMode && selectedIds.includes(model.id);
    return (
      <button
        key={model.id}
        type="button"
        disabled={model.soon}
        onClick={() => handleSelectModel(model)}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[13.5px] transition-colors",
          model.soon
            ? "cursor-not-allowed text-neutral-400 dark:text-neutral-500"
            : "cursor-pointer text-neutral-900 hover:bg-neutral-100 dark:text-neutral-100 dark:hover:bg-neutral-800/80",
        )}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <BrandLogo
            provider={model.provider}
            className={cn(
              "size-4",
              model.soon
                ? "text-neutral-400 dark:text-neutral-500"
                : "text-neutral-900 dark:text-neutral-100",
            )}
          />
          <span className="truncate font-normal">{model.name}</span>
          {model.badge && (
            <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
              {model.badge}
            </span>
          )}
        </span>

        {model.soon ? (
          <span className="text-xs text-neutral-400 dark:text-neutral-500">Soon</span>
        ) : isSelected ? (
          <Check className="size-4 shrink-0 text-neutral-900 dark:text-neutral-100" />
        ) : null}
      </button>
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-[540px] flex-col items-center gap-2 pb-2">
      {/* Status feedback after sending */}
      {lastSent && (
        <div className="flex w-full items-center justify-between rounded-xl border border-neutral-200 bg-white px-3 py-1.5 text-xs text-neutral-600 shadow-2xs dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
          <span className="truncate">{lastSent}</span>
          <button
            type="button"
            onClick={() => setLastSent(null)}
            className="ml-2 cursor-pointer text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}

      {/* Composer Box (matching AI Chat 8) */}
      <div className="relative w-full rounded-[22px] border border-neutral-200 bg-white p-3 shadow-xs dark:border-neutral-800 dark:bg-neutral-950">
        {/* Top row: + & preattached meeting file */}
        <div className="mb-2 flex items-center gap-2">
          <button
            type="button"
            title={attachment ? "Add attachment" : "Re-attach Onboarding meeting"}
            onClick={() => setAttachment((prev) => prev ?? "Onboarding meeting")}
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
          >
            <Plus className="size-4" />
          </button>
          {attachment && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50/70 px-2.5 py-1 text-xs text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
              <Video className="size-3.5 text-neutral-400" />
              <span>{attachment}</span>
              <button
                type="button"
                aria-label="Remove attachment"
                onClick={() => setAttachment(null)}
                className="ml-0.5 cursor-pointer rounded text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
              >
                <X className="size-3" />
              </button>
            </span>
          )}
          {temporaryChat && (
            <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] text-neutral-500 dark:bg-neutral-900 dark:text-neutral-400">
              <CircleDashed className="size-3" />
              Temporary
            </span>
          )}
        </div>

        {/* Textarea */}
        <textarea
          rows={2}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="Get a detailed report..."
          className="block w-full resize-none bg-transparent px-1 py-1 text-[14px] text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-neutral-100 dark:placeholder:text-neutral-500"
        />

        {/* Bottom toolbar */}
        <div className="mt-1 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Attach file"
              onClick={() => setAttachment("Onboarding meeting")}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
            >
              <Paperclip className="size-4" />
            </button>

            {/* Model Picker Trigger Pill */}
            <button
              type="button"
              aria-expanded={popoverOpen}
              onClick={() => {
                setPopoverOpen((v) => !v);
                setPage("main");
              }}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-neutral-100 px-2.5 py-1.5 text-[13px] font-medium text-neutral-900 transition hover:bg-neutral-200/80 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700",
              )}
            >
              {autoMode ? (
                <>
                  <Sparkles className="size-3.5" />
                  <span>Auto</span>
                </>
              ) : selectedModels.length === 1 ? (
                <>
                  <BrandLogo provider={selectedModels[0].provider} className="size-3.5" />
                  <span>{selectedModels[0].name}</span>
                </>
              ) : (
                <>
                  <span className="flex -space-x-1">
                    {selectedModels.slice(0, 3).map((m) => (
                      <span
                        key={m.id}
                        className="inline-flex size-4 items-center justify-center rounded-full bg-white ring-1 ring-neutral-200 dark:bg-neutral-900 dark:ring-neutral-700"
                      >
                        <BrandLogo provider={m.provider} className="size-2.5" />
                      </span>
                    ))}
                  </span>
                  <span>{selectedModels.length} models</span>
                </>
              )}
              <ChevronDown
                className={cn(
                  "size-3.5 text-neutral-500 transition-transform",
                  popoverOpen && "rotate-180",
                )}
              />
            </button>

            <button
              type="button"
              aria-label="Toggle web search"
              aria-pressed={webSearch}
              onClick={() => setWebSearch((v) => !v)}
              className={cn(
                "inline-flex size-8 cursor-pointer items-center justify-center rounded-lg transition",
                webSearch
                  ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                  : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100",
              )}
            >
              <Globe className="size-4" />
            </button>

            <button
              type="button"
              aria-label="More tools"
              onClick={() => {
                setPopoverOpen(true);
                setPage("more");
              }}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
            >
              <MoreHorizontal className="size-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Voice input"
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
            >
              <AudioLines className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Send message"
              onClick={handleSend}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full bg-neutral-900 text-white transition hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
            >
              <ArrowUp className="size-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Model Popover Panel (anchored cleanly below trigger, default open) */}
      <AnimatePresence initial={false}>
        {popoverOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="w-[296px] self-start rounded-2xl border border-neutral-200 bg-white p-2.5 shadow-[0_12px_32px_rgba(0,0,0,0.08)] sm:ml-10 dark:border-neutral-800 dark:bg-neutral-950 dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
          >
            {/* Search input */}
            {page !== "ask" && (
              <div className="mb-2 flex items-center gap-2 rounded-xl border border-neutral-200/90 bg-neutral-100/70 px-2.5 py-2 dark:border-neutral-800 dark:bg-neutral-900">
                <Search className="size-4 shrink-0 text-neutral-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search models..."
                  aria-label="Search models"
                  className="min-w-0 flex-1 bg-transparent text-[13.5px] text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-neutral-100 dark:placeholder:text-neutral-500"
                />
                {search && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearch("")}
                    className="cursor-pointer text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
            )}

            <AnimatePresence mode="wait" initial={false}>
              {page === "main" && (
                <motion.div
                  key="main"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.12 }}
                >
                  {/* Options section (hidden while searching so results stay focused) */}
                  {!search.trim() && (
                    <>
                      <div className="px-2 pt-1 pb-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                        Options
                      </div>
                      <div className="space-y-0.5 pb-2">
                        <label className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800/80">
                          <span className="flex items-center gap-2.5 text-[13.5px] text-neutral-900 dark:text-neutral-100">
                            <Sparkles className="size-4" strokeWidth={1.7} />
                            <span>Auto</span>
                          </span>
                          <Switch checked={autoMode} onCheckedChange={handleToggleAuto} />
                        </label>
                        <label className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800/80">
                          <span className="flex items-center gap-2.5 text-[13.5px] text-neutral-900 dark:text-neutral-100">
                            <Layers className="size-4" strokeWidth={1.7} />
                            <span>Multiple models</span>
                          </span>
                          <Switch checked={multiMode} onCheckedChange={handleToggleMulti} />
                        </label>
                      </div>
                      <div className="my-1 border-t border-neutral-200 dark:border-neutral-800" />
                    </>
                  )}

                  {/* Models section */}
                  <div className="px-2 pt-1.5 pb-1 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                    Models
                  </div>
                  <div className="space-y-0.5 pb-1.5">
                    {!search.trim() && (
                      <button
                        type="button"
                        onClick={() => setPage("more")}
                        className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left text-[13.5px] text-neutral-900 transition-colors hover:bg-neutral-100 dark:text-neutral-100 dark:hover:bg-neutral-800/80"
                      >
                        <span className="flex items-center gap-2.5">
                          <MoreHorizontal className="size-4" />
                          <span>More models</span>
                        </span>
                        <ChevronRight className="size-4 text-neutral-400" />
                      </button>
                    )}

                    {primaryFiltered.length > 0 ? (
                      primaryFiltered.map(renderModelRow)
                    ) : (
                      <div className="px-2.5 py-4 text-center text-xs text-neutral-400">
                        No models found for “{search.trim()}”
                      </div>
                    )}
                  </div>

                  {/* Footer: Temporary chat */}
                  <div className="mt-1 border-t border-neutral-200 pt-1.5 dark:border-neutral-800">
                    <label className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800/80">
                      <span className="flex items-center gap-2.5 text-[13.5px] text-neutral-900 dark:text-neutral-100">
                        <CircleDashed className="size-4" strokeWidth={1.8} />
                        <span>Temporary chat</span>
                      </span>
                      <Switch checked={temporaryChat} onCheckedChange={setTemporaryChat} />
                    </label>
                  </div>
                </motion.div>
              )}

              {page === "more" && (
                <motion.div
                  key="more"
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  transition={{ duration: 0.12 }}
                >
                  <button
                    type="button"
                    onClick={() => setPage("main")}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-[13.5px] font-medium text-neutral-900 transition-colors hover:bg-neutral-100 dark:text-neutral-100 dark:hover:bg-neutral-800/80"
                  >
                    <ChevronLeft className="size-4" />
                    <span>Back</span>
                  </button>

                  <div className="my-1.5 border-t border-neutral-200 dark:border-neutral-800" />

                  <div className="px-2 pt-1 pb-1 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                    More models
                  </div>
                  <div className="space-y-0.5 pb-1.5">
                    {moreFiltered.length > 0 ? (
                      moreFiltered.map(renderModelRow)
                    ) : (
                      <div className="px-2.5 py-4 text-center text-xs text-neutral-400">
                        No matching models
                      </div>
                    )}
                  </div>

                  <div className="mt-1 border-t border-neutral-200 pt-1.5 dark:border-neutral-800">
                    <button
                      type="button"
                      onClick={() => {
                        setRequestSubmitted(false);
                        setPage("ask");
                      }}
                      className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left text-[13.5px] text-neutral-900 transition-colors hover:bg-neutral-100 dark:text-neutral-100 dark:hover:bg-neutral-800/80"
                    >
                      <span className="flex items-center gap-2.5">
                        <CircleHelp className="size-4" strokeWidth={1.7} />
                        <span>Ask for a model</span>
                      </span>
                      <ChevronRight className="size-4 text-neutral-400" />
                    </button>
                  </div>
                </motion.div>
              )}

              {page === "ask" && (
                <motion.div
                  key="ask"
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  transition={{ duration: 0.12 }}
                  className="space-y-2.5 p-1"
                >
                  <button
                    type="button"
                    onClick={() => setPage("more")}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1.5 text-[13px] font-medium text-neutral-900 transition-colors hover:bg-neutral-100 dark:text-neutral-100 dark:hover:bg-neutral-800/80"
                  >
                    <ChevronLeft className="size-4" />
                    <span>Back</span>
                  </button>
                  {requestSubmitted ? (
                    <div className="rounded-xl bg-neutral-100 p-3 text-center text-xs text-neutral-700 dark:bg-neutral-900 dark:text-neutral-300">
                      Thanks! Your request for <span className="font-semibold">{requestedModel}</span> has been noted.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        Which model should we add next?
                      </p>
                      <input
                        type="text"
                        value={requestedModel}
                        onChange={(e) => setRequestedModel(e.target.value)}
                        placeholder="e.g. DeepSeek R2, Llama 4..."
                        className="w-full rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-xs text-neutral-900 outline-none focus:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100"
                      />
                      <button
                        type="button"
                        disabled={!requestedModel.trim()}
                        onClick={() => setRequestSubmitted(true)}
                        className="w-full cursor-pointer rounded-lg bg-neutral-900 py-1.5 text-xs font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-neutral-900"
                      >
                        Submit request
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
