// 来源: https://mynaui.com/icons (https://github.com/praveenjuge/mynaui-icons) | 许可证: MIT
// 移植说明: 自建图标库样张卡，直接使用 @mynaui/icons-react 演示 16 枚线/面全成对图标（Outline 1.5px ↔ Solid）、线宽/尺寸调节与导航激活态线变面切换。

import { useState, type ComponentType } from "react";
import {
  ArrowRight,
  ArrowRightSolid,
  Bell,
  BellSolid,
  Chat,
  ChatSolid,
  Check,
  CheckSolid,
  Cog,
  CogSolid,
  Copy,
  CopySolid,
  FileText,
  FileTextSolid,
  Home,
  HomeSolid,
  Menu,
  MenuSolid,
  Plus,
  PlusSolid,
  Search,
  SearchSolid,
  Send,
  SendSolid,
  Trash,
  TrashSolid,
  Upload,
  UploadSolid,
  User,
  UserSolid,
  X,
  XSolid,
  type MynaIconsProps,
} from "@mynaui/icons-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";

type VariantMode = "outline" | "solid";
type IconSize = "16" | "20" | "24";
type StrokeOption = "1.25" | "1.5" | "2";

const VARIANT_TABS = [
  { key: "outline" as const, label: "Outline 线性" },
  { key: "solid" as const, label: "Solid 实心" },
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

type MynaComp = ComponentType<MynaIconsProps>;

interface IconEntry {
  id: string;
  label: string;
  outlineName: string;
  solidName: string;
  Outline: MynaComp;
  Solid: MynaComp;
}

const ICONS: IconEntry[] = [
  { id: "search", label: "搜索", outlineName: "Search", solidName: "SearchSolid", Outline: Search, Solid: SearchSolid },
  { id: "settings", label: "设置", outlineName: "Cog", solidName: "CogSolid", Outline: Cog, Solid: CogSolid },
  { id: "user", label: "用户", outlineName: "User", solidName: "UserSolid", Outline: User, Solid: UserSolid },
  { id: "bell", label: "通知", outlineName: "Bell", solidName: "BellSolid", Outline: Bell, Solid: BellSolid },
  { id: "upload", label: "上传", outlineName: "Upload", solidName: "UploadSolid", Outline: Upload, Solid: UploadSolid },
  { id: "trash", label: "删除", outlineName: "Trash", solidName: "TrashSolid", Outline: Trash, Solid: TrashSolid },
  { id: "chat", label: "对话", outlineName: "Chat", solidName: "ChatSolid", Outline: Chat, Solid: ChatSolid },
  { id: "send", label: "发送", outlineName: "Send", solidName: "SendSolid", Outline: Send, Solid: SendSolid },
  { id: "copy", label: "复制", outlineName: "Copy", solidName: "CopySolid", Outline: Copy, Solid: CopySolid },
  { id: "check", label: "勾", outlineName: "Check", solidName: "CheckSolid", Outline: Check, Solid: CheckSolid },
  { id: "close", label: "叉", outlineName: "X", solidName: "XSolid", Outline: X, Solid: XSolid },
  { id: "arrow", label: "箭头", outlineName: "ArrowRight", solidName: "ArrowRightSolid", Outline: ArrowRight, Solid: ArrowRightSolid },
  { id: "plus", label: "加号", outlineName: "Plus", solidName: "PlusSolid", Outline: Plus, Solid: PlusSolid },
  { id: "menu", label: "菜单", outlineName: "Menu", solidName: "MenuSolid", Outline: Menu, Solid: MenuSolid },
  { id: "home", label: "主页", outlineName: "Home", solidName: "HomeSolid", Outline: Home, Solid: HomeSolid },
  { id: "file", label: "文件", outlineName: "FileText", solidName: "FileTextSolid", Outline: FileText, Solid: FileTextSolid },
];

const NAV_ITEMS = [
  { key: "home", label: "主页", Outline: Home, Solid: HomeSolid },
  { key: "chat", label: "对话", Outline: Chat, Solid: ChatSolid },
  { key: "file", label: "文件", Outline: FileText, Solid: FileTextSolid },
  { key: "bell", label: "通知", Outline: Bell, Solid: BellSolid },
  { key: "settings", label: "设置", Outline: Cog, Solid: CogSolid },
] as const;

export default function MynaUIIconsDemo() {
  const [variant, setVariant] = useState<VariantMode>("outline");
  const [sizeKey, setSizeKey] = useState<IconSize>("24");
  const [strokeKey, setStrokeKey] = useState<StrokeOption>("1.5");
  const [selectedId, setSelectedId] = useState<string>("bell");
  const [activeNav, setActiveNav] = useState<string>("home");
  const [subscribed, setSubscribed] = useState(true);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const size = Number(sizeKey);
  const stroke = Number(strokeKey);
  const selected = ICONS.find((item) => item.id === selectedId) ?? ICONS[0];
  const currentExport = variant === "solid" ? selected.solidName : selected.outlineName;

  const handleCopy = () => {
    const snippet =
      variant === "solid"
        ? `<${selected.solidName} size={${size}} />`
        : `<${selected.outlineName} size={${size}} stroke={${stroke}} />`;
    navigator.clipboard?.writeText(snippet).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="mx-auto w-full max-w-[600px] space-y-4 text-neutral-900 dark:text-neutral-100">
      {/* 控制栏：Outline / Solid + 尺寸 + 线宽 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANT_TABS} value={variant} onChange={setVariant} ariaLabel="线面风格" />
        <div className="flex flex-wrap items-center gap-2">
          <VariantTabs items={SIZE_TABS} value={sizeKey} onChange={setSizeKey} ariaLabel="尺寸" />
          <div className={cn(variant === "solid" && "pointer-events-none opacity-45")}>
            <VariantTabs items={STROKE_TABS} value={strokeKey} onChange={setStrokeKey} ariaLabel="线宽" />
          </div>
        </div>
      </div>

      {/* 16 枚线面全成对图标 */}
      <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 dark:border-neutral-800 dark:bg-neutral-900/60">
        <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
          {ICONS.map((entry) => {
            const active = entry.id === selectedId;
            const Comp = variant === "solid" ? entry.Solid : entry.Outline;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => setSelectedId(entry.id)}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border px-1.5 py-2.5 transition-colors",
                  active
                    ? "border-neutral-900 bg-white text-neutral-950 shadow-xs dark:border-neutral-200 dark:bg-neutral-800 dark:text-white"
                    : "border-transparent bg-white/75 text-neutral-700 hover:border-neutral-200 hover:bg-white hover:text-neutral-950 dark:bg-neutral-950/60 dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:bg-neutral-800/80 dark:hover:text-white",
                )}
              >
                <span className="flex h-7 items-center justify-center">
                  <Comp size={size} stroke={stroke} />
                </span>
                <span className="text-[11px] leading-none text-neutral-500 dark:text-neutral-400">{entry.label}</span>
              </button>
            );
          })}
        </div>

        {/* 成对预览条 */}
        <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-neutral-200/80 bg-white px-2.5 py-1.5 text-xs dark:border-neutral-800 dark:bg-neutral-950">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-neutral-100 px-1.5 py-0.5 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
              <selected.Outline size={14} stroke={stroke} />
              <span className="text-[10px] text-neutral-400">→</span>
              <selected.Solid size={14} />
            </span>
            <code className="truncate font-mono text-[11px] text-neutral-700 dark:text-neutral-300">
              {variant === "solid"
                ? `<${currentExport} size={${size}} />`
                : `<${currentExport} size={${size}} stroke={${stroke}} />`}
            </code>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-neutral-200 px-2 py-0.5 text-[11px] text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            {copied ? (
              <>
                <Check size={12} stroke={stroke} />
                已复制
              </>
            ) : (
              <>
                <Copy size={12} stroke={stroke} />
                复制
              </>
            )}
          </button>
        </div>
      </div>

      {/* 实装：侧栏激活态「线变面」+ 输入框 + 切换按钮 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[164px_1fr]">
        {/* 侧栏：未选 Outline → 选中 Solid */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-2 dark:border-neutral-800 dark:bg-neutral-900/60">
          <div className="mb-1.5 flex items-center justify-between px-2 py-1 text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
            <span>选中线变面</span>
            <Menu size={14} stroke={stroke} />
          </div>
          <nav className="space-y-0.5" aria-label="线变面导航">
            {NAV_ITEMS.map((item) => {
              const active = activeNav === item.key;
              const NavIcon = active ? item.Solid : item.Outline;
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
                  <NavIcon size={16} stroke={stroke} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* 右侧：输入框 + 状态切换按钮 */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-neutral-200 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-950">
          <div className="space-y-2">
            <div className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50/70 px-2.5 py-1.5 focus-within:border-neutral-400 focus-within:bg-white dark:border-neutral-800 dark:bg-neutral-900">
              <Search size={16} stroke={stroke} className="shrink-0 text-neutral-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索组件或页面…"
                className="w-full bg-transparent text-xs text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-neutral-100"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="清空"
                  className="cursor-pointer text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                >
                  <X size={14} stroke={stroke} />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 rounded-lg border border-neutral-200/80 bg-neutral-50/50 px-2.5 py-1.5 dark:border-neutral-800 dark:bg-neutral-900/50">
              <span className="flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-300">
                <User size={15} stroke={stroke} className="text-neutral-400" />
                版本发布提醒
              </span>
              <button
                type="button"
                onClick={() => setSubscribed((v) => !v)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors",
                  subscribed
                    ? "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300"
                    : "border border-neutral-200 bg-white text-neutral-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300",
                )}
              >
                {subscribed ? <BellSolid size={13} /> : <Bell size={13} stroke={stroke} />}
                {subscribed ? "已开启" : "开启通知"}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
            >
              <Plus size={15} stroke={stroke} />
              新建
            </button>
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              <Upload size={14} stroke={stroke} />
              上传
            </button>
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              <Send size={14} stroke={stroke} />
              发送
            </button>
            <button
              type="button"
              aria-label="删除"
              className="ml-auto inline-flex cursor-pointer items-center justify-center rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
            >
              <Trash size={14} stroke={stroke} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
