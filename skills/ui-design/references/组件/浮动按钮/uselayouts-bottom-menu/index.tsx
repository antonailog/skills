// 来源: https://uselayouts.com/docs/components/bottom-menu | 许可证: MIT (iurvish/uselayouts)
// 移植改动: 保留原作 Hugeicons 图标、react-use-measure 量高与 Motion 弹簧弹起动画；将容器收敛在卡片舞台内，并为菜单选项补充本地点击回显状态。

"use client";

import {
  AutoConversationsIcon,
  Camera01Icon,
  ComputerIcon,
  FilterHorizontalIcon,
  Mic01Icon,
  Moon02Icon,
  Notification03Icon,
  PencilEdit02Icon,
  PlusSignIcon,
  Search01Icon,
  Sun03Icon,
  UserEdit01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import useMeasure from "react-use-measure";
import { cn } from "@/lib/utils";

type ViewKey =
  | "default"
  | "home"
  | "search"
  | "notifications"
  | "profile"
  | "theme";

const MAIN_NAV: { icon: typeof PlusSignIcon; name: Exclude<ViewKey, "default">; label: string }[] = [
  { icon: PlusSignIcon, name: "home", label: "Quick Create" },
  { icon: Search01Icon, name: "search", label: "Search" },
  { icon: Notification03Icon, name: "notifications", label: "Notifications" },
  { icon: UserEdit01Icon, name: "profile", label: "Profile" },
  { icon: Sun03Icon, name: "theme", label: "Theme" },
];

const HOME_ITEMS = [
  { icon: PencilEdit02Icon, text: "Note" },
  { icon: Mic01Icon, text: "Voice" },
  { icon: Camera01Icon, text: "Screenshot" },
];

const SEARCH_OPTIONS = [
  { icon: FilterHorizontalIcon, text: "Filter" },
  { icon: AutoConversationsIcon, text: "Trending" },
];

const NOTIFICATION_TYPES = ["Messages", "System Alerts"];

const PROFILE_LINKS = ["My Account", "Settings", "Subscription / Billing"];

const THEME_OPTIONS = [
  { key: "light" as const, icon: Sun03Icon, text: "Light" },
  { key: "dark" as const, icon: Moon02Icon, text: "Dark" },
  { key: "system" as const, icon: ComputerIcon, text: "System" },
];

function BottomMenu({
  onAction,
  theme,
  setTheme,
}: {
  onAction: (action: string) => void;
  theme: "light" | "dark" | "system";
  setTheme: (next: "light" | "dark" | "system") => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [elementRef] = useMeasure();
  const [hiddenRef, hiddenBounds] = useMeasure();
  const [view, setView] = useState<ViewKey>("default");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setView("default");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const sharedHover =
    "group cursor-pointer transition-all duration-75 px-3 py-2 text-[15px] text-muted-foreground w-full text-left rounded-[12px] hover:bg-muted/80 hover:text-foreground";

  const content = useMemo(() => {
    switch (view) {
      case "default":
        return null;

      case "home":
        return (
          <div className="space-y-0.5 min-w-[210px] p-[6px] py-0.5">
            {HOME_ITEMS.map(({ icon: Icon, text }) => (
              <button
                key={text}
                type="button"
                onClick={() => {
                  onAction(`New ${text}`);
                  setView("default");
                }}
                className={`${sharedHover} flex items-center gap-3`}
              >
                <HugeiconsIcon
                  icon={Icon}
                  size={20}
                  className="text-muted-foreground group-hover:text-foreground transition-all duration-75"
                />
                <span className="transition-all duration-75">{text}</span>
              </button>
            ))}
          </div>
        );

      case "search":
        return (
          <div className="space-y-2 w-[240px] md:min-w-[270px] p-[8px] py-1">
            <div className="relative">
              <HugeiconsIcon
                icon={Search01Icon}
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && query.trim()) {
                    onAction(`Search: "${query.trim()}"`);
                    setView("default");
                  }
                }}
                placeholder="Search..."
                className="w-full pl-9 pr-3 py-[6px] text-[14.5px] text-foreground bg-muted/80 border border-border rounded-[12px] focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent placeholder:text-muted-foreground/50"
              />
            </div>
            <div className="flex gap-1.5">
              {SEARCH_OPTIONS.map(({ icon: Icon, text }) => (
                <button
                  key={text}
                  type="button"
                  onClick={() => {
                    onAction(`Search -> ${text}`);
                    setView("default");
                  }}
                  className={`${sharedHover} flex-1 flex items-center justify-center gap-1.5 bg-muted hover:bg-accent`}
                >
                  <HugeiconsIcon
                    icon={Icon}
                    size={14}
                    strokeWidth={2}
                    className="text-muted-foreground group-hover:text-foreground transition-all duration-75"
                  />
                  <span className="transition-all duration-75">{text}</span>
                </button>
              ))}
            </div>
          </div>
        );

      case "notifications":
        return (
          <div className="space-y-0.5 min-w-[210px] p-[6px] py-0.5">
            {NOTIFICATION_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  onAction(`Notifications -> ${t}`);
                  setView("default");
                }}
                className={sharedHover}
              >
                <span className="transition-all duration-75">{t}</span>
              </button>
            ))}
          </div>
        );

      case "profile":
        return (
          <div className="space-y-0.5 w-[200px] md:min-w-[230px] p-[6px] py-0.5">
            {PROFILE_LINKS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  onAction(`Profile -> ${t}`);
                  setView("default");
                }}
                className={sharedHover}
              >
                <span className="transition-all duration-75">{t}</span>
              </button>
            ))}
            <div className="border-t border-border my-[2px]" />
            <button
              type="button"
              onClick={() => {
                onAction("Logout");
                setView("default");
              }}
              className="cursor-pointer px-3 py-2 text-[15px] text-destructive w-full text-left rounded-[12px] hover:bg-destructive/10 transition-all duration-75"
            >
              Logout
            </button>
          </div>
        );

      case "theme":
        return (
          <div className="flex items-center flex-col md:flex-row justify-between gap-1.5 w-[240px] md:min-w-[295px] md:p-[6px] py-0.5">
            {THEME_OPTIONS.map(({ key, icon: Icon, text }) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setTheme(key);
                  onAction(`Theme: ${text}`);
                }}
                className={`cursor-pointer flex items-center justify-center gap-2 rounded-[12px] px-3 py-2 transition-all duration-100 ${
                  theme === key
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                <HugeiconsIcon
                  icon={Icon}
                  size={18}
                  className={`transition-all duration-75 ${
                    theme === key ? "text-foreground" : "text-muted-foreground"
                  }`}
                />
                <span>{text}</span>
              </button>
            ))}
          </div>
        );

      default:
        return null;
    }
  }, [view, theme, query, onAction, setTheme]);

  return (
    <div
      ref={containerRef}
      className={cn("relative flex flex-col items-center")}
    >
      {/* Hidden for measurement */}
      <div
        ref={hiddenRef}
        aria-hidden
        className="pointer-events-none invisible absolute -left-[9999px] -top-[9999px]"
      >
        <div className="rounded-[18px] bg-background/95 border border-border py-1">
          {content}
        </div>
      </div>

      {/* Animated submenu */}
      <AnimatePresence mode="wait">
        {view !== "default" && (
          <motion.div
            key="submenu"
            initial={{
              opacity: 0,
              scaleY: 0.9,
              scaleX: 0.95,
              height: 0,
              width: 0,
              originY: 1,
              originX: 0.5,
            }}
            animate={{
              opacity: 1,
              scaleY: 1,
              scaleX: 1,
              height: hiddenBounds.height || "auto",
              width: hiddenBounds.width || "auto",
              originY: 1,
              originX: 0.5,
            }}
            exit={{
              opacity: 0,
              scaleY: 0.9,
              scaleX: 0.95,
              height: 0,
              width: 0,
              originY: 1,
              originX: 0.5,
            }}
            transition={{
              duration: 0.3,
              ease: [0.45, 0, 0.25, 1],
            }}
            style={{
              transformOrigin: "bottom center",
            }}
            className="absolute bottom-[70px] overflow-hidden"
          >
            <div
              ref={elementRef}
              className="rounded-[18px] bg-background/95 backdrop-blur-xl border border-border shadow-lg"
            >
              <AnimatePresence initial={false} mode="popLayout">
                <motion.div
                  key={view}
                  initial={{
                    opacity: 0,
                    scale: 0.96,
                    filter: "blur(10px)",
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    filter: "blur(0px)",
                  }}
                  exit={{
                    opacity: 0,
                    scale: 0.95,
                    filter: "blur(12px)",
                  }}
                  transition={{
                    duration: 0.25,
                    ease: [0.42, 0, 0.58, 1],
                  }}
                  className="py-1"
                >
                  {content}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toolbar */}
      <div className="flex items-center gap-1 bg-background/95 backdrop-blur-xl border border-border rounded-[18px] p-1 mt-3 z-10 shadow-sm">
        {MAIN_NAV.map(({ icon: Icon, name, label }) => (
          <button
            key={name}
            type="button"
            aria-label={label}
            aria-expanded={view === name}
            className={`cursor-pointer p-3 rounded-[16px] transition-all ${
              view === name ? "bg-accent" : "hover:bg-muted"
            }`}
            onClick={() => setView(view === name ? "default" : name)}
          >
            <HugeiconsIcon
              icon={Icon}
              className={`transition-all ${
                view === name ? "text-foreground" : "text-muted-foreground"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function UseLayoutsBottomMenuDemo() {
  const [lastAction, setLastAction] = useState("点击底栏图标切换弹起面板");
  const [theme, setTheme] = useState<"light" | "dark" | "system">("light");

  return (
    <div className="relative flex h-[340px] w-full flex-col items-center justify-between overflow-hidden rounded-xl border border-border bg-muted/25 p-5">
      <div className="flex w-full items-center justify-between text-xs text-muted-foreground">
        <span>{lastAction}</span>
        <span className="rounded-full border border-border bg-background px-2.5 py-0.5 font-mono text-[11px] capitalize">
          theme: {theme}
        </span>
      </div>

      <BottomMenu onAction={setLastAction} theme={theme} setTheme={setTheme} />
    </div>
  );
}
