// 来源: https://lucide.dev/icons/ (https://github.com/lucide-icons/lucide) | 许可证: ISC (Feather 衍生图标部分为 MIT)
// 移植说明: 自建图标库样张卡，直接使用 lucide-react 演示 16 枚常用 UI 图标、尺寸/线宽/absoluteStrokeWidth 光学等粗及按钮/侧栏/输入框实装效果。

import { useState, type ComponentType } from "react";
import {
  ArrowRight,
  Bell,
  Check,
  Copy,
  FileText,
  House,
  Menu,
  MessageSquare,
  Plus,
  Search,
  Send,
  Settings,
  Trash2,
  Upload,
  User,
  X,
  type LucideProps,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";

type IconSize = "16" | "20" | "24";
type StrokeOption = "1.25" | "1.5" | "1.75" | "2";

const SIZE_TABS = [
  { key: "16" as const, label: "16px" },
  { key: "20" as const, label: "20px" },
  { key: "24" as const, label: "24px" },
];

const STROKE_TABS = [
  { key: "1.25" as const, label: "1.25" },
  { key: "1.5" as const, label: "1.5" },
  { key: "1.75" as const, label: "1.75" },
  { key: "2" as const, label: "2.0" },
];

interface IconEntry {
  id: string;
  label: string;
  exportName: string;
  Icon: ComponentType<LucideProps>;
}

const ICONS: IconEntry[] = [
  { id: "search", label: "搜索", exportName: "Search", Icon: Search },
  { id: "settings", label: "设置", exportName: "Settings", Icon: Settings },
  { id: "user", label: "用户", exportName: "User", Icon: User },
  { id: "bell", label: "通知", exportName: "Bell", Icon: Bell },
  { id: "upload", label: "上传", exportName: "Upload", Icon: Upload },
  { id: "trash", label: "删除", exportName: "Trash2", Icon: Trash2 },
  { id: "chat", label: "对话", exportName: "MessageSquare", Icon: MessageSquare },
  { id: "send", label: "发送", exportName: "Send", Icon: Send },
  { id: "copy", label: "复制", exportName: "Copy", Icon: Copy },
  { id: "check", label: "勾", exportName: "Check", Icon: Check },
  { id: "close", label: "叉", exportName: "X", Icon: X },
  { id: "arrow", label: "箭头", exportName: "ArrowRight", Icon: ArrowRight },
  { id: "plus", label: "加号", exportName: "Plus", Icon: Plus },
  { id: "menu", label: "菜单", exportName: "Menu", Icon: Menu },
  { id: "home", label: "主页", exportName: "House", Icon: House },
  { id: "file", label: "文件", exportName: "FileText", Icon: FileText },
];

const NAV_ITEMS = [
  { key: "home", label: "主页", Icon: House },
  { key: "chat", label: "对话", Icon: MessageSquare, badge: "3" },
  { key: "file", label: "文件", Icon: FileText },
  { key: "bell", label: "通知", Icon: Bell, dot: true },
  { key: "settings", label: "设置", Icon: Settings },
] as const;

export default function LucideIconsDemo() {
  const [sizeKey, setSizeKey] = useState<IconSize>("24");
  const [strokeKey, setStrokeKey] = useState<StrokeOption>("2");
  const [absoluteStroke, setAbsoluteStroke] = useState(false);
  const [selectedId, setSelectedId] = useState<string>("search");
  const [activeNav, setActiveNav] = useState<string>("home");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const size = Number(sizeKey);
  const strokeWidth = Number(strokeKey);
  const selected = ICONS.find((item) => item.id === selectedId) ?? ICONS[0];

  const handleCopySnippet = () => {
    const snippet = `<${selected.exportName} size={${size}} strokeWidth={${strokeWidth}}${absoluteStroke ? " absoluteStrokeWidth" : ""} />`;
    navigator.clipboard?.writeText(snippet).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="mx-auto w-full max-w-[600px] space-y-4 text-neutral-900 dark:text-neutral-100">
      {/* 顶部控制栏：尺寸 + 线宽 + absoluteStrokeWidth */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <VariantTabs items={SIZE_TABS} value={sizeKey} onChange={setSizeKey} ariaLabel="图标尺寸" />
          <VariantTabs items={STROKE_TABS} value={strokeKey} onChange={setStrokeKey} ariaLabel="线宽" />
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={absoluteStroke}
          onClick={() => setAbsoluteStroke((v) => !v)}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
            absoluteStroke
              ? "border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-950"
              : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800/80 dark:text-neutral-300 dark:hover:bg-neutral-800",
          )}
        >
          <span
            className={cn(
              "size-2 rounded-full transition-colors",
              absoluteStroke ? "bg-emerald-400 dark:bg-emerald-600" : "bg-neutral-300 dark:bg-neutral-600",
            )}
          />
          光学等粗
        </button>
      </div>

      {/* 16 枚标准常用图标并排展示 */}
      <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 dark:border-neutral-800 dark:bg-neutral-900/60">
        <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
          {ICONS.map(({ id, label, Icon }) => {
            const active = id === selectedId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedId(id)}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border px-1.5 py-2.5 transition-colors",
                  active
                    ? "border-neutral-900 bg-white text-neutral-950 shadow-xs dark:border-neutral-200 dark:bg-neutral-800 dark:text-white"
                    : "border-transparent bg-white/75 text-neutral-700 hover:border-neutral-200 hover:bg-white hover:text-neutral-950 dark:bg-neutral-950/60 dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:bg-neutral-800/80 dark:hover:text-white",
                )}
              >
                <span className="flex h-7 items-center justify-center">
                  <Icon size={size} strokeWidth={strokeWidth} absoluteStrokeWidth={absoluteStroke} />
                </span>
                <span className="text-[11px] leading-none text-neutral-500 dark:text-neutral-400">{label}</span>
              </button>
            );
          })}
        </div>

        {/* 选中图标属性栏 */}
        <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-neutral-200/80 bg-white px-2.5 py-1.5 text-xs dark:border-neutral-800 dark:bg-neutral-950">
          <div className="flex min-w-0 items-center gap-2">
            <selected.Icon size={16} strokeWidth={strokeWidth} absoluteStrokeWidth={absoluteStroke} className="shrink-0 text-neutral-700 dark:text-neutral-300" />
            <code className="truncate font-mono text-[11px] text-neutral-700 dark:text-neutral-300">
              {`<${selected.exportName} size={${size}} strokeWidth={${strokeWidth}}${absoluteStroke ? " absoluteStrokeWidth" : ""} />`}
            </code>
          </div>
          <button
            type="button"
            onClick={handleCopySnippet}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-neutral-200 px-2 py-0.5 text-[11px] text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            {copied ? (
              <>
                <Check size={12} strokeWidth={strokeWidth} />
                已复制
              </>
            ) : (
              <>
                <Copy size={12} strokeWidth={strokeWidth} />
                复制
              </>
            )}
          </button>
        </div>
      </div>

      {/* 真实界面片段：侧栏 + 按钮 + 输入框 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[164px_1fr]">
        {/* 侧栏 */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-2 dark:border-neutral-800 dark:bg-neutral-900/60">
          <div className="mb-1.5 flex items-center justify-between px-2 py-1 text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
            <span>工作区</span>
            <Menu size={14} strokeWidth={strokeWidth} absoluteStrokeWidth={absoluteStroke} />
          </div>
          <nav className="space-y-0.5" aria-label="侧栏预览">
            {NAV_ITEMS.map((item) => {
              const active = activeNav === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveNav(item.key)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-950"
                      : "text-neutral-600 hover:bg-neutral-200/60 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white",
                  )}
                >
                  <span className="flex items-center gap-2">
                    <item.Icon size={16} strokeWidth={strokeWidth} absoluteStrokeWidth={absoluteStroke} />
                    {item.label}
                  </span>
                  {"badge" in item && item.badge && (
                    <span
                      className={cn(
                        "rounded-full px-1.5 text-[10px] leading-4",
                        active ? "bg-white/20 text-white dark:bg-neutral-900/15 dark:text-neutral-900" : "bg-neutral-200 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300",
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                  {"dot" in item && item.dot && <span className="size-1.5 rounded-full bg-rose-500" />}
                </button>
              );
            })}
          </nav>
        </div>

        {/* 右侧：输入框 + 按钮组 */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-neutral-200 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-950">
          {/* 搜索输入框 */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50/70 px-2.5 py-1.5 focus-within:border-neutral-400 focus-within:bg-white dark:border-neutral-800 dark:bg-neutral-900 dark:focus-within:border-neutral-600">
              <Search size={16} strokeWidth={strokeWidth} absoluteStrokeWidth={absoluteStroke} className="shrink-0 text-neutral-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索文档或命令…"
                className="w-full bg-transparent text-xs text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-neutral-100"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="清空搜索"
                  className="cursor-pointer rounded p-0.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                >
                  <X size={14} strokeWidth={strokeWidth} absoluteStrokeWidth={absoluteStroke} />
                </button>
              )}
            </div>

            {/* 对话发送框 */}
            <div className="flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 dark:border-neutral-800 dark:bg-neutral-900/60">
              <User size={15} strokeWidth={strokeWidth} absoluteStrokeWidth={absoluteStroke} className="shrink-0 text-neutral-400" />
              <span className="flex-1 truncate text-xs text-neutral-500 dark:text-neutral-400">发送给研发频道…</span>
              <button
                type="button"
                aria-label="上传附件"
                className="cursor-pointer rounded-md p-1 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
              >
                <Upload size={14} strokeWidth={strokeWidth} absoluteStrokeWidth={absoluteStroke} />
              </button>
              <button
                type="button"
                aria-label="发送"
                className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-neutral-900 px-2 py-1 text-[11px] font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
              >
                <Send size={12} strokeWidth={strokeWidth} absoluteStrokeWidth={absoluteStroke} />
                发送
              </button>
            </div>
          </div>

          {/* 按钮实装 */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              <Plus size={15} strokeWidth={strokeWidth} absoluteStrokeWidth={absoluteStroke} />
              新建项目
            </button>
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              继续
              <ArrowRight size={14} strokeWidth={strokeWidth} absoluteStrokeWidth={absoluteStroke} />
            </button>
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-950"
            >
              <Trash2 size={14} strokeWidth={strokeWidth} absoluteStrokeWidth={absoluteStroke} />
              删除
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
