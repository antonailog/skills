// 来源: https://heroicons.com/ (https://github.com/tailwindlabs/heroicons) | 许可证: MIT
// 移植说明: 自建图标库样张卡，直接使用 @heroicons/react 四套光学重绘路径（24/outline、24/solid、20/solid Mini、16/solid Micro）展示 16 枚常用图标及分级控件实装。

import { useState, type ComponentType, type SVGProps } from "react";
import {
  ArrowRightIcon as ArrowRight24Out,
  ArrowUpTrayIcon as Upload24Out,
  Bars3Icon as Menu24Out,
  BellIcon as Bell24Out,
  ChatBubbleLeftRightIcon as Chat24Out,
  CheckIcon as Check24Out,
  Cog6ToothIcon as Settings24Out,
  DocumentDuplicateIcon as Copy24Out,
  DocumentTextIcon as File24Out,
  HomeIcon as Home24Out,
  MagnifyingGlassIcon as Search24Out,
  PaperAirplaneIcon as Send24Out,
  PlusIcon as Plus24Out,
  TrashIcon as Trash24Out,
  UserIcon as User24Out,
  XMarkIcon as Close24Out,
} from "@heroicons/react/24/outline";
import {
  ArrowRightIcon as ArrowRight24Sol,
  ArrowUpTrayIcon as Upload24Sol,
  Bars3Icon as Menu24Sol,
  BellIcon as Bell24Sol,
  ChatBubbleLeftRightIcon as Chat24Sol,
  CheckIcon as Check24Sol,
  Cog6ToothIcon as Settings24Sol,
  DocumentDuplicateIcon as Copy24Sol,
  DocumentTextIcon as File24Sol,
  HomeIcon as Home24Sol,
  MagnifyingGlassIcon as Search24Sol,
  PaperAirplaneIcon as Send24Sol,
  PlusIcon as Plus24Sol,
  TrashIcon as Trash24Sol,
  UserIcon as User24Sol,
  XMarkIcon as Close24Sol,
} from "@heroicons/react/24/solid";
import {
  ArrowRightIcon as ArrowRight20,
  ArrowUpTrayIcon as Upload20,
  Bars3Icon as Menu20,
  BellIcon as Bell20,
  ChatBubbleLeftRightIcon as Chat20,
  CheckIcon as Check20,
  Cog6ToothIcon as Settings20,
  DocumentDuplicateIcon as Copy20,
  DocumentTextIcon as File20,
  HomeIcon as Home20,
  MagnifyingGlassIcon as Search20,
  PaperAirplaneIcon as Send20,
  PlusIcon as Plus20,
  TrashIcon as Trash20,
  UserIcon as User20,
  XMarkIcon as Close20,
} from "@heroicons/react/20/solid";
import {
  ArrowRightIcon as ArrowRight16,
  ArrowUpTrayIcon as Upload16,
  Bars3Icon as Menu16,
  BellIcon as Bell16,
  ChatBubbleLeftRightIcon as Chat16,
  CheckIcon as Check16,
  Cog6ToothIcon as Settings16,
  DocumentDuplicateIcon as Copy16,
  DocumentTextIcon as File16,
  HomeIcon as Home16,
  MagnifyingGlassIcon as Search16,
  PaperAirplaneIcon as Send16,
  PlusIcon as Plus16,
  TrashIcon as Trash16,
  UserIcon as User16,
  XMarkIcon as Close16,
} from "@heroicons/react/16/solid";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";

type OpticalSet = "24-outline" | "24-solid" | "20-solid" | "16-solid";
type DisplaySize = "16" | "20" | "24";

const SET_TABS = [
  { key: "24-outline" as const, label: "24 Outline" },
  { key: "24-solid" as const, label: "24 Solid" },
  { key: "20-solid" as const, label: "20 Mini" },
  { key: "16-solid" as const, label: "16 Micro" },
];

const SIZE_TABS = [
  { key: "16" as const, label: "16px" },
  { key: "20" as const, label: "20px" },
  { key: "24" as const, label: "24px" },
];

const SET_IMPORT_PATH: Record<OpticalSet, string> = {
  "24-outline": "@heroicons/react/24/outline",
  "24-solid": "@heroicons/react/24/solid",
  "20-solid": "@heroicons/react/20/solid",
  "16-solid": "@heroicons/react/16/solid",
};

type HeroIconComp = ComponentType<SVGProps<SVGSVGElement>>;

interface IconEntry {
  id: string;
  label: string;
  exportName: string;
  sets: Record<OpticalSet, HeroIconComp>;
}

const ICONS: IconEntry[] = [
  { id: "search", label: "搜索", exportName: "MagnifyingGlassIcon", sets: { "24-outline": Search24Out, "24-solid": Search24Sol, "20-solid": Search20, "16-solid": Search16 } },
  { id: "settings", label: "设置", exportName: "Cog6ToothIcon", sets: { "24-outline": Settings24Out, "24-solid": Settings24Sol, "20-solid": Settings20, "16-solid": Settings16 } },
  { id: "user", label: "用户", exportName: "UserIcon", sets: { "24-outline": User24Out, "24-solid": User24Sol, "20-solid": User20, "16-solid": User16 } },
  { id: "bell", label: "通知", exportName: "BellIcon", sets: { "24-outline": Bell24Out, "24-solid": Bell24Sol, "20-solid": Bell20, "16-solid": Bell16 } },
  { id: "upload", label: "上传", exportName: "ArrowUpTrayIcon", sets: { "24-outline": Upload24Out, "24-solid": Upload24Sol, "20-solid": Upload20, "16-solid": Upload16 } },
  { id: "trash", label: "删除", exportName: "TrashIcon", sets: { "24-outline": Trash24Out, "24-solid": Trash24Sol, "20-solid": Trash20, "16-solid": Trash16 } },
  { id: "chat", label: "对话", exportName: "ChatBubbleLeftRightIcon", sets: { "24-outline": Chat24Out, "24-solid": Chat24Sol, "20-solid": Chat20, "16-solid": Chat16 } },
  { id: "send", label: "发送", exportName: "PaperAirplaneIcon", sets: { "24-outline": Send24Out, "24-solid": Send24Sol, "20-solid": Send20, "16-solid": Send16 } },
  { id: "copy", label: "复制", exportName: "DocumentDuplicateIcon", sets: { "24-outline": Copy24Out, "24-solid": Copy24Sol, "20-solid": Copy20, "16-solid": Copy16 } },
  { id: "check", label: "勾", exportName: "CheckIcon", sets: { "24-outline": Check24Out, "24-solid": Check24Sol, "20-solid": Check20, "16-solid": Check16 } },
  { id: "close", label: "叉", exportName: "XMarkIcon", sets: { "24-outline": Close24Out, "24-solid": Close24Sol, "20-solid": Close20, "16-solid": Close16 } },
  { id: "arrow", label: "箭头", exportName: "ArrowRightIcon", sets: { "24-outline": ArrowRight24Out, "24-solid": ArrowRight24Sol, "20-solid": ArrowRight20, "16-solid": ArrowRight16 } },
  { id: "plus", label: "加号", exportName: "PlusIcon", sets: { "24-outline": Plus24Out, "24-solid": Plus24Sol, "20-solid": Plus20, "16-solid": Plus16 } },
  { id: "menu", label: "菜单", exportName: "Bars3Icon", sets: { "24-outline": Menu24Out, "24-solid": Menu24Sol, "20-solid": Menu20, "16-solid": Menu16 } },
  { id: "home", label: "主页", exportName: "HomeIcon", sets: { "24-outline": Home24Out, "24-solid": Home24Sol, "20-solid": Home20, "16-solid": Home16 } },
  { id: "file", label: "文件", exportName: "DocumentTextIcon", sets: { "24-outline": File24Out, "24-solid": File24Sol, "20-solid": File20, "16-solid": File16 } },
];

const NAV_ITEMS = [
  { key: "home", label: "主页", Outline: Home24Out, Solid: Home24Sol },
  { key: "chat", label: "对话", Outline: Chat24Out, Solid: Chat24Sol },
  { key: "file", label: "文件", Outline: File24Out, Solid: File24Sol },
  { key: "bell", label: "通知", Outline: Bell24Out, Solid: Bell24Sol },
  { key: "settings", label: "设置", Outline: Settings24Out, Solid: Settings24Sol },
] as const;

export default function HeroiconsDemo() {
  const [opticalSet, setOpticalSet] = useState<OpticalSet>("24-outline");
  const [sizeKey, setSizeKey] = useState<DisplaySize>("24");
  const [selectedId, setSelectedId] = useState<string>("search");
  const [activeNav, setActiveNav] = useState<string>("home");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSetChange = (next: OpticalSet) => {
    setOpticalSet(next);
    if (next === "16-solid") setSizeKey("16");
    else if (next === "20-solid") setSizeKey("20");
    else setSizeKey("24");
  };

  const size = Number(sizeKey);
  const selected = ICONS.find((item) => item.id === selectedId) ?? ICONS[0];
  const Preview24Out = selected.sets["24-outline"];
  const Preview24Sol = selected.sets["24-solid"];
  const Preview20 = selected.sets["20-solid"];
  const Preview16 = selected.sets["16-solid"];

  const handleCopy = () => {
    navigator.clipboard
      ?.writeText(`import { ${selected.exportName} } from "${SET_IMPORT_PATH[opticalSet]}";`)
      .catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="mx-auto w-full max-w-[600px] space-y-4 text-neutral-900 dark:text-neutral-100">
      {/* 控制栏：四套光学重绘集 + 尺寸切换 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={SET_TABS} value={opticalSet} onChange={handleSetChange} ariaLabel="光学套件" />
        <VariantTabs items={SIZE_TABS} value={sizeKey} onChange={setSizeKey} ariaLabel="渲染尺寸" />
      </div>

      {/* 16 枚标准常用图标并排 */}
      <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 dark:border-neutral-800 dark:bg-neutral-900/60">
        <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
          {ICONS.map((entry) => {
            const active = entry.id === selectedId;
            const Comp = entry.sets[opticalSet];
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
                  <Comp style={{ width: size, height: size }} />
                </span>
                <span className="text-[11px] leading-none text-neutral-500 dark:text-neutral-400">{entry.label}</span>
              </button>
            );
          })}
        </div>

        {/* 同一图标四套光学路径横向对照条 */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-neutral-200/80 bg-white px-2.5 py-1.5 text-xs dark:border-neutral-800 dark:bg-neutral-950">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex items-center gap-1.5 rounded bg-neutral-100 px-1.5 py-0.5 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200">
              <Preview24Out className="size-5" />
              <Preview24Sol className="size-5" />
              <Preview20 className="size-4" />
              <Preview16 className="size-3.5" />
            </div>
            <code className="truncate font-mono text-[11px] text-neutral-700 dark:text-neutral-300">
              {SET_IMPORT_PATH[opticalSet]} · {selected.exportName}
            </code>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-neutral-200 px-2 py-0.5 text-[11px] text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            {copied ? (
              <>
                <Check16 className="size-3.5" />
                已复制
              </>
            ) : (
              <>
                <Copy16 className="size-3.5" />
                复制
              </>
            )}
          </button>
        </div>
      </div>

      {/* 四光学分级实装：24px 侧栏 + 20px Mini 按钮/输入 + 16px Micro 行内徽章 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[164px_1fr]">
        {/* 24px 侧栏：Outline 未选 ↔ Solid 选中 */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-2 dark:border-neutral-800 dark:bg-neutral-900/60">
          <div className="mb-1.5 flex items-center justify-between px-2 py-1 text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
            <span>24px 导航</span>
            <Menu20 className="size-4" />
          </div>
          <nav className="space-y-0.5" aria-label="侧栏导航">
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
                  <NavIcon className="size-[18px]" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* 右侧：20px Mini 输入框/按钮 + 16px Micro 徽章 */}
        <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-neutral-200 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-950">
          {/* 20/solid Mini 搜索框 */}
          <div className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50/70 px-2.5 py-1.5 focus-within:border-neutral-400 focus-within:bg-white dark:border-neutral-800 dark:bg-neutral-900">
            <Search20 className="size-4 shrink-0 text-neutral-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="20px Mini 搜索输入…"
              className="w-full bg-transparent text-xs text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-neutral-100"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="清空"
                className="cursor-pointer text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
              >
                <Close16 className="size-3.5" />
              </button>
            )}
          </div>

          {/* 16/solid Micro 超小徽章 */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              <Check16 className="size-3.5" />
              16px Micro 已通过
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
              <Bell16 className="size-3.5" />
              2 条提醒
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
              <User16 className="size-3.5" />
              成员
            </span>
          </div>

          {/* 20/solid Mini 按钮行 */}
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
            >
              <Plus20 className="size-4" />
              新建
            </button>
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              <Upload20 className="size-4" />
              上传
            </button>
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              发送
              <ArrowRight16 className="size-3.5" />
            </button>
            <button
              type="button"
              aria-label="删除"
              className="ml-auto inline-flex cursor-pointer items-center justify-center rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
            >
              <Trash20 className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
