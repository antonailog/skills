// 来源：https://uipolish.com/components/tooltip（cortez/uipolish）| 许可证：MIT
// 移植说明：完整移植 UI Polish 的共享滑移单弹层 Tooltip（Base UI 1.9 Tooltip.createHandle + Tooltip.Viewport + WAAPI 坐标滑移与宽度平滑变形）及独立温热接力 Tooltip；tokens 作用域限制在 .utg-root 并挂载 data-theme 使 Portal 自动约束在预览卡片内，同时跟随页面 .dark 切换 light-dark() 配色，关闭全局快捷键。

import { useState } from "react";
import {
  BarChart3,
  Bell,
  Bookmark,
  FolderKanban,
  Home,
  Inbox,
  Layers,
  Search,
  Settings,
  Share2,
  Sparkles,
  User,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  NavRail,
  NavRailTooltipGroup,
  NavRailTrigger,
  type NavRailItem,
} from "./nav-rail";
import { Tooltip } from "./tooltip";
import "./tokens.css";

const VARIANTS = [
  { key: "rail-vertical", label: "侧栏滑移（竖向）" },
  { key: "rail-horizontal", label: "底栏滑移（横向）" },
  { key: "toolbar-group", label: "共享滑移组" },
  { key: "standalone", label: "温热接力 + 箭头" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

const RAIL_ITEMS: NavRailItem[] = [
  { id: "home", label: "Home", icon: <Home />, shortcut: "1" },
  { id: "inbox", label: "Inbox", icon: <Inbox />, shortcut: "2", badge: 3 },
  { id: "projects", label: "Projects", icon: <FolderKanban />, shortcut: "3" },
  {
    id: "analytics",
    label: "Analytics & Reports",
    icon: <BarChart3 />,
    shortcut: "4",
  },
  { id: "settings", label: "Settings", icon: <Settings />, shortcut: "5" },
];

export default function UiPolishTooltipGlideDemo() {
  const [variant, setVariant] = useState<VariantKey>("rail-vertical");
  const [activeId, setActiveId] = useState("home");
  const [groupRoot, setGroupRoot] = useState<HTMLDivElement | null>(null);
  const [showArrow, setShowArrow] = useState(true);

  const currentItem =
    RAIL_ITEMS.find((i) => i.id === activeId) ?? RAIL_ITEMS[0];

  return (
    <div
      data-theme=""
      className="utg-root relative flex w-full flex-col gap-3"
    >
      <div className="flex justify-center">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      </div>

      <div className="relative flex min-h-[340px] w-full flex-col items-center justify-center rounded-2xl border border-(--ui-border-strong) bg-(--ui-canvas) p-6 text-(--ui-foreground)">
        {variant === "rail-vertical" && (
          <div className="flex w-full max-w-md items-stretch gap-5">
            <NavRail
              items={RAIL_ITEMS}
              value={activeId}
              onValueChange={setActiveId}
              className="h-[276px] shrink-0"
              footer={
                <NavRailTrigger label="Account & Workspace">
                  <button
                    type="button"
                    aria-label="Account & Workspace"
                    onClick={() => setActiveId("settings")}
                  >
                    <User className="size-4" />
                  </button>
                </NavRailTrigger>
              }
            />
            <div className="flex flex-1 flex-col justify-between rounded-xl border border-(--ui-border) bg-(--ui-surface) p-4">
              <div className="space-y-1.5">
                <span className="inline-block rounded-md bg-(--ui-border) px-2 py-0.5 text-[11px] font-medium text-(--ui-muted)">
                  Active view
                </span>
                <h4 className="text-base font-medium text-(--ui-foreground)">
                  {currentItem.label}
                </h4>
                <p className="text-xs leading-relaxed text-(--ui-muted)">
                  把鼠标停在左侧任意图标上等待提示出现，再上下滑过不同长度的图标（如
                  Home → Analytics &amp; Reports）：单气泡沿轨道平滑滑移并实时过渡宽度。
                </p>
              </div>
              <p className="text-[11px] text-(--ui-muted)">
                点击图标可同时体验底座胶囊指示器的弹性滑移
              </p>
            </div>
          </div>
        )}

        {variant === "rail-horizontal" && (
          <div className="flex w-full flex-col items-center justify-center gap-6 pt-12">
            <NavRail
              orientation="horizontal"
              items={RAIL_ITEMS}
              value={activeId}
              onValueChange={setActiveId}
            />
            <p className="max-w-sm text-center text-xs leading-relaxed text-(--ui-muted)">
              横向导航栏：共享 Tooltip 悬浮于图标上方，左右扫过时平滑水平滑移并自适应标签宽度。当前：
              <strong className="font-medium text-(--ui-foreground)">
                {" "}
                {currentItem.label}
              </strong>
            </p>
          </div>
        )}

        {variant === "toolbar-group" && (
          <div
            ref={setGroupRoot}
            className="flex flex-col items-center gap-4 pt-6"
          >
            <NavRailTooltipGroup root={groupRoot} orientation="horizontal">
              <div className="inline-flex items-center gap-1 rounded-xl border border-(--ui-border-strong) bg-(--ui-surface) p-1.5 shadow-xs">
                {[
                  { icon: <Search className="size-4" />, label: "Search", shortcut: "K" },
                  { icon: <Sparkles className="size-4" />, label: "Ask AI Assistant", shortcut: "J" },
                  { icon: <Layers className="size-4" />, label: "Layers", shortcut: "L" },
                  { icon: <Bookmark className="size-4" />, label: "Save to Bookmarks", shortcut: "D" },
                  { icon: <Share2 className="size-4" />, label: "Share", shortcut: "S" },
                ].map((btn) => (
                  <NavRailTrigger
                    key={btn.label}
                    label={btn.label}
                    shortcut={btn.shortcut}
                  >
                    <button
                      type="button"
                      aria-label={btn.label}
                      className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-(--ui-muted) transition-colors hover:bg-(--ui-border) hover:text-(--ui-foreground)"
                    >
                      {btn.icon}
                    </button>
                  </NavRailTrigger>
                ))}
              </div>
            </NavRailTooltipGroup>
            <p className="max-w-sm text-center text-xs text-(--ui-muted)">
              任意普通按钮组套上 <code>NavRailTooltipGroup</code> 即可复用同一套单弹层滑移变形能力。
            </p>
          </div>
        )}

        {variant === "standalone" && (
          <div className="flex flex-col items-center gap-5 pt-10">
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {[
                { label: "Notifications", kbd: "N", icon: <Bell className="size-4" /> },
                { label: "Quick Search", kbd: "⌘K", icon: <Search className="size-4" /> },
                { label: "Bookmark item", kbd: "⌘D", icon: <Bookmark className="size-4" /> },
                { label: "Share link", kbd: "⇧⌘C", icon: <Share2 className="size-4" /> },
              ].map((item) => (
                <Tooltip
                  key={item.label}
                  content={item.label}
                  kbd={item.kbd}
                  arrow={showArrow}
                  delay={260}
                >
                  <button
                    type="button"
                    aria-label={item.label}
                    className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-(--ui-border-strong) bg-(--ui-surface) px-3 text-xs font-medium text-(--ui-foreground) transition-colors hover:bg-(--ui-border)"
                  >
                    {item.icon}
                    <span>{item.label.split(" ")[0]}</span>
                  </button>
                </Tooltip>
              ))}
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-(--ui-muted)">
              <input
                type="checkbox"
                checked={showArrow}
                onChange={(e) => setShowArrow(e.target.checked)}
                className="accent-current"
              />
              显示指向箭头（arrow）
            </label>
            <p className="max-w-sm text-center text-xs text-(--ui-muted)">
              无需 Provider：独立 Tooltip 在 300ms 温热窗口内切换时自动从上一个气泡位置弹性接力滑移。
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
