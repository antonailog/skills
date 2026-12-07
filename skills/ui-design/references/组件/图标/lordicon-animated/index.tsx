// 自建仿制：参考 https://lordicon.com/icons/system/outline，不是原作代码
// 仿制说明：还原 Lordicon 的 System Outline（单色极简系统）与 Wired Outline（双色表现）双族系图标库、右侧多状态机编辑器（reveal / pinch / select / portrait / sea / loop）、2s 时间轴播放控制、实时双色 HEX 换肤与导出代码片段，并补充 16/20/24px 与线宽切换的真实界面嵌入样张。
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Pause, Play, RotateCcw, Search } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import {
  LORDICON_CATALOG,
  LordiconGlyph,
  type LordiconFamily,
  type LordiconIconId,
  type LordiconMeta,
  type LordiconState,
} from "./lordicon-icons";
import "./lordicon.css";

const FAMILY_TABS: readonly { key: LordiconFamily; label: string }[] = [
  { key: "system", label: "System Outline" },
  { key: "wired", label: "Wired Outline" },
];

type SizeKey = "16" | "20" | "24";
const SIZE_TABS: readonly { key: SizeKey; label: string }[] = [
  { key: "16", label: "16px" },
  { key: "20", label: "20px" },
  { key: "24", label: "24px" },
];

type StrokeKey = "light" | "regular" | "bold";
const STROKE_MAP: Record<StrokeKey, number> = {
  light: 1.5,
  regular: 2,
  bold: 2.5,
};
const STROKE_TABS: readonly { key: StrokeKey; label: string }[] = [
  { key: "light", label: "Light" },
  { key: "regular", label: "Regular" },
  { key: "bold", label: "Bold" },
];

type ExportFormat = "GIF" | "JSON" | "HTML" | "SVG";

const COLOR_PRESETS: readonly { name: string; primary: string; secondary: string }[] = [
  { name: "Lordicon 默认", primary: "#121331", secondary: "#08a88a" },
  { name: "深海蓝", primary: "#1e293b", secondary: "#2563eb" },
  { name: "暖琥珀", primary: "#27272a", secondary: "#f59e0b" },
  { name: "莓果紫", primary: "#312e81", secondary: "#ec4899" },
];

const DEFAULT_PRIMARY = "#121331";
const DEFAULT_SECONDARY = "#08a88a";
const CYCLE_MS = 2000;

function normalizeHex(input: string, fallback: string): string {
  const clean = input.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{6}$/.test(clean)) return `#${clean.toLowerCase()}`;
  return fallback;
}

export default function LordiconAnimatedDemo() {
  const [family, setFamily] = useState<LordiconFamily>("wired");
  const [selectedId, setSelectedId] = useState<LordiconIconId>("image-mountain");
  const [animState, setAnimState] = useState<LordiconState>("pinch");
  const [query, setQuery] = useState("");
  const [freeOnly, setFreeOnly] = useState(false);

  // Live HEX color state
  const [primaryHex, setPrimaryHex] = useState(DEFAULT_PRIMARY);
  const [primaryDraft, setPrimaryDraft] = useState("121331");
  const [secondaryHex, setSecondaryHex] = useState(DEFAULT_SECONDARY);
  const [secondaryDraft, setSecondaryDraft] = useState("08a88a");
  const [hasCustomPrimary, setHasCustomPrimary] = useState(false);

  // Dark mode detection so default #121331 ink stays legible on dark canvas
  const [isDark, setIsDark] = useState(false);
  useEffect(() => {
    const check = () => setIsDark(document.documentElement.classList.contains("dark"));
    check();
    const obs = new MutationObserver(check);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  const effectivePrimary =
    isDark && !hasCustomPrimary && primaryHex.toLowerCase() === DEFAULT_PRIMARY
      ? "#e2e8f0"
      : primaryHex;

  // Timeline playback state
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0.32);
  const [stagePlayKey, setStagePlayKey] = useState(1);

  // Hover playback for grid cards & UI preview items
  const [hoveredGridId, setHoveredGridId] = useState<LordiconIconId | null>(null);
  const [gridPlayKeys, setGridPlayKeys] = useState<Record<string, number>>({});
  const [hoveredUiKey, setHoveredUiKey] = useState<string | null>(null);
  const [uiPlayKeys, setUiPlayKeys] = useState<Record<string, number>>({});

  // Export panel
  const [exportFormat, setExportFormat] = useState<ExportFormat>("GIF");
  const [showExportDrawer, setShowExportDrawer] = useState(false);
  const [copiedExport, setCopiedExport] = useState(false);

  // UI preview bar controls
  const [uiSizeKey, setUiSizeKey] = useState<SizeKey>("20");
  const [strokeKey, setStrokeKey] = useState<StrokeKey>("regular");
  const [activeNav, setActiveNav] = useState<"home" | "chats" | "cog-double" | "lock">("home");

  const selectedMeta: LordiconMeta = useMemo(
    () => LORDICON_CATALOG.find((item) => item.id === selectedId) ?? LORDICON_CATALOG[0],
    [selectedId],
  );

  const availableStates = family === "wired" ? selectedMeta.wiredStates : selectedMeta.systemStates;

  // Keep active animation state valid when switching family or icon
  useEffect(() => {
    if (!availableStates.includes(animState)) {
      setAnimState(availableStates[1] ?? availableStates[0]);
      setStagePlayKey((k) => k + 1);
      setProgress(0);
    }
  }, [availableStates, animState]);

  // 2s timeline loop driver
  const lastFrameRef = useRef<number | null>(null);
  useEffect(() => {
    if (!isPlaying) {
      lastFrameRef.current = null;
      return;
    }
    let raf = 0;
    const tick = (now: number) => {
      if (lastFrameRef.current === null) lastFrameRef.current = now;
      const dt = now - lastFrameRef.current;
      lastFrameRef.current = now;
      setProgress((prev) => {
        const next = prev + dt / CYCLE_MS;
        if (next >= 1) {
          setStagePlayKey((k) => k + 1);
          return next - Math.floor(next);
        }
        return next;
      });
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [isPlaying]);

  const filteredCatalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LORDICON_CATALOG.filter((item) => {
      if (freeOnly && item.pro) return false;
      if (!q) return true;
      return item.slug.includes(q) || item.zhLabel.includes(q) || item.category.includes(q);
    });
  }, [query, freeOnly]);

  const triggerGridIcon = (id: LordiconIconId) => {
    setHoveredGridId(id);
    setGridPlayKeys((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  };

  const triggerUiIcon = (key: string) => {
    setHoveredUiKey(key);
    setUiPlayKeys((prev) => ({ ...prev, [key]: (prev[key] ?? 0) + 1 }));
  };

  const handleSelectIcon = (id: LordiconIconId) => {
    setSelectedId(id);
    setProgress(0);
    setIsPlaying(true);
    setStagePlayKey((k) => k + 1);
  };

  const handleSelectState = (next: LordiconState) => {
    setAnimState(next);
    setProgress(0);
    setIsPlaying(true);
    setStagePlayKey((k) => k + 1);
  };

  const handleReset = () => {
    setPrimaryHex(DEFAULT_PRIMARY);
    setPrimaryDraft("121331");
    setSecondaryHex(DEFAULT_SECONDARY);
    setSecondaryDraft("08a88a");
    setHasCustomPrimary(false);
    setStrokeKey("regular");
    setAnimState("pinch");
    setProgress(0);
    setIsPlaying(true);
    setStagePlayKey((k) => k + 1);
  };

  const handlePreset = (p: string, s: string) => {
    setPrimaryHex(p);
    setPrimaryDraft(p.replace("#", ""));
    setSecondaryHex(s);
    setSecondaryDraft(s.replace("#", ""));
    setHasCustomPrimary(p.toLowerCase() !== DEFAULT_PRIMARY);
  };

  const iconCode = `${family}-outline-${selectedMeta.codeNum}`;
  const exportSnippet = useMemo(() => {
    if (exportFormat === "HTML") {
      return `<lord-icon\n  src="https://cdn.lordicon.com/${iconCode}.json"\n  trigger="hover"\n  state="${animState}"\n  colors="primary:${primaryHex},secondary:${secondaryHex}"\n  style="width:48px;height:48px">\n</lord-icon>`;
    }
    if (exportFormat === "JSON") {
      return JSON.stringify(
        {
          id: iconCode,
          family,
          state: animState,
          duration: "2s",
          stroke: strokeKey,
          colors: family === "wired" ? { primary: primaryHex, secondary: secondaryHex } : { primary: primaryHex },
        },
        null,
        2,
      );
    }
    if (exportFormat === "SVG") {
      return `<!-- ${iconCode} (${animState}) -->\n<svg viewBox="0 0 32 32" stroke="${primaryHex}" stroke-width="${STROKE_MAP[strokeKey]}">...</svg>`;
    }
    return `Export GIF: ${selectedMeta.slug}-${family}-${animState}.gif (2s · 60fps · ${primaryHex}${family === "wired" ? ` / ${secondaryHex}` : ""})`;
  }, [exportFormat, iconCode, animState, primaryHex, secondaryHex, family, strokeKey, selectedMeta.slug]);

  const handleExportClick = () => {
    setShowExportDrawer(true);
    setCopiedExport(true);
    navigator.clipboard?.writeText(exportSnippet).catch(() => {});
    window.setTimeout(() => setCopiedExport(false), 1600);
  };

  const strokeWidth = STROKE_MAP[strokeKey];
  const uiSize = Number(uiSizeKey);

  return (
    <div className="mx-auto w-full max-w-[576px] space-y-3 text-foreground">
      {/* Lordicon Main Studio Frame: Top Filter Bar + Split (Icon Grid | Right Editor Panel) */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        {/* Top Bar matching Lordicon screenshots */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-[#fbfcfd] px-3 py-2.5 dark:bg-muted/30">
          <VariantTabs
            items={FAMILY_TABS}
            value={family}
            onChange={(next) => {
              setFamily(next);
              setStagePlayKey((k) => k + 1);
            }}
            ariaLabel="Lordicon 风格族系"
          />
          <div className="flex flex-1 items-center justify-end gap-2">
            <div className="relative min-w-[120px] max-w-[165px] flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search icons"
                aria-label="搜索 Lordicon 图标"
                className="h-7.5 w-full rounded-lg border border-border bg-background pr-2 pl-7 text-[11px] outline-none placeholder:text-muted-foreground focus:border-[#08c18a]"
              />
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={freeOnly}
              onClick={() => setFreeOnly((v) => !v)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-muted-foreground select-none hover:text-foreground"
            >
              <span
                className={cn(
                  "relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors",
                  freeOnly ? "bg-[#08c18a]" : "bg-neutral-300 dark:bg-neutral-700",
                )}
              >
                <span
                  className={cn(
                    "inline-block size-3 rounded-full bg-white shadow-xs transition-transform",
                    freeOnly ? "translate-x-3.5" : "translate-x-0.5",
                  )}
                />
              </span>
              <span className="whitespace-nowrap">Free only</span>
            </button>
          </div>
        </div>

        {/* Main Split: Left Popular Grid + Right Inspector/Editor */}
        <div className="flex flex-col sm:flex-row">
          {/* Left: Popular Icon Grid */}
          <div className="min-w-0 flex-1 bg-[#f8f9fb] p-3 dark:bg-background/60">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold tracking-tight text-foreground">Popular</span>
              <span className="text-[10px] text-muted-foreground">
                悬停预览动效 · 点击进右侧编辑器 ({filteredCatalog.length})
              </span>
            </div>

            {filteredCatalog.length === 0 ? (
              <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-border text-xs text-muted-foreground">
                未找到匹配图标
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {filteredCatalog.map((item) => {
                  const isSelected = item.id === selectedId;
                  const isHovered = hoveredGridId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectIcon(item.id)}
                      onMouseEnter={() => triggerGridIcon(item.id)}
                      onMouseLeave={() => setHoveredGridId((cur) => (cur === item.id ? null : cur))}
                      className={cn(
                        "group relative flex h-[86px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border bg-card px-1.5 pt-2 pb-1.5 transition-all",
                        isSelected
                          ? "border-[#08c18a] ring-1 ring-[#08c18a]/30"
                          : "border-border/70 hover:border-neutral-300 dark:hover:border-neutral-600",
                      )}
                    >
                      {item.pro && (
                        <span className="absolute top-1.5 left-1.5 rounded bg-[#eef0ff] px-1 py-0.2 text-[8.5px] font-bold tracking-wide text-[#4f46e5] dark:bg-indigo-500/20 dark:text-indigo-300">
                          PRO
                        </span>
                      )}
                      {item.dot && family === "system" && (
                        <span className="absolute right-1.5 bottom-1.5 size-1 rounded-full bg-[#3b82f6]" />
                      )}
                      <LordiconGlyph
                        id={item.id}
                        family={family}
                        state={isSelected ? animState : "select"}
                        size={28}
                        strokeWidth={strokeWidth}
                        primaryColor={effectivePrimary}
                        secondaryColor={secondaryHex}
                        active={isHovered}
                        playKey={gridPlayKeys[item.id] ?? 0}
                      />
                      <span className="w-full truncate text-center text-[10px] font-medium text-muted-foreground group-hover:text-foreground">
                        {item.slug}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Lordicon Editor Inspector */}
          <div className="flex w-full shrink-0 flex-col border-t border-border bg-card sm:w-[234px] sm:border-t-0 sm:border-l">
            {/* Selected Icon Header */}
            <div className="flex items-center justify-between border-b border-border px-3 py-2">
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-foreground">{selectedMeta.slug}</div>
                <div className="font-mono text-[10px] text-muted-foreground">{iconCode}</div>
              </div>
              <span className="rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-[#08a88a]">
                {selectedMeta.zhLabel}
              </span>
            </div>

            {/* Checkerboard Preview Stage + Timeline Scrubber */}
            <div className="border-b border-border px-3 pt-2.5 pb-2.5">
              <button
                type="button"
                onClick={() => {
                  setProgress(0);
                  setIsPlaying(true);
                  setStagePlayKey((k) => k + 1);
                }}
                title="点击重播当前状态动效"
                className="lordicon-animated-checkerboard mx-auto flex h-[96px] w-[124px] cursor-pointer items-center justify-center rounded-md border border-border/60 transition-transform active:scale-[0.98]"
              >
                <LordiconGlyph
                  id={selectedId}
                  family={family}
                  state={animState}
                  size={60}
                  strokeWidth={strokeWidth}
                  primaryColor={effectivePrimary}
                  secondaryColor={secondaryHex}
                  active={isPlaying}
                  playKey={stagePlayKey}
                />
              </button>

              {/* Play/Pause + Scrubber Bar + 2s */}
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying((p) => {
                      const next = !p;
                      if (next) setStagePlayKey((k) => k + 1);
                      return next;
                    });
                  }}
                  aria-label={isPlaying ? "暂停动画" : "播放动画"}
                  className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  {isPlaying ? <Pause className="size-3.5 fill-current" /> : <Play className="size-3.5 fill-current" />}
                </button>
                <div className="relative flex h-4 flex-1 items-center">
                  <div className="h-[2.5px] w-full overflow-hidden rounded-full bg-emerald-500/20">
                    <div
                      className="h-full bg-[#08c18a]"
                      style={{ width: `${Math.round(progress * 100)}%` }}
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(progress * 100)}
                    aria-label="动画时间轴"
                    onChange={(e) => {
                      setProgress(Number(e.target.value) / 100);
                      setStagePlayKey((k) => k + 1);
                    }}
                    className="lordicon-animated-scrubber absolute inset-0 m-0 h-4 w-full"
                  />
                </div>
                <span className="shrink-0 font-mono text-[10px] text-muted-foreground tabular-nums">2s</span>
              </div>

              {/* Format select + Lordicon Emerald Export Button */}
              <div className="mt-2.5 flex items-center gap-1.5">
                <select
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value as ExportFormat)}
                  aria-label="导出格式"
                  className="h-8 w-[80px] cursor-pointer rounded-md border border-border bg-background px-2 text-xs font-medium text-foreground outline-none focus:border-[#08c18a]"
                >
                  <option value="GIF">GIF</option>
                  <option value="HTML">HTML</option>
                  <option value="JSON">JSON</option>
                  <option value="SVG">SVG</option>
                </select>
                <button
                  type="button"
                  onClick={handleExportClick}
                  className="inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1 rounded-md bg-[#08c18a] px-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#06ad7b]"
                >
                  {copiedExport ? (
                    <>
                      <Check className="size-3.5" />
                      <span>已复制</span>
                    </>
                  ) : (
                    <span>Export</span>
                  )}
                </button>
              </div>
            </div>

            {/* Editor Header + Reset */}
            <div className="flex items-center justify-between border-b border-border px-3 py-1.5">
              <span className="text-[11px] font-semibold text-foreground">Editor</span>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex cursor-pointer items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="size-3" />
                <span>Reset</span>
              </button>
            </div>

            {/* Animation State Machine Selector */}
            <div className="space-y-2.5 p-3">
              <div>
                <div className="mb-1.5 text-[10px] font-medium text-muted-foreground">Animation</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {availableStates.map((st) => {
                    const activeState = animState === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleSelectState(st)}
                        className="group flex cursor-pointer flex-col items-center gap-1"
                      >
                        <div
                          className={cn(
                            "flex h-10 w-full items-center justify-center rounded-md border bg-[#f8f9fb] transition-all dark:bg-muted/40",
                            activeState
                              ? "border-[#08c18a] bg-card ring-1 ring-[#08c18a]/30"
                              : "border-transparent hover:border-border",
                          )}
                        >
                          <LordiconGlyph
                            id={selectedId}
                            family={family}
                            state={st}
                            size={22}
                            strokeWidth={1.8}
                            primaryColor={effectivePrimary}
                            secondaryColor={secondaryHex}
                            active={false}
                          />
                        </div>
                        <span
                          className={cn(
                            "text-[10px] leading-none",
                            activeState ? "font-semibold text-foreground" : "text-muted-foreground",
                          )}
                        >
                          {st}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Colors (Live Primary + Secondary HEX editor) */}
              <div className="space-y-1.5 border-t border-border pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-medium text-muted-foreground">Colors</span>
                  <div className="flex items-center gap-1">
                    {COLOR_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        title={preset.name}
                        onClick={() => handlePreset(preset.primary, preset.secondary)}
                        className="relative flex size-4 cursor-pointer overflow-hidden rounded-full border border-border transition-transform hover:scale-110"
                      >
                        <span className="h-full w-1/2" style={{ backgroundColor: preset.primary }} />
                        <span className="h-full w-1/2" style={{ backgroundColor: preset.secondary }} />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Primary HEX input */}
                <div className="flex items-center gap-1.5">
                  <label className="relative size-6 shrink-0 cursor-pointer overflow-hidden rounded border border-border">
                    <input
                      type="color"
                      value={primaryHex}
                      onChange={(e) => {
                        setPrimaryHex(e.target.value);
                        setPrimaryDraft(e.target.value.replace("#", ""));
                        setHasCustomPrimary(true);
                      }}
                      aria-label="主色选择"
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                    <span className="block h-full w-full" style={{ backgroundColor: effectivePrimary }} />
                  </label>
                  <div className="flex h-6 flex-1 items-center rounded border border-border bg-muted/40 px-1.5">
                    <input
                      type="text"
                      value={hasCustomPrimary ? primaryDraft : effectivePrimary.replace("#", "")}
                      maxLength={7}
                      aria-label="主色 HEX"
                      onChange={(e) => {
                        const v = e.target.value;
                        setPrimaryDraft(v);
                        setHasCustomPrimary(true);
                        const norm = normalizeHex(v, "");
                        if (norm) setPrimaryHex(norm);
                      }}
                      onBlur={() => setPrimaryDraft(primaryHex.replace("#", ""))}
                      className="w-full bg-transparent font-mono text-[10.5px] text-foreground uppercase outline-none"
                    />
                    <span className="text-[9.5px] text-muted-foreground">hex</span>
                  </div>
                </div>

                {/* Secondary HEX input (Wired Outline dual-tone) */}
                {family === "wired" && (
                  <div className="flex items-center gap-1.5">
                    <label className="relative size-6 shrink-0 cursor-pointer overflow-hidden rounded border border-border">
                      <input
                        type="color"
                        value={secondaryHex}
                        onChange={(e) => {
                          setSecondaryHex(e.target.value);
                          setSecondaryDraft(e.target.value.replace("#", ""));
                        }}
                        aria-label="辅色选择"
                        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                      />
                      <span className="block h-full w-full" style={{ backgroundColor: secondaryHex }} />
                    </label>
                    <div className="flex h-6 flex-1 items-center rounded border border-border bg-muted/40 px-1.5">
                      <input
                        type="text"
                        value={secondaryDraft}
                        maxLength={7}
                        aria-label="辅色 HEX"
                        onChange={(e) => {
                          const v = e.target.value;
                          setSecondaryDraft(v);
                          const norm = normalizeHex(v, "");
                          if (norm) setSecondaryHex(norm);
                        }}
                        onBlur={() => setSecondaryDraft(secondaryHex.replace("#", ""))}
                        className="w-full bg-transparent font-mono text-[10.5px] text-foreground uppercase outline-none"
                      />
                      <span className="text-[9.5px] text-muted-foreground">2nd</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Inline Export Drawer (non-modal, inside card) */}
        {showExportDrawer && (
          <div className="border-t border-border bg-muted/40 px-3 py-2.5">
            <div className="mb-1.5 flex items-center justify-between text-[11px]">
              <span className="font-medium text-foreground">
                导出预览 · {exportFormat}（{iconCode} / {animState}）
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportClick}
                  className="inline-flex cursor-pointer items-center gap-1 text-[10px] font-medium text-[#08a88a] hover:underline"
                >
                  <Copy className="size-3" />
                  <span>{copiedExport ? "已复制" : "复制"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowExportDrawer(false)}
                  className="cursor-pointer text-[10px] text-muted-foreground hover:text-foreground"
                >
                  收起
                </button>
              </div>
            </div>
            <pre className="overflow-x-auto rounded-md border border-border bg-background p-2 font-mono text-[10px] leading-relaxed text-foreground">
              {exportSnippet}
            </pre>
          </div>
        )}
      </div>

      {/* Bottom: 16/20/24px Size & Stroke Controls + Real UI Embedding */}
      <div className="rounded-xl border border-border bg-card p-3 shadow-xs">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-medium text-muted-foreground">尺寸</span>
            <VariantTabs items={SIZE_TABS} value={uiSizeKey} onChange={setUiSizeKey} ariaLabel="实装图标尺寸" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-medium text-muted-foreground">线宽</span>
            <VariantTabs items={STROKE_TABS} value={strokeKey} onChange={setStrokeKey} ariaLabel="线宽切换" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[175px_1fr]">
          {/* Mini Sidebar Navigation */}
          <div className="space-y-1 rounded-lg border border-border/80 bg-muted/25 p-1.5">
            {(
              [
                { id: "home", label: "工作台概览" },
                { id: "chats", label: "消息会话", badge: "4" },
                { id: "cog-double", label: "动效配置" },
                { id: "lock", label: "权限与安全" },
              ] as const
            ).map((nav) => {
              const active = activeNav === nav.id;
              const uiKey = `nav-${nav.id}`;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => {
                    setActiveNav(nav.id);
                    triggerUiIcon(uiKey);
                  }}
                  onMouseEnter={() => triggerUiIcon(uiKey)}
                  onMouseLeave={() => setHoveredUiKey((k) => (k === uiKey ? null : k))}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-left text-xs transition-colors",
                    active
                      ? "bg-card font-medium text-foreground shadow-2xs"
                      : "text-muted-foreground hover:bg-card/60 hover:text-foreground",
                  )}
                >
                  <span className="flex items-center gap-2">
                    <LordiconGlyph
                      id={nav.id}
                      family={family}
                      state="select"
                      size={uiSize}
                      strokeWidth={strokeWidth}
                      primaryColor={effectivePrimary}
                      secondaryColor={secondaryHex}
                      active={hoveredUiKey === uiKey}
                      playKey={uiPlayKeys[uiKey] ?? 0}
                    />
                    <span>{nav.label}</span>
                  </span>
                  {"badge" in nav && nav.badge && (
                    <span className="rounded-full bg-[#08c18a]/15 px-1.5 text-[10px] font-semibold text-[#08a88a] tabular-nums">
                      {nav.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Search Input + Action Buttons */}
          <div className="flex flex-col justify-between gap-2.5 rounded-lg border border-border/80 bg-muted/25 p-2.5">
            <div
              onMouseEnter={() => triggerUiIcon("ui-search")}
              onMouseLeave={() => setHoveredUiKey((k) => (k === "ui-search" ? null : k))}
              className="flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-2.5"
            >
              <LordiconGlyph
                id="magnifier"
                family={family}
                state="select"
                size={uiSize}
                strokeWidth={strokeWidth}
                primaryColor={effectivePrimary}
                secondaryColor={secondaryHex}
                active={hoveredUiKey === "ui-search"}
                playKey={uiPlayKeys["ui-search"] ?? 0}
              />
              <input
                type="text"
                placeholder="悬停触发搜索框与按钮联动动效..."
                aria-label="界面实装搜索框"
                className="w-full bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
              />
            </div>

            <div
              onMouseEnter={() => triggerUiIcon("ui-check")}
              onMouseLeave={() => setHoveredUiKey((k) => (k === "ui-check" ? null : k))}
              className="flex items-center justify-between rounded-md border border-border/60 bg-card/70 px-2.5 py-1.5 text-[11px] text-muted-foreground"
            >
              <span className="flex items-center gap-1.5">
                <LordiconGlyph
                  id="check"
                  family={family}
                  state="select"
                  size={Math.min(uiSize, 18)}
                  strokeWidth={strokeWidth}
                  primaryColor={effectivePrimary}
                  secondaryColor={secondaryHex}
                  active={hoveredUiKey === "ui-check"}
                  playKey={uiPlayKeys["ui-check"] ?? 0}
                />
                <span>当前：{family === "wired" ? "Wired 双色" : "System 单色"} · {animState}</span>
              </span>
              <span className="font-mono text-[10px] text-[#08a88a]">{uiSize}px</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => triggerUiIcon("ui-rocket")}
                onMouseEnter={() => triggerUiIcon("ui-rocket")}
                onMouseLeave={() => setHoveredUiKey((k) => (k === "ui-rocket" ? null : k))}
                className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#08c18a] px-3 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[#06ad7b]"
              >
                <LordiconGlyph
                  id="rocket"
                  family={family}
                  state="select"
                  size={uiSize}
                  strokeWidth={strokeWidth}
                  primaryColor="#ffffff"
                  secondaryColor="#d1fae5"
                  active={hoveredUiKey === "ui-rocket"}
                  playKey={uiPlayKeys["ui-rocket"] ?? 0}
                />
                <span>发布上线</span>
              </button>

              <button
                type="button"
                onClick={() => triggerUiIcon("ui-upload")}
                onMouseEnter={() => triggerUiIcon("ui-upload")}
                onMouseLeave={() => setHoveredUiKey((k) => (k === "ui-upload" ? null : k))}
                className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground hover:bg-muted"
              >
                <LordiconGlyph
                  id="upload"
                  family={family}
                  state="select"
                  size={uiSize}
                  strokeWidth={strokeWidth}
                  primaryColor={effectivePrimary}
                  secondaryColor={secondaryHex}
                  active={hoveredUiKey === "ui-upload"}
                  playKey={uiPlayKeys["ui-upload"] ?? 0}
                />
                <span>上传素材</span>
              </button>

              <button
                type="button"
                onClick={() => triggerUiIcon("ui-bell")}
                onMouseEnter={() => triggerUiIcon("ui-bell")}
                onMouseLeave={() => setHoveredUiKey((k) => (k === "ui-bell" ? null : k))}
                aria-label="通知提醒"
                className="relative inline-flex size-8.5 cursor-pointer items-center justify-center rounded-lg border border-border bg-card hover:bg-muted"
              >
                <LordiconGlyph
                  id="bell"
                  family={family}
                  state="select"
                  size={uiSize}
                  strokeWidth={strokeWidth}
                  primaryColor={effectivePrimary}
                  secondaryColor={secondaryHex}
                  active={hoveredUiKey === "ui-bell"}
                  playKey={uiPlayKeys["ui-bell"] ?? 0}
                />
                <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-[#08c18a]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
