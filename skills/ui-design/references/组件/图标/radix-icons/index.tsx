// 来源: https://www.radix-ui.com/icons (https://github.com/radix-ui/icons) | 许可证: MIT
// 移植说明: package.json 未安装 @radix-ui/react-icons，使用已安装的 react-icons/rx（内置官方 15x15 Radix Icons 原版 SVG 路径）完整还原 15x15 微距发丝线观感与高密度界面效果。

import { useState, type ComponentType } from "react";
import {
  RxArrowRight,
  RxBell,
  RxChatBubble,
  RxCheck,
  RxCopy,
  RxCross2,
  RxFileText,
  RxGear,
  RxHamburgerMenu,
  RxHome,
  RxMagnifyingGlass,
  RxPaperPlane,
  RxPerson,
  RxPlus,
  RxTrash,
  RxUpload,
} from "react-icons/rx";
import type { IconBaseProps } from "react-icons";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";

type IconSize = "15" | "16" | "20" | "24";

const SIZE_TABS = [
  { key: "15" as const, label: "15px 原生" },
  { key: "16" as const, label: "16px" },
  { key: "20" as const, label: "20px" },
  { key: "24" as const, label: "24px" },
];

interface IconEntry {
  id: string;
  label: string;
  radixName: string;
  Icon: ComponentType<IconBaseProps>;
}

const ICONS: IconEntry[] = [
  { id: "search", label: "搜索", radixName: "MagnifyingGlassIcon", Icon: RxMagnifyingGlass },
  { id: "settings", label: "设置", radixName: "GearIcon", Icon: RxGear },
  { id: "user", label: "用户", radixName: "PersonIcon", Icon: RxPerson },
  { id: "bell", label: "通知", radixName: "BellIcon", Icon: RxBell },
  { id: "upload", label: "上传", radixName: "UploadIcon", Icon: RxUpload },
  { id: "trash", label: "删除", radixName: "TrashIcon", Icon: RxTrash },
  { id: "chat", label: "对话", radixName: "ChatBubbleIcon", Icon: RxChatBubble },
  { id: "send", label: "发送", radixName: "PaperPlaneIcon", Icon: RxPaperPlane },
  { id: "copy", label: "复制", radixName: "CopyIcon", Icon: RxCopy },
  { id: "check", label: "勾", radixName: "CheckIcon", Icon: RxCheck },
  { id: "close", label: "叉", radixName: "Cross2Icon", Icon: RxCross2 },
  { id: "arrow", label: "箭头", radixName: "ArrowRightIcon", Icon: RxArrowRight },
  { id: "plus", label: "加号", radixName: "PlusIcon", Icon: RxPlus },
  { id: "menu", label: "菜单", radixName: "HamburgerMenuIcon", Icon: RxHamburgerMenu },
  { id: "home", label: "主页", radixName: "HomeIcon", Icon: RxHome },
  { id: "file", label: "文件", radixName: "FileTextIcon", Icon: RxFileText },
];

const NAV_ITEMS = [
  { key: "home", label: "主页", Icon: RxHome },
  { key: "chat", label: "对话", Icon: RxChatBubble, count: "12" },
  { key: "file", label: "文件", Icon: RxFileText },
  { key: "bell", label: "通知", Icon: RxBell },
  { key: "settings", label: "设置", Icon: RxGear },
] as const;

export default function RadixIconsDemo() {
  const [sizeKey, setSizeKey] = useState<IconSize>("15");
  const [showPixelGrid, setShowPixelGrid] = useState(false);
  const [selectedId, setSelectedId] = useState<string>("search");
  const [activeNav, setActiveNav] = useState<string>("home");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const size = Number(sizeKey);
  const selected = ICONS.find((item) => item.id === selectedId) ?? ICONS[0];

  const handleCopy = () => {
    navigator.clipboard?.writeText(`<${selected.radixName} width={${size}} height={${size}} />`).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="mx-auto w-full max-w-[600px] space-y-4 text-neutral-900 dark:text-neutral-100">
      {/* 顶部控制栏：15px 原生光学栅格与 16/20/24 缩放 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={SIZE_TABS} value={sizeKey} onChange={setSizeKey} ariaLabel="图标尺寸" />
        <div className="flex items-center gap-1.5">
          <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1 font-mono text-[11px] text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
            15×15 · 固定 1px 路径
          </span>
          <button
            type="button"
            onClick={() => setShowPixelGrid((v) => !v)}
            className={cn(
              "cursor-pointer rounded-md border px-2 py-1 text-[11px] font-medium transition-colors",
              showPixelGrid
                ? "border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-950"
                : "border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300",
            )}
          >
            栅格
          </button>
        </div>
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
                <span
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded",
                    showPixelGrid &&
                      "border border-dashed border-sky-400/70 bg-sky-50/60 dark:border-sky-500/50 dark:bg-sky-950/30",
                  )}
                >
                  <Icon size={size} />
                </span>
                <span className="text-[11px] leading-none text-neutral-500 dark:text-neutral-400">{label}</span>
              </button>
            );
          })}
        </div>

        {/* 选中图标信息栏 */}
        <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-neutral-200/80 bg-white px-2.5 py-1.5 text-xs dark:border-neutral-800 dark:bg-neutral-950">
          <div className="flex min-w-0 items-center gap-2">
            <selected.Icon size={15} className="shrink-0 text-neutral-800 dark:text-neutral-200" />
            <code className="truncate font-mono text-[11px] text-neutral-700 dark:text-neutral-300">
              {`<${selected.radixName} width={${size}} height={${size}} />`}
            </code>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-neutral-200 px-2 py-0.5 text-[11px] text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            {copied ? (
              <>
                <RxCheck size={13} />
                已复制
              </>
            ) : (
              <>
                <RxCopy size={13} />
                复制
              </>
            )}
          </button>
        </div>
      </div>

      {/* 高密度开发者控制台风格界面：侧栏 + 工具条 + 输入框 + 按钮 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[158px_1fr]">
        {/* 紧凑侧栏 */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-1.5 dark:border-neutral-800 dark:bg-neutral-900/70">
          <div className="mb-1 flex items-center justify-between px-2 py-1 text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
            <span className="flex items-center gap-1.5">
              <RxHamburgerMenu size={13} />
              控制台
            </span>
            <RxPerson size={13} />
          </div>
          <nav className="space-y-0.5" aria-label="高密度侧栏">
            {NAV_ITEMS.map((item) => {
              const active = activeNav === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveNav(item.key)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1 text-[12px] font-medium transition-colors",
                    active
                      ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-950"
                      : "text-neutral-600 hover:bg-neutral-200/70 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white",
                  )}
                >
                  <span className="flex items-center gap-2">
                    <item.Icon size={15} />
                    {item.label}
                  </span>
                  {"count" in item && item.count && (
                    <span
                      className={cn(
                        "font-mono text-[10px]",
                        active ? "text-neutral-300 dark:text-neutral-600" : "text-neutral-400",
                      )}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* 右侧高密度工具条与输入 */}
        <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-neutral-200 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-950">
          {/* 紧凑工具栏 */}
          <div className="flex items-center justify-between gap-2 border-b border-neutral-100 pb-2 dark:border-neutral-800/80">
            <div className="flex items-center gap-1">
              {[
                { label: "上传", Icon: RxUpload },
                { label: "复制", Icon: RxCopy },
                { label: "通知", Icon: RxBell },
                { label: "设置", Icon: RxGear },
              ].map(({ label, Icon }) => (
                <button
                  key={label}
                  type="button"
                  title={label}
                  aria-label={label}
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-neutral-200 bg-neutral-50 text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-100 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
                >
                  <Icon size={15} />
                </button>
              ))}
            </div>
            <button
              type="button"
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-rose-200 bg-rose-50/70 px-2 text-[11px] font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
            >
              <RxTrash size={14} />
              删除
            </button>
          </div>

          {/* 紧凑搜索框 */}
          <div className="flex items-center gap-2 rounded-md border border-neutral-200 bg-neutral-50/70 px-2 py-1 focus-within:border-neutral-400 focus-within:bg-white dark:border-neutral-800 dark:bg-neutral-900">
            <RxMagnifyingGlass size={15} className="shrink-0 text-neutral-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="筛选端点、日志或配置项…"
              className="w-full bg-transparent text-xs text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-neutral-100"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="清空"
                className="cursor-pointer text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
              >
                <RxCross2 size={14} />
              </button>
            )}
          </div>

          {/* 按钮行 */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md bg-neutral-900 px-2.5 text-xs font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
              >
                <RxPlus size={14} />
                新建密钥
              </button>
              <button
                type="button"
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-neutral-200 px-2.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
              >
                <RxPaperPlane size={13} />
                发送
              </button>
            </div>
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            >
              查看文档
              <RxArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
