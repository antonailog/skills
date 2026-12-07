// 自建仿制：参考 https://www.boardui.com/templates/ai-chat，不是原作代码
// 布局：三栏编程代理工作区（最左浮动卡片式仓库线程树与明暗切换 + 中间面包屑/5-step 执行清单/Thinking 计时/流光底部输入与状态条 + 最右 Changes 代码面板与 Browser 实时预览、终端抽屉及全屏/折叠切换）

import {
  ArrowUp,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  CircleDashed,
  Folder,
  FolderOpen,
  GitBranch,
  Globe,
  Headphones,
  Infinity as InfinityIcon,
  Loader2,
  Maximize2,
  Mic,
  Minimize2,
  Minus,
  Moon,
  MoreHorizontal,
  PanelLeft,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  RotateCcw,
  Search,
  Settings,
  SlidersHorizontal,
  Sun,
  Terminal,
  Undo2,
  Upload,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import "./boardui-coding-agent.css";

/* ------------------------------------------------------------------ types */

interface ThreadItem {
  id: string;
  repo: string;
  title: string;
  age: string;
  prompt: string;
  steps: string[];
  summary: string;
}

interface ChangedFile {
  id: string;
  path: string;
  added: number;
  removed?: number;
  isNew?: boolean;
  code: string;
}

/* ----------------------------------------------------------- mock content */

const THREADS: ThreadItem[] = [
  {
    id: "landing-page",
    repo: "vibl coding project",
    title: "landing page design",
    age: "34m",
    prompt: "Refine the hero spacing and add a subtle social proof bar under the primary CTA.",
    steps: [
      "Inspect HeroSection layout tokens",
      "Tighten headline tracking & vertical rhythm",
      "Add monochrome customer logo row",
      "Verify responsive breakpoints",
    ],
    summary: "Updated HeroSection with balanced 72px spacing and a 5-logo proof strip.",
  },
  {
    id: "image-gen",
    repo: "vibl coding project",
    title: "image generation",
    age: "now",
    prompt: "Wire up streaming progress states for batch thumbnail generation.",
    steps: [
      "Read image-queue worker",
      "Emit per-slot progress events",
      "Render blur-up skeleton transitions",
    ],
    summary: "Added per-tile streaming progress and blur-up reveal in the studio grid.",
  },
  {
    id: "coding-scenario",
    repo: "vibl coding project",
    title: "coding scenario",
    age: "now",
    prompt:
      "update our color tokens for dark mode and add a reusable theme toggle to the registry. run lint and a production build when you're done.",
    steps: [
      "Read project files",
      "Update and install light mode tokens",
      "Implement dark mode tokens",
      "Add reusable registered theme toggle",
      "Run registry, lint and production build",
    ],
    summary:
      "Updated semantic surface & border tokens for both light and dark modes, registered ThemeToggle in the component registry, and verified `pnpm lint` + `pnpm build` passed with zero warnings.",
  },
  {
    id: "mobile-vue",
    repo: "vibl coding project",
    title: "mobile app for vuejs...",
    age: "5h",
    prompt: "Fix sticky tab bar safe-area padding on iOS Safari.",
    steps: [
      "Audit BottomNav.vue styles",
      "Apply env(safe-area-inset-bottom)",
      "Test viewport scroll lock",
    ],
    summary: "Applied safe-area padding and removed double bounce on iOS Safari.",
  },
  {
    id: "code-refactor",
    repo: "vibl coding project",
    title: "code refactor dropd...",
    age: "18h",
    prompt: "Extract keyboard navigation logic from DropdownMenu into a shared hook.",
    steps: [
      "Create useRovingFocus hook",
      "Refactor DropdownMenu & Select",
      "Run unit test suite",
    ],
    summary: "Extracted useRovingFocus and reduced DropdownMenu complexity by 40%.",
  },
];

const CHANGED_FILES: ChangedFile[] = [
  {
    id: "button",
    path: "boardui/app/components/button.tsx",
    added: 74,
    isNew: true,
    code: `import type { Metadata } from "next";
import Link from "next/link";
import { ComponentDetail } from
  "@/components/application/docs/component-detail";
import { DashboardShell } from
  "@/components/application/dashboard/dashboard-shell";

export const metadata: Metadata = {
  title: "Home Dashboard Template - React + Tailwind (Pro)",
  description:
    "Full admin dashboard template for React + Tailwind CSS - sidebar navigation, KPI cards, bar chart, and a customers data table. A BoardUI Pro template.",
};

const PREVIEW_CODE = \`import { DashboardShell } from
  "@/components/application/dashboard/dashboard-shell";

export default function DashboardPage() {
  // Full screen: floating sidebar, header, KPI cards,
  // earnings bar chart, and the customers data table.
  return <DashboardShell />;
}\`;`,
  },
  {
    id: "tokens",
    path: "boardui/styles/tokens.css",
    added: 52,
    removed: 14,
    code: `:root {
  --surface-canvas: #f7f7f8;
  --surface-card: #ffffff;
  --border-subtle: rgba(0, 0, 0, 0.08);
  --text-primary: #111827;
  --text-secondary: #6b7280;
}

.dark {
  --surface-canvas: #0e0f12;
  --surface-card: #16181d;
  --border-subtle: rgba(255, 255, 255, 0.09);
  --text-primary: #f9fafb;
  --text-secondary: #9ca3af;
}`,
  },
  {
    id: "theme-toggle",
    path: "boardui/components/theme-toggle.tsx",
    added: 30,
    removed: 9,
    code: `import { Moon, Sun } from "lucide-react";

export function ThemeToggle({
  dark,
  onToggle,
}: {
  dark: boolean;
  onToggle: (next: boolean) => void;
}) {
  return (
    <div className="inline-flex rounded-full bg-muted p-0.5">
      <button onClick={() => onToggle(false)} aria-pressed={!dark}>
        <Sun className="size-3.5" />
      </button>
      <button onClick={() => onToggle(true)} aria-pressed={dark}>
        <Moon className="size-3.5" />
      </button>
    </div>
  );
}`,
  },
];

const MODELS = ["Fable 5", "Claude 4.5", "GPT-5.1"];
const MODES = ["Agent", "Plan", "Ask"];

/* --------------------------------------------------- syntax highlight */

function renderCodeTokens(line: string, isDark: boolean) {
  const tokens: { text: string; cls: string }[] = [];
  const regex =
    /(\/\/.*$|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`|\b(?:import|type|from|export|const|default|function|return)\b|\b(?:Metadata|Link|ComponentDetail|DashboardShell|ThemeToggle|PREVIEW_CODE)\b)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(line)) !== null) {
    if (m.index > last) {
      tokens.push({
        text: line.slice(last, m.index),
        cls: isDark ? "text-neutral-200" : "text-neutral-800",
      });
    }
    const v = m[0];
    let cls = isDark ? "text-neutral-200" : "text-neutral-800";
    if (v.startsWith("//")) {
      cls = isDark ? "text-neutral-500" : "text-neutral-400";
    } else if (v.startsWith('"') || v.startsWith("'") || v.startsWith("`")) {
      cls = isDark ? "text-emerald-400" : "text-neutral-600";
    } else if (/^(import|type|from|export|const|default|function|return)$/.test(v)) {
      cls = isDark ? "text-emerald-400" : "text-emerald-600";
    } else {
      cls = isDark ? "text-sky-400" : "text-blue-600";
    }
    tokens.push({ text: v, cls });
    last = regex.lastIndex;
  }
  if (last < line.length) {
    tokens.push({
      text: line.slice(last),
      cls: isDark ? "text-neutral-200" : "text-neutral-800",
    });
  }
  return tokens.map((t, i) => (
    <span key={i} className={t.cls}>
      {t.text}
    </span>
  ));
}

/* ----------------------------------------------------------- main demo */

export default function BoardUICodingAgentDemo() {
  const [localDark, setLocalDark] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [repoExpanded, setRepoExpanded] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeThreadId, setActiveThreadId] = useState("coding-scenario");
  const [extraMessages, setExtraMessages] = useState<
    Record<string, { role: "user" | "assistant"; text: string }[]>
  >({});

  // Agent step execution state
  const [completedSteps, setCompletedSteps] = useState(0);
  const [thinkingSecs, setThinkingSecs] = useState(3.6);
  const [stepsCollapsed, setStepsCollapsed] = useState(false);
  const [runId, setRunId] = useState(0);

  // Composer & dropdowns
  const [composerValue, setComposerValue] = useState("");
  const [model, setModel] = useState(MODELS[0]);
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const [mode, setMode] = useState(MODES[0]);
  const [modeMenuOpen, setModeMenuOpen] = useState(false);
  const [contextPct, setContextPct] = useState(57);

  // Right pane
  const [rightOpen, setRightOpen] = useState(true);
  const [rightFullscreen, setRightFullscreen] = useState(false);
  const [rightTab, setRightTab] = useState<"changes" | "browser">("changes");
  const [activeFileId, setActiveFileId] = useState("button");
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [previewDarkCard, setPreviewDarkCard] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  const activeThread = THREADS.find((t) => t.id === activeThreadId) ?? THREADS[2];
  const totalSteps = activeThread.steps.length;
  const stepsRemaining = Math.max(0, totalSteps - completedSteps);
  const isRunning = completedSteps < totalSteps;

  // Gentle auto-progress on coding scenario (or any selected thread)
  useEffect(() => {
    setCompletedSteps(0);
    setThinkingSecs(1.2);
    const stepTimer = window.setInterval(() => {
      setCompletedSteps((prev) => {
        if (prev >= totalSteps) {
          window.clearInterval(stepTimer);
          return prev;
        }
        return prev + 1;
      });
    }, 1800);

    const clockTimer = window.setInterval(() => {
      setThinkingSecs((s) => Number((s + 0.3).toFixed(1)));
    }, 300);

    return () => {
      window.clearInterval(stepTimer);
      window.clearInterval(clockTimer);
    };
  }, [activeThreadId, totalSteps, runId]);

  const filteredThreads = THREADS.filter(
    (t) => !searchQuery.trim() || t.title.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  );

  const activeFile = CHANGED_FILES.find((f) => f.id === activeFileId) ?? CHANGED_FILES[0];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = composerValue.trim();
    if (!trimmed) return;
    setComposerValue("");
    setContextPct((p) => Math.min(92, p + 4));
    setExtraMessages((prev) => ({
      ...prev,
      [activeThreadId]: [
        ...(prev[activeThreadId] ?? []),
        { role: "user", text: trimmed },
        {
          role: "assistant",
          text: `Queued in ${mode} mode with ${model}: updated target files and verified typecheck cleanly.`,
        },
      ],
    }));
    window.setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, 30);
  };

  // Ring geometry for context meter (57%)
  const radius = 5.5;
  const circ = 2 * Math.PI * radius;
  const dashOffset = circ * (1 - contextPct / 100);

  return (
    <div
      className={cn(
        "relative flex h-[560px] w-full gap-2 overflow-hidden rounded-xl border p-2 transition-colors",
        localDark
          ? "border-neutral-800 bg-[#0d0e11] text-neutral-100"
          : "border-neutral-200 bg-[#f6f6f7] text-neutral-900",
      )}
    >
      {/* Left Floating Repository Sidebar */}
      {sidebarOpen && !rightFullscreen && (
        <aside
          className={cn(
            "flex w-[216px] shrink-0 flex-col justify-between rounded-xl border p-2.5 shadow-2xs transition-colors",
            localDark
              ? "border-white/[0.08] bg-[#141519] text-neutral-200"
              : "border-neutral-200/90 bg-white text-neutral-800",
          )}
        >
          <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
            {/* User Header */}
            <div className="flex items-center justify-between gap-1.5 px-1 pb-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                    localDark ? "bg-neutral-800 text-neutral-200" : "bg-neutral-200 text-neutral-700",
                  )}
                >
                  M
                </span>
                <span className="truncate text-[12.5px] font-semibold">Mertcan Esmergul</span>
                <ChevronsUpDown className="size-3 shrink-0 text-neutral-400" />
              </div>
              <button
                type="button"
                aria-label="Collapse sidebar"
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "rounded-md p-1 transition-colors",
                  localDark
                    ? "text-neutral-400 hover:bg-white/[0.08] hover:text-white"
                    : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900",
                )}
              >
                <PanelLeft className="size-3.5" />
              </button>
            </div>

            {/* Quick Search */}
            <div
              className={cn(
                "mb-2.5 flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs",
                localDark ? "bg-white/[0.06]" : "bg-neutral-100/90",
              )}
            >
              <Search className="size-3.5 shrink-0 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Quick Search"
                className="min-w-0 flex-1 bg-transparent text-[12px] placeholder:text-neutral-400 focus:outline-none"
              />
              <span
                className={cn(
                  "rounded px-1 py-0.5 font-mono text-[10px]",
                  localDark ? "bg-white/10 text-neutral-400" : "bg-white text-neutral-500 shadow-2xs",
                )}
              >
                ⌘L
              </span>
            </div>

            {/* Primary Actions */}
            <div className="space-y-0.5 text-[12px]">
              {[
                {
                  icon: Plus,
                  label: "New agent",
                  onClick: () => {
                    setActiveThreadId("coding-scenario");
                    setRunId((r) => r + 1);
                  },
                },
                { icon: Bot, label: "Automations" },
                { icon: SlidersHorizontal, label: "Customize" },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors",
                    localDark
                      ? "text-neutral-300 hover:bg-white/[0.06]"
                      : "text-neutral-600 hover:bg-neutral-100",
                  )}
                >
                  <item.icon className="size-3.5 text-neutral-400" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>

            {/* Repositories Tree */}
            <div className="mt-3.5">
              <div className="px-2 pb-1 text-[11px] font-medium text-neutral-400">Repositories</div>

              <div className="space-y-0.5 text-[12px]">
                <div
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-2 py-1",
                    localDark ? "text-neutral-400" : "text-neutral-600",
                  )}
                >
                  <Folder className="size-3.5 text-neutral-400" />
                  <span>boardui</span>
                </div>

                {/* Expanded Repo */}
                <button
                  type="button"
                  onClick={() => setRepoExpanded((o) => !o)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left font-medium",
                    localDark
                      ? "text-neutral-200 hover:bg-white/[0.05]"
                      : "text-neutral-800 hover:bg-neutral-100",
                  )}
                >
                  {repoExpanded ? (
                    <FolderOpen className="size-3.5 text-neutral-500" />
                  ) : (
                    <Folder className="size-3.5 text-neutral-400" />
                  )}
                  <span className="truncate">vibl coding project</span>
                </button>

                {repoExpanded && (
                  <div
                    className={cn(
                      "ml-3.5 space-y-0.5 border-l pl-2.5",
                      localDark ? "border-white/10" : "border-neutral-200",
                    )}
                  >
                    {filteredThreads.map((t) => {
                      const active = t.id === activeThreadId;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setActiveThreadId(t.id)}
                          className={cn(
                            "flex w-full items-center justify-between gap-1.5 rounded-lg px-2 py-1 text-left text-[11.5px] transition-colors",
                            active
                              ? localDark
                                ? "bg-white/[0.1] font-medium text-white"
                                : "bg-neutral-100 font-medium text-neutral-900"
                              : localDark
                                ? "text-neutral-400 hover:bg-white/[0.05] hover:text-neutral-200"
                                : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900",
                          )}
                        >
                          <span className="truncate">{t.title}</span>
                          <span
                            className={cn(
                              "shrink-0 rounded px-1 py-0.5 text-[10px]",
                              localDark ? "bg-white/[0.06] text-neutral-400" : "bg-neutral-100 text-neutral-500",
                            )}
                          >
                            {t.age}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-2 py-1",
                    localDark ? "text-neutral-400" : "text-neutral-600",
                  )}
                >
                  <Folder className="size-3.5 text-neutral-400" />
                  <span className="truncate">strider landing page work</span>
                </div>
                <div
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-2 py-1",
                    localDark ? "text-neutral-400" : "text-neutral-600",
                  )}
                >
                  <Folder className="size-3.5 text-neutral-400" />
                  <span className="truncate">pirate mini game iOS</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar Footer */}
          <div className="mt-2 space-y-1.5 pt-2">
            {/* Theme Pill Switcher */}
            <div className="flex items-center justify-between px-1">
              <div
                className={cn(
                  "inline-flex items-center rounded-full p-0.5",
                  localDark ? "bg-white/[0.08]" : "bg-neutral-100",
                )}
              >
                <button
                  type="button"
                  aria-label="Light theme"
                  onClick={() => setLocalDark(false)}
                  className={cn(
                    "rounded-full p-1 transition-all",
                    !localDark
                      ? "bg-white text-neutral-900 shadow-2xs"
                      : "text-neutral-400 hover:text-white",
                  )}
                >
                  <Sun className="size-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Dark theme"
                  onClick={() => setLocalDark(true)}
                  className={cn(
                    "rounded-full p-1 transition-all",
                    localDark
                      ? "bg-neutral-800 text-white shadow-2xs"
                      : "text-neutral-500 hover:text-neutral-900",
                  )}
                >
                  <Moon className="size-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-1 text-neutral-400">
                <Headphones className="size-3.5" />
                <Settings className="size-3.5" />
              </div>
            </div>

            {/* Workspace Plan Card */}
            <div
              className={cn(
                "flex items-center justify-between gap-2 rounded-xl px-2 py-2",
                localDark ? "bg-white/[0.06]" : "bg-neutral-100/90",
              )}
            >
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-sky-200 text-[11px] font-bold text-sky-900">
                  B
                </span>
                <div className="min-w-0 leading-tight">
                  <div className="truncate text-[11.5px] font-semibold">Board team</div>
                  <div className="text-[10px] text-neutral-500">Pro Plan</div>
                </div>
              </div>
              <button
                type="button"
                className={cn(
                  "shrink-0 rounded-lg px-2 py-1 text-[11px] font-medium shadow-2xs",
                  localDark
                    ? "bg-white text-neutral-900 hover:bg-neutral-200"
                    : "bg-white text-neutral-900 hover:bg-neutral-50",
                )}
              >
                Upgrade
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Center Agent Chat Column */}
      {!rightFullscreen && (
        <main className="flex min-w-0 flex-1 flex-col">
          {/* Top Breadcrumb Bar */}
          <header className="flex h-10 shrink-0 items-center justify-between px-3 text-xs">
            <div className="flex min-w-0 items-center gap-1.5">
              {!sidebarOpen && (
                <button
                  type="button"
                  aria-label="Open sidebar"
                  onClick={() => setSidebarOpen(true)}
                  className={cn(
                    "mr-1 rounded-md p-1",
                    localDark ? "hover:bg-white/10" : "hover:bg-neutral-200/70",
                  )}
                >
                  <PanelLeft className="size-3.5" />
                </button>
              )}
              <Folder className="size-3.5 shrink-0 text-neutral-400" />
              <span className="truncate text-neutral-400">{activeThread.repo}</span>
              <ChevronRight className="size-3 shrink-0 text-neutral-400" />
              <span className="truncate font-medium">{activeThread.title}</span>
            </div>

            <div className="flex shrink-0 items-center gap-1 text-neutral-500">
              <button
                type="button"
                title="Replay agent steps"
                onClick={() => setRunId((r) => r + 1)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] transition-colors",
                  localDark ? "hover:bg-white/10 hover:text-white" : "hover:bg-neutral-200/70 hover:text-neutral-900",
                )}
              >
                <RotateCcw className="size-3" />
                Replay
              </button>
              <button
                type="button"
                aria-label="Share"
                className={cn(
                  "rounded-md p-1",
                  localDark ? "hover:bg-white/10" : "hover:bg-neutral-200/70",
                )}
              >
                <Upload className="size-3.5" />
              </button>
              <button
                type="button"
                aria-label="More options"
                className={cn(
                  "rounded-md p-1",
                  localDark ? "hover:bg-white/10" : "hover:bg-neutral-200/70",
                )}
              >
                <MoreHorizontal className="size-3.5" />
              </button>
              {!rightOpen && (
                <button
                  type="button"
                  aria-label="Open changes panel"
                  onClick={() => setRightOpen(true)}
                  className={cn(
                    "ml-1 inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium",
                    localDark
                      ? "bg-blue-500/20 text-blue-300"
                      : "bg-blue-50 text-blue-600",
                  )}
                >
                  <PanelRightOpen className="size-3.5" />
                  Changes
                </button>
              )}
            </div>
          </header>

          {/* Conversation & Step Execution Stream */}
          <div className="flex flex-1 flex-col justify-end gap-3.5 overflow-y-auto px-3 py-3">
            {/* User Prompt Bubble */}
            <div className="flex justify-end">
              <div
                className={cn(
                  "max-w-[78%] rounded-2xl border px-3.5 py-2.5 text-[12.5px] leading-relaxed shadow-2xs",
                  localDark
                    ? "border-white/[0.08] bg-[#181a20] text-neutral-100"
                    : "border-neutral-200/80 bg-white text-neutral-800",
                )}
              >
                {activeThread.prompt}
              </div>
            </div>

            {/* Agent Step Checklist Card */}
            <div
              className={cn(
                "w-full max-w-[332px] rounded-2xl border p-3 shadow-2xs",
                localDark
                  ? "border-white/[0.08] bg-[#141519]"
                  : "border-neutral-200/90 bg-white",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[12px] font-medium">
                  {isRunning ? (
                    <Loader2 className="size-3.5 animate-spin text-neutral-500" />
                  ) : (
                    <CheckCircle2 className="size-3.5 text-emerald-500" />
                  )}
                  <span>
                    {isRunning
                      ? `${stepsRemaining} ${stepsRemaining === 1 ? "step" : "steps"} left`
                      : `All ${totalSteps} steps completed`}
                  </span>
                </div>
                <button
                  type="button"
                  aria-label="Toggle step list"
                  onClick={() => setStepsCollapsed((c) => !c)}
                  className={cn(
                    "flex size-5 items-center justify-center rounded-md",
                    localDark
                      ? "bg-white/[0.08] text-neutral-300 hover:bg-white/[0.14]"
                      : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200",
                  )}
                >
                  <Minus className="size-3" />
                </button>
              </div>

              {!stepsCollapsed && (
                <div className="mt-2.5 space-y-1.5">
                  {activeThread.steps.map((step, idx) => {
                    const done = idx < completedSteps;
                    const current = idx === completedSteps && isRunning;
                    return (
                      <div
                        key={step}
                        className={cn(
                          "flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-[12px] transition-all",
                          current &&
                            (localDark
                              ? "border border-white/15 bg-white/[0.05] font-medium text-white"
                              : "border border-neutral-200 bg-neutral-50/70 font-medium text-neutral-900"),
                          done && (localDark ? "text-neutral-400" : "text-neutral-500"),
                          !done && !current && (localDark ? "text-neutral-500" : "text-neutral-500"),
                        )}
                      >
                        {done ? (
                          <CheckCircle2 className="size-3.5 shrink-0 text-emerald-500" />
                        ) : current ? (
                          <Loader2 className="size-3.5 shrink-0 animate-spin text-neutral-700 dark:text-neutral-200" />
                        ) : (
                          <CircleDashed className="size-3.5 shrink-0 text-neutral-300 dark:text-neutral-600" />
                        )}
                        <span className="truncate">{step}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Thinking Line + Summary */}
            <div className="space-y-1.5 px-1 text-[12px]">
              <div className="flex items-center gap-1.5 text-neutral-400">
                <InfinityIcon className="size-3.5" />
                <span>
                  {isRunning ? `Thinking  ${thinkingSecs.toFixed(1)}s` : `Thought for ${thinkingSecs.toFixed(1)}s`}
                </span>
              </div>
              {!isRunning && (
                <p
                  className={cn(
                    "max-w-[92%] text-[12.5px] leading-relaxed",
                    localDark ? "text-neutral-300" : "text-neutral-700",
                  )}
                >
                  {activeThread.summary}
                </p>
              )}
            </div>

            {/* Extra user/assistant turns */}
            {(extraMessages[activeThreadId] ?? []).map((msg, idx) => (
              <div
                key={idx}
                className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}
              >
                <div
                  className={cn(
                    "max-w-[82%] rounded-2xl px-3.5 py-2 text-[12.5px] leading-relaxed",
                    msg.role === "user"
                      ? localDark
                        ? "border border-white/10 bg-[#181a20] text-white"
                        : "border border-neutral-200 bg-white text-neutral-900"
                      : localDark
                        ? "text-neutral-300"
                        : "text-neutral-700",
                  )}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Bottom Iridescent Composer & Status Strip */}
          <div className="shrink-0 px-2 pt-1 pb-0.5">
            <div className="relative">
              {/* Signature BoardUI iridescent top halo */}
              <div className="boardui-coding-agent-glow pointer-events-none absolute -top-1 right-8 left-8 h-2 rounded-full opacity-75 blur-[6px]" />

              <form
                onSubmit={handleSend}
                className={cn(
                  "relative flex items-center gap-1.5 rounded-2xl border px-2 py-1.5 shadow-sm",
                  localDark
                    ? "border-white/12 bg-[#141519]"
                    : "border-neutral-200/90 bg-white",
                )}
              >
                <button
                  type="button"
                  aria-label="Attach file"
                  className={cn(
                    "inline-flex size-7 shrink-0 items-center justify-center rounded-full",
                    localDark
                      ? "text-neutral-400 hover:bg-white/10"
                      : "text-neutral-500 hover:bg-neutral-100",
                  )}
                >
                  <Plus className="size-4" />
                </button>
                <input
                  type="text"
                  value={composerValue}
                  onChange={(e) => setComposerValue(e.target.value)}
                  placeholder="Ask me anything"
                  className="min-w-0 flex-1 bg-transparent text-[12.5px] placeholder:text-neutral-400 focus:outline-none"
                />

                {/* Model Selector */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setModelMenuOpen((o) => !o);
                      setModeMenuOpen(false);
                    }}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-medium",
                      localDark
                        ? "bg-white/[0.08] text-neutral-200 hover:bg-white/[0.12]"
                        : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200/80",
                    )}
                  >
                    {model}
                    <ChevronDown className="size-3 text-neutral-400" />
                  </button>
                  {modelMenuOpen && (
                    <div
                      className={cn(
                        "absolute right-0 bottom-9 z-30 w-32 rounded-xl border p-1 text-xs shadow-xl",
                        localDark
                          ? "border-white/10 bg-[#1a1c22]"
                          : "border-neutral-200 bg-white",
                      )}
                    >
                      {MODELS.map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => {
                            setModel(m);
                            setModelMenuOpen(false);
                          }}
                          className={cn(
                            "flex w-full items-center justify-between rounded-lg px-2 py-1 text-left",
                            localDark ? "hover:bg-white/10" : "hover:bg-neutral-100",
                          )}
                        >
                          <span>{m}</span>
                          {model === m && <Check className="size-3 text-blue-500" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  aria-label="Voice input"
                  className={cn(
                    "inline-flex size-7 shrink-0 items-center justify-center rounded-full",
                    localDark
                      ? "text-neutral-400 hover:bg-white/10"
                      : "text-neutral-500 hover:bg-neutral-100",
                  )}
                >
                  <Mic className="size-3.5" />
                </button>
                <button
                  type="submit"
                  aria-label="Send"
                  className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white transition-colors hover:bg-blue-700"
                >
                  <ArrowUp className="size-3.5" />
                </button>
              </form>
            </div>

            {/* Bottom Repo / Mode / Context Status Strip */}
            <div className="flex items-center justify-between px-1.5 pt-1.5 text-[11px] text-neutral-500">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <GitBranch className="size-3" />
                  Main
                </span>
                <span className="inline-flex items-center gap-1">
                  <Folder className="size-3" />
                  project-sea
                  <ChevronDown className="size-2.5" />
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setModeMenuOpen((o) => !o);
                      setModelMenuOpen(false);
                    }}
                    className="inline-flex items-center gap-1 hover:text-neutral-800 dark:hover:text-neutral-200"
                  >
                    <InfinityIcon className="size-3" />
                    {mode}
                    <ChevronDown className="size-2.5" />
                  </button>
                  {modeMenuOpen && (
                    <div
                      className={cn(
                        "absolute right-0 bottom-6 z-30 w-24 rounded-lg border p-1 text-xs shadow-xl",
                        localDark
                          ? "border-white/10 bg-[#1a1c22]"
                          : "border-neutral-200 bg-white",
                      )}
                    >
                      {MODES.map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => {
                            setMode(m);
                            setModeMenuOpen(false);
                          }}
                          className={cn(
                            "flex w-full items-center justify-between rounded-md px-2 py-1 text-left",
                            localDark ? "hover:bg-white/10" : "hover:bg-neutral-100",
                          )}
                        >
                          <span>{m}</span>
                          {mode === m && <Check className="size-3 text-blue-500" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Context Usage Ring */}
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
                  <svg className="size-3.5 -rotate-90" viewBox="0 0 16 16">
                    <circle
                      cx="8"
                      cy="8"
                      r={radius}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="opacity-20"
                    />
                    <circle
                      cx="8"
                      cy="8"
                      r={radius}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeDasharray={circ}
                      strokeDashoffset={dashOffset}
                      strokeLinecap="round"
                    />
                  </svg>
                  {contextPct}%
                </span>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* Right Code Changes / Browser Preview Panel */}
      {rightOpen && (
        <section
          className={cn(
            "flex flex-col overflow-hidden rounded-xl border shadow-2xs transition-all",
            rightFullscreen ? "flex-1" : "w-[410px] shrink-0",
            localDark
              ? "border-white/[0.08] bg-[#141519]"
              : "border-neutral-200/90 bg-white",
          )}
        >
          {/* Right Panel Top Bar */}
          <header
            className={cn(
              "flex h-11 shrink-0 items-center justify-between border-b px-2.5",
              localDark ? "border-white/[0.08]" : "border-neutral-200/80",
            )}
          >
            <div className="flex items-center gap-1 text-xs">
              <button
                type="button"
                onClick={() => setRightTab("changes")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-medium transition-colors",
                  rightTab === "changes"
                    ? localDark
                      ? "bg-blue-500/20 text-blue-300"
                      : "bg-blue-50 text-blue-600"
                    : "text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200",
                )}
              >
                <InfinityIcon className="size-3.5" />
                Changes
              </button>
              <button
                type="button"
                onClick={() => setRightTab("browser")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-medium transition-colors",
                  rightTab === "browser"
                    ? localDark
                      ? "bg-blue-500/20 text-blue-300"
                      : "bg-blue-50 text-blue-600"
                    : "text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200",
                )}
              >
                <Globe className="size-3.5" />
                Browser
              </button>
            </div>

            <div className="flex items-center gap-0.5 text-neutral-500">
              <button
                type="button"
                aria-label="Toggle terminal"
                onClick={() => setTerminalOpen((o) => !o)}
                className={cn(
                  "rounded-md p-1.5 transition-colors",
                  terminalOpen
                    ? localDark
                      ? "bg-white/10 text-white"
                      : "bg-neutral-100 text-neutral-900"
                    : localDark
                      ? "hover:bg-white/[0.06]"
                      : "hover:bg-neutral-100",
                )}
              >
                <Terminal className="size-3.5" />
              </button>
              <button
                type="button"
                aria-label="Toggle fullscreen"
                onClick={() => setRightFullscreen((f) => !f)}
                className={cn(
                  "rounded-md p-1.5 transition-colors",
                  localDark ? "hover:bg-white/[0.06]" : "hover:bg-neutral-100",
                )}
              >
                {rightFullscreen ? (
                  <Minimize2 className="size-3.5" />
                ) : (
                  <Maximize2 className="size-3.5" />
                )}
              </button>
              <button
                type="button"
                aria-label="Collapse right panel"
                onClick={() => {
                  setRightFullscreen(false);
                  setRightOpen(false);
                }}
                className={cn(
                  "rounded-md p-1.5 transition-colors",
                  localDark ? "hover:bg-white/[0.06]" : "hover:bg-neutral-100",
                )}
              >
                <PanelRightClose className="size-3.5" />
              </button>
            </div>
          </header>

          {rightTab === "changes" ? (
            <div className="flex min-h-0 flex-1 flex-col">
              {/* Uncommitted Summary */}
              <div
                className={cn(
                  "flex items-center justify-between border-b px-3 py-2 text-[11.5px]",
                  localDark ? "border-white/[0.07]" : "border-neutral-100",
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="font-medium">12 Uncommitted changes</span>
                  <span className="font-mono font-medium text-emerald-600 dark:text-emerald-400">
                    +156
                  </span>
                  <span className="font-mono font-medium text-red-500">-23</span>
                </div>
                <Undo2 className="size-3.5 text-neutral-400" />
              </div>

              {/* File Selector Strip */}
              <div
                className={cn(
                  "flex items-center gap-1.5 overflow-x-auto border-b px-2.5 py-1.5 text-[11.5px]",
                  localDark ? "border-white/[0.07] bg-white/[0.02]" : "border-neutral-100 bg-neutral-50/70",
                )}
              >
                {CHANGED_FILES.map((file) => {
                  const active = file.id === activeFile.id;
                  return (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => setActiveFileId(file.id)}
                      className={cn(
                        "inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 transition-colors",
                        active
                          ? localDark
                            ? "bg-white/[0.1] font-medium text-white"
                            : "bg-white font-medium text-neutral-900 shadow-2xs"
                          : "text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-300",
                      )}
                    >
                      <span className="text-sky-500">⚛</span>
                      <span className="max-w-[190px] truncate">{file.path}</span>
                      <span className="font-mono text-[10.5px] text-emerald-600 dark:text-emerald-400">
                        +{file.added}
                      </span>
                      {file.isNew && (
                        <span
                          className={cn(
                            "rounded px-1 py-0.5 text-[9.5px]",
                            localDark ? "bg-white/10 text-neutral-300" : "bg-neutral-200/80 text-neutral-600",
                          )}
                        >
                          New
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Syntax-Highlighted Code View */}
              <div className="flex-1 overflow-auto p-3 font-mono text-[11.5px] leading-5">
                {activeFile.code.split("\n").map((line, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "flex gap-3",
                      localDark ? "hover:bg-white/[0.03]" : "hover:bg-neutral-50",
                    )}
                  >
                    <span className="w-5 shrink-0 text-right text-neutral-400 select-none">
                      {idx + 1}
                    </span>
                    <span className="whitespace-pre-wrap break-words">
                      {renderCodeTokens(line, localDark)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Interactive Browser Preview */
            <div
              className={cn(
                "flex min-h-0 flex-1 flex-col p-3",
                localDark ? "bg-[#0f1014]" : "bg-neutral-50/80",
              )}
            >
              <div
                className={cn(
                  "mb-3 flex items-center justify-between rounded-lg border px-2.5 py-1 text-[11px]",
                  localDark
                    ? "border-white/10 bg-[#181920] text-neutral-400"
                    : "border-neutral-200 bg-white text-neutral-500",
                )}
              >
                <span className="font-mono">http://localhost:3000/dashboard</span>
                <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                  Live
                </span>
              </div>

              <div
                className={cn(
                  "flex flex-1 flex-col justify-between rounded-xl border p-4 transition-colors",
                  previewDarkCard
                    ? "border-neutral-800 bg-neutral-950 text-white"
                    : "border-neutral-200 bg-white text-neutral-900",
                )}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold">BoardUI Dashboard Preview</div>
                      <div className="text-[11px] text-neutral-500">
                        Registered ThemeToggle component
                      </div>
                    </div>
                    <div
                      className={cn(
                        "inline-flex rounded-full p-0.5",
                        previewDarkCard ? "bg-neutral-800" : "bg-neutral-100",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => setPreviewDarkCard(false)}
                        className={cn(
                          "rounded-full p-1",
                          !previewDarkCard ? "bg-white text-neutral-900 shadow-xs" : "text-neutral-400",
                        )}
                      >
                        <Sun className="size-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewDarkCard(true)}
                        className={cn(
                          "rounded-full p-1",
                          previewDarkCard ? "bg-neutral-700 text-white shadow-xs" : "text-neutral-500",
                        )}
                      >
                        <Moon className="size-3" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    {[
                      { label: "Active Tokens", value: "42", delta: "+8 dark" },
                      { label: "Build Status", value: "0 err", delta: "2.1s" },
                    ].map((kpi) => (
                      <div
                        key={kpi.label}
                        className={cn(
                          "rounded-lg border p-2.5",
                          previewDarkCard
                            ? "border-neutral-800 bg-neutral-900"
                            : "border-neutral-200 bg-neutral-50",
                        )}
                      >
                        <div className="text-[10.5px] text-neutral-500">{kpi.label}</div>
                        <div className="mt-1 flex items-baseline justify-between">
                          <span className="text-base font-bold">{kpi.value}</span>
                          <span className="text-[10.5px] text-emerald-500">{kpi.delta}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="text-center text-[11px] text-neutral-400">
                  Browser preview · Toggle sun/moon above to test dark tokens
                </div>
              </div>
            </div>
          )}

          {/* Optional Collapsible Terminal Drawer */}
          {terminalOpen && (
            <div className="h-28 shrink-0 overflow-auto border-t border-neutral-800 bg-[#0c0d10] p-2.5 font-mono text-[11px] leading-5 text-neutral-300">
              <div className="text-neutral-500">$ pnpm lint &amp;&amp; pnpm build</div>
              <div className="text-emerald-400">✓ ESLint passed (0 errors, 0 warnings)</div>
              <div className="text-emerald-400">✓ Registry manifest synced (theme-toggle.tsx)</div>
              <div className="text-sky-400">✓ Production bundle built in 2.14s</div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
