// 来源: https://tabler.io/icons (https://github.com/tabler/tabler-icons) | 许可证: MIT
// 移植说明: 自建图标库样张卡，直接使用 @tabler/icons-react 演示 16 枚圆润线性与 *Filled 实心变体、stroke 线宽/尺寸调节，以及 SaaS 侧栏与表单实装效果。

import { useState, type ComponentType } from "react";
import {
  IconArrowRight,
  IconBell,
  IconBellFilled,
  IconCheck,
  IconCheckFilled,
  IconCopy,
  IconCopyFilled,
  IconFileText,
  IconFileTextFilled,
  IconHome,
  IconHomeFilled,
  IconMenu2,
  IconMenu2Filled,
  IconMessageCircle,
  IconMessageCircleFilled,
  IconPlus,
  IconPlusFilled,
  IconSearch,
  IconSearchFilled,
  IconSend,
  IconSendFilled,
  IconSettings,
  IconSettingsFilled,
  IconTrash,
  IconTrashFilled,
  IconUpload,
  IconUser,
  IconUserFilled,
  IconX,
  IconXFilled,
  type IconProps,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";

type VariantMode = "outline" | "filled";
type IconSize = "16" | "20" | "24";
type StrokeOption = "1.25" | "1.5" | "2";

const VARIANT_TABS = [
  { key: "outline" as const, label: "Outline 线性" },
  { key: "filled" as const, label: "Filled 实心" },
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

type TablerComp = ComponentType<IconProps>;

interface IconEntry {
  id: string;
  label: string;
  outlineName: string;
  filledName?: string;
  Outline: TablerComp;
  Filled?: TablerComp;
}

const ICONS: IconEntry[] = [
  { id: "search", label: "搜索", outlineName: "IconSearch", filledName: "IconSearchFilled", Outline: IconSearch, Filled: IconSearchFilled },
  { id: "settings", label: "设置", outlineName: "IconSettings", filledName: "IconSettingsFilled", Outline: IconSettings, Filled: IconSettingsFilled },
  { id: "user", label: "用户", outlineName: "IconUser", filledName: "IconUserFilled", Outline: IconUser, Filled: IconUserFilled },
  { id: "bell", label: "通知", outlineName: "IconBell", filledName: "IconBellFilled", Outline: IconBell, Filled: IconBellFilled },
  { id: "upload", label: "上传", outlineName: "IconUpload", Outline: IconUpload },
  { id: "trash", label: "删除", outlineName: "IconTrash", filledName: "IconTrashFilled", Outline: IconTrash, Filled: IconTrashFilled },
  { id: "chat", label: "对话", outlineName: "IconMessageCircle", filledName: "IconMessageCircleFilled", Outline: IconMessageCircle, Filled: IconMessageCircleFilled },
  { id: "send", label: "发送", outlineName: "IconSend", filledName: "IconSendFilled", Outline: IconSend, Filled: IconSendFilled },
  { id: "copy", label: "复制", outlineName: "IconCopy", filledName: "IconCopyFilled", Outline: IconCopy, Filled: IconCopyFilled },
  { id: "check", label: "勾", outlineName: "IconCheck", filledName: "IconCheckFilled", Outline: IconCheck, Filled: IconCheckFilled },
  { id: "close", label: "叉", outlineName: "IconX", filledName: "IconXFilled", Outline: IconX, Filled: IconXFilled },
  { id: "arrow", label: "箭头", outlineName: "IconArrowRight", Outline: IconArrowRight },
  { id: "plus", label: "加号", outlineName: "IconPlus", filledName: "IconPlusFilled", Outline: IconPlus, Filled: IconPlusFilled },
  { id: "menu", label: "菜单", outlineName: "IconMenu2", filledName: "IconMenu2Filled", Outline: IconMenu2, Filled: IconMenu2Filled },
  { id: "home", label: "主页", outlineName: "IconHome", filledName: "IconHomeFilled", Outline: IconHome, Filled: IconHomeFilled },
  { id: "file", label: "文件", outlineName: "IconFileText", filledName: "IconFileTextFilled", Outline: IconFileText, Filled: IconFileTextFilled },
];

const NAV_ITEMS = [
  { key: "home", label: "概览主页", Outline: IconHome, Filled: IconHomeFilled },
  { key: "chat", label: "会话记录", Outline: IconMessageCircle, Filled: IconMessageCircleFilled, count: "8" },
  { key: "file", label: "知识文档", Outline: IconFileText, Filled: IconFileTextFilled },
  { key: "bell", label: "告警通知", Outline: IconBell, Filled: IconBellFilled },
  { key: "settings", label: "系统设置", Outline: IconSettings, Filled: IconSettingsFilled },
] as const;

export default function TablerIconsDemo() {
  const [variant, setVariant] = useState<VariantMode>("outline");
  const [sizeKey, setSizeKey] = useState<IconSize>("24");
  const [strokeKey, setStrokeKey] = useState<StrokeOption>("1.5");
  const [selectedId, setSelectedId] = useState<string>("bell");
  const [activeNav, setActiveNav] = useState<string>("home");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const size = Number(sizeKey);
  const stroke = Number(strokeKey);
  const selected = ICONS.find((item) => item.id === selectedId) ?? ICONS[0];
  const isSelectedFilled = variant === "filled" && Boolean(selected.filledName);
  const activeExportName = isSelectedFilled && selected.filledName ? selected.filledName : selected.outlineName;

  const handleCopy = () => {
    const snippet = isSelectedFilled
      ? `<${activeExportName} size={${size}} />`
      : `<${activeExportName} size={${size}} stroke={${stroke}} />`;
    navigator.clipboard?.writeText(snippet).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="mx-auto w-full max-w-[600px] space-y-4 text-neutral-900 dark:text-neutral-100">
      {/* 控制条：Outline / Filled + 尺寸 + 线宽 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANT_TABS} value={variant} onChange={setVariant} ariaLabel="风格" />
        <div className="flex flex-wrap items-center gap-2">
          <VariantTabs items={SIZE_TABS} value={sizeKey} onChange={setSizeKey} ariaLabel="尺寸" />
          <div className={cn(variant === "filled" && "pointer-events-none opacity-45")}>
            <VariantTabs items={STROKE_TABS} value={strokeKey} onChange={setStrokeKey} ariaLabel="线宽" />
          </div>
        </div>
      </div>

      {/* 16 枚标准常用图标 */}
      <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 dark:border-neutral-800 dark:bg-neutral-900/60">
        <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
          {ICONS.map((entry) => {
            const active = entry.id === selectedId;
            const useFilled = variant === "filled" && Boolean(entry.Filled);
            const Comp = useFilled && entry.Filled ? entry.Filled : entry.Outline;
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
                {variant === "filled" && !entry.Filled && (
                  <span
                    title="该图标在 Tabler 中仅提供 Outline 线性版本"
                    className="absolute top-1 right-1 size-1.5 rounded-full bg-neutral-300 dark:bg-neutral-600"
                  />
                )}
                <span className="flex h-7 items-center justify-center">
                  <Comp size={size} stroke={stroke} />
                </span>
                <span className="text-[11px] leading-none text-neutral-500 dark:text-neutral-400">{entry.label}</span>
              </button>
            );
          })}
        </div>

        {/* 选中图标代码条 */}
        <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-neutral-200/80 bg-white px-2.5 py-1.5 text-xs dark:border-neutral-800 dark:bg-neutral-950">
          <div className="flex min-w-0 items-center gap-2">
            {isSelectedFilled && selected.Filled ? (
              <selected.Filled size={16} className="shrink-0 text-neutral-700 dark:text-neutral-200" />
            ) : (
              <selected.Outline size={16} stroke={stroke} className="shrink-0 text-neutral-700 dark:text-neutral-200" />
            )}
            <code className="truncate font-mono text-[11px] text-neutral-700 dark:text-neutral-300">
              {isSelectedFilled
                ? `<${activeExportName} size={${size}} />`
                : `<${activeExportName} size={${size}} stroke={${stroke}} />`}
            </code>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-neutral-200 px-2 py-0.5 text-[11px] text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            {copied ? (
              <>
                <IconCheck size={12} stroke={stroke} />
                已复制
              </>
            ) : (
              <>
                <IconCopy size={12} stroke={stroke} />
                复制
              </>
            )}
          </button>
        </div>
      </div>

      {/* SaaS 中后台实装：侧栏 + 搜索过滤表单 + 操作按钮 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[172px_1fr]">
        {/* SaaS 侧栏（选中项切 Filled 实心） */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-2 dark:border-neutral-800 dark:bg-neutral-900/60">
          <div className="mb-1.5 flex items-center justify-between px-2 py-1 text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
            <span>管理台</span>
            <IconMenu2 size={14} stroke={stroke} />
          </div>
          <nav className="space-y-0.5" aria-label="中后台侧栏">
            {NAV_ITEMS.map((item) => {
              const active = activeNav === item.key;
              const NavIcon = active ? item.Filled : item.Outline;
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
                    <NavIcon size={16} stroke={stroke} />
                    {item.label}
                  </span>
                  {"count" in item && item.count && (
                    <span
                      className={cn(
                        "rounded-full px-1.5 text-[10px] leading-4",
                        active ? "bg-white/20 text-white dark:bg-neutral-900/15 dark:text-neutral-900" : "bg-neutral-200 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300",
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

        {/* 右侧表单与动作条 */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-neutral-200 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-950">
          <div className="space-y-2">
            <div className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50/70 px-2.5 py-1.5 focus-within:border-neutral-400 focus-within:bg-white dark:border-neutral-800 dark:bg-neutral-900">
              <IconSearch size={16} stroke={stroke} className="shrink-0 text-neutral-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="按成员、标签或任务编号检索…"
                className="w-full bg-transparent text-xs text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-neutral-100"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="清空"
                  className="cursor-pointer text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                >
                  <IconX size={14} stroke={stroke} />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between rounded-lg border border-neutral-200/80 bg-neutral-50/50 px-2.5 py-1.5 text-xs dark:border-neutral-800 dark:bg-neutral-900/50">
              <span className="flex items-center gap-2 text-neutral-600 dark:text-neutral-300">
                <IconUser size={15} stroke={stroke} className="text-neutral-400" />
                数据导出任务 · CSV
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400">
                <IconCheck size={14} stroke={stroke} />
                就绪
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
            >
              <IconPlus size={15} stroke={stroke} />
              新建规则
            </button>
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              <IconUpload size={14} stroke={stroke} />
              导入
            </button>
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              <IconSend size={14} stroke={stroke} />
              派发
              <IconArrowRight size={13} stroke={stroke} />
            </button>
            <button
              type="button"
              aria-label="删除"
              className="ml-auto inline-flex cursor-pointer items-center justify-center rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
            >
              <IconTrash size={14} stroke={stroke} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
