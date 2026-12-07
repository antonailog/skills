// Source: https://ui.watermelon.sh/components/morphing-discovery-bar | License: MIT (WatermelonCorp/watermelon-platform)
// Ported: scoped LayoutGroup id, replaced 100vw width with container-safe width, fixed Tailwind v4 CSS var bg syntax, added controlled/callback hooks and live filtered feed preview for demo.

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Compass, Film, Flame, Music, Palette, Search, X } from "lucide-react";

/* ---------- Types ---------- */
export interface Category {
  id: string;
  label: string;
  icon: React.ReactNode;
  activeColor: string;
  activeTextColor: string;
}

export interface MorphingDiscoveryBarProps {
  categories: Category[];
  className?: string;
  activeTab?: string;
  onTabChange?: (id: string) => void;
  searchValue?: string;
  onSearch?: (query: string) => void;
}

/* ---------- Motion Settings ---------- */
const transition = {
  type: "spring",
  bounce: 0.3,
  duration: 0.7,
} as const;

export const MorphingDiscoveryBar: React.FC<MorphingDiscoveryBarProps> = ({
  categories,
  className = "",
  activeTab: controlledTab,
  onTabChange,
  searchValue: controlledSearch,
  onSearch,
}) => {
  const groupId = useId();
  const [isSearching, setIsSearching] = useState(false);
  const [internalTab, setInternalTab] = useState(categories[0]?.id ?? "");
  const [internalSearch, setInternalSearch] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const activeTab = controlledTab ?? internalTab;
  const searchValue = controlledSearch ?? internalSearch;

  const setActiveTab = (id: string) => {
    if (controlledTab === undefined) setInternalTab(id);
    onTabChange?.(id);
  };

  const setSearchValue = (val: string) => {
    if (controlledSearch === undefined) setInternalSearch(val);
    onSearch?.(val);
  };

  useEffect(() => {
    if (isSearching) {
      const timer = setTimeout(() => inputRef.current?.focus(), 100);
      return () => clearTimeout(timer);
    }
  }, [isSearching]);

  return (
    <div
      className={`flex w-full flex-col items-center justify-center bg-transparent p-2 transition-colors duration-500 sm:p-4 ${className}`}
    >
      <div className="flex h-20 w-full max-w-full items-center justify-center">
        <LayoutGroup id={groupId}>
          <motion.div
            layout
            transition={transition}
            className="flex max-w-full items-center gap-1.5 rounded-[32px] p-1.5 backdrop-blur-md sm:gap-3 sm:p-2"
          >
            {/* SEARCH COMPONENT */}
            <motion.div
              layout
              style={{ borderRadius: 28 }}
              transition={transition}
              className={`relative flex items-center overflow-hidden border shadow-sm transition-colors ${
                isSearching
                  ? "h-12 w-64 sm:h-14 sm:w-80"
                  : "h-12 w-12 sm:h-14 sm:w-14"
              } border-neutral-200/80 bg-white dark:border-neutral-800 dark:bg-neutral-900`}
            >
              <div className="flex h-full w-full items-center justify-center px-3 sm:px-4">
                <motion.div layout="position" transition={transition}>
                  <Search
                    size={18}
                    strokeWidth={3}
                    className="shrink-0 text-neutral-900 transition-colors dark:text-neutral-400"
                  />
                </motion.div>

                <AnimatePresence mode="wait">
                  {isSearching && (
                    <motion.input
                      key="search-input"
                      ref={inputRef}
                      initial={{
                        opacity: 0,
                        scaleX: 0.6,
                        scaleY: 0.8,
                        filter: "blur(4px)",
                        transformOrigin: "left center",
                      }}
                      animate={{
                        opacity: 1,
                        scaleX: 1,
                        scaleY: 1,
                        filter: "blur(0px)",
                      }}
                      exit={{
                        opacity: 0,
                        scaleX: 0.6,
                        scaleY: 0.8,
                        filter: "blur(4px)",
                      }}
                      transition={{ duration: 0.15 }}
                      placeholder="Search"
                      aria-label="Search"
                      className="ml-2 w-full border-none bg-transparent text-sm font-medium text-neutral-900 outline-none placeholder:text-neutral-400 sm:text-base dark:text-white dark:placeholder:text-neutral-600"
                      value={searchValue}
                      onChange={(e) => setSearchValue(e.target.value)}
                    />
                  )}
                </AnimatePresence>

                {isSearching && searchValue && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setSearchValue("");
                      inputRef.current?.focus();
                    }}
                    className="ml-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-900 dark:bg-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-700 dark:hover:text-white"
                  >
                    <X size={12} strokeWidth={2.5} />
                  </button>
                )}

                {!isSearching && (
                  <motion.button
                    type="button"
                    aria-label="Open search"
                    layoutId={`search-click-overlay-${groupId}`}
                    className="absolute inset-0 z-10 h-full w-full cursor-pointer"
                    onClick={() => setIsSearching(true)}
                  />
                )}
              </div>
            </motion.div>

            {/* CATEGORIES */}
            <AnimatePresence mode="popLayout">
              {!isSearching ? (
                <motion.div
                  key="categories-list"
                  layout
                  initial={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }}
                  transition={transition}
                  className="flex items-center gap-1 overflow-hidden rounded-full border border-[#F0F0F0] bg-[#ffffff] p-1 shadow-xs dark:border-neutral-800 dark:bg-neutral-900"
                >
                  {categories.map((cat) => {
                    const isActive = activeTab === cat.id;

                    return (
                      <motion.button
                        key={cat.id}
                        type="button"
                        layout
                        onClick={() => setActiveTab(cat.id)}
                        className="relative z-0 flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold tracking-tight whitespace-nowrap transition-colors sm:gap-2 sm:px-5 sm:py-2.5 sm:text-base"
                        style={{
                          color: isActive ? cat.activeTextColor : undefined,
                        }}
                      >
                        {!isActive && (
                          <span className="absolute inset-0 flex items-center justify-center text-neutral-600 dark:text-neutral-400" />
                        )}

                        {isActive && (
                          <motion.div
                            layoutId={`pill-bg-${groupId}`}
                            className="absolute inset-0 z-[-1] rounded-full bg-(--active-bg) shadow-sm dark:border dark:border-neutral-700 dark:bg-neutral-800"
                            style={
                              {
                                "--active-bg": cat.activeColor,
                              } as React.CSSProperties
                            }
                            transition={transition}
                          />
                        )}
                        <span className="relative z-10 scale-90 sm:scale-100">
                          {cat.icon}
                        </span>
                        <span
                          className={`relative z-10 ${!isActive ? "text-neutral-600 dark:text-neutral-400" : ""}`}
                        >
                          {cat.label}
                        </span>
                      </motion.button>
                    );
                  })}
                </motion.div>
              ) : (
                <motion.button
                  key="close-action"
                  type="button"
                  aria-label="Close search"
                  layout
                  initial={{
                    width: 120,
                    x: -80,
                    scaleX: 1.5,
                    scaleY: 0.8,
                    opacity: 0,
                    filter: "blur(8px)",
                    transformOrigin: "left center",
                  }}
                  animate={{
                    width: 56,
                    x: 0,
                    scaleX: 1,
                    scaleY: 1,
                    opacity: 1,
                    filter: "blur(0px)",
                  }}
                  exit={{
                    width: 120,
                    x: -80,
                    scaleX: 1.5,
                    scaleY: 0.8,
                    opacity: 0,
                    filter: "blur(8px)",
                  }}
                  transition={transition}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    setIsSearching(false);
                    setSearchValue("");
                  }}
                  className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full border border-neutral-200/80 bg-white text-neutral-900 shadow-sm transition-colors sm:h-14 sm:w-14 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white"
                >
                  <X size={18} strokeWidth={2.5} />
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>
        </LayoutGroup>
      </div>
    </div>
  );
};

/* ---------- Demo Data ---------- */
const CATEGORIES: Category[] = [
  {
    id: "trending",
    label: "Trending",
    icon: <Flame size={16} strokeWidth={2.4} />,
    activeColor: "#FFF1EC",
    activeTextColor: "#EA580C",
  },
  {
    id: "music",
    label: "Music",
    icon: <Music size={16} strokeWidth={2.4} />,
    activeColor: "#EEF2FF",
    activeTextColor: "#4F46E5",
  },
  {
    id: "design",
    label: "Design",
    icon: <Palette size={16} strokeWidth={2.4} />,
    activeColor: "#ECFDF5",
    activeTextColor: "#059669",
  },
  {
    id: "film",
    label: "Film",
    icon: <Film size={16} strokeWidth={2.4} />,
    activeColor: "#FEF3C7",
    activeTextColor: "#B45309",
  },
];

const FEED_ITEMS = [
  { id: 1, title: "Spatial Audio Mixing in 2026", category: "music", tag: "Audio" },
  { id: 2, title: "Spring Physics for Micro-Interactions", category: "design", tag: "Motion" },
  { id: 3, title: "Anamorphic Lenses on Compact Sensors", category: "film", tag: "Cinema" },
  { id: 4, title: "Variable Fonts & Optical Sizing", category: "design", tag: "Type" },
  { id: 5, title: "Modular Synth Patch Notes", category: "music", tag: "Synth" },
  { id: 6, title: "Color Grading Documentary Footage", category: "film", tag: "Color" },
];

export default function WatermelonMorphingDiscoveryDemo() {
  const [activeTab, setActiveTab] = useState("trending");
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FEED_ITEMS.filter((item) => {
      const matchesCat = activeTab === "trending" || item.category === activeTab;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return q ? matchesQuery : matchesCat;
    });
  }, [activeTab, query]);

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-3">
      <MorphingDiscoveryBar
        categories={CATEGORIES}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        searchValue={query}
        onSearch={setQuery}
      />

      <div className="w-full rounded-2xl border bg-card/70 p-3 shadow-xs">
        <div className="mb-2 flex items-center justify-between px-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Compass className="size-3.5" />
            {query.trim()
              ? `Search "${query.trim()}"`
              : `Category: ${CATEGORIES.find((c) => c.id === activeTab)?.label ?? "All"}`}
          </span>
          <span className="tabular-nums">{results.length} items</span>
        </div>
        {results.length === 0 ? (
          <p className="py-5 text-center text-xs text-muted-foreground">
            No matching items for &ldquo;{query.trim()}&rdquo;
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {results.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-lg border bg-background/80 px-3 py-2 text-xs"
              >
                <span className="truncate font-medium text-foreground">
                  {item.title}
                </span>
                <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                  {item.tag}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
