// 来源：https://primer.style/octicons/ （https://github.com/primer/octicons） | 许可证：MIT
// 样张卡：展示 16 枚常用图标，演示 16px / 24px 双光学网格自动切换与 *FillIcon 实心变体，及研发控制台侧栏/输入框/按钮实装
import { useState, type ComponentType } from "react";
import {
  ArrowRightIcon,
  BellFillIcon,
  BellIcon,
  CheckCircleFillIcon,
  CheckIcon,
  CommentFillIcon,
  CommentIcon,
  CopyIcon,
  FileIcon,
  GearIcon,
  HomeFillIcon,
  HomeIcon,
  PaperAirplaneIcon,
  PersonFillIcon,
  PersonIcon,
  PlusIcon,
  SearchIcon,
  ThreeBarsIcon,
  TrashIcon,
  UploadIcon,
  XCircleFillIcon,
  XIcon,
  type OcticonProps,
} from "@primer/octicons-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";

type SizeKey = "16" | "20" | "24";
type VariantKey = "outline" | "fill";

const SIZE_TABS = [
  { key: "16", label: "16px 光学稿" },
  { key: "20", label: "20px" },
  { key: "24", label: "24px 光学稿" },
] as const;

const VARIANT_TABS = [
  { key: "outline", label: "Outline 常规" },
  { key: "fill", label: "优先 *Fill 实心" },
] as const;

interface OcticonItem {
  id: string;
  label: string;
  name: string;
  fillName?: string;
  Outline: ComponentType<OcticonProps>;
  Fill?: ComponentType<OcticonProps>;
}

const ICONS: OcticonItem[] = [
  { id: "search", label: "搜索", name: "SearchIcon", Outline: SearchIcon },
  { id: "settings", label: "设置", name: "GearIcon", Outline: GearIcon },
  { id: "user", label: "用户", name: "PersonIcon", fillName: "PersonFillIcon", Outline: PersonIcon, Fill: PersonFillIcon },
  { id: "notification", label: "通知", name: "BellIcon", fillName: "BellFillIcon", Outline: BellIcon, Fill: BellFillIcon },
  { id: "upload", label: "上传", name: "UploadIcon", Outline: UploadIcon },
  { id: "delete", label: "删除", name: "TrashIcon", Outline: TrashIcon },
  { id: "chat", label: "对话", name: "CommentIcon", fillName: "CommentFillIcon", Outline: CommentIcon, Fill: CommentFillIcon },
  { id: "send", label: "发送", name: "PaperAirplaneIcon", Outline: PaperAirplaneIcon },
  { id: "copy", label: "复制", name: "CopyIcon", Outline: CopyIcon },
  { id: "check", label: "勾", name: "CheckIcon", fillName: "CheckCircleFillIcon", Outline: CheckIcon, Fill: CheckCircleFillIcon },
  { id: "close", label: "叉", name: "XIcon", fillName: "XCircleFillIcon", Outline: XIcon, Fill: XCircleFillIcon },
  { id: "arrow", label: "箭头", name: "ArrowRightIcon", Outline: ArrowRightIcon },
  { id: "plus", label: "加号", name: "PlusIcon", Outline: PlusIcon },
  { id: "menu", label: "菜单", name: "ThreeBarsIcon", Outline: ThreeBarsIcon },
  { id: "home", label: "主页", name: "HomeIcon", fillName: "HomeFillIcon", Outline: HomeIcon, Fill: HomeFillIcon },
  { id: "file", label: "文件", name: "FileIcon", Outline: FileIcon },
];

const NAV_ITEMS = [
  { key: "home", label: "Overview", Outline: HomeIcon, Fill: HomeFillIcon },
  { key: "file", label: "Files", Outline: FileIcon },
  { key: "chat", label: "Discussions", Outline: CommentIcon, Fill: CommentFillIcon, count: "8" },
  { key: "notification", label: "Inbox", Outline: BellIcon, Fill: BellFillIcon, count: "3" },
  { key: "settings", label: "Settings", Outline: GearIcon },
] as const;

export default function OcticonsDemo() {
  const [sizeKey, setSizeKey] = useState<SizeKey>("16");
  const [variantKey, setVariantKey] = useState<VariantKey>("outline");
  const [selectedIcon, setSelectedIcon] = useState<string>("search");
  const [activeNav, setActiveNav] = useState<string>("chat");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const size = Number(sizeKey);
  const opticalGrid = size >= 24 ? "24×24 独立路径" : "16×16 紧凑路径";
  const activeMeta = ICONS.find((item) => item.id === selectedIcon) ?? ICONS[0];
  const activeComponentName =
    variantKey === "fill" && activeMeta.fillName ? activeMeta.fillName : activeMeta.name;

  const handleCopy = () => {
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="mx-auto w-full max-w-[600px] space-y-4 text-foreground">
      {/* 顶部控制栏 */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-border bg-card p-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-muted-foreground">光学网格</span>
          <VariantTabs items={SIZE_TABS} value={sizeKey} onChange={setSizeKey} ariaLabel="Octicons 尺寸" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <VariantTabs items={VARIANT_TABS} value={variantKey} onChange={setVariantKey} ariaLabel="Octicons 变体" />
        </div>
        <div className="flex w-full items-center justify-between border-t border-border/70 pt-2 text-[11px] text-muted-foreground">
          <span>
            当前自动命中：<strong className="font-medium text-foreground">{opticalGrid}</strong>
          </span>
          <span>圆点标记代表原生含 *Fill 实心版</span>
        </div>
      </div>

      {/* 16 枚常用图标并排陈列 */}
      <div className="rounded-xl border border-border bg-card p-3.5 shadow-xs">
        <div className="mb-2.5 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>常用 16 枚基础图标（GitHub Primer 工程风）</span>
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
            {activeComponentName}
          </code>
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {ICONS.map((item) => {
            const isSelected = item.id === selectedIcon;
            const IconComp = variantKey === "fill" && item.Fill ? item.Fill : item.Outline;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedIcon(item.id)}
                className={cn(
                  "relative flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border px-1.5 py-2.5 transition-all",
                  isSelected
                    ? "border-foreground/40 bg-accent text-foreground shadow-xs"
                    : "border-transparent bg-muted/45 text-foreground/85 hover:border-border hover:bg-muted/80",
                )}
              >
                {item.Fill && (
                  <span
                    title="提供 *Fill 实心变体"
                    className={cn(
                      "absolute top-1.5 right-1.5 size-1.5 rounded-full",
                      variantKey === "fill" ? "bg-foreground" : "bg-muted-foreground/40",
                    )}
                  />
                )}
                <span className="flex h-7 w-7 items-center justify-center">
                  <IconComp size={size} />
                </span>
                <span className="text-[11px] leading-none text-muted-foreground">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 真实界面实装：研发控制台侧栏 + 搜索框 + 操作按钮 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[190px_1fr]">
        <div className="rounded-xl border border-border bg-card p-2.5 shadow-xs">
          <div className="mb-2 flex items-center justify-between px-2 py-1">
            <span className="flex items-center gap-1.5 text-xs font-semibold">
              <ThreeBarsIcon size={16} />
              <span>primer/ui</span>
            </span>
            <PersonIcon size={14} className="text-muted-foreground" />
          </div>
          <nav className="space-y-0.5" aria-label="Octicons 侧栏示例">
            {NAV_ITEMS.map((item) => {
              const active = activeNav === item.key;
              const IconComp = active && "Fill" in item && item.Fill ? item.Fill : item.Outline;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveNav(item.key)}
                  className={cn(
                    "relative flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-xs transition-colors",
                    active
                      ? "bg-muted font-semibold text-foreground before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:rounded-full before:bg-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  )}
                >
                  <span className="flex items-center gap-2">
                    <IconComp size={16} />
                    <span>{item.label}</span>
                  </span>
                  {"count" in item && item.count && (
                    <span className="rounded-full bg-muted px-1.5 text-[10px] leading-4 text-muted-foreground tabular-nums">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-3.5 shadow-xs">
          {/* GitHub 风格搜索框 */}
          <div className="space-y-2">
            <div className="text-[11px] font-medium text-muted-foreground">高密度研发控件实装（16px 光学清晰度）</div>
            <div className="relative flex items-center">
              <SearchIcon size={16} className="pointer-events-none absolute left-2.5 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type / to search issues, files..."
                aria-label="研发搜索示例"
                className="h-8 w-full rounded-md border border-input bg-background pl-8 pr-8 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-ring"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="清空"
                  className="absolute right-1.5 flex size-5 cursor-pointer items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <XIcon size={14} />
                </button>
              ) : (
                <kbd className="pointer-events-none absolute right-2 rounded border border-border bg-muted px-1 font-mono text-[10px] text-muted-foreground">
                  /
                </kbd>
              )}
            </div>
          </div>

          {/* 按钮条 */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-emerald-600 px-2.5 text-xs font-medium text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-500 dark:text-neutral-950 dark:hover:bg-emerald-400"
            >
              <PaperAirplaneIcon size={14} />
              <span>提交</span>
            </button>
            <button
              type="button"
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-secondary px-2.5 text-xs font-medium text-secondary-foreground hover:bg-accent"
            >
              <UploadIcon size={14} />
              <span>上传</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted"
            >
              {copied ? <CheckIcon size={14} className="text-emerald-600 dark:text-emerald-400" /> : <CopyIcon size={14} />}
              <span>{copied ? "已复制" : "复制 SHA"}</span>
            </button>
            <button
              type="button"
              aria-label="新建"
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md border border-border bg-background text-foreground hover:bg-muted"
            >
              <PlusIcon size={16} />
            </button>
            <button
              type="button"
              aria-label="删除"
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md border border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/15"
            >
              <TrashIcon size={14} />
            </button>
          </div>

          {/* 16px vs 24px 光学对照条 */}
          <div className="flex items-center justify-between rounded-md border border-border/80 bg-muted/40 px-2.5 py-1.5 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-foreground">
                <GearIcon size={16} />
                <span className="font-mono text-[10px]">16</span>
              </span>
              <ArrowRightIcon size={12} />
              <span className="inline-flex items-center gap-1 text-foreground">
                <GearIcon size={24} />
                <span className="font-mono text-[10px]">24</span>
              </span>
            </span>
            <span>两套手绘路径自动切换</span>
          </div>
        </div>
      </div>
    </div>
  );
}
