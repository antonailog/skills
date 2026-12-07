// 来源：https://hugeicons.com/icons （https://github.com/hugeicons/hugeicons） | 许可证：MIT（@hugeicons/react 与 @hugeicons/core-free-icons 免费包）
// 样张卡：展示 16 枚常用图标（Stroke Rounded 超椭圆圆润风格），支持 16/20/24px 尺寸、线宽与 absoluteStrokeWidth 光学等粗切换，及按钮/侧栏/输入框实装
import { useState } from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  Add01Icon,
  ArrowRight01Icon,
  BubbleChatIcon,
  Cancel01Icon,
  Copy01Icon,
  Delete02Icon,
  File01Icon,
  Home01Icon,
  Menu01Icon,
  Notification03Icon,
  Search01Icon,
  SentIcon,
  Settings01Icon,
  Tick02Icon,
  Upload01Icon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";

type SizeKey = "16" | "20" | "24";
type StrokeKey = "1.25" | "1.5" | "1.75" | "2";

const SIZE_TABS = [
  { key: "16", label: "16px" },
  { key: "20", label: "20px" },
  { key: "24", label: "24px" },
] as const;

const STROKE_TABS = [
  { key: "1.25", label: "1.25" },
  { key: "1.5", label: "1.5" },
  { key: "1.75", label: "1.75" },
  { key: "2", label: "2.0" },
] as const;

interface IconItem {
  id: string;
  label: string;
  name: string;
  icon: IconSvgElement;
}

const ICONS: IconItem[] = [
  { id: "search", label: "搜索", name: "Search01Icon", icon: Search01Icon },
  { id: "settings", label: "设置", name: "Settings01Icon", icon: Settings01Icon },
  { id: "user", label: "用户", name: "UserIcon", icon: UserIcon },
  { id: "notification", label: "通知", name: "Notification03Icon", icon: Notification03Icon },
  { id: "upload", label: "上传", name: "Upload01Icon", icon: Upload01Icon },
  { id: "delete", label: "删除", name: "Delete02Icon", icon: Delete02Icon },
  { id: "chat", label: "对话", name: "BubbleChatIcon", icon: BubbleChatIcon },
  { id: "send", label: "发送", name: "SentIcon", icon: SentIcon },
  { id: "copy", label: "复制", name: "Copy01Icon", icon: Copy01Icon },
  { id: "check", label: "勾", name: "Tick02Icon", icon: Tick02Icon },
  { id: "close", label: "叉", name: "Cancel01Icon", icon: Cancel01Icon },
  { id: "arrow", label: "箭头", name: "ArrowRight01Icon", icon: ArrowRight01Icon },
  { id: "plus", label: "加号", name: "Add01Icon", icon: Add01Icon },
  { id: "menu", label: "菜单", name: "Menu01Icon", icon: Menu01Icon },
  { id: "home", label: "主页", name: "Home01Icon", icon: Home01Icon },
  { id: "file", label: "文件", name: "File01Icon", icon: File01Icon },
];

const NAV_ITEMS = [
  { key: "home", label: "工作台", icon: Home01Icon },
  { key: "chat", label: "AI 对话", icon: BubbleChatIcon, badge: "3" },
  { key: "file", label: "知识文档", icon: File01Icon },
  { key: "notification", label: "消息通知", icon: Notification03Icon, dot: true },
  { key: "settings", label: "系统设置", icon: Settings01Icon },
] as const;

export default function HugeiconsFreeDemo() {
  const [sizeKey, setSizeKey] = useState<SizeKey>("24");
  const [strokeKey, setStrokeKey] = useState<StrokeKey>("1.5");
  const [absoluteStroke, setAbsoluteStroke] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState<string>("search");
  const [activeNav, setActiveNav] = useState<string>("chat");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [sentCount, setSentCount] = useState(0);

  const size = Number(sizeKey);
  const strokeWidth = Number(strokeKey);
  const activeMeta = ICONS.find((item) => item.id === selectedIcon) ?? ICONS[0];

  const handleCopy = () => {
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="mx-auto w-full max-w-[600px] space-y-4 text-foreground">
      {/* 顶部控制栏：尺寸、线宽、光学等粗 */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-border bg-card p-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-muted-foreground">尺寸</span>
          <VariantTabs items={SIZE_TABS} value={sizeKey} onChange={setSizeKey} ariaLabel="图标尺寸" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-muted-foreground">线宽</span>
          <VariantTabs items={STROKE_TABS} value={strokeKey} onChange={setStrokeKey} ariaLabel="线宽" />
        </div>
        <div className="flex w-full items-center justify-between border-t border-border/70 pt-2.5">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] text-foreground">
              Stroke Rounded
            </span>
            <span>超椭圆柔和轮廓 · 免费包 MIT</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={absoluteStroke}
            onClick={() => setAbsoluteStroke((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground select-none"
          >
            <span className="text-[11px] text-muted-foreground">光学等粗</span>
            <span
              className={cn(
                "relative inline-flex h-5 w-9 items-center rounded-full transition-colors",
                absoluteStroke ? "bg-foreground" : "bg-neutral-300 dark:bg-neutral-700",
              )}
            >
              <span
                className={cn(
                  "inline-block size-3.5 rounded-full bg-background shadow-xs transition-transform",
                  absoluteStroke ? "translate-x-[18px]" : "translate-x-[3px]",
                )}
              />
            </span>
          </button>
        </div>
      </div>

      {/* 16 枚常用图标并排陈列 */}
      <div className="rounded-xl border border-border bg-card p-3.5 shadow-xs">
        <div className="mb-2.5 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>常用 16 枚基础图标（点击查看组件名）</span>
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
            {activeMeta.name}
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
                    ? "border-foreground/40 bg-accent text-foreground shadow-xs"
                    : "border-transparent bg-muted/45 text-foreground/85 hover:border-border hover:bg-muted/80",
                )}
              >
                <span className="flex h-7 w-7 items-center justify-center">
                  <HugeiconsIcon
                    icon={item.icon}
                    size={size}
                    strokeWidth={strokeWidth}
                    absoluteStrokeWidth={absoluteStroke}
                  />
                </span>
                <span className="text-[11px] leading-none text-muted-foreground">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 真实界面实装：输入框 + 按钮 + 侧栏 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[190px_1fr]">
        {/* 迷你侧栏 */}
        <div className="rounded-xl border border-border bg-card p-2.5 shadow-xs">
          <div className="mb-2 flex items-center justify-between px-2 py-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <HugeiconsIcon
                icon={Menu01Icon}
                size={16}
                strokeWidth={strokeWidth}
                absoluteStrokeWidth={absoluteStroke}
              />
              <span>空间导航</span>
            </div>
            <HugeiconsIcon
              icon={UserIcon}
              size={15}
              strokeWidth={strokeWidth}
              absoluteStrokeWidth={absoluteStroke}
              className="text-muted-foreground"
            />
          </div>
          <nav className="space-y-0.5" aria-label="Hugeicons 侧栏示例">
            {NAV_ITEMS.map((item) => {
              const active = activeNav === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveNav(item.key)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <span className="flex items-center gap-2">
                    <HugeiconsIcon
                      icon={item.icon}
                      size={16}
                      strokeWidth={strokeWidth}
                      absoluteStrokeWidth={absoluteStroke}
                    />
                    <span>{item.label}</span>
                  </span>
                  {"badge" in item && item.badge && (
                    <span
                      className={cn(
                        "rounded-full px-1.5 text-[10px] leading-4 tabular-nums",
                        active ? "bg-background/20 text-background" : "bg-muted text-muted-foreground",
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                  {"dot" in item && item.dot && (
                    <span
                      className={cn(
                        "size-1.5 rounded-full",
                        active ? "bg-background" : "bg-blue-500",
                      )}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* 右侧：搜索框 + 按钮组合 */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-3.5 shadow-xs">
          {/* 搜索输入框 */}
          <div className="space-y-2">
            <div className="text-[11px] font-medium text-muted-foreground">输入框与操作按钮实装</div>
            <div className="relative flex items-center">
              <span className="pointer-events-none absolute left-2.5 text-muted-foreground">
                <HugeiconsIcon
                  icon={Search01Icon}
                  size={16}
                  strokeWidth={strokeWidth}
                  absoluteStrokeWidth={absoluteStroke}
                />
              </span>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索文档、对话或命令..."
                aria-label="搜索示例"
                className="h-9 w-full rounded-lg border border-input bg-background pl-8 pr-8 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-ring"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="清空输入"
                  className="absolute right-2 flex size-5 cursor-pointer items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <HugeiconsIcon
                    icon={Cancel01Icon}
                    size={14}
                    strokeWidth={strokeWidth}
                    absoluteStrokeWidth={absoluteStroke}
                  />
                </button>
              )}
            </div>
          </div>

          {/* 按钮组 */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSentCount((n) => n + 1)}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90"
            >
              <HugeiconsIcon
                icon={SentIcon}
                size={15}
                strokeWidth={strokeWidth}
                absoluteStrokeWidth={absoluteStroke}
              />
              <span>{sentCount > 0 ? `已发送 (${sentCount})` : "发送"}</span>
            </button>

            <button
              type="button"
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-secondary px-2.5 text-xs font-medium text-secondary-foreground transition-colors hover:bg-accent"
            >
              <HugeiconsIcon
                icon={Upload01Icon}
                size={15}
                strokeWidth={strokeWidth}
                absoluteStrokeWidth={absoluteStroke}
              />
              <span>上传</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              <HugeiconsIcon
                icon={copied ? Tick02Icon : Copy01Icon}
                size={15}
                strokeWidth={strokeWidth}
                absoluteStrokeWidth={absoluteStroke}
              />
              <span>{copied ? "已复制" : "复制"}</span>
            </button>

            <button
              type="button"
              aria-label="新建"
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-muted"
            >
              <HugeiconsIcon
                icon={Add01Icon}
                size={16}
                strokeWidth={strokeWidth}
                absoluteStrokeWidth={absoluteStroke}
              />
            </button>

            <button
              type="button"
              aria-label="删除"
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-destructive/30 bg-destructive/10 text-destructive transition-colors hover:bg-destructive/15"
            >
              <HugeiconsIcon
                icon={Delete02Icon}
                size={15}
                strokeWidth={strokeWidth}
                absoluteStrokeWidth={absoluteStroke}
              />
            </button>
          </div>

          {/* 底部轻量状态行 */}
          <div className="flex items-center justify-between border-t border-border/70 pt-2 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <HugeiconsIcon
                icon={File01Icon}
                size={14}
                strokeWidth={strokeWidth}
                absoluteStrokeWidth={absoluteStroke}
              />
              <span>当前参数：{size}px · stroke {strokeWidth}{absoluteStroke ? " (绝对)" : ""}</span>
            </span>
            <span className="inline-flex items-center gap-0.5 text-foreground">
              <span>继续</span>
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                size={13}
                strokeWidth={strokeWidth}
                absoluteStrokeWidth={absoluteStroke}
              />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
