// 来源: https://iconoir.com/ (https://github.com/iconoir-icons/iconoir) | 许可证: MIT
// 移植说明: 自建图标库样张卡，使用 iconoir-react 的 IconoirProvider 全局统一控制尺寸与线宽，并真实呈现 Iconoir 常规细线与部分图标的 Solid 实心变体。

import { useState, type ComponentType, type SVGProps } from "react";
import {
  ArrowRight,
  ArrowRightCircleSolid,
  Bell,
  BellNotificationSolid,
  ChatBubble,
  ChatBubbleSolid,
  Check,
  CheckCircleSolid,
  Copy,
  Home,
  IconoirProvider,
  Menu,
  Page,
  Plus,
  PlusCircleSolid,
  Search,
  SendDiagonal,
  SendDiagonalSolid,
  Settings,
  Trash,
  TrashSolid,
  Upload,
  UploadSquareSolid,
  User,
  Xmark,
  XmarkCircleSolid,
} from "iconoir-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";

type IconStyle = "regular" | "solid";
type IconSize = "16" | "20" | "24";
type StrokeOption = "1.25" | "1.5" | "2";

const STYLE_TABS = [
  { key: "regular" as const, label: "1.5px 线条" },
  { key: "solid" as const, label: "含 Solid 实心" },
];

const SIZE_TABS = [
  { key: "16" as const, label: "16px" },
  { key: "20" as const, label: "20px" },
  { key: "24" as const, label: "24px" },
];

const STROKE_TABS = [
  { key: "1.25" as const, label: "1.25" },
  { key: "1.5" as const, label: "1.5" },
  { key: "2" as const, label: "2.0" },
];

type IconoirComp = ComponentType<SVGProps<SVGSVGElement>>;

interface IconEntry {
  id: string;
  label: string;
  regularName: string;
  solidName?: string;
  Regular: IconoirComp;
  Solid?: IconoirComp;
}

const ICONS: IconEntry[] = [
  { id: "search", label: "搜索", regularName: "Search", Regular: Search },
  { id: "settings", label: "设置", regularName: "Settings", Regular: Settings },
  { id: "user", label: "用户", regularName: "User", Regular: User },
  { id: "bell", label: "通知", regularName: "Bell", solidName: "BellNotificationSolid", Regular: Bell, Solid: BellNotificationSolid },
  { id: "upload", label: "上传", regularName: "Upload", solidName: "UploadSquareSolid", Regular: Upload, Solid: UploadSquareSolid },
  { id: "trash", label: "删除", regularName: "Trash", solidName: "TrashSolid", Regular: Trash, Solid: TrashSolid },
  { id: "chat", label: "对话", regularName: "ChatBubble", solidName: "ChatBubbleSolid", Regular: ChatBubble, Solid: ChatBubbleSolid },
  { id: "send", label: "发送", regularName: "SendDiagonal", solidName: "SendDiagonalSolid", Regular: SendDiagonal, Solid: SendDiagonalSolid },
  { id: "copy", label: "复制", regularName: "Copy", Regular: Copy },
  { id: "check", label: "勾", regularName: "Check", solidName: "CheckCircleSolid", Regular: Check, Solid: CheckCircleSolid },
  { id: "close", label: "叉", regularName: "Xmark", solidName: "XmarkCircleSolid", Regular: Xmark, Solid: XmarkCircleSolid },
  { id: "arrow", label: "箭头", regularName: "ArrowRight", solidName: "ArrowRightCircleSolid", Regular: ArrowRight, Solid: ArrowRightCircleSolid },
  { id: "plus", label: "加号", regularName: "Plus", solidName: "PlusCircleSolid", Regular: Plus, Solid: PlusCircleSolid },
  { id: "menu", label: "菜单", regularName: "Menu", Regular: Menu },
  { id: "home", label: "主页", regularName: "Home", Regular: Home },
  { id: "file", label: "文件", regularName: "Page", Regular: Page },
];

const NAV_ITEMS = [
  { key: "home", label: "主页", Regular: Home, Solid: Home },
  { key: "chat", label: "对话", Regular: ChatBubble, Solid: ChatBubbleSolid },
  { key: "file", label: "文件", Regular: Page, Solid: Page },
  { key: "bell", label: "通知", Regular: Bell, Solid: BellNotificationSolid },
  { key: "settings", label: "设置", Regular: Settings, Solid: Settings },
] as const;

export default function IconoirIconsDemo() {
  const [styleMode, setStyleMode] = useState<IconStyle>("regular");
  const [sizeKey, setSizeKey] = useState<IconSize>("24");
  const [strokeKey, setStrokeKey] = useState<StrokeOption>("1.5");
  const [selectedId, setSelectedId] = useState<string>("bell");
  const [activeNav, setActiveNav] = useState<string>("chat");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const size = Number(sizeKey);
  const strokeWidth = Number(strokeKey);
  const selected = ICONS.find((item) => item.id === selectedId) ?? ICONS[0];
  const activeExportName = styleMode === "solid" && selected.solidName ? selected.solidName : selected.regularName;

  const handleCopy = () => {
    const snippet = `<IconoirProvider iconProps={{ strokeWidth: ${strokeWidth}, width: ${size}, height: ${size} }}><${activeExportName} /></IconoirProvider>`;
    navigator.clipboard?.writeText(snippet).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="mx-auto w-full max-w-[600px] space-y-4 text-neutral-900 dark:text-neutral-100">
      {/* 控制条：风格 + 尺寸 + 线宽 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={STYLE_TABS} value={styleMode} onChange={setStyleMode} ariaLabel="风格" />
        <div className="flex flex-wrap items-center gap-2">
          <VariantTabs items={SIZE_TABS} value={sizeKey} onChange={setSizeKey} ariaLabel="尺寸" />
          <VariantTabs items={STROKE_TABS} value={strokeKey} onChange={setStrokeKey} ariaLabel="线宽" />
        </div>
      </div>

      {/* 16 枚图标由 IconoirProvider 全局注入尺寸与线宽 */}
      <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 dark:border-neutral-800 dark:bg-neutral-900/60">
        <IconoirProvider iconProps={{ strokeWidth, width: `${size}px`, height: `${size}px` }}>
          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
            {ICONS.map((entry) => {
              const active = entry.id === selectedId;
              const useSolid = styleMode === "solid" && Boolean(entry.Solid);
              const Comp = useSolid && entry.Solid ? entry.Solid : entry.Regular;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setSelectedId(entry.id)}
                  className={cn(
                    "relative flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border px-1.5 py-2.5 transition-colors",
                    active
                      ? "border-neutral-900 bg-white text-neutral-950 shadow-xs dark:border-neutral-200 dark:bg-neutral-800 dark:text-white"
                      : "border-transparent bg-white/75 text-neutral-700 hover:border-neutral-200 hover:bg-white hover:text-neutral-950 dark:bg-neutral-950/60 dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:bg-neutral-800/80 dark:hover:text-white",
                  )}
                >
                  {styleMode === "solid" && !entry.Solid && (
                    <span
                      title="Iconoir 官方仅提供线性版本"
                      className="absolute top-1 right-1 size-1.5 rounded-full bg-neutral-300 dark:bg-neutral-600"
                    />
                  )}
                  <span className="flex h-7 items-center justify-center">
                    <Comp />
                  </span>
                  <span className="text-[11px] leading-none text-neutral-500 dark:text-neutral-400">{entry.label}</span>
                </button>
              );
            })}
          </div>
        </IconoirProvider>

        {/* Provider 属性预览条 */}
        <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-neutral-200/80 bg-white px-2.5 py-1.5 text-xs dark:border-neutral-800 dark:bg-neutral-950">
          <div className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-[10px] text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
              IconoirProvider
            </span>
            <code className="truncate font-mono text-[11px] text-neutral-700 dark:text-neutral-300">
              {`<${activeExportName} /> · strokeWidth={${strokeWidth}}`}
            </code>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-neutral-200 px-2 py-0.5 text-[11px] text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            {copied ? (
              <>
                <Check width={12} height={12} strokeWidth={strokeWidth} />
                已复制
              </>
            ) : (
              <>
                <Copy width={12} height={12} strokeWidth={strokeWidth} />
                复制
              </>
            )}
          </button>
        </div>
      </div>

      {/* 实装界面预览：所有 UI 控件内的图标同样受 IconoirProvider 统一控制 */}
      <IconoirProvider iconProps={{ strokeWidth, width: "16px", height: "16px" }}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[164px_1fr]">
          {/* 侧栏 */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-2 dark:border-neutral-800 dark:bg-neutral-900/60">
            <div className="mb-1.5 flex items-center justify-between px-2 py-1 text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
              <span>编辑部</span>
              <Menu width={14} height={14} />
            </div>
            <nav className="space-y-0.5" aria-label="侧栏预览">
              {NAV_ITEMS.map((item) => {
                const active = activeNav === item.key;
                const NavIcon = active && styleMode === "solid" ? item.Solid : item.Regular;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setActiveNav(item.key)}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors",
                      active
                        ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-950"
                        : "text-neutral-600 hover:bg-neutral-200/60 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white",
                    )}
                  >
                    <NavIcon />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* 输入框与操作按钮 */}
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-neutral-200 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-950">
            <div className="space-y-2">
              <div className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50/70 px-2.5 py-1.5 focus-within:border-neutral-400 focus-within:bg-white dark:border-neutral-800 dark:bg-neutral-900">
                <Search className="shrink-0 text-neutral-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="搜索稿件、批注或成员…"
                  className="w-full bg-transparent text-xs text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-neutral-100"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="清空"
                    className="cursor-pointer text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                  >
                    <Xmark width={14} height={14} />
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between rounded-lg border border-neutral-200/80 bg-neutral-50/50 px-2.5 py-1.5 text-xs dark:border-neutral-800 dark:bg-neutral-900/50">
                <span className="flex items-center gap-2 text-neutral-600 dark:text-neutral-300">
                  <User className="text-neutral-400" />
                  审阅稿件 v2.4
                </span>
                <span className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="上传"
                    className="cursor-pointer rounded p-1 text-neutral-500 hover:bg-neutral-200/70 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white"
                  >
                    <Upload width={14} height={14} />
                  </button>
                  <button
                    type="button"
                    aria-label="发送"
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-neutral-900 px-2 py-0.5 text-[11px] font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
                  >
                    <SendDiagonal width={12} height={12} />
                    发布
                  </button>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
              >
                <Plus width={15} height={15} />
                新建草稿
              </button>
              <button
                type="button"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
              >
                下一步
                <ArrowRight width={14} height={14} />
              </button>
              <button
                type="button"
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
              >
                <Trash width={14} height={14} />
                删除
              </button>
            </div>
          </div>
        </div>
      </IconoirProvider>
    </div>
  );
}
