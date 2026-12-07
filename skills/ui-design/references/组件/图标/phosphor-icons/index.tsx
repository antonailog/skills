// 来源：https://phosphoricons.com/ （https://github.com/phosphor-icons/react） | 许可证：MIT
// 样张卡：展示 16 枚常用图标，经 IconContext 全局实时切换 6 种 weight（thin/light/regular/bold/fill/duotone）与 16/20/24px 尺寸，及按钮/侧栏/输入框实装
import { useState } from "react";
import {
  ArrowRight,
  Bell,
  ChatCircle,
  Check,
  Copy,
  FileText,
  Gear,
  House,
  IconContext,
  List,
  MagnifyingGlass,
  PaperPlaneTilt,
  Plus,
  Trash,
  UploadSimple,
  User,
  X,
  type Icon,
  type IconWeight,
} from "@phosphor-icons/react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";

type SizeKey = "16" | "20" | "24";
type ToneKey = "current" | "blue" | "emerald" | "amber";

const WEIGHT_TABS: readonly { key: IconWeight; label: string }[] = [
  { key: "thin", label: "Thin" },
  { key: "light", label: "Light" },
  { key: "regular", label: "Regular" },
  { key: "bold", label: "Bold" },
  { key: "fill", label: "Fill" },
  { key: "duotone", label: "Duotone" },
];

const SIZE_TABS = [
  { key: "16", label: "16px" },
  { key: "20", label: "20px" },
  { key: "24", label: "24px" },
] as const;

const TONES: readonly { key: ToneKey; label: string; className: string; swatch: string }[] = [
  { key: "current", label: "中性", className: "text-foreground", swatch: "bg-foreground" },
  { key: "blue", label: "靛蓝", className: "text-blue-600 dark:text-blue-400", swatch: "bg-blue-500" },
  { key: "emerald", label: "翡翠", className: "text-emerald-600 dark:text-emerald-400", swatch: "bg-emerald-500" },
  { key: "amber", label: "琥珀", className: "text-amber-600 dark:text-amber-400", swatch: "bg-amber-500" },
];

interface PhosphorItem {
  id: string;
  label: string;
  name: string;
  Icon: Icon;
}

const ICONS: PhosphorItem[] = [
  { id: "search", label: "搜索", name: "MagnifyingGlass", Icon: MagnifyingGlass },
  { id: "settings", label: "设置", name: "Gear", Icon: Gear },
  { id: "user", label: "用户", name: "User", Icon: User },
  { id: "notification", label: "通知", name: "Bell", Icon: Bell },
  { id: "upload", label: "上传", name: "UploadSimple", Icon: UploadSimple },
  { id: "delete", label: "删除", name: "Trash", Icon: Trash },
  { id: "chat", label: "对话", name: "ChatCircle", Icon: ChatCircle },
  { id: "send", label: "发送", name: "PaperPlaneTilt", Icon: PaperPlaneTilt },
  { id: "copy", label: "复制", name: "Copy", Icon: Copy },
  { id: "check", label: "勾", name: "Check", Icon: Check },
  { id: "close", label: "叉", name: "X", Icon: X },
  { id: "arrow", label: "箭头", name: "ArrowRight", Icon: ArrowRight },
  { id: "plus", label: "加号", name: "Plus", Icon: Plus },
  { id: "menu", label: "菜单", name: "List", Icon: List },
  { id: "home", label: "主页", name: "House", Icon: House },
  { id: "file", label: "文件", name: "FileText", Icon: FileText },
];

const NAV_ITEMS = [
  { key: "home", label: "主页概览", Icon: House },
  { key: "chat", label: "协作对话", Icon: ChatCircle, badge: "5" },
  { key: "file", label: "设计文档", Icon: FileText },
  { key: "notification", label: "动态通知", Icon: Bell, badge: "2" },
  { key: "settings", label: "工作区设置", Icon: Gear },
] as const;

export default function PhosphorIconsDemo() {
  const [weight, setWeight] = useState<IconWeight>("duotone");
  const [sizeKey, setSizeKey] = useState<SizeKey>("24");
  const [toneKey, setToneKey] = useState<ToneKey>("current");
  const [selectedIcon, setSelectedIcon] = useState<string>("chat");
  const [activeNav, setActiveNav] = useState<string>("chat");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const size = Number(sizeKey);
  const tone = TONES.find((t) => t.key === toneKey) ?? TONES[0];
  const activeMeta = ICONS.find((item) => item.id === selectedIcon) ?? ICONS[0];

  const handleCopy = () => {
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <IconContext.Provider value={{ weight, size }}>
      <div className="mx-auto w-full max-w-[600px] space-y-4 text-foreground">
        {/* 顶部控制栏：6 种 weight + 尺寸 + 配色（突出 duotone 效果） */}
        <div className="space-y-2.5 rounded-xl border border-border bg-card p-3 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium text-muted-foreground">字重</span>
            <VariantTabs items={WEIGHT_TABS} value={weight} onChange={setWeight} ariaLabel="Phosphor 字重" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2.5">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium text-muted-foreground">尺寸</span>
              <VariantTabs items={SIZE_TABS} value={sizeKey} onChange={setSizeKey} ariaLabel="Phosphor 尺寸" />
            </div>
            <div className="flex items-center gap-1.5" role="group" aria-label="演示色">
              <span className="text-[11px] text-muted-foreground">色相</span>
              {TONES.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  title={t.label}
                  aria-label={t.label}
                  onClick={() => setToneKey(t.key)}
                  className={cn(
                    "flex size-5 cursor-pointer items-center justify-center rounded-full border transition-transform",
                    toneKey === t.key ? "scale-110 border-foreground" : "border-transparent opacity-75 hover:opacity-100",
                  )}
                >
                  <span className={cn("size-3 rounded-full", t.swatch)} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 16 枚常用图标并排陈列 */}
        <div className="rounded-xl border border-border bg-card p-3.5 shadow-xs">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-1 text-[11px] text-muted-foreground">
            <span>单组件 6 态实时切换 · IconContext 全局注入</span>
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
              {`<${activeMeta.name} weight="${weight}" />`}
            </code>
          </div>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
            {ICONS.map((item) => {
              const isSelected = item.id === selectedIcon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedIcon(item.id)}
                  className={cn(
                    "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border px-1.5 py-2.5 transition-all",
                    isSelected
                      ? "border-foreground/40 bg-accent shadow-xs"
                      : "border-transparent bg-muted/45 hover:border-border hover:bg-muted/80",
                  )}
                >
                  <span className={cn("flex h-7 w-7 items-center justify-center", tone.className)}>
                    <item.Icon />
                  </span>
                  <span className="text-[11px] leading-none text-muted-foreground">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 真实界面实装：IconContext 驱动的侧栏 + 输入框 + 按钮 */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[195px_1fr]">
          {/* 迷你侧栏：选中态切为 fill/duotone 凸显层次 */}
          <div className="rounded-xl border border-border bg-card p-2.5 shadow-xs">
            <div className="mb-2 flex items-center justify-between px-2 py-1">
              <span className="flex items-center gap-1.5 text-xs font-semibold">
                <List size={16} />
                <span>Phosphor UI</span>
              </span>
              <User size={16} className={tone.className} />
            </div>
            <nav className="space-y-0.5" aria-label="Phosphor 侧栏示例">
              {NAV_ITEMS.map((item) => {
                const active = activeNav === item.key;
                const navWeight: IconWeight = active
                  ? weight === "duotone"
                    ? "duotone"
                    : "fill"
                  : weight === "fill"
                    ? "regular"
                    : weight;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setActiveNav(item.key)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors",
                      active
                        ? "bg-accent font-semibold text-foreground"
                        : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <item.Icon size={16} weight={navWeight} className={active ? tone.className : undefined} />
                      <span>{item.label}</span>
                    </span>
                    {"badge" in item && item.badge && (
                      <span
                        className={cn(
                          "rounded-full px-1.5 text-[10px] leading-4 tabular-nums",
                          active ? "bg-foreground text-background" : "bg-muted text-muted-foreground",
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* 右侧：搜索框 + 按钮组合 + 6 字重同屏对照条 */}
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-3.5 shadow-xs">
            <div className="space-y-2">
              <div className="text-[11px] font-medium text-muted-foreground">输入框与控件实装（联动全局 weight）</div>
              <div className="relative flex items-center">
                <MagnifyingGlass
                  size={16}
                  className="pointer-events-none absolute left-2.5 text-muted-foreground"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="搜索组件、图标或文档..."
                  aria-label="Phosphor 搜索示例"
                  className="h-9 w-full rounded-lg border border-input bg-background pl-8 pr-8 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-ring"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="清空"
                    className="absolute right-2 flex size-5 cursor-pointer items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90"
              >
                <PaperPlaneTilt size={15} />
                <span>发送</span>
              </button>
              <button
                type="button"
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-secondary px-2.5 text-xs font-medium text-secondary-foreground hover:bg-accent"
              >
                <UploadSimple size={15} />
                <span>上传</span>
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted"
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                <span>{copied ? "已复制" : "复制"}</span>
              </button>
              <button
                type="button"
                aria-label="新建"
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-foreground hover:bg-muted"
              >
                <Plus size={16} />
              </button>
              <button
                type="button"
                aria-label="删除"
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/15"
              >
                <Trash size={15} />
              </button>
            </div>

            {/* 同图标 6 字重横向速览条 */}
            <div className="flex items-center justify-between rounded-lg border border-border/80 bg-muted/40 px-2.5 py-1.5">
              {WEIGHT_TABS.map((w) => {
                const isCurrent = w.key === weight;
                return (
                  <button
                    key={w.key}
                    type="button"
                    onClick={() => setWeight(w.key)}
                    title={w.label}
                    className={cn(
                      "flex cursor-pointer flex-col items-center gap-0.5 rounded px-1.5 py-0.5 transition-colors",
                      isCurrent ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <activeMeta.Icon size={18} weight={w.key} className={isCurrent ? tone.className : undefined} />
                    <span className="text-[9px] leading-none">{w.label}</span>
                  </button>
                );
              })}
              <ArrowRight size={13} className="hidden text-muted-foreground sm:block" />
            </div>
          </div>
        </div>
      </div>
    </IconContext.Provider>
  );
}
