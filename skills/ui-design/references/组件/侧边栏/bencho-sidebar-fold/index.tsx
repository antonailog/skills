// 自建仿制：参考 https://bencho.dev/blocks/collapsing-sidebar，不是原作代码
// 还原要点：小卡片式导航；点 Collapse 时文字先淡出退场，面板再收合到静止图标列，选中高亮从长条收成正方形；展开时面板冲过头再回弹；支持圆角、回弹量、速度实时调节与重放。

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Calendar,
  Folder,
  Home,
  Inbox,
  PanelLeft,
  Play,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";

type NavKey = "home" | "inbox" | "projects" | "calendar" | "settings";

interface NavItem {
  key: NavKey;
  label: string;
  badge?: number;
  summary: string;
  meta: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    key: "home",
    label: "Home",
    summary: "Workspace overview and pinned items",
    meta: "Updated 2m ago",
  },
  {
    key: "inbox",
    label: "Inbox",
    badge: 3,
    summary: "3 unread design review threads waiting",
    meta: "3 unread",
  },
  {
    key: "projects",
    label: "Projects",
    summary: "6 active prototypes across 2 collections",
    meta: "6 active",
  },
  {
    key: "calendar",
    label: "Calendar",
    summary: "Next critique session today at 14:30",
    meta: "2 events today",
  },
  {
    key: "settings",
    label: "Settings",
    summary: "Preferences, shortcuts, and motion defaults",
    meta: "Synced",
  },
];

function SettingsPillIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="2.5" y="5.5" width="15" height="9" rx="4.5" />
      <circle cx="12.5" cy="10" r="2.2" />
    </svg>
  );
}

function NavIcon({ id, className }: { id: NavKey; className?: string }) {
  switch (id) {
    case "home":
      return <Home className={className} strokeWidth={1.85} />;
    case "inbox":
      return <Inbox className={className} strokeWidth={1.85} />;
    case "projects":
      return <Folder className={className} strokeWidth={1.85} />;
    case "calendar":
      return <Calendar className={className} strokeWidth={1.85} />;
    case "settings":
      return <SettingsPillIcon className={className} />;
  }
}

const EXPANDED_WIDTH = 236;
const COLLAPSED_WIDTH = 64; // 12px left pad + 40px icon slot + 12px right pad

export default function BenchoSidebarFoldDemo() {
  const [collapsed, setCollapsed] = useState(false);
  const [active, setActive] = useState<NavKey>("home");
  const [hovered, setHovered] = useState<NavKey | "collapse" | null>(null);

  // 可调参数：圆角、回弹量、速度
  const [radius, setRadius] = useState(20);
  const [bounce, setBounce] = useState(0.32);
  const [speed, setSpeed] = useState(1);

  const [replaying, setReplaying] = useState(false);
  const replayTimers = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      replayTimers.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const clearTimers = () => {
    replayTimers.current.forEach((t) => window.clearTimeout(t));
    replayTimers.current = [];
  };

  const runReplay = () => {
    clearTimers();
    setReplaying(true);
    const scale = 1 / speed;
    if (collapsed) {
      setCollapsed(false);
      const t1 = window.setTimeout(() => setCollapsed(true), Math.round(900 * scale));
      const t2 = window.setTimeout(() => {
        setCollapsed(false);
        setReplaying(false);
      }, Math.round(1850 * scale));
      replayTimers.current = [t1, t2];
    } else {
      setCollapsed(true);
      const t1 = window.setTimeout(() => setCollapsed(false), Math.round(1050 * scale));
      const t2 = window.setTimeout(() => setReplaying(false), Math.round(1750 * scale));
      replayTimers.current = [t1, t2];
    }
  };

  const resetParams = () => {
    setRadius(20);
    setBounce(0.32);
    setSpeed(1);
  };

  // 折叠与展开采用不同节拍：
  // 折叠：文字先淡出退场，面板延迟 85ms 后收合到静止图标列
  // 展开：面板立刻带过冲回弹展开，文字延迟 95ms 后淡入
  const widthDuration = (collapsed ? 0.42 : 0.56) / speed;
  const widthDelay = collapsed ? 0.085 / speed : 0;
  const labelDuration = (collapsed ? 0.11 : 0.18) / speed;
  const labelDelay = collapsed ? 0 : 0.1 / speed;

  // 展开过冲更明显，折叠收口更克制
  const effectiveBounce = collapsed ? Math.min(bounce * 0.45, 0.22) : bounce;
  const innerRadius = Math.max(8, Math.round(radius * 0.56));
  const activeItem = NAV_ITEMS.find((item) => item.key === active) ?? NAV_ITEMS[0];

  return (
    <div className="relative flex h-[560px] w-full overflow-hidden rounded-xl border bg-[#f3f3f4] text-neutral-900 dark:bg-[#111113] dark:text-neutral-100">
      {/* 左侧主展示舞台：复刻 Bencho 预览区居中卡片 + 右侧轻上下文提示 */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden p-6">
        {/* 左上角状态小胶囊 */}
        <div className="absolute top-4 left-4 flex items-center gap-2 rounded-full border border-neutral-200/80 bg-white/85 px-3 py-1 text-[12px] text-neutral-600 shadow-xs backdrop-blur-xs dark:border-neutral-800 dark:bg-neutral-900/85 dark:text-neutral-300">
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full transition-colors",
              collapsed ? "bg-amber-500" : "bg-emerald-500",
            )}
          />
          <span>{collapsed ? "Collapsed · 64px" : "Expanded · 236px"}</span>
          <span className="text-neutral-300 dark:text-neutral-700">|</span>
          <span className="font-medium text-neutral-900 dark:text-neutral-100">
            {activeItem.label}
          </span>
        </div>

        {/* 舞台中央：Bencho 折叠卡片（固定左锚点，确保图标列绝对不动）+ 轻量内容联动预览 */}
        <div className="flex items-center gap-10">
          <div className="flex w-[236px] shrink-0 justify-start">
          <motion.aside
            aria-label="Bencho collapsing sidebar"
            initial={false}
            animate={{
              width: collapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH,
              borderRadius: radius,
            }}
            transition={{
              width: {
                type: "spring",
                visualDuration: widthDuration,
                bounce: effectiveBounce,
                delay: widthDelay,
              },
              borderRadius: { duration: 0.16 },
            }}
            className="relative flex shrink-0 flex-col border border-neutral-200/80 bg-white shadow-[0_2px_12px_-2px_rgba(0,0,0,0.05),0_12px_28px_-12px_rgba(0,0,0,0.08)] dark:border-neutral-800 dark:bg-[#1a1a1d] dark:shadow-[0_14px_34px_-12px_rgba(0,0,0,0.65)]"
            style={{ willChange: "width" }}
          >
            {/* 头部：暖色渐变圆球 + Bencho */}
            <div className="px-3 pt-3 pb-2">
              <div className="flex h-10 items-center overflow-hidden">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center">
                  <span
                    className="h-7 w-7 rounded-full shadow-[inset_0_1px_2px_rgba(255,255,255,0.45)]"
                    style={{
                      background:
                        "radial-gradient(circle at 28% 26%, #fde047 0%, #fb923c 36%, #f97316 58%, #f472b6 100%)",
                    }}
                  />
                </div>
                <motion.span
                  initial={false}
                  animate={{
                    opacity: collapsed ? 0 : 1,
                    x: collapsed ? -8 : 0,
                  }}
                  transition={{
                    duration: labelDuration,
                    delay: labelDelay,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="ml-1.5 whitespace-nowrap text-[15px] font-semibold tracking-[-0.015em] text-neutral-900 select-none dark:text-neutral-100"
                  style={{ pointerEvents: collapsed ? "none" : "auto" }}
                >
                  Bencho
                </motion.span>
              </div>
            </div>

            {/* 导航列表：图标列固定在左 40px 槽位不动，高亮条随容器收成 40×40 方块 */}
            <nav className="flex flex-col gap-1 px-3 pb-3" aria-label="Primary">
              {NAV_ITEMS.map((item) => {
                const isActive = active === item.key;
                return (
                  <div
                    key={item.key}
                    className="relative"
                    onMouseEnter={() => setHovered(item.key)}
                    onMouseLeave={() => setHovered((cur) => (cur === item.key ? null : cur))}
                  >
                    <button
                      type="button"
                      onClick={() => setActive(item.key)}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "relative flex h-10 w-full cursor-pointer items-center overflow-hidden text-left transition-colors",
                        isActive
                          ? "text-neutral-950 dark:text-white"
                          : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100",
                      )}
                      style={{ borderRadius: innerRadius }}
                    >
                      {/* 选中高亮：展开时撑满整行长条，折叠时收成 40×40 正方形 */}
                      {isActive && (
                        <motion.span
                          layoutId="bencho-sidebar-fold-active"
                          transition={{
                            type: "spring",
                            visualDuration: 0.32 / speed,
                            bounce: Math.min(bounce * 0.45, 0.25),
                          }}
                          className="absolute inset-0 bg-[#ececed] dark:bg-white/[0.1]"
                          style={{ borderRadius: innerRadius }}
                        />
                      )}

                      {/* 静止图标槽（固定 40×40，横向位置绝对不漂移） */}
                      <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center">
                        <NavIcon id={item.key} className="h-[18px] w-[18px]" />

                        {/* 折叠态下 Inbox 角标 */}
                        <AnimatePresence>
                          {collapsed && item.badge ? (
                            <motion.span
                              initial={{ opacity: 0, scale: 0.5 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.5 }}
                              transition={{
                                duration: 0.16 / speed,
                                delay: 0.18 / speed,
                              }}
                              className="absolute top-1 right-1 flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-[#e53935] px-1 text-[9.5px] font-semibold leading-none text-white ring-2 ring-white dark:ring-[#1a1a1d]"
                            >
                              {item.badge}
                            </motion.span>
                          ) : null}
                        </AnimatePresence>
                      </span>

                      {/* 标签文字 + 展开态红点徽标：折叠时先淡出 */}
                      <motion.span
                        initial={false}
                        animate={{
                          opacity: collapsed ? 0 : 1,
                          x: collapsed ? -8 : 0,
                        }}
                        transition={{
                          duration: labelDuration,
                          delay: labelDelay,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="relative z-10 ml-1 flex items-center gap-2 whitespace-nowrap text-[14px] font-medium select-none"
                      >
                        <span>{item.label}</span>
                        {item.badge ? (
                          <span className="inline-flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-[#e53935] px-1.5 text-[11px] font-semibold leading-none text-white">
                            {item.badge}
                          </span>
                        ) : null}
                      </motion.span>
                    </button>

                    {/* 折叠态悬停提示气泡 */}
                    <AnimatePresence>
                      {collapsed && hovered === item.key && (
                        <motion.div
                          initial={{ opacity: 0, x: -4, scale: 0.96 }}
                          animate={{ opacity: 1, x: 0, scale: 1 }}
                          exit={{ opacity: 0, x: -4, scale: 0.96 }}
                          transition={{ duration: 0.12 }}
                          className="pointer-events-none absolute top-1/2 left-[calc(100%+12px)] z-30 flex -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-lg border border-neutral-200/90 bg-neutral-900 px-2.5 py-1 text-[12px] font-medium text-white shadow-md dark:border-neutral-700 dark:bg-neutral-100 dark:text-neutral-900"
                        >
                          <span>{item.label}</span>
                          {item.badge ? (
                            <span className="rounded-full bg-[#e53935] px-1.5 py-0.5 text-[10px] leading-none text-white">
                              {item.badge}
                            </span>
                          ) : null}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </nav>

            {/* 分隔线 + 底部 Collapse 按钮 */}
            <div className="border-t border-neutral-100 px-3 py-2.5 dark:border-neutral-800/80">
              <div
                className="relative"
                onMouseEnter={() => setHovered("collapse")}
                onMouseLeave={() => setHovered((cur) => (cur === "collapse" ? null : cur))}
              >
                <button
                  type="button"
                  onClick={() => setCollapsed((v) => !v)}
                  aria-expanded={!collapsed}
                  className="flex h-10 w-full cursor-pointer items-center overflow-hidden text-neutral-500 transition-colors hover:bg-neutral-100/80 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/[0.06] dark:hover:text-neutral-100"
                  style={{ borderRadius: innerRadius }}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center">
                    <PanelLeft className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  </span>
                  <motion.span
                    initial={false}
                    animate={{
                      opacity: collapsed ? 0 : 1,
                      x: collapsed ? -8 : 0,
                    }}
                    transition={{
                      duration: labelDuration,
                      delay: labelDelay,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="ml-1 whitespace-nowrap text-[14px] font-medium select-none"
                  >
                    Collapse
                  </motion.span>
                </button>

                <AnimatePresence>
                  {collapsed && hovered === "collapse" && (
                    <motion.div
                      initial={{ opacity: 0, x: -4, scale: 0.96 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: -4, scale: 0.96 }}
                      transition={{ duration: 0.12 }}
                      className="pointer-events-none absolute top-1/2 left-[calc(100%+12px)] z-30 -translate-y-1/2 whitespace-nowrap rounded-lg border border-neutral-200/90 bg-neutral-900 px-2.5 py-1 text-[12px] font-medium text-white shadow-md dark:border-neutral-700 dark:bg-neutral-100 dark:text-neutral-900"
                    >
                      Expand
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.aside>
          </div>

          {/* 轻量内容占位卡，呈现当前选中页在应用里的反馈 */}
          <div className="hidden w-[260px] flex-col gap-3 rounded-2xl border border-neutral-200/70 bg-white/75 p-4 backdrop-blur-xs md:flex dark:border-neutral-800/80 dark:bg-neutral-900/60">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                Active view
              </span>
              <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
                {activeItem.meta}
              </span>
            </div>
            <div>
              <h3 className="text-[15px] font-semibold text-neutral-900 dark:text-neutral-100">
                {activeItem.label}
              </h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-neutral-500 dark:text-neutral-400">
                {activeItem.summary}
              </p>
            </div>
            <div className="mt-1 space-y-2 border-t border-neutral-100 pt-3 dark:border-neutral-800">
              <div className="h-2.5 w-3/4 rounded-full bg-neutral-200/75 dark:bg-neutral-800" />
              <div className="h-2.5 w-full rounded-full bg-neutral-200/50 dark:bg-neutral-800/70" />
              <div className="h-2.5 w-2/3 rounded-full bg-neutral-200/50 dark:bg-neutral-800/70" />
            </div>
          </div>
        </div>

        {/* 右下角重放动效按钮（呼应原站预览区右下角播放键） */}
        <button
          type="button"
          onClick={runReplay}
          disabled={replaying}
          title="重放折叠与回弹展开"
          className="absolute right-4 bottom-4 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-neutral-200/90 bg-white px-3.5 text-[12.5px] font-medium text-neutral-700 shadow-sm transition hover:bg-neutral-50 disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          <span>{replaying ? "演示中..." : "重放折叠"}</span>
        </button>
      </div>

      {/* 右侧动效参数调节栏（圆角、回弹、速度） */}
      <div className="flex w-[260px] shrink-0 flex-col justify-between border-l border-neutral-200/80 bg-white/90 p-5 dark:border-neutral-800 dark:bg-[#161618]">
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[13.5px] font-semibold text-neutral-900 dark:text-neutral-100">
                Motion Controls
              </div>
              <div className="text-[11.5px] text-neutral-500 dark:text-neutral-400">
                调参后点 Collapse 观察回弹
              </div>
            </div>
            <button
              type="button"
              onClick={resetParams}
              title="恢复默认参数"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-4">
            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="font-medium text-neutral-700 dark:text-neutral-300">
                  Bounce（回弹量）
                </span>
                <span className="font-mono text-[12px] text-neutral-500">
                  {Math.round(bounce * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={0.65}
                step={0.01}
                value={bounce}
                onChange={(e) => setBounce(parseFloat(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-neutral-900 dark:accent-neutral-100"
              />
            </label>

            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="font-medium text-neutral-700 dark:text-neutral-300">
                  Radius（圆角）
                </span>
                <span className="font-mono text-[12px] text-neutral-500">{radius}px</span>
              </div>
              <input
                type="range"
                min={8}
                max={28}
                step={1}
                value={radius}
                onChange={(e) => setRadius(parseInt(e.target.value, 10))}
                className="h-1.5 w-full cursor-pointer accent-neutral-900 dark:accent-neutral-100"
              />
            </label>

            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="font-medium text-neutral-700 dark:text-neutral-300">
                  Speed（速度）
                </span>
                <span className="font-mono text-[12px] text-neutral-500">
                  {speed.toFixed(2)}×
                </span>
              </div>
              <input
                type="range"
                min={0.4}
                max={2}
                step={0.05}
                value={speed}
                onChange={(e) => setSpeed(parseFloat(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-neutral-900 dark:accent-neutral-100"
              />
            </label>
          </div>
        </div>

        <div className="space-y-2 border-t border-neutral-100 pt-4 dark:border-neutral-800">
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="w-full cursor-pointer rounded-lg bg-neutral-900 px-3 py-2 text-[13px] font-medium text-white transition hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
          >
            {collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          </button>
          <p className="text-[11px] leading-relaxed text-neutral-400">
            收合时文字先退场、图标列静止不动；展开时面板冲过目标宽度再回弹落位。
          </p>
        </div>
      </div>
    </div>
  );
}
