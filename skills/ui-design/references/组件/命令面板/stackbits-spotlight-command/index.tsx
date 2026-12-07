// 来源：https://github.com/samitkapoor/stackbits/blob/main/components/components/apple-spotlight.tsx （演示 https://stackbits.dev/docs/appleSpotlight），MIT，Copyright (c) 2025 Samit Kapoor
// 移植改动：framer-motion 换 motion/react；fixed inset-0 改成 Demo 框内 absolute；SVG 滤镜 id 和 layoutId 加 id 前缀；
// 打开时才聚焦输入框（不在挂载时自动聚焦）；结果和圆钮原作是外链，改成在框底显示「执行了 xxx」；
// 结果照原作写死、不按输入过滤、没有键盘选择；面板默认打开，点「⌘K 搜索」或框内按 ⌘K / Ctrl+K 重新打开，点胶囊外关闭（同原作）。
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  Calendar,
  ChevronRight,
  Files,
  Folder,
  Globe,
  Image,
  LayoutGrid,
  Mail,
  MessageSquare,
  Music,
  Search,
  Settings,
  StickyNote,
  Terminal,
} from "lucide-react";
import { IconBrandTwitter } from "@tabler/icons-react";
import React, { useEffect, useRef, useState } from "react";

const P = "stackbits-spotlight-command";
const FILTER_ID = `${P}-blob`;

interface Shortcut {
  label: string;
  icon: React.ReactNode;
}

interface SearchResult {
  icon: React.ReactNode;
  label: string;
  description: string;
}

const SVGFilter = () => {
  return (
    <svg width="0" height="0" className="absolute">
      <filter id={FILTER_ID}>
        <feGaussianBlur stdDeviation="10" in="SourceGraphic" />
        <feColorMatrix
          values="
      1 0 0 0 0
      0 1 0 0 0
      0 0 1 0 0
      0 0 0 18 -9
    "
          result="blob"
        />
        <feBlend in="SourceGraphic" in2="blob" />
      </filter>
    </svg>
  );
};

const ShortcutButton = ({ icon, onClick }: { icon: React.ReactNode; onClick: () => void }) => {
  return (
    <button type="button" onClick={onClick} className="block">
      <div className="rounded-full cursor-pointer hover:shadow-lg opacity-30 hover:opacity-100 transition-[opacity,shadow] duration-200">
        <div className="size-16 aspect-square flex items-center justify-center">{icon}</div>
      </div>
    </button>
  );
};

const SpotlightPlaceholder = ({ text, className }: { text: string; className?: string }) => {
  return (
    <motion.div layout className={cn("absolute text-gray-500 flex items-center pointer-events-none z-10", className)}>
      <AnimatePresence mode="popLayout">
        <motion.p
          layoutId={`${P}-placeholder-${text}`}
          key={`placeholder-${text}`}
          initial={{ opacity: 0, y: 10, filter: "blur(5px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -10, filter: "blur(5px)" }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          {text}
        </motion.p>
      </AnimatePresence>
    </motion.div>
  );
};

interface SpotlightInputProps {
  placeholder: string;
  hidePlaceholder: boolean;
  value: string;
  onChange: (value: string) => void;
  placeholderClassName?: string;
  focusOnMount: boolean;
}

const SpotlightInput = ({
  placeholder,
  hidePlaceholder,
  value,
  onChange,
  placeholderClassName,
  focusOnMount,
}: SpotlightInputProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // 原作挂载即聚焦；候选页里只在用户主动打开时聚焦
    if (focusOnMount) inputRef.current?.focus({ preventScroll: true });
  }, [focusOnMount]);

  return (
    <div className="flex items-center w-full justify-start gap-2 px-6 h-16">
      <motion.div layoutId={`${P}-search-icon`}>
        <Search />
      </motion.div>
      <div className="flex-1 relative text-2xl">
        {!hidePlaceholder && <SpotlightPlaceholder text={placeholder} className={placeholderClassName} />}

        <motion.input
          ref={inputRef}
          layout="position"
          type="text"
          aria-label="Search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent outline-none ring-none"
        />
      </div>
    </div>
  );
};

interface SearchResultCardProps extends SearchResult {
  isLast: boolean;
  onClick: () => void;
}

const SearchResultCard = ({ icon, label, description, isLast, onClick }: SearchResultCardProps) => {
  return (
    <button type="button" onClick={onClick} className="block text-left overflow-hidden w-full group/card">
      <div
        className={cn(
          "flex items-center text-black justify-start hover:bg-white gap-3 py-2 px-2 rounded-xl hover:shadow-md w-full",
          isLast && "rounded-b-3xl",
        )}
      >
        <div className="size-8 [&_svg]:stroke-[1.5] [&_svg]:size-6 aspect-square flex items-center justify-center">{icon}</div>
        <div className="flex flex-col">
          <p className="font-medium">{label}</p>
          <p className="text-xs opacity-50">{description}</p>
        </div>
        <div className="flex-1 flex items-center justify-end opacity-0 group-hover/card:opacity-100 transition-opacity duration-200">
          <ChevronRight className="size-6" />
        </div>
      </div>
    </button>
  );
};

const SearchResultsContainer = ({
  searchResults,
  onHover,
  onRun,
}: {
  searchResults: SearchResult[];
  onHover: (index: number | null) => void;
  onRun: (label: string) => void;
}) => {
  return (
    <motion.div
      layout
      onMouseLeave={() => onHover(null)}
      className="px-2 border-t flex flex-col bg-neutral-100 max-h-96 overflow-y-auto w-full py-2"
    >
      {searchResults.map((result, index) => {
        return (
          <motion.div
            key={`search-result-${index}`}
            onMouseEnter={() => onHover(index)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ delay: index * 0.1, duration: 0.2, ease: "easeOut" }}
          >
            <SearchResultCard
              icon={result.icon}
              label={result.label}
              description={result.description}
              isLast={index === searchResults.length - 1}
              onClick={() => onRun(result.label)}
            />
          </motion.div>
        );
      })}
    </motion.div>
  );
};

const shortcuts: Shortcut[] = [
  { label: "Apps", icon: <LayoutGrid /> },
  { label: "Files", icon: <Folder /> },
  { label: "Actions", icon: <Activity /> },
  { label: "Clipboard", icon: <Files /> },
];

const searchResults: SearchResult[] = [
  { icon: <IconBrandTwitter />, label: "Twitter", description: "Follow me on Twitter" },
  { icon: <Globe />, label: "Safari", description: "Open Safari web browser" },
  { icon: <Mail />, label: "Mail", description: "Open Mail application" },
  { icon: <Calendar />, label: "Calendar", description: "View your calendar events" },
  { icon: <StickyNote />, label: "Notes", description: "Open Notes application" },
  { icon: <Image />, label: "Photos", description: "Browse your photo library" },
  { icon: <Settings />, label: "System Settings", description: "Open System Preferences" },
  { icon: <Terminal />, label: "Terminal", description: "Open Terminal application" },
  { icon: <Folder />, label: "Finder", description: "Open Finder file manager" },
  { icon: <MessageSquare />, label: "Messages", description: "Open Messages application" },
  { icon: <Music />, label: "Music", description: "Open Music application" },
];

interface AppleSpotlightProps {
  isOpen: boolean;
  handleClose: () => void;
  focusOnOpen: boolean;
  onRun: (label: string) => void;
}

const AppleSpotlight = ({ isOpen, handleClose, focusOnOpen, onRun }: AppleSpotlightProps) => {
  const [hovered, setHovered] = useState(false);
  const [hoveredSearchResult, setHoveredSearchResult] = useState<number | null>(null);
  const [hoveredShortcut, setHoveredShortcut] = useState<number | null>(null);
  const [searchValue, setSearchValue] = useState("");

  return (
    <AnimatePresence mode="wait">
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, filter: `blur(20px) url(#${FILTER_ID})`, scaleX: 1.3, scaleY: 1.1, y: -10 }}
          animate={{ opacity: 1, filter: `blur(0px) url(#${FILTER_ID})`, scaleX: 1, scaleY: 1, y: 0 }}
          exit={{ opacity: 0, filter: `blur(20px) url(#${FILTER_ID})`, scaleX: 1.3, scaleY: 1.1, y: 10 }}
          transition={{ stiffness: 550, damping: 50, type: "spring" }}
          className="absolute inset-0 z-50 flex flex-col items-center justify-center px-6"
          onClick={handleClose}
        >
          <SVGFilter />

          <div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => {
              setHovered(false);
              setHoveredShortcut(null);
            }}
            onClick={(e) => e.stopPropagation()}
            style={{ filter: `url(#${FILTER_ID})` }}
            className={cn(
              "w-full flex items-center justify-end gap-4 z-20 group",
              "[&>div]:bg-neutral-100 [&>div]:text-black [&>div]:rounded-full [&>div]:backdrop-blur-xl",
              "[&_svg]:size-7 [&_svg]:stroke-[1.4]",
              "max-w-3xl",
            )}
          >
            <AnimatePresence mode="popLayout">
              <motion.div
                layoutId={`${P}-search-input-container`}
                transition={{ layout: { duration: 0.5, type: "spring", bounce: 0.2 } }}
                style={{ borderRadius: "30px" }}
                className="h-full w-full flex flex-col items-center justify-start z-10 relative shadow-lg overflow-hidden border"
              >
                <SpotlightInput
                  placeholder={
                    hoveredShortcut !== null
                      ? shortcuts[hoveredShortcut].label
                      : hoveredSearchResult !== null
                        ? searchResults[hoveredSearchResult].label
                        : "Search"
                  }
                  placeholderClassName={hoveredSearchResult !== null ? "text-black bg-white" : "text-gray-500"}
                  hidePlaceholder={!(hoveredSearchResult !== null || !searchValue)}
                  value={searchValue}
                  onChange={setSearchValue}
                  focusOnMount={focusOnOpen}
                />

                {searchValue && (
                  <SearchResultsContainer searchResults={searchResults} onHover={setHoveredSearchResult} onRun={onRun} />
                )}
              </motion.div>
              {hovered &&
                !searchValue &&
                shortcuts.map((shortcut, index) => (
                  <motion.div
                    key={`shortcut-${index}`}
                    onMouseEnter={() => setHoveredShortcut(index)}
                    layout
                    initial={{ scale: 0.7, x: -1 * (64 * (index + 1)) }}
                    animate={{ scale: 1, x: 0 }}
                    exit={{
                      scale: 0.7,
                      x: 1 * (16 * (shortcuts.length - index - 1) + 64 * (shortcuts.length - index - 1)),
                    }}
                    transition={{ duration: 0.8, type: "spring", bounce: 0.2, delay: index * 0.05 }}
                    className="rounded-full cursor-pointer"
                  >
                    <ShortcutButton icon={shortcut.icon} onClick={() => onRun(shortcut.label)} />
                  </motion.div>
                ))}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default function Demo() {
  const [open, setOpen] = useState(true);
  const [userOpened, setUserOpened] = useState(false);
  const [ran, setRan] = useState<string | null>(null);

  const openPanel = () => {
    setUserOpened(true);
    setOpen(true);
  };

  return (
    <div
      tabIndex={-1}
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          if (open) setOpen(false);
          else openPanel();
        }
      }}
      className="relative h-[520px] w-full overflow-hidden rounded-xl border bg-neutral-50 outline-none dark:bg-neutral-900"
    >
      {/* 页面背景 */}
      <div className="flex h-12 items-center justify-between border-b bg-white px-4 dark:bg-neutral-950">
        <div className="flex items-center gap-2">
          <div className="size-5 rounded-md bg-neutral-900 dark:bg-white" />
          <span className="text-sm font-medium">Desktop</span>
        </div>
        <button
          type="button"
          onClick={openPanel}
          className="inline-flex h-8 items-center gap-2 rounded-md border bg-white px-3 text-sm text-neutral-600 shadow-xs hover:bg-neutral-100 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
        >
          <Search className="size-3.5" />
          搜索
          <kbd className="rounded border bg-neutral-100 px-1.5 font-sans text-[11px] text-neutral-500 dark:bg-neutral-800">⌘K</kbd>
        </button>
      </div>
      <div className="space-y-3 p-6">
        <div className="h-4 w-1/3 rounded bg-neutral-200 dark:bg-neutral-800" />
        <div className="h-3 w-2/3 rounded bg-neutral-200/70 dark:bg-neutral-800/70" />
        <div className="h-3 w-1/2 rounded bg-neutral-200/70 dark:bg-neutral-800/70" />
        <div className="grid grid-cols-3 gap-3 pt-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 rounded-lg bg-neutral-200/60 dark:bg-neutral-800/60" />
          ))}
        </div>
      </div>

      <AppleSpotlight
        isOpen={open}
        handleClose={() => setOpen(false)}
        focusOnOpen={userOpened}
        onRun={(label) => setRan(label)}
      />

      {ran && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-[60] flex justify-center">
          <span className="rounded-md bg-neutral-900/85 px-3 py-1.5 text-xs text-white dark:bg-white/90 dark:text-neutral-900">
            执行了 {ran}
          </span>
        </div>
      )}
    </div>
  );
}
