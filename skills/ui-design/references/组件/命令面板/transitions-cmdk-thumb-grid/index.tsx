// 自建仿制：参考 https://transitions.dev/ （站内 ⌘K 搜索），不是原作代码
// 分类胶囊（All / Essential / AI Agents / Effects / Texts / Images / Community New）+ 3 列缩略图网格 + 输入后出现 Pages / Actions 文字行 + Community 缩放实时小组件预览；
// 弹层约束在 Demo 框内（absolute），默认打开但不自动聚焦，⌘K / Esc 只在框内生效。

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bell,
  BookOpen,
  Check,
  Copy,
  Moon,
  Plus,
  Search,
  Sparkles,
  Star,
  Terminal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import "./transitions-cmdk.css";

type CategoryKey =
  | "all"
  | "essential"
  | "ai-agents"
  | "effects"
  | "texts"
  | "images"
  | "community";

interface CategoryDef {
  key: CategoryKey;
  label: string;
  isNew?: boolean;
}

const CATEGORIES: CategoryDef[] = [
  { key: "all", label: "All" },
  { key: "essential", label: "Essential" },
  { key: "ai-agents", label: "AI Agents" },
  { key: "effects", label: "Effects" },
  { key: "texts", label: "Texts" },
  { key: "images", label: "Images" },
  { key: "community", label: "Community", isNew: true },
];

interface PageItem {
  id: string;
  title: string;
  subtitle: string;
  keywords: string[];
  icon: "sparkles" | "star" | "book";
}

interface ActionItem {
  id: string;
  title: string;
  keywords: string[];
  icon: "moon" | "copy" | "terminal";
}

interface TileItem {
  id: string;
  title: string;
  category: Exclude<CategoryKey, "all">;
  pro?: boolean;
  keywords: string[];
  renderPreview: (hovered: boolean) => React.ReactNode;
}

const PAGES: PageItem[] = [
  {
    id: "page-docs",
    title: "Docs",
    subtitle: "Introduction, installation, accessibility",
    keywords: ["docs", "documentation", "guide", "install", "accessibility"],
    icon: "sparkles",
  },
  {
    id: "page-pricing",
    title: "Transitions Pro",
    subtitle: "Pricing",
    keywords: ["pricing", "pro", "plan", "upgrade", "license"],
    icon: "star",
  },
  {
    id: "page-community",
    title: "Community",
    subtitle: "Browse community transitions",
    keywords: ["community", "showcase", "submit", "gallery"],
    icon: "book",
  },
];

const ACTIONS: ActionItem[] = [
  {
    id: "action-dark",
    title: "Toggle dark mode",
    keywords: ["dark", "light", "theme", "mode", "appearance"],
    icon: "moon",
  },
  {
    id: "action-cli",
    title: "Copy CLI install command",
    keywords: ["copy", "cli", "install", "npm", "npx"],
    icon: "terminal",
  },
  {
    id: "action-link",
    title: "Copy current page link",
    keywords: ["copy", "link", "share", "url"],
    icon: "copy",
  },
];

const CONFETTI_DOTS = [
  { x: 18, y: 20, c: "#f43f5e", r: 15 },
  { x: 34, y: 14, c: "#f59e0b", r: -25 },
  { x: 52, y: 12, c: "#10b981", r: 40 },
  { x: 70, y: 18, c: "#3b82f6", r: -10 },
  { x: 84, y: 28, c: "#a855f7", r: 30 },
  { x: 24, y: 72, c: "#3b82f6", r: -35 },
  { x: 42, y: 80, c: "#f43f5e", r: 20 },
  { x: 64, y: 78, c: "#f59e0b", r: -15 },
  { x: 78, y: 68, c: "#10b981", r: 50 },
  { x: 14, y: 48, c: "#a855f7", r: 12 },
  { x: 86, y: 52, c: "#ec4899", r: -28 },
  { x: 48, y: 28, c: "#06b6d4", r: 18 },
];

const TILES: TileItem[] = [
  {
    id: "card-resize",
    title: "Card resize",
    category: "essential",
    keywords: ["card", "resize", "height", "layout", "morph"],
    renderPreview: (hovered) => (
      <div
        className={cn(
          "w-[74%] rounded-lg border border-neutral-200/80 bg-white p-2.5 shadow-[0_4px_12px_rgba(0,0,0,0.05)] transition-all duration-300 dark:border-neutral-700 dark:bg-neutral-800",
          hovered ? "scale-[1.03] py-3.5" : "py-2.5",
        )}
      >
        <div className="mb-1.5 h-1.5 w-10 rounded-full bg-neutral-200 dark:bg-neutral-600" />
        <div className="mb-1 h-1.5 w-full rounded-full bg-neutral-200/80 dark:bg-neutral-700" />
        <div className="mb-2 h-1.5 w-4/5 rounded-full bg-neutral-200/80 dark:bg-neutral-700" />
        <div className="h-1.5 w-3/5 rounded-full bg-neutral-100 dark:bg-neutral-700/70" />
      </div>
    ),
  },
  {
    id: "number-pop",
    title: "Number pop-in",
    category: "essential",
    keywords: ["number", "counter", "pop", "digits", "price"],
    renderPreview: (hovered) => (
      <span
        className={cn(
          "font-sans text-[15px] font-medium tracking-tight text-neutral-900 tabular-nums transition-transform duration-200 dark:text-neutral-100",
          hovered && "scale-110",
        )}
      >
        {hovered ? "84.20" : "65.78"}
      </span>
    ),
  },
  {
    id: "notification-badge",
    title: "Notification badge",
    category: "essential",
    keywords: ["notification", "badge", "bell", "alert", "dot"],
    renderPreview: (hovered) => (
      <div className="relative flex size-9 items-center justify-center rounded-full border border-neutral-200/90 bg-white shadow-xs dark:border-neutral-700 dark:bg-neutral-800">
        <Bell
          className={cn(
            "size-4 text-neutral-700 transition-transform duration-300 dark:text-neutral-200",
            hovered && "-rotate-12",
          )}
        />
        <span
          className={cn(
            "absolute -top-0.5 -right-0.5 flex size-3.5 items-center justify-center rounded-full bg-red-500 text-[8px] font-bold text-white transition-transform duration-200",
            hovered ? "scale-110" : "scale-90 opacity-0",
          )}
        >
          3
        </span>
      </div>
    ),
  },
  {
    id: "text-states-swap",
    title: "Text states swap",
    category: "texts",
    keywords: ["text", "states", "swap", "transaction", "status", "label"],
    renderPreview: (hovered) => (
      <span className="px-2 text-center text-[10.5px] font-medium text-neutral-800 transition-opacity duration-200 dark:text-neutral-200">
        {hovered ? "Payment confirmed" : "Transaction processing..."}
      </span>
    ),
  },
  {
    id: "menu-dropdown",
    title: "Menu dropdown",
    category: "essential",
    keywords: ["menu", "dropdown", "popover", "list"],
    renderPreview: (hovered) => (
      <div
        className={cn(
          "w-[72%] space-y-2 rounded-lg border border-neutral-200/80 bg-white p-2.5 shadow-[0_6px_16px_rgba(0,0,0,0.06)] transition-transform duration-200 dark:border-neutral-700 dark:bg-neutral-800",
          hovered && "-translate-y-0.5 scale-[1.03]",
        )}
      >
        <div className="h-1.5 w-4/5 rounded-full bg-neutral-200 dark:bg-neutral-600" />
        <div className="h-1.5 w-3/5 rounded-full bg-neutral-200/80 dark:bg-neutral-700" />
        <div className="h-1.5 w-full rounded-full bg-neutral-100 dark:bg-neutral-700/70" />
      </div>
    ),
  },
  {
    id: "confetti-burst",
    title: "Confetti burst",
    category: "effects",
    pro: true,
    keywords: ["confetti", "burst", "celebrate", "particles", "effect"],
    renderPreview: (hovered) => (
      <div className="relative flex size-full items-center justify-center overflow-hidden">
        {CONFETTI_DOTS.map((d, idx) => (
          <span
            key={idx}
            className="absolute h-1 w-1.5 rounded-[1px] transition-transform duration-300"
            style={{
              left: `${d.x}%`,
              top: `${d.y}%`,
              backgroundColor: d.c,
              transform: `rotate(${d.r}deg) scale(${hovered ? 1.25 : 1})`,
            }}
          />
        ))}
        <span className="relative z-10 rounded-full bg-neutral-200/90 px-2.5 py-1 text-[9.5px] font-medium text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200">
          Animate
        </span>
      </div>
    ),
  },
  {
    id: "shimmer-text",
    title: "Shimmer text",
    category: "ai-agents",
    keywords: ["shimmer", "text", "ai", "loading", "planning", "agent"],
    renderPreview: () => (
      <span className="transitions-cmdk-thumb-grid-shimmer-text px-2 text-center text-[11px] font-medium">
        Planning next moves
      </span>
    ),
  },
  {
    id: "organic-shimmer",
    title: "Organic shimmer",
    category: "ai-agents",
    pro: true,
    keywords: ["organic", "shimmer", "glow", "orb", "ai", "agent"],
    renderPreview: () => (
      <div className="flex flex-col items-center gap-2">
        <div className="relative size-12 overflow-hidden rounded-xl border border-neutral-200/60 bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800">
          <div
            className="absolute inset-0 opacity-85"
            style={{
              background:
                "radial-gradient(circle at 78% 85%, rgba(167,139,250,0.7), transparent 58%), radial-gradient(circle at 82% 28%, rgba(244,114,182,0.45), transparent 55%), radial-gradient(circle at 22% 75%, rgba(96,165,250,0.35), transparent 55%)",
              animation: "transitions-cmdk-thumb-grid-orb 3.6s ease-in-out infinite",
            }}
          />
        </div>
        <span className="rounded-full bg-neutral-200/80 px-2.5 py-0.5 text-[9.5px] font-medium text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200">
          Stop
        </span>
      </div>
    ),
  },
  {
    id: "spinner-check-morph",
    title: "Spinner to check morph",
    category: "ai-agents",
    pro: true,
    keywords: ["spinner", "check", "morph", "subtasks", "ai", "agent"],
    renderPreview: (hovered) => (
      <div className="flex flex-col items-center gap-2.5 px-2">
        <div className="flex items-center gap-2">
          {hovered ? (
            <span className="flex size-4 items-center justify-center rounded-full bg-emerald-500 text-white">
              <Check className="size-2.5" strokeWidth={3} />
            </span>
          ) : (
            <span
              className="size-4 rounded-full border-[1.75px] border-neutral-300 border-t-neutral-700 dark:border-neutral-600 dark:border-t-neutral-200"
              style={{ animation: "transitions-cmdk-thumb-grid-spin 1.1s linear infinite" }}
            />
          )}
          <div className="text-left leading-tight">
            <div className="text-[9.5px] font-medium text-neutral-900 dark:text-neutral-100">
              Build demo page
            </div>
            <div className="text-[8.5px] text-neutral-400">8 subtasks</div>
          </div>
        </div>
        <span className="rounded-full bg-neutral-200/80 px-2.5 py-0.5 text-[9px] font-medium text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200">
          Animate
        </span>
      </div>
    ),
  },
  {
    id: "pro-gradient-text",
    title: "Pro gradient text",
    category: "ai-agents",
    pro: true,
    keywords: ["pro", "gradient", "text", "color", "ai"],
    renderPreview: () => (
      <span
        className="bg-clip-text text-[22px] font-semibold tracking-tight text-transparent"
        style={{
          backgroundImage: "linear-gradient(95deg, #65a30d 0%, #eab308 48%, #16a34a 100%)",
        }}
      >
        Pro
      </span>
    ),
  },
  {
    id: "thinking-states",
    title: "Thinking states",
    category: "ai-agents",
    keywords: ["thinking", "states", "shimmer", "workplace", "ai", "agent"],
    renderPreview: (hovered) => (
      <span className="transitions-cmdk-thumb-grid-shimmer-text px-2 text-center text-[10.5px] font-medium">
        {hovered ? "Analyzing context..." : "Setting up a workplace"}
      </span>
    ),
  },
  {
    id: "reasoning-stream",
    title: "Reasoning stream",
    category: "ai-agents",
    keywords: ["reasoning", "stream", "thinking", "ai", "agent", "chain"],
    renderPreview: () => (
      <div className="relative mx-2.5 overflow-hidden rounded-lg border border-neutral-200/70 bg-white p-2 text-left text-[7.5px] leading-[1.35] text-neutral-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
        Two things could explain the lag: the blur is re-running every frame, or the mask is forcing
        a repaint.
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-white to-transparent dark:from-neutral-800" />
      </div>
    ),
  },
  {
    id: "floating-action",
    title: "Floating action",
    category: "effects",
    pro: true,
    keywords: ["floating", "fab", "action", "plus", "button", "effect"],
    renderPreview: (hovered) => (
      <div className="flex flex-col items-center gap-1.5">
        <div
          className={cn(
            "flex gap-1 transition-all duration-200",
            hovered ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
          )}
        >
          <span className="size-3.5 rounded-full bg-neutral-200 dark:bg-neutral-700" />
          <span className="size-3.5 rounded-full bg-neutral-200 dark:bg-neutral-700" />
        </div>
        <span
          className={cn(
            "flex size-8 items-center justify-center rounded-full border border-neutral-200 bg-white shadow-xs transition-transform duration-200 dark:border-neutral-700 dark:bg-neutral-800",
            hovered && "rotate-45",
          )}
        >
          <Plus className="size-3.5 text-neutral-700 dark:text-neutral-200" />
        </span>
      </div>
    ),
  },
  {
    id: "blur-reveal",
    title: "Blur reveal",
    category: "texts",
    keywords: ["blur", "reveal", "text", "headline", "typography"],
    renderPreview: (hovered) => (
      <div className="flex items-center gap-1 text-[11px] font-medium text-neutral-800 dark:text-neutral-200">
        <span>Craft</span>
        <span
          className={cn(
            "transition-all duration-300",
            hovered ? "opacity-100 [filter:blur(0)]" : "opacity-55 [filter:blur(1.5px)]",
          )}
        >
          in motion
        </span>
      </div>
    ),
  },
  {
    id: "image-lightbox",
    title: "Image zoom",
    category: "images",
    keywords: ["image", "zoom", "lightbox", "gallery", "photo"],
    renderPreview: (hovered) => (
      <div
        className={cn(
          "h-12 w-16 rounded-lg bg-gradient-to-br from-sky-200 via-indigo-200 to-rose-200 shadow-xs transition-transform duration-300 dark:from-sky-900 dark:via-indigo-900 dark:to-rose-900",
          hovered && "scale-110",
        )}
      />
    ),
  },
  {
    id: "image-compare",
    title: "Before / After wipe",
    category: "images",
    pro: true,
    keywords: ["image", "compare", "before", "after", "wipe", "slider"],
    renderPreview: (hovered) => (
      <div className="relative h-12 w-16 overflow-hidden rounded-lg border border-neutral-200/80 dark:border-neutral-700">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-100 to-orange-200 dark:from-amber-900/60 dark:to-orange-900/60" />
        <div
          className="absolute inset-y-0 left-0 bg-gradient-to-br from-slate-200 to-slate-300 transition-all duration-300 dark:from-slate-700 dark:to-slate-800"
          style={{ width: hovered ? "68%" : "46%" }}
        />
        <div
          className="absolute inset-y-0 w-[1.5px] bg-white shadow transition-all duration-300"
          style={{ left: hovered ? "68%" : "46%" }}
        />
      </div>
    ),
  },
  // Community 分类：缩小后实时挂载的交互小组件
  {
    id: "community-pill",
    title: "Command pill",
    category: "community",
    keywords: ["community", "pill", "command", "shortcut", "search"],
    renderPreview: () => (
      <div className="scale-[0.82] rounded-full border border-neutral-200 bg-white px-3 py-1.5 shadow-xs dark:border-neutral-700 dark:bg-neutral-800">
        <div className="flex items-center gap-2 text-[11px] text-neutral-500 dark:text-neutral-300">
          <Search className="size-3" />
          <span>Quick jump</span>
          <kbd className="rounded bg-neutral-100 px-1 py-0.5 text-[9px] font-medium dark:bg-neutral-700">
            ⌘K
          </kbd>
        </div>
      </div>
    ),
  },
  {
    id: "community-island",
    title: "Dynamic status",
    category: "community",
    keywords: ["community", "island", "status", "toast", "dynamic"],
    renderPreview: (hovered) => (
      <div
        className={cn(
          "flex scale-[0.85] items-center gap-2 rounded-full bg-neutral-950 px-3 py-1.5 text-[11px] font-medium text-white shadow-sm transition-all duration-200 dark:bg-neutral-100 dark:text-neutral-950",
          hovered && "px-4",
        )}
      >
        <span className="size-2 rounded-full bg-emerald-400" />
        <span>{hovered ? "Deployed" : "Syncing"}</span>
      </div>
    ),
  },
  {
    id: "community-audio",
    title: "Voice wave bar",
    category: "community",
    keywords: ["community", "voice", "audio", "wave", "equalizer"],
    renderPreview: () => (
      <div className="flex scale-[0.88] items-center gap-1 rounded-full border border-neutral-200 bg-white px-3 py-2 shadow-xs dark:border-neutral-700 dark:bg-neutral-800">
        {[0, 1, 2, 3, 4].map((bar) => (
          <span
            key={bar}
            className="h-3.5 w-[2.5px] rounded-full bg-neutral-800 dark:bg-neutral-200"
            style={{
              animation: `transitions-cmdk-thumb-grid-eq 0.9s ease-in-out ${bar * 0.12}s infinite`,
            }}
          />
        ))}
      </div>
    ),
  },
];

type NavEntry =
  | { kind: "page"; item: PageItem }
  | { kind: "action"; item: ActionItem }
  | { kind: "tile"; item: TileItem };

export default function TransitionsCmdkThumbGridDemo() {
  const [open, setOpen] = React.useState(true);
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<CategoryKey>("all");
  const [activeIdx, setActiveIdx] = React.useState(0);
  const [hoveredTileId, setHoveredTileId] = React.useState<string | null>(null);
  const [localDark, setLocalDark] = React.useState(false);
  const [ran, setRan] = React.useState<string | null>(null);

  const inputRef = React.useRef<HTMLInputElement>(null);
  const focusOnOpenRef = React.useRef(false);

  const openPalette = React.useCallback(() => {
    focusOnOpenRef.current = true;
    setOpen(true);
  }, []);

  React.useEffect(() => {
    if (open && focusOnOpenRef.current) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [open]);

  const trimmed = query.trim().toLowerCase();

  const matchedPages = React.useMemo(() => {
    if (!trimmed) return [];
    return PAGES.filter(
      (p) =>
        p.title.toLowerCase().includes(trimmed) ||
        p.subtitle.toLowerCase().includes(trimmed) ||
        p.keywords.some((k) => k.includes(trimmed)),
    );
  }, [trimmed]);

  const matchedActions = React.useMemo(() => {
    if (!trimmed) return [];
    return ACTIONS.filter(
      (a) =>
        a.title.toLowerCase().includes(trimmed) || a.keywords.some((k) => k.includes(trimmed)),
    );
  }, [trimmed]);

  const matchedTiles = React.useMemo(() => {
    return TILES.filter((t) => {
      if (category !== "all" && t.category !== category) return false;
      if (!trimmed) return true;
      return (
        t.title.toLowerCase().includes(trimmed) ||
        t.category.includes(trimmed) ||
        t.keywords.some((k) => k.includes(trimmed))
      );
    });
  }, [category, trimmed]);

  const navEntries = React.useMemo<NavEntry[]>(() => {
    const out: NavEntry[] = [];
    matchedPages.forEach((item) => out.push({ kind: "page", item }));
    matchedActions.forEach((item) => out.push({ kind: "action", item }));
    matchedTiles.forEach((item) => out.push({ kind: "tile", item }));
    return out;
  }, [matchedPages, matchedActions, matchedTiles]);

  React.useEffect(() => {
    setActiveIdx(0);
  }, [trimmed, category]);

  const executeEntry = React.useCallback((entry: NavEntry) => {
    if (entry.kind === "action" && entry.item.id === "action-dark") {
      setLocalDark((d) => !d);
      setRan("Toggle dark mode");
      return;
    }
    if (entry.kind === "page") {
      setRan(`打开页面：${entry.item.title}`);
      setOpen(false);
    } else if (entry.kind === "action") {
      setRan(entry.item.title);
      setOpen(false);
    } else {
      setRan(`查看动效：${entry.item.title}`);
      setOpen(false);
    }
  }, []);

  const handleFrameKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (open) setOpen(false);
      else openPalette();
      return;
    }
    if (!open) return;
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (!navEntries.length) return;

    const listCount = matchedPages.length + matchedActions.length;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => {
        if (i < listCount) return Math.min(navEntries.length - 1, i + 1);
        return Math.min(navEntries.length - 1, i + 3);
      });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => {
        if (i <= listCount) return Math.max(0, i - 1);
        return Math.max(listCount - 1 >= 0 ? listCount - 1 : 0, i - 3);
      });
    } else if (e.key === "ArrowRight") {
      if (activeIdx >= listCount) {
        e.preventDefault();
        setActiveIdx((i) => Math.min(navEntries.length - 1, i + 1));
      }
    } else if (e.key === "ArrowLeft") {
      if (activeIdx >= listCount) {
        e.preventDefault();
        setActiveIdx((i) => Math.max(listCount, i - 1));
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      const chosen = navEntries[activeIdx];
      if (chosen) executeEntry(chosen);
    }
  };

  const activeCategoryLabel =
    category === "all"
      ? trimmed
        ? "Transitions"
        : null
      : CATEGORIES.find((c) => c.key === category)?.label ?? null;

  const hasAnyResults =
    matchedPages.length > 0 || matchedActions.length > 0 || matchedTiles.length > 0;

  return (
    <div
      tabIndex={-1}
      onKeyDown={handleFrameKeyDown}
      className={cn(
        "relative h-[540px] w-full overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100 text-neutral-900 outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100",
        localDark && "dark",
      )}
    >
      {/* 模拟原站背景：顶栏 + 触发搜索按钮 + 标题 */}
      <div
        className={cn(
          "flex h-full flex-col bg-neutral-50 transition-[filter] duration-200 dark:bg-neutral-950",
          open && "blur-[3px]",
        )}
      >
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-neutral-200/80 bg-white/80 px-4 dark:border-neutral-800 dark:bg-neutral-900/80">
          <div className="flex items-center gap-4">
            <span className="text-xs font-semibold tracking-tight">Transitions.dev</span>
            <span className="hidden text-xs text-neutral-400 sm:inline">Library</span>
            <span className="hidden text-xs text-neutral-400 sm:inline">Community</span>
            <span className="hidden text-xs text-neutral-400 sm:inline">Docs</span>
          </div>
          <button
            type="button"
            onClick={openPalette}
            className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border border-neutral-200 bg-neutral-100/80 px-3 text-xs text-neutral-500 transition-colors hover:bg-neutral-200/70 hover:text-neutral-900 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
          >
            <Search className="size-3.5" />
            <span>Search</span>
            <kbd className="rounded bg-white px-1.5 py-0.5 font-sans text-[10px] font-medium text-neutral-500 shadow-2xs dark:bg-neutral-900 dark:text-neutral-400">
              ⌘K
            </kbd>
          </button>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
          <p className="text-lg font-semibold tracking-tight text-neutral-800 dark:text-neutral-200">
            Crafted UI transitions for the web
          </p>
          <p className="max-w-xs text-xs text-neutral-500">
            点击右上角 Search 或在框内按 ⌘K 打开可视化命令搜索
          </p>
          <button
            type="button"
            onClick={openPalette}
            className="mt-1 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-neutral-900 px-4 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-neutral-800 dark:bg-white dark:text-neutral-900"
          >
            打开 ⌘K 缩略图搜索
          </button>
        </div>
      </div>

      {/* 弹层遮罩 + 命令面板（约束在 Demo 框内） */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setOpen(false)}
            className="absolute inset-0 z-20 flex items-start justify-center bg-black/22 px-3 pt-5 backdrop-blur-[2px] sm:px-5 dark:bg-black/55"
          >
            <motion.div
              role="dialog"
              aria-label="Transitions search"
              initial={{ opacity: 0, scale: 0.97, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ type: "spring", stiffness: 460, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[492px] w-full max-w-[548px] flex-col overflow-hidden rounded-[20px] border border-neutral-200/80 bg-white shadow-[0_24px_64px_-12px_rgba(0,0,0,0.22)] dark:border-neutral-800 dark:bg-neutral-900"
            >
              {/* 顶部搜索栏 */}
              <div className="flex h-[50px] shrink-0 items-center gap-2.5 border-b border-neutral-100 px-4 dark:border-neutral-800">
                <Search className="size-[17px] shrink-0 text-neutral-400" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search transitions, components and pages..."
                  aria-label="Search transitions, components and pages"
                  className="min-w-0 flex-1 bg-transparent text-[14px] text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-neutral-100 dark:placeholder:text-neutral-500"
                />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="shrink-0 cursor-pointer rounded-[6px] bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-700 dark:bg-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-700"
                >
                  esc
                </button>
              </div>

              {/* 分类胶囊行 */}
              <div className="transitions-cmdk-thumb-grid-no-scrollbar flex shrink-0 items-center gap-1 overflow-x-auto px-3.5 py-2.5">
                {CATEGORIES.map((cat) => {
                  const selected = cat.key === category;
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => setCategory(cat.key)}
                      className={cn(
                        "inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11.5px] transition-colors",
                        selected
                          ? "border-neutral-200/90 bg-neutral-100 font-medium text-neutral-950 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                          : "border-neutral-200/80 bg-white text-neutral-700 hover:border-neutral-300 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-700",
                      )}
                    >
                      <span>{cat.label}</span>
                      {cat.isNew && (
                        <span className="rounded-full bg-blue-50 px-1.5 py-[1px] text-[9.5px] font-medium text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                          New
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* 结果区：输入时出现 Pages / Actions 文字行 + 3 列缩略图网格 */}
              {hasAnyResults && (
                <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 pb-4">
                  {/* Pages 文字行 */}
                  {matchedPages.length > 0 && (
                    <div className="space-y-1">
                      <div className="px-1 text-[11.5px] font-medium text-neutral-400 dark:text-neutral-500">
                        Pages
                      </div>
                      <div className="space-y-0.5">
                        {matchedPages.map((p, idx) => {
                          const flatIdx = idx;
                          const active = flatIdx === activeIdx;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onMouseEnter={() => setActiveIdx(flatIdx)}
                              onClick={() => executeEntry({ kind: "page", item: p })}
                              className={cn(
                                "flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left transition-colors",
                                active
                                  ? "bg-neutral-100/90 dark:bg-neutral-800/80"
                                  : "hover:bg-neutral-50 dark:hover:bg-neutral-800/40",
                              )}
                            >
                              <span className="flex items-center gap-2 text-[13px] font-medium text-neutral-900 dark:text-neutral-100">
                                {p.icon === "sparkles" && (
                                  <Sparkles className="size-3.5 text-neutral-400" />
                                )}
                                {p.icon === "star" && <Star className="size-3.5 text-neutral-400" />}
                                {p.icon === "book" && (
                                  <BookOpen className="size-3.5 text-neutral-400" />
                                )}
                                <span>{p.title}</span>
                              </span>
                              <span className="truncate text-[11.5px] text-neutral-400 dark:text-neutral-500">
                                {p.subtitle}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Actions 文字行 */}
                  {matchedActions.length > 0 && (
                    <div className="space-y-1">
                      <div className="px-1 text-[11.5px] font-medium text-neutral-400 dark:text-neutral-500">
                        Actions
                      </div>
                      <div className="space-y-0.5">
                        {matchedActions.map((a, idx) => {
                          const flatIdx = matchedPages.length + idx;
                          const active = flatIdx === activeIdx;
                          return (
                            <button
                              key={a.id}
                              type="button"
                              onMouseEnter={() => setActiveIdx(flatIdx)}
                              onClick={() => executeEntry({ kind: "action", item: a })}
                              className={cn(
                                "flex w-full cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[13px] font-medium text-neutral-900 transition-colors dark:text-neutral-100",
                                active
                                  ? "bg-neutral-100/90 dark:bg-neutral-800/80"
                                  : "hover:bg-neutral-50 dark:hover:bg-neutral-800/40",
                              )}
                            >
                              {a.icon === "moon" && <Moon className="size-3.5 text-neutral-400" />}
                              {a.icon === "terminal" && (
                                <Terminal className="size-3.5 text-neutral-400" />
                              )}
                              {a.icon === "copy" && <Copy className="size-3.5 text-neutral-400" />}
                              <span>{a.title}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 缩略图 3 列网格 */}
                  {matchedTiles.length > 0 && (
                    <div className="space-y-2">
                      {activeCategoryLabel && (
                        <div className="px-1 text-[11.5px] font-medium text-neutral-400 dark:text-neutral-500">
                          {activeCategoryLabel}
                        </div>
                      )}
                      <div className="grid grid-cols-3 gap-2.5">
                        {matchedTiles.map((tile, idx) => {
                          const flatIdx = matchedPages.length + matchedActions.length + idx;
                          const active = flatIdx === activeIdx;
                          const hovered = hoveredTileId === tile.id || active;
                          return (
                            <button
                              key={tile.id}
                              type="button"
                              onMouseEnter={() => {
                                setActiveIdx(flatIdx);
                                setHoveredTileId(tile.id);
                              }}
                              onMouseLeave={() =>
                                setHoveredTileId((prev) => (prev === tile.id ? null : prev))
                              }
                              onClick={() => executeEntry({ kind: "tile", item: tile })}
                              className={cn(
                                "group flex cursor-pointer flex-col rounded-xl p-1 text-left transition-colors",
                                active
                                  ? "bg-neutral-100/80 dark:bg-neutral-800/70"
                                  : "hover:bg-neutral-50 dark:hover:bg-neutral-800/40",
                              )}
                            >
                              <div className="relative flex aspect-[1.06/1] w-full items-center justify-center overflow-hidden rounded-[11px] border border-neutral-200/70 bg-neutral-50/90 dark:border-neutral-800 dark:bg-neutral-950/70">
                                {tile.pro && (
                                  <span className="absolute top-1.5 right-1.5 z-10 rounded-full border border-blue-200/80 bg-blue-50/95 px-1.5 py-[1px] text-[9.5px] font-medium text-blue-600 dark:border-blue-800 dark:bg-blue-950/90 dark:text-blue-400">
                                    Pro
                                  </span>
                                )}
                                {tile.renderPreview(hovered)}
                              </div>
                              <span className="mt-1.5 truncate px-0.5 text-[12px] font-medium text-neutral-900 dark:text-neutral-100">
                                {tile.title}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 执行反馈条 */}
      {ran && (
        <div className="pointer-events-none absolute bottom-3 left-1/2 z-30 -translate-x-1/2 rounded-full bg-neutral-900/90 px-3 py-1 text-xs whitespace-nowrap text-white shadow-md dark:bg-neutral-100/90 dark:text-neutral-900">
          {ran}
        </div>
      )}
    </div>
  );
}
