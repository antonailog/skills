// 自建仿制：参考 https://beamline.io/components/model-picker，不是原作代码
// 照原站截图与实时交互自建：支持搜索高亮与计数、多选能力筛选标签（+3 展开全部 7 项）、按厂商分组、速度三格/斜线未测态、
// 价位符号、不可用原因提示、悬停/方向键驱动的右侧详情面板，以及简版与手机底部抽屉态。

import { useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AudioLines,
  Brain,
  Check,
  ChevronsUpDown,
  Code,
  Eye,
  FileText,
  Globe,
  Search,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  BEAMLINE_MODELS,
  CAPABILITIES,
  GROUP_ORDER,
  MAX_CONTEXT_TOKENS,
  SIMPLE_MODES,
  type BeamlineModel,
  type CapabilityId,
} from "./data";
import { ProviderGlyph } from "./icons";
import "./beamline-mp.css";

const VARIANTS = [
  { key: "full", label: "对比详情" },
  { key: "compact", label: "无参数简版" },
  { key: "mobile", label: "手机底栏与禁用" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const CAP_ICON: Record<CapabilityId, (cls: string) => ReactNode> = {
  vision: (cls) => <Eye className={cls} strokeWidth={1.6} />,
  tools: (cls) => <Wrench className={cls} strokeWidth={1.6} />,
  reasoning: (cls) => <Brain className={cls} strokeWidth={1.6} />,
  web: (cls) => <Globe className={cls} strokeWidth={1.6} />,
  audio: (cls) => <AudioLines className={cls} strokeWidth={1.6} />,
  files: (cls) => <FileText className={cls} strokeWidth={1.6} />,
  code: (cls) => <Code className={cls} strokeWidth={1.6} />,
};

function SpeedBars({ level, className }: { level: 1 | 2 | 3 | null; className?: string }) {
  if (level === null) {
    return (
      <span
        aria-label="Speed not measured"
        className={cn(
          "beamline-mp-hatched inline-block h-2.5 w-3.5 rounded-[2px] text-neutral-400/70 dark:text-neutral-600",
          className,
        )}
      />
    );
  }
  const heights = ["h-1.5", "h-2.5", "h-3.5"];
  return (
    <span
      aria-label={`Speed tier ${level} of 3`}
      className={cn("inline-flex items-end gap-[2px]", className)}
    >
      {[1, 2, 3].map((bar, idx) => (
        <span
          key={bar}
          className={cn(
            "w-[3px] rounded-[1px] transition-colors",
            heights[idx],
            bar <= level
              ? "bg-neutral-800 dark:bg-neutral-200"
              : "bg-neutral-300 dark:bg-neutral-700",
          )}
        />
      ))}
    </span>
  );
}

function PriceTier({ tier }: { tier: 1 | 2 | 3 }) {
  return (
    <span className="font-mono text-[11px] tracking-tight tabular-nums" aria-label={`Price tier ${tier} of 3`}>
      {[1, 2, 3].map((n) => (
        <span
          key={n}
          className={
            n <= tier
              ? "text-neutral-800 dark:text-neutral-200"
              : "text-neutral-300 dark:text-neutral-700"
          }
        >
          $
        </span>
      ))}
    </span>
  );
}

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded-[2px] bg-amber-200/80 px-0.5 text-inherit dark:bg-amber-400/25">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

function DetailPane({ model }: { model: BeamlineModel | null }) {
  return (
    <div className="flex w-[184px] shrink-0 flex-col border-l border-neutral-200 bg-neutral-50/70 p-3 text-left dark:border-neutral-800 dark:bg-neutral-900/60">
      <AnimatePresence mode="wait" initial={false}>
        {model ? (
          <motion.div
            key={model.id}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.14 }}
            className="flex flex-1 flex-col gap-3"
          >
            <div className="flex items-start gap-2.5">
              <ProviderGlyph
                provider={model.providerId}
                className="mt-0.5 size-4 text-neutral-700 dark:text-neutral-300"
              />
              <div className="min-w-0">
                <div className="truncate text-[13px] font-semibold text-neutral-900 dark:text-neutral-100">
                  {model.name}
                </div>
                <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  {model.providerLabel}
                </div>
              </div>
            </div>

            {model.unavailableReason && (
              <div className="rounded-md border border-amber-500/25 bg-amber-500/12 px-2.5 py-1.5 text-[11px] font-medium text-amber-800 dark:border-amber-400/20 dark:bg-amber-900/35 dark:text-amber-200/90">
                {model.unavailableReason}
              </div>
            )}

            <p className="text-[11.5px] leading-relaxed text-neutral-600 dark:text-neutral-300">
              {model.description}
            </p>

            <ul className="space-y-1.5">
              {model.capabilities.map((capId) => {
                const meta = CAPABILITIES.find((c) => c.id === capId);
                if (!meta) return null;
                return (
                  <li
                    key={capId}
                    className="flex items-center gap-2 text-[11.5px] text-neutral-700 dark:text-neutral-300"
                  >
                    <span className="text-neutral-500 dark:text-neutral-400">
                      {CAP_ICON[capId]("size-3.5")}
                    </span>
                    <span>{meta.detailLabel}</span>
                  </li>
                );
              })}
            </ul>

            <div className="mt-auto space-y-2.5 border-t border-neutral-200/80 pt-3 dark:border-neutral-800">
              <div>
                <div className="text-[10px] font-medium tracking-wider text-neutral-400 uppercase dark:text-neutral-500">
                  Context
                </div>
                <div className="mt-0.5 text-[12px] font-medium text-neutral-900 tabular-nums dark:text-neutral-100">
                  {model.contextLabel} tokens
                </div>
                <div className="mt-1.5 h-[3px] w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                  <div
                    className="h-full rounded-full bg-neutral-800 transition-all duration-300 dark:bg-neutral-200"
                    style={{
                      width: `${Math.max(8, Math.round((model.contextTokens / MAX_CONTEXT_TOKENS) * 100))}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="text-[10px] font-medium tracking-wider text-neutral-400 uppercase dark:text-neutral-500">
                  Speed
                </div>
                {model.tokensPerSec !== null ? (
                  <div className="mt-0.5 flex flex-col gap-1">
                    <span className="text-[12px] font-medium text-neutral-900 tabular-nums dark:text-neutral-100">
                      {model.tokensPerSec} tokens/s
                    </span>
                    <SpeedBars level={model.speedBars} />
                  </div>
                ) : (
                  <div className="mt-1 flex items-center gap-2">
                    <span className="beamline-mp-hatched inline-block h-2.5 w-7 rounded-[2px] text-neutral-400 dark:text-neutral-600" />
                    <span className="text-[11.5px] text-neutral-500 dark:text-neutral-400">
                      Not measured
                    </span>
                  </div>
                )}
              </div>

              <div>
                <div className="text-[10px] font-medium tracking-wider text-neutral-400 uppercase dark:text-neutral-500">
                  Price
                </div>
                <div className="mt-0.5 text-[12px] font-medium text-neutral-900 tabular-nums dark:text-neutral-100">
                  {model.inputPrice} in · {model.outputPrice} out
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                  <PriceTier tier={model.priceTier} />
                  <span>per million tokens</span>
                </div>
              </div>

              {model.knowsUpTo && (
                <div>
                  <div className="text-[10px] font-medium tracking-wider text-neutral-400 uppercase dark:text-neutral-500">
                    Knows up to
                  </div>
                  <div className="mt-0.5 text-[12px] font-medium text-neutral-900 dark:text-neutral-100">
                    {model.knowsUpTo}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-1 items-center justify-center text-center text-[11px] text-neutral-400 dark:text-neutral-600"
          >
            Select or clear filters
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FullBeamlinePicker() {
  const [open, setOpen] = useState(true);
  const [selectedId, setSelectedId] = useState("halcyon-5");
  const [activeId, setActiveId] = useState("halcyon-5-deep");
  const [query, setQuery] = useState("");
  const [selectedCaps, setSelectedCaps] = useState<CapabilityId[]>([]);
  const [showAllCaps, setShowAllCaps] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedModel =
    BEAMLINE_MODELS.find((m) => m.id === selectedId) ?? BEAMLINE_MODELS[0];

  const capCounts = useMemo(() => {
    const counts: Record<CapabilityId, number> = {
      vision: 0,
      tools: 0,
      reasoning: 0,
      web: 0,
      audio: 0,
      files: 0,
      code: 0,
    };
    for (const m of BEAMLINE_MODELS) {
      for (const c of m.capabilities) {
        counts[c] += 1;
      }
    }
    return counts;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BEAMLINE_MODELS.filter((m) => {
      if (selectedCaps.length > 0 && !selectedCaps.every((c) => m.capabilities.includes(c))) {
        return false;
      }
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.providerLabel.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.capabilities.some((c) => c.includes(q))
      );
    });
  }, [query, selectedCaps]);

  const activeModel = useMemo(() => {
    if (filtered.length === 0) return null;
    return filtered.find((m) => m.id === activeId) ?? filtered[0];
  }, [filtered, activeId]);

  const visibleCaps = showAllCaps ? CAPABILITIES : CAPABILITIES.filter((c) => c.primary);
  const hiddenCapCount = CAPABILITIES.length - CAPABILITIES.filter((c) => c.primary).length;
  const isFiltering = query.trim().length > 0 || selectedCaps.length > 0;

  const toggleCap = (cap: CapabilityId) => {
    setSelectedCaps((prev) =>
      prev.includes(cap) ? prev.filter((c) => c !== cap) : [...prev, cap],
    );
  };

  const handleSelect = (model: BeamlineModel) => {
    if (model.unavailableReason) return;
    setSelectedId(model.id);
    setActiveId(model.id);
    setOpen(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!open) return;
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (filtered.length === 0) return;
    const currentIdx = filtered.findIndex((m) => m.id === activeModel?.id);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = filtered[(currentIdx + 1) % filtered.length];
      setActiveId(next.id);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = filtered[(currentIdx - 1 + filtered.length) % filtered.length];
      setActiveId(prev.id);
    } else if (e.key === "Enter" && activeModel && !activeModel.unavailableReason) {
      e.preventDefault();
      handleSelect(activeModel);
    }
  };

  const renderRow = (model: BeamlineModel) => {
    const isSelected = model.id === selectedId;
    const isActive = activeModel?.id === model.id;
    const isUnavailable = Boolean(model.unavailableReason);

    return (
      <motion.button
        key={model.id}
        layout="position"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.14 }}
        type="button"
        aria-disabled={isUnavailable}
        onMouseEnter={() => setActiveId(model.id)}
        onFocus={() => setActiveId(model.id)}
        onClick={() => handleSelect(model)}
        className={cn(
          "group flex w-full items-center gap-1.5 rounded-lg px-1.5 py-1.5 text-left transition-colors",
          isActive
            ? "bg-neutral-200/80 dark:bg-white/[0.08]"
            : "hover:bg-neutral-100 dark:hover:bg-white/[0.05]",
          isUnavailable ? "cursor-not-allowed" : "cursor-pointer",
        )}
      >
        <ProviderGlyph
          provider={model.providerId}
          className={cn(
            "size-3.5 shrink-0",
            isUnavailable
              ? "text-neutral-400 dark:text-neutral-600"
              : "text-neutral-600 dark:text-neutral-300",
          )}
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <span
              className={cn(
                "truncate text-[12px] font-medium",
                isUnavailable
                  ? "text-neutral-400 dark:text-neutral-500"
                  : "text-neutral-900 dark:text-neutral-100",
              )}
            >
              <HighlightMatch text={model.name} query={query} />
            </span>
            {model.recommended && (
              <span className="shrink-0 text-[10px] font-semibold text-neutral-800 dark:text-neutral-200">
                recommended
              </span>
            )}
            {model.badge && (
              <span className="shrink-0 rounded border border-neutral-300 px-1 py-[1px] text-[9.5px] leading-tight text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
                {model.badge}
              </span>
            )}
          </div>
          {model.unavailableReason && (
            <div className="text-[10px] text-neutral-400 dark:text-neutral-500">
              {model.unavailableReason}
            </div>
          )}
        </div>

        {/* Capability mini icons */}
        <div className="hidden items-center gap-0.5 sm:flex">
          {model.capabilities.slice(0, 4).map((capId) => {
            const isMatchedChip = selectedCaps.includes(capId);
            return (
              <span
                key={capId}
                title={capId}
                className={cn(
                  isMatchedChip
                    ? "text-neutral-900 dark:text-white"
                    : isUnavailable
                      ? "text-neutral-300 dark:text-neutral-600"
                      : "text-neutral-400 dark:text-neutral-500",
                )}
              >
                {CAP_ICON[capId]("size-2.5")}
              </span>
            );
          })}
        </div>

        {/* Context + Speed + Price */}
        <div className="flex shrink-0 items-center gap-1.5 pl-0.5">
          <span
            className={cn(
              "w-7 text-right font-mono text-[10px] tabular-nums",
              isUnavailable
                ? "text-neutral-400 dark:text-neutral-600"
                : "text-neutral-500 dark:text-neutral-400",
            )}
          >
            {model.contextLabel}
          </span>
          <span className="flex w-3.5 items-center justify-center">
            <SpeedBars level={model.speedBars} className={isUnavailable ? "opacity-45" : undefined} />
          </span>
          <span className={cn("w-5 text-right", isUnavailable && "opacity-45")}>
            <PriceTier tier={model.priceTier} />
          </span>
          <span className="flex w-3 items-center justify-center">
            {isSelected && <Check className="size-3 text-neutral-900 dark:text-white" />}
          </span>
        </div>
      </motion.button>
    );
  };

  return (
    <div ref={containerRef} onKeyDown={handleKeyDown} className="w-full space-y-2.5">
      {/* Trigger Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className={cn(
            "inline-flex cursor-pointer items-center gap-2 rounded-xl border border-neutral-300 bg-gradient-to-b from-white to-neutral-100/90 px-3 py-1.5 text-[13px] font-medium text-neutral-900 shadow-xs transition hover:border-neutral-400 dark:border-neutral-700/80 dark:from-neutral-800 dark:to-neutral-900 dark:text-neutral-100 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] dark:hover:border-neutral-600",
          )}
        >
          <ProviderGlyph
            provider={selectedModel.providerId}
            className="size-4 text-neutral-600 dark:text-neutral-300"
          />
          <span>{selectedModel.name}</span>
          <ChevronsUpDown className="size-3.5 text-neutral-400" />
        </button>

        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          Next request runs on{" "}
          <span className="font-medium text-neutral-800 dark:text-neutral-200">
            {selectedModel.name}
          </span>
        </p>
      </div>

      {/* Two-Column Popover Panel */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.99 }}
            transition={{ duration: 0.16 }}
            className="flex w-full overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl dark:border-neutral-800 dark:bg-[#121213]"
          >
            {/* Left column: Search + Chips + List */}
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="space-y-2 border-b border-neutral-200/80 p-2.5 dark:border-neutral-800/80">
                <div className="beamline-mp-search-wrap flex items-center gap-2 rounded-lg border border-neutral-300 bg-neutral-50 px-2.5 py-1.5 dark:border-neutral-700/90 dark:bg-neutral-900">
                  <Search className="size-3.5 shrink-0 text-neutral-400" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search models"
                    aria-label="Search models"
                    className="min-w-0 flex-1 bg-transparent text-[12.5px] text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-neutral-100 dark:placeholder:text-neutral-500"
                  />
                  {(isFiltering || query.length > 0) && (
                    <span className="font-mono text-[11px] text-neutral-400 tabular-nums dark:text-neutral-500">
                      {filtered.length}
                    </span>
                  )}
                  {query.length > 0 && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => setQuery("")}
                      className="cursor-pointer rounded p-0.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                    >
                      <X className="size-3" />
                    </button>
                  )}
                </div>

                {/* Capability Filter Chips */}
                <div className="flex flex-wrap items-center gap-1">
                  {visibleCaps.map((cap) => {
                    const active = selectedCaps.includes(cap.id);
                    return (
                      <button
                        key={cap.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleCap(cap.id)}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-all",
                          active
                            ? "border-neutral-900 bg-neutral-900 text-white shadow-xs dark:border-white dark:bg-white dark:text-neutral-950"
                            : "border-neutral-200 bg-neutral-100/80 text-neutral-600 hover:border-neutral-300 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-700",
                        )}
                      >
                        {active && <Check className="size-2.5 stroke-[2.4]" />}
                        <span>{cap.chipLabel}</span>
                        <span
                          className={cn(
                            "text-[10px] tabular-nums",
                            active
                              ? "text-neutral-300 dark:text-neutral-500"
                              : "text-neutral-400 dark:text-neutral-500",
                          )}
                        >
                          {capCounts[cap.id]}
                        </span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setShowAllCaps((v) => !v)}
                    className="inline-flex cursor-pointer items-center rounded-full border border-neutral-200 bg-neutral-100/80 px-2 py-0.5 text-[11px] font-medium text-neutral-500 transition hover:border-neutral-300 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:border-neutral-700 dark:hover:text-neutral-200"
                  >
                    {showAllCaps ? "Less" : `+${hiddenCapCount}`}
                  </button>
                </div>
              </div>

              {/* Model rows */}
              <div className="max-h-[400px] overflow-y-auto p-1.5">
                {filtered.length === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-2.5 px-4 py-12 text-center">
                    <p className="text-[12.5px] text-neutral-500 dark:text-neutral-400">
                      {query.trim()
                        ? `No model matches “${query.trim()}”${selectedCaps.length ? " with these capabilities" : ""}.`
                        : "No model matches these capabilities."}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        setSelectedCaps([]);
                      }}
                      className="cursor-pointer rounded-md px-2.5 py-1 text-[12px] font-medium text-neutral-800 transition hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
                    >
                      Clear filters
                    </button>
                  </div>
                ) : query.trim().length > 0 ? (
                  <div className="space-y-0.5">
                    <AnimatePresence initial={false}>
                      {filtered.map((m) => renderRow(m))}
                    </AnimatePresence>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {GROUP_ORDER.map((group) => {
                      const items = filtered.filter((m) => m.group === group);
                      if (items.length === 0) return null;
                      return (
                        <div key={group} className="space-y-0.5">
                          <div className="px-2 pt-1 pb-0.5 text-[11px] font-medium text-neutral-400 dark:text-neutral-500">
                            {group}
                          </div>
                          <AnimatePresence initial={false}>
                            {items.map((m) => renderRow(m))}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right detail pane */}
            <DetailPane model={activeModel} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CompactModesPicker() {
  const [open, setOpen] = useState(true);
  const [modeId, setModeId] = useState<(typeof SIMPLE_MODES)[number]["id"]>("auto");
  const current = SIMPLE_MODES.find((m) => m.id === modeId) ?? SIMPLE_MODES[0];

  return (
    <div className="mx-auto w-full max-w-sm space-y-2.5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-neutral-300 bg-white px-3 py-1.5 text-[13px] font-medium text-neutral-900 shadow-xs transition hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
        >
          <Sparkles className="size-3.5 text-neutral-500" />
          <span>{current.name}</span>
          <ChevronsUpDown className="size-3.5 text-neutral-400" />
        </button>
        <span className="text-xs text-neutral-500 dark:text-neutral-400">
          No search, no detail column
        </span>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.14 }}
            className="rounded-xl border border-neutral-200 bg-white p-1.5 shadow-lg dark:border-neutral-800 dark:bg-[#121213]"
          >
            {SIMPLE_MODES.map((m) => {
              const active = m.id === modeId;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setModeId(m.id)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left transition-colors",
                    active
                      ? "bg-neutral-100 dark:bg-white/[0.08]"
                      : "hover:bg-neutral-50 dark:hover:bg-white/[0.04]",
                  )}
                >
                  <div>
                    <div className="text-[13px] font-medium text-neutral-900 dark:text-neutral-100">
                      {m.name}
                    </div>
                    <div className="text-[11.5px] text-neutral-500 dark:text-neutral-400">
                      {m.hint}
                    </div>
                  </div>
                  {active && <Check className="size-3.5 shrink-0 text-neutral-900 dark:text-white" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MobileSheetAndDisabled() {
  const [sheetOpen, setSheetOpen] = useState(true);
  const [selectedId, setSelectedId] = useState("vela-3-flash");
  const [disabled, setDisabled] = useState(false);

  const selected = BEAMLINE_MODELS.find((m) => m.id === selectedId) ?? BEAMLINE_MODELS[0];

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setSheetOpen(true)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-neutral-900 shadow-xs transition dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100",
            disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer hover:border-neutral-400",
          )}
        >
          <ProviderGlyph provider={selected.providerId} className="size-3.5" />
          <span>{selected.name}</span>
          <ChevronsUpDown className="size-3 text-neutral-400" />
        </button>

        <button
          type="button"
          onClick={() => setDisabled((v) => !v)}
          className="cursor-pointer rounded-lg border border-neutral-200 bg-neutral-100 px-2.5 py-1 text-xs text-neutral-600 transition hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
        >
          {disabled ? "恢复可点" : "模拟请求中禁用"}
        </button>
      </div>

      {/* Mobile frame with bottom sheet */}
      <div className="relative h-[370px] w-[310px] overflow-hidden rounded-2xl border border-neutral-300 bg-neutral-100 shadow-inner dark:border-neutral-800 dark:bg-neutral-950">
        <div className="flex items-center justify-between border-b border-neutral-200 bg-white px-3 py-2 text-xs dark:border-neutral-800 dark:bg-neutral-900">
          <span className="font-medium text-neutral-700 dark:text-neutral-300">Mobile preview</span>
          <button
            type="button"
            disabled={disabled}
            onClick={() => setSheetOpen((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1 rounded-md border border-neutral-200 px-2 py-0.5 text-[11px] font-medium dark:border-neutral-700",
              disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer",
            )}
          >
            <ProviderGlyph provider={selected.providerId} className="size-3" />
            {selected.name}
          </button>
        </div>

        <div className="p-3 text-xs text-neutral-400">
          Tap the trigger above to open the bottom sheet drawer.
        </div>

        <AnimatePresence>
          {sheetOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSheetOpen(false)}
                className="absolute inset-0 bg-black/35"
              />
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", stiffness: 420, damping: 36 }}
                className="absolute inset-x-0 bottom-0 flex max-h-[305px] flex-col rounded-t-2xl border-t border-neutral-200 bg-white shadow-2xl dark:border-neutral-800 dark:bg-[#121213]"
              >
                <div className="flex justify-center pt-2 pb-1">
                  <span className="h-1 w-9 rounded-full bg-neutral-300 dark:bg-neutral-700" />
                </div>
                <div className="flex items-center justify-between px-3 pb-2">
                  <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                    Choose model
                  </span>
                  <button
                    type="button"
                    onClick={() => setSheetOpen(false)}
                    className="cursor-pointer rounded p-0.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
                <div className="overflow-y-auto px-2 pb-3">
                  {BEAMLINE_MODELS.map((m) => {
                    const isUnavail = Boolean(m.unavailableReason);
                    const isSel = m.id === selectedId;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        disabled={isUnavail}
                        onClick={() => {
                          setSelectedId(m.id);
                          setSheetOpen(false);
                        }}
                        className={cn(
                          "flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-left transition-colors",
                          isSel
                            ? "bg-neutral-100 dark:bg-white/[0.08]"
                            : "hover:bg-neutral-50 dark:hover:bg-white/[0.04]",
                          isUnavail ? "cursor-not-allowed opacity-50" : "cursor-pointer",
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <ProviderGlyph provider={m.providerId} className="size-3.5" />
                          <div className="min-w-0">
                            <div className="truncate text-xs font-medium text-neutral-900 dark:text-neutral-100">
                              {m.name}
                            </div>
                            <div className="text-[10.5px] text-neutral-500">
                              {m.unavailableReason ?? `${m.contextLabel} · ${m.inputPrice} in`}
                            </div>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <SpeedBars level={m.speedBars} />
                          <PriceTier tier={m.priceTier} />
                          {isSel && <Check className="size-3.5 text-neutral-900 dark:text-white" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("full");

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <div className="w-full max-w-[600px]">
        {variant === "full" && <FullBeamlinePicker />}
        {variant === "compact" && <CompactModesPicker />}
        {variant === "mobile" && <MobileSheetAndDisabled />}
      </div>
    </div>
  );
}
