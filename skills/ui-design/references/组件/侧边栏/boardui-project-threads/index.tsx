// 自建仿制：参考 https://www.boardui.com/zh-hans/components/sidebar，不是原作代码
// 还原要点：浮动圆角卡片侧栏的 AI 聊天变体——顶部用户/工作区切换与收起按钮、快捷搜索（带 ⌘L 键帽）、新智能体/自动化/定制快捷项、「存储库」文件夹树与弯曲树连线、右侧相对时间胶囊（34m / 现在 / 5h / 18h）、内置明暗切换胶囊、支持/设置入口、底部「Board 团队 · 专业计划」升级卡片。

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bot,
  Check,
  ChevronsUpDown,
  Folder,
  FolderOpen,
  Headphones,
  Moon,
  PanelLeft,
  Plus,
  Route,
  Search,
  Send,
  Settings,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface RepoThread {
  id: string;
  title: string;
  time: string;
  summary: string;
  fileHint: string;
}

interface RepoGroup {
  id: string;
  name: string;
  threads: RepoThread[];
}

const INITIAL_REPOS: RepoGroup[] = [
  {
    id: "boardui",
    name: "boardui",
    threads: [
      {
        id: "b-1",
        title: "浮动侧边栏阴影微调",
        time: "12m",
        summary: "调整浮动面板圆角为 22px，并将深色模式边框透明度降到 10%。",
        fileHint: "src/components/sidebar.tsx",
      },
      {
        id: "b-2",
        title: "快捷搜索弹层键盘导航",
        time: "2h",
        summary: "为快速搜索结果列表补充上下键选中与回车跳转逻辑。",
        fileHint: "src/components/quick-search.tsx",
      },
      {
        id: "b-3",
        title: "升级卡片响应式间距",
        time: "1d",
        summary: "确保侧栏压缩到 248px 时「升级」按钮不换行。",
        fileHint: "src/components/plan-card.tsx",
      },
    ],
  },
  {
    id: "vibl",
    name: "vibl编码项目",
    threads: [
      {
        id: "v-1",
        title: "登陆页面设计",
        time: "34m",
        summary: "重构首屏 Hero 排版比例与双 CTA 按钮层级，补充移动端折叠间距。",
        fileHint: "app/landing/page.tsx",
      },
      {
        id: "v-2",
        title: "图像生成",
        time: "现在",
        summary: "接入多尺寸预览卡片队列，生成中显示渐进式骨架与取消按钮。",
        fileHint: "features/image-gen/panel.tsx",
      },
      {
        id: "v-3",
        title: "编码场景",
        time: "现在",
        summary: "将对话上下文绑定到当前 Git 分支，自动附带最近修改的 3 个文件。",
        fileHint: "features/agent/context.ts",
      },
      {
        id: "v-4",
        title: "vuejs 的移动应用程序架构",
        time: "5h",
        summary: "拆分底部标签栏路由与离线缓存策略，统一手势返回过渡。",
        fileHint: "mobile/src/router/index.ts",
      },
      {
        id: "v-5",
        title: "代码重构 dropdown 键盘交互",
        time: "18h",
        summary: "清理重复的聚焦管理逻辑，统一使用方向键与 Escape 退出。",
        fileHint: "components/ui/dropdown.tsx",
      },
    ],
  },
  {
    id: "stride",
    name: "跨步登陆页面工作",
    threads: [
      {
        id: "s-1",
        title: "首屏交互动效节奏",
        time: "3h",
        summary: "将入场动画收紧到 260ms，减少首次渲染时的视觉抖动。",
        fileHint: "sections/hero.tsx",
      },
      {
        id: "s-2",
        title: "价格方案对比表",
        time: "1d",
        summary: "新增按年/按月切换胶囊，并高亮推荐档位。",
        fileHint: "sections/pricing.tsx",
      },
    ],
  },
];

const WORKSPACES = [
  { id: "mertcan", name: "梅尔特坎 · 埃斯梅古尔", initial: "M", plan: "专业计划" },
  { id: "design", name: "Board 设计工作区", initial: "D", plan: "团队计划" },
] as const;

type TopSection = "thread" | "automations" | "customize" | "support" | "settings";

export default function BoardUIProjectThreadsDemo() {
  const [repos, setRepos] = useState<RepoGroup[]>(INITIAL_REPOS);
  const [expandedRepos, setExpandedRepos] = useState<Record<string, boolean>>({
    boardui: false,
    vibl: true,
    stride: false,
  });
  const [activeThreadId, setActiveThreadId] = useState<string>("v-1");
  const [activeSection, setActiveSection] = useState<TopSection>("thread");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [panelDark, setPanelDark] = useState(false);

  const [workspaceIdx, setWorkspaceIdx] = useState(0);
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [upgradeNotice, setUpgradeNotice] = useState(false);
  const [draftPrompt, setDraftPrompt] = useState("");
  const [extraMessages, setExtraMessages] = useState<Record<string, string[]>>({});

  const workspace = WORKSPACES[workspaceIdx];

  const activeInfo = useMemo(() => {
    for (const r of repos) {
      const found = r.threads.find((t) => t.id === activeThreadId);
      if (found) return { repo: r, thread: found };
    }
    return { repo: repos[1], thread: repos[1].threads[0] };
  }, [repos, activeThreadId]);

  const allThreads = useMemo(
    () =>
      repos.flatMap((r) =>
        r.threads.map((t) => ({ repoId: r.id, repoName: r.name, thread: t })),
      ),
    [repos],
  );

  const filteredSearch = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allThreads.slice(0, 6);
    return allThreads.filter(
      (item) =>
        item.thread.title.toLowerCase().includes(q) ||
        item.repoName.toLowerCase().includes(q),
    );
  }, [allThreads, searchQuery]);

  const toggleRepo = (id: string) => {
    setExpandedRepos((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleNewAgent = () => {
    const targetRepoId =
      Object.entries(expandedRepos).find(([, open]) => open)?.[0] ?? "vibl";
    const newId = `new-${Date.now()}`;
    const newThread: RepoThread = {
      id: newId,
      title: "新智能体会话",
      time: "现在",
      summary: "已挂载当前仓库上下文，准备接收任务指令。",
      fileHint: "workspace/active-branch",
    };
    setRepos((prev) =>
      prev.map((r) =>
        r.id === targetRepoId ? { ...r, threads: [newThread, ...r.threads] } : r,
      ),
    );
    setExpandedRepos((prev) => ({ ...prev, [targetRepoId]: true }));
    setActiveThreadId(newId);
    setActiveSection("thread");
  };

  const handleSendPrompt = () => {
    const text = draftPrompt.trim();
    if (!text) return;
    setExtraMessages((prev) => ({
      ...prev,
      [activeInfo.thread.id]: [...(prev[activeInfo.thread.id] ?? []), text],
    }));
    setDraftPrompt("");
  };

  return (
    <div
      className={cn(
        "relative flex h-[560px] w-full overflow-hidden rounded-xl border transition-colors duration-200",
        panelDark
          ? "border-neutral-800 bg-[#0e0e11] text-neutral-100"
          : "border-neutral-200 bg-[#f4f4f5] text-neutral-900",
      )}
    >
      {/* 左侧浮动面板侧栏 */}
      <AnimatePresence initial={false}>
        {sidebarOpen && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 278, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="h-full shrink-0 overflow-hidden p-2.5 pr-1.5"
          >
            <aside
              aria-label="BoardUI AI 侧边栏"
              className={cn(
                "relative flex h-full w-[262px] flex-col rounded-[22px] border p-2 transition-colors",
                panelDark
                  ? "border-white/[0.08] bg-[#18181b] shadow-[0_8px_30px_-10px_rgba(0,0,0,0.65)]"
                  : "border-neutral-200/80 bg-white shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)]",
              )}
            >
              {/* 顶部用户/工作区切换 + 收起按钮 */}
              <div className="relative flex items-center justify-between gap-1 px-0.5 pb-1.5">
                <button
                  type="button"
                  onClick={() => setWorkspaceMenuOpen((v) => !v)}
                  className={cn(
                    "flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-xl px-1 py-0.5 text-left transition",
                    panelDark ? "hover:bg-white/[0.06]" : "hover:bg-neutral-100/80",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11.5px] font-medium",
                      panelDark
                        ? "bg-neutral-700 text-neutral-200"
                        : "bg-neutral-200/90 text-neutral-600",
                    )}
                  >
                    {workspace.initial}
                  </span>
                  <span className="truncate text-[13px] font-medium">
                    {workspace.name}
                  </span>
                  <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                </button>

                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  title="收起侧栏"
                  aria-label="收起侧栏"
                  className={cn(
                    "flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg transition",
                    panelDark
                      ? "text-neutral-400 hover:bg-white/[0.08] hover:text-neutral-100"
                      : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900",
                  )}
                >
                  <PanelLeft className="h-4 w-4" strokeWidth={1.75} />
                </button>

                {/* 工作区下拉菜单（框内 absolute） */}
                {workspaceMenuOpen && (
                  <div
                    className={cn(
                      "absolute top-9 right-0 left-0 z-30 rounded-xl border p-1 shadow-lg",
                      panelDark
                        ? "border-white/10 bg-[#222227]"
                        : "border-neutral-200 bg-white",
                    )}
                  >
                    {WORKSPACES.map((ws, idx) => (
                      <button
                        key={ws.id}
                        type="button"
                        onClick={() => {
                          setWorkspaceIdx(idx);
                          setWorkspaceMenuOpen(false);
                        }}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-[12.5px] transition",
                          panelDark
                            ? "hover:bg-white/[0.07]"
                            : "hover:bg-neutral-100",
                        )}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <span
                            className={cn(
                              "flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-medium",
                              panelDark
                                ? "bg-neutral-700 text-neutral-200"
                                : "bg-neutral-200 text-neutral-600",
                            )}
                          >
                            {ws.initial}
                          </span>
                          <span className="truncate">{ws.name}</span>
                        </span>
                        {idx === workspaceIdx && (
                          <Check className="h-3.5 w-3.5 shrink-0 text-sky-500" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* 快速搜索触发栏（带 ⌘L） */}
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(true);
                  setSearchQuery("");
                }}
                className={cn(
                  "mb-1.5 flex h-8 w-full cursor-pointer items-center justify-between rounded-full px-3 text-[12.5px] transition",
                  panelDark
                    ? "bg-white/[0.07] text-neutral-400 hover:bg-white/[0.1]"
                    : "bg-[#f1f1f2] text-neutral-500 hover:bg-[#e8e8ea]",
                )}
              >
                <span className="flex items-center gap-2">
                  <Search className="h-3.5 w-3.5" />
                  <span>快速搜索</span>
                </span>
                <kbd
                  className={cn(
                    "rounded-full px-1.5 py-0.5 font-sans text-[10px] font-medium",
                    panelDark
                      ? "bg-white/[0.1] text-neutral-300"
                      : "bg-neutral-200/80 text-neutral-600",
                  )}
                >
                  ⌘L
                </kbd>
              </button>

              {/* 可滚动主体区域：快捷操作 + 存储库树 + 主题胶囊 + 次级入口 */}
              <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
                {/* 顶部快捷操作 */}
                <div className="flex flex-col">
                  <button
                    type="button"
                    onClick={handleNewAgent}
                    className={cn(
                      "flex h-7 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 text-[12.5px] transition",
                      panelDark
                        ? "text-neutral-300 hover:bg-white/[0.06] hover:text-white"
                        : "text-neutral-700 hover:bg-neutral-100/90 hover:text-neutral-950",
                    )}
                  >
                    <Plus className="h-3.5 w-3.5 text-neutral-500" />
                    <span>新智能体</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveSection("automations")}
                    className={cn(
                      "flex h-7 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 text-[12.5px] transition",
                      activeSection === "automations"
                        ? panelDark
                          ? "bg-white/[0.09] font-medium text-white"
                          : "bg-neutral-100 font-medium text-neutral-950"
                        : panelDark
                          ? "text-neutral-300 hover:bg-white/[0.06] hover:text-white"
                          : "text-neutral-700 hover:bg-neutral-100/90 hover:text-neutral-950",
                    )}
                  >
                    <Bot className="h-3.5 w-3.5 text-neutral-500" />
                    <span>自动化</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveSection("customize")}
                    className={cn(
                      "flex h-7 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 text-[12.5px] transition",
                      activeSection === "customize"
                        ? panelDark
                          ? "bg-white/[0.09] font-medium text-white"
                          : "bg-neutral-100 font-medium text-neutral-950"
                        : panelDark
                          ? "text-neutral-300 hover:bg-white/[0.06] hover:text-white"
                          : "text-neutral-700 hover:bg-neutral-100/90 hover:text-neutral-950",
                    )}
                  >
                    <Route className="h-3.5 w-3.5 text-neutral-500" />
                    <span>定制</span>
                  </button>
                </div>

                {/* 存储库分组 */}
                <div className="mt-2">
                  <div className="px-2 pb-0.5 text-[11px] font-medium text-neutral-500">
                    存储库
                  </div>

                  <div className="flex flex-col">
                    {repos.map((repo) => {
                      const isOpen = !!expandedRepos[repo.id];
                      return (
                        <div key={repo.id}>
                          <button
                            type="button"
                            onClick={() => toggleRepo(repo.id)}
                            aria-expanded={isOpen}
                            className={cn(
                              "flex h-7 w-full cursor-pointer items-center gap-2 rounded-lg px-2 text-[12.5px] transition",
                              panelDark
                                ? "text-neutral-200 hover:bg-white/[0.06]"
                                : "text-neutral-700 hover:bg-neutral-100/90",
                            )}
                          >
                            {isOpen ? (
                              <FolderOpen className="h-3.5 w-3.5 shrink-0 text-neutral-500" />
                            ) : (
                              <Folder className="h-3.5 w-3.5 shrink-0 text-neutral-500" />
                            )}
                            <span className="truncate font-medium">{repo.name}</span>
                          </button>

                          {/* 弯曲树连线子对话列表 */}
                          <AnimatePresence initial={false}>
                            {isOpen && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.18 }}
                                className="overflow-hidden"
                              >
                                <div className="relative flex flex-col pl-3.5">
                                  {repo.threads.map((thread, index) => {
                                    const isLast = index === repo.threads.length - 1;
                                    const isSelected =
                                      activeSection === "thread" &&
                                      activeThreadId === thread.id;
                                    return (
                                      <div
                                        key={thread.id}
                                        className="relative flex h-[25px] items-center pl-4"
                                      >
                                        {/* 弯曲树连线 SVG：竖直干线 + 四分之一圆弧分支 */}
                                        <svg
                                          aria-hidden="true"
                                          viewBox="0 0 16 25"
                                          fill="none"
                                          className={cn(
                                            "pointer-events-none absolute top-0 left-0 h-[25px] w-4",
                                            panelDark
                                              ? "text-neutral-700"
                                              : "text-neutral-300",
                                          )}
                                        >
                                          <path
                                            d={
                                              isLast
                                                ? "M 2 0 L 2 8 Q 2 13 8 13 L 14 13"
                                                : "M 2 0 L 2 25 M 2 8 Q 2 13 8 13 L 14 13"
                                            }
                                            stroke="currentColor"
                                            strokeWidth="1.2"
                                            strokeLinecap="round"
                                          />
                                        </svg>

                                        <button
                                          type="button"
                                          onClick={() => {
                                            setActiveThreadId(thread.id);
                                            setActiveSection("thread");
                                          }}
                                          className={cn(
                                            "flex h-6 min-w-0 flex-1 cursor-pointer items-center justify-between gap-1.5 rounded-md px-2 text-left text-[12px] transition",
                                            isSelected
                                              ? panelDark
                                                ? "bg-white/[0.1] font-medium text-white"
                                                : "bg-neutral-100 font-medium text-neutral-950"
                                              : panelDark
                                                ? "text-neutral-400 hover:bg-white/[0.05] hover:text-neutral-100"
                                                : "text-neutral-600 hover:bg-neutral-100/75 hover:text-neutral-900",
                                          )}
                                        >
                                          <span className="truncate">{thread.title}</span>
                                          <span
                                            className={cn(
                                              "shrink-0 rounded px-1.5 py-0.5 text-[10px] leading-none",
                                              panelDark
                                                ? "bg-white/[0.07] text-neutral-400"
                                                : "bg-neutral-100 text-neutral-500",
                                            )}
                                          >
                                            {thread.time}
                                          </span>
                                        </button>
                                      </div>
                                    );
                                  })}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 内置明暗切换胶囊 */}
                <div className="mt-2 px-1">
                  <div
                    role="group"
                    aria-label="主题切换"
                    className={cn(
                      "inline-flex items-center rounded-full p-0.5",
                      panelDark ? "bg-white/[0.08]" : "bg-[#f0f0f2]",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setPanelDark(false)}
                      aria-label="浅色模式"
                      aria-pressed={!panelDark}
                      className={cn(
                        "flex h-6 w-6 cursor-pointer items-center justify-center rounded-full transition",
                        !panelDark
                          ? "bg-white text-neutral-900 shadow-xs"
                          : "text-neutral-400 hover:text-neutral-200",
                      )}
                    >
                      <Sun className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPanelDark(true)}
                      aria-label="深色模式"
                      aria-pressed={panelDark}
                      className={cn(
                        "flex h-6 w-6 cursor-pointer items-center justify-center rounded-full transition",
                        panelDark
                          ? "bg-neutral-800 text-neutral-100 shadow-xs"
                          : "text-neutral-500 hover:text-neutral-800",
                      )}
                    >
                      <Moon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* 支持 / 设置 */}
                <div className="mt-1.5 flex flex-col">
                  <button
                    type="button"
                    onClick={() => setActiveSection("support")}
                    className={cn(
                      "flex h-7 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 text-[12.5px] transition",
                      activeSection === "support"
                        ? panelDark
                          ? "bg-white/[0.09] font-medium text-white"
                          : "bg-neutral-100 font-medium text-neutral-950"
                        : panelDark
                          ? "text-neutral-300 hover:bg-white/[0.06]"
                          : "text-neutral-700 hover:bg-neutral-100/90",
                    )}
                  >
                    <Headphones className="h-3.5 w-3.5 text-neutral-500" />
                    <span>支持</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection("settings")}
                    className={cn(
                      "flex h-7 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 text-[12.5px] transition",
                      activeSection === "settings"
                        ? panelDark
                          ? "bg-white/[0.09] font-medium text-white"
                          : "bg-neutral-100 font-medium text-neutral-950"
                        : panelDark
                          ? "text-neutral-300 hover:bg-white/[0.06]"
                          : "text-neutral-700 hover:bg-neutral-100/90",
                    )}
                  >
                    <Settings className="h-3.5 w-3.5 text-neutral-500" />
                    <span>设置</span>
                  </button>
                </div>
              </div>

              {/* 底部升级套餐卡片 */}
              <div
                className={cn(
                  "mt-1.5 flex shrink-0 items-center justify-between gap-2 rounded-2xl p-2",
                  panelDark ? "bg-white/[0.06]" : "bg-[#f2f2f3]",
                )}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#7dd3fc] text-[13px] font-semibold text-[#0c4a6e]">
                    B
                  </span>
                  <div className="min-w-0 leading-tight">
                    <div className="truncate text-[12.5px] font-semibold">
                      Board 团队
                    </div>
                    <div className="truncate text-[11px] text-neutral-500">
                      {workspace.plan}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setUpgradeNotice((v) => !v)}
                  className={cn(
                    "shrink-0 cursor-pointer rounded-lg border px-2.5 py-1 text-[12px] font-medium transition",
                    panelDark
                      ? "border-white/10 bg-neutral-800 text-neutral-100 hover:bg-neutral-700"
                      : "border-neutral-200/80 bg-white text-neutral-900 shadow-2xs hover:bg-neutral-50",
                  )}
                >
                  升级
                </button>
              </div>
            </aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 右侧主内容区 */}
      <main className="flex min-w-0 flex-1 flex-col p-3 pl-1.5">
        <div
          className={cn(
            "flex h-full flex-col overflow-hidden rounded-[22px] border transition-colors",
            panelDark
              ? "border-white/[0.08] bg-[#141417]"
              : "border-neutral-200/75 bg-white/90",
          )}
        >
          {/* 顶栏 */}
          <header
            className={cn(
              "flex h-12 shrink-0 items-center justify-between border-b px-4",
              panelDark ? "border-white/[0.08]" : "border-neutral-200/70",
            )}
          >
            <div className="flex min-w-0 items-center gap-2">
              {!sidebarOpen && (
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  title="展开侧栏"
                  aria-label="展开侧栏"
                  className={cn(
                    "mr-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition",
                    panelDark
                      ? "text-neutral-300 hover:bg-white/[0.08]"
                      : "text-neutral-600 hover:bg-neutral-100",
                  )}
                >
                  <PanelLeft className="h-4 w-4" />
                </button>
              )}
              {activeSection === "thread" ? (
                <>
                  <span className="truncate text-[12.5px] text-neutral-500">
                    {activeInfo.repo.name}
                  </span>
                  <span className="text-neutral-400">/</span>
                  <span className="truncate text-[13.5px] font-semibold">
                    {activeInfo.thread.title}
                  </span>
                </>
              ) : (
                <span className="text-[13.5px] font-semibold">
                  {activeSection === "automations"
                    ? "自动化工作流"
                    : activeSection === "customize"
                      ? "智能体定制"
                      : activeSection === "support"
                        ? "帮助与支持"
                        : "工作区设置"}
                </span>
              )}
            </div>

            {activeSection === "thread" && (
              <span
                className={cn(
                  "shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                  panelDark
                    ? "bg-white/[0.08] text-neutral-300"
                    : "bg-neutral-100 text-neutral-600",
                )}
              >
                {activeInfo.thread.time}
              </span>
            )}
          </header>

          {/* 内容正文 */}
          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            {upgradeNotice && (
              <div
                className={cn(
                  "mb-4 flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-[12.5px]",
                  panelDark
                    ? "border-sky-500/30 bg-sky-500/10 text-sky-200"
                    : "border-sky-200 bg-sky-50 text-sky-900",
                )}
              >
                <span>当前为「Board 团队 · {workspace.plan}」，可随时升级至企业座席。</span>
                <button
                  type="button"
                  onClick={() => setUpgradeNotice(false)}
                  className="cursor-pointer rounded p-0.5 opacity-70 hover:opacity-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {activeSection === "thread" ? (
              <div className="mx-auto flex max-w-[640px] flex-col gap-4">
                <div
                  className={cn(
                    "rounded-2xl border p-4",
                    panelDark
                      ? "border-white/[0.08] bg-white/[0.03]"
                      : "border-neutral-200/80 bg-neutral-50/70",
                  )}
                >
                  <div className="mb-2 flex items-center justify-between text-[11.5px] text-neutral-500">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Sparkles className="h-3.5 w-3.5 text-sky-500" />
                      <span>仓库智能体 · {activeInfo.repo.name}</span>
                    </span>
                    <code className="font-mono text-[11px]">
                      {activeInfo.thread.fileHint}
                    </code>
                  </div>
                  <p className="text-[13.5px] leading-relaxed">
                    {activeInfo.thread.summary}
                  </p>
                </div>

                {(extraMessages[activeInfo.thread.id] ?? []).map((msg, i) => (
                  <div key={i} className="flex flex-col gap-2">
                    <div className="self-end rounded-2xl bg-neutral-900 px-3.5 py-2 text-[13px] text-white dark:bg-neutral-100 dark:text-neutral-900">
                      {msg}
                    </div>
                    <div
                      className={cn(
                        "self-start rounded-2xl border px-3.5 py-2 text-[13px]",
                        panelDark
                          ? "border-white/[0.08] bg-white/[0.04] text-neutral-200"
                          : "border-neutral-200 bg-white text-neutral-700",
                      )}
                    >
                      已收到，正在「{activeInfo.repo.name}」仓库上下文中应用变更。
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mx-auto max-w-[540px] space-y-3 py-6">
                <div className="text-[14px] font-semibold">
                  {activeSection === "automations"
                    ? "定时检查与 PR 自动评审"
                    : activeSection === "customize"
                      ? "仓库指令与规则模板"
                      : activeSection === "support"
                        ? "文档与工单支持"
                        : "工作区与模型偏好"}
                </div>
                <p className="text-[13px] leading-relaxed text-neutral-500">
                  点击左侧「存储库」下的任意文件夹和对话行，即可回到按仓库分组的 AI 编码会话视图。
                </p>
              </div>
            )}
          </div>

          {/* 底部对话输入框 */}
          {activeSection === "thread" && (
            <div
              className={cn(
                "shrink-0 border-t p-3",
                panelDark ? "border-white/[0.08]" : "border-neutral-200/70",
              )}
            >
              <div className="mx-auto flex max-w-[640px] items-center gap-2">
                <input
                  type="text"
                  value={draftPrompt}
                  onChange={(e) => setDraftPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSendPrompt();
                  }}
                  placeholder={`在 ${activeInfo.repo.name} 中继续对话…`}
                  className={cn(
                    "h-9 flex-1 rounded-xl border px-3 text-[13px] focus:outline-none",
                    panelDark
                      ? "border-white/10 bg-white/[0.04] text-neutral-100 placeholder:text-neutral-500"
                      : "border-neutral-200 bg-neutral-50 text-neutral-900 placeholder:text-neutral-400",
                  )}
                />
                <button
                  type="button"
                  onClick={handleSendPrompt}
                  disabled={!draftPrompt.trim()}
                  aria-label="发送"
                  className={cn(
                    "flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl transition disabled:opacity-40",
                    panelDark
                      ? "bg-white text-neutral-950 hover:bg-neutral-200"
                      : "bg-neutral-900 text-white hover:bg-neutral-800",
                  )}
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* 框内快速搜索浮层（非 Radix Dialog） */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchOpen(false)}
            className="absolute inset-0 z-40 flex items-start justify-center bg-black/30 p-6 pt-16 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: -6 }}
              transition={{ duration: 0.14 }}
              onClick={(e) => e.stopPropagation()}
              className={cn(
                "w-full max-w-[420px] overflow-hidden rounded-2xl border shadow-2xl",
                panelDark
                  ? "border-white/12 bg-[#1c1c20] text-neutral-100"
                  : "border-neutral-200 bg-white text-neutral-900",
              )}
            >
              <div
                className={cn(
                  "flex items-center gap-2 border-b px-3.5 py-2.5",
                  panelDark ? "border-white/[0.08]" : "border-neutral-200/80",
                )}
              >
                <Search className="h-4 w-4 text-neutral-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜索仓库或对话…"
                  className="flex-1 bg-transparent text-[13px] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="cursor-pointer rounded p-1 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="max-h-60 overflow-y-auto p-1.5">
                {filteredSearch.length === 0 ? (
                  <div className="py-6 text-center text-[12.5px] text-neutral-500">
                    没有匹配的对话
                  </div>
                ) : (
                  filteredSearch.map(({ repoId, repoName, thread }) => (
                    <button
                      key={thread.id}
                      type="button"
                      onClick={() => {
                        setExpandedRepos((prev) => ({ ...prev, [repoId]: true }));
                        setActiveThreadId(thread.id);
                        setActiveSection("thread");
                        setSearchOpen(false);
                      }}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[13px] transition",
                        panelDark
                          ? "hover:bg-white/[0.07]"
                          : "hover:bg-neutral-100",
                      )}
                    >
                      <div className="min-w-0">
                        <div className="truncate font-medium">{thread.title}</div>
                        <div className="truncate text-[11px] text-neutral-500">
                          {repoName}
                        </div>
                      </div>
                      <span className="shrink-0 text-[11px] text-neutral-400">
                        {thread.time}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
