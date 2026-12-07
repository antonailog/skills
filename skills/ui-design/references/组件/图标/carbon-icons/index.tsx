// 来源：https://carbondesignsystem.com/elements/icons/library/ （https://github.com/carbon-design-system/carbon） | 许可证：Apache-2.0
// 样张卡：展示 16 枚常用图标（IBM Carbon 锐利直角建筑感），支持 16/20/24/32 四档光学尺寸与 Outline/Filled 切换，及企业级侧栏/工具栏/输入框实装
import { useState } from "react";
import {
  Add,
  AddFilled,
  ArrowRight,
  Chat,
  Checkmark,
  CheckmarkFilled,
  Close,
  CloseFilled,
  Copy,
  Document,
  Home,
  Menu,
  Notification,
  NotificationFilled,
  Search,
  Send,
  SendFilled,
  Settings,
  TrashCan,
  Upload,
  User,
  UserFilled,
  type CarbonIconType,
} from "@carbon/icons-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";

type SizeKey = "16" | "20" | "24" | "32";
type StyleKey = "outline" | "filled";

const SIZE_TABS = [
  { key: "16", label: "16" },
  { key: "20", label: "20" },
  { key: "24", label: "24" },
  { key: "32", label: "32" },
] as const;

const STYLE_TABS = [
  { key: "outline", label: "单线 Outline" },
  { key: "filled", label: "含 Filled 实心" },
] as const;

interface CarbonItem {
  id: string;
  label: string;
  name: string;
  filledName?: string;
  Outline: CarbonIconType;
  Filled?: CarbonIconType;
}

const ICONS: CarbonItem[] = [
  { id: "search", label: "搜索", name: "Search", Outline: Search },
  { id: "settings", label: "设置", name: "Settings", Outline: Settings },
  { id: "user", label: "用户", name: "User", filledName: "UserFilled", Outline: User, Filled: UserFilled },
  { id: "notification", label: "通知", name: "Notification", filledName: "NotificationFilled", Outline: Notification, Filled: NotificationFilled },
  { id: "upload", label: "上传", name: "Upload", Outline: Upload },
  { id: "delete", label: "删除", name: "TrashCan", Outline: TrashCan },
  { id: "chat", label: "对话", name: "Chat", Outline: Chat },
  { id: "send", label: "发送", name: "Send", filledName: "SendFilled", Outline: Send, Filled: SendFilled },
  { id: "copy", label: "复制", name: "Copy", Outline: Copy },
  { id: "check", label: "勾", name: "Checkmark", filledName: "CheckmarkFilled", Outline: Checkmark, Filled: CheckmarkFilled },
  { id: "close", label: "叉", name: "Close", filledName: "CloseFilled", Outline: Close, Filled: CloseFilled },
  { id: "arrow", label: "箭头", name: "ArrowRight", Outline: ArrowRight },
  { id: "plus", label: "加号", name: "Add", filledName: "AddFilled", Outline: Add, Filled: AddFilled },
  { id: "menu", label: "菜单", name: "Menu", Outline: Menu },
  { id: "home", label: "主页", name: "Home", Outline: Home },
  { id: "file", label: "文件", name: "Document", Outline: Document },
];

const NAV_ITEMS = [
  { key: "home", label: "集群总览", Icon: Home },
  { key: "file", label: "审计报表", Icon: Document },
  { key: "chat", label: "运维工单", Icon: Chat, count: "14" },
  { key: "notification", label: "告警中心", Icon: Notification, Filled: NotificationFilled, count: "2" },
  { key: "settings", label: "权限配置", Icon: Settings },
] as const;

export default function CarbonIconsDemo() {
  const [sizeKey, setSizeKey] = useState<SizeKey>("20");
  const [styleKey, setStyleKey] = useState<StyleKey>("outline");
  const [selectedIcon, setSelectedIcon] = useState<string>("settings");
  const [activeNav, setActiveNav] = useState<string>("file");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const size = Number(sizeKey) as 16 | 20 | 24 | 32;
  const activeMeta = ICONS.find((item) => item.id === selectedIcon) ?? ICONS[0];
  const activeName = styleKey === "filled" && activeMeta.filledName ? activeMeta.filledName : activeMeta.name;

  const handleCopy = () => {
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="mx-auto w-full max-w-[600px] space-y-4 text-foreground">
      {/* 顶部控制栏：四档光学尺寸 + 风格 */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border border-border bg-card p-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-muted-foreground">光学尺寸</span>
          <VariantTabs items={SIZE_TABS} value={sizeKey} onChange={setSizeKey} ariaLabel="Carbon 尺寸" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <VariantTabs items={STYLE_TABS} value={styleKey} onChange={setStyleKey} ariaLabel="Carbon 风格" />
        </div>
      </div>

      {/* 16 枚常用图标并排陈列（Carbon 锐利直角容器） */}
      <div className="border border-border bg-card p-3.5 shadow-xs">
        <div className="mb-2.5 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>常用 16 枚基础图标 · 2px 匀称直角骨架</span>
          <code className="bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
            {`<${activeName} size={${size}} />`}
          </code>
        </div>
        <div className="grid grid-cols-4 gap-px bg-border sm:grid-cols-8">
          {ICONS.map((item) => {
            const isSelected = item.id === selectedIcon;
            const IconComp = styleKey === "filled" && item.Filled ? item.Filled : item.Outline;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedIcon(item.id)}
                className={cn(
                  "relative flex cursor-pointer flex-col items-center justify-center gap-1.5 px-1.5 py-2.5 transition-colors",
                  isSelected
                    ? "bg-accent text-foreground"
                    : "bg-card text-foreground/85 hover:bg-muted/70",
                )}
              >
                {item.Filled && (
                  <span
                    title="提供 Filled 变体"
                    className={cn(
                      "absolute top-1.5 right-1.5 size-1.5",
                      styleKey === "filled" ? "bg-blue-600 dark:bg-blue-400" : "bg-muted-foreground/35",
                    )}
                  />
                )}
                <span className="flex h-8 w-8 items-center justify-center">
                  <IconComp size={size} />
                </span>
                <span className="text-[11px] leading-none text-muted-foreground">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 真实界面实装：IBM Carbon 风格高密度企业侧栏 + 工具栏 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[190px_1fr]">
        {/* 企业侧栏 */}
        <div className="border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-3 py-2 text-xs font-semibold">
            <span className="flex items-center gap-2">
              <Menu size={16} />
              <span>Carbon Console</span>
            </span>
            <User size={16} className="text-muted-foreground" />
          </div>
          <nav className="py-1" aria-label="Carbon 侧栏示例">
            {NAV_ITEMS.map((item) => {
              const active = activeNav === item.key;
              const IconComp =
                active && "Filled" in item && item.Filled ? item.Filled : item.Icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveNav(item.key)}
                  className={cn(
                    "relative flex w-full cursor-pointer items-center justify-between px-3 py-2 text-xs transition-colors",
                    active
                      ? "bg-muted font-semibold text-foreground before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:bg-blue-600 dark:before:bg-blue-400"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  )}
                >
                  <span className="flex items-center gap-2">
                    <IconComp size={16} />
                    <span>{item.label}</span>
                  </span>
                  {"count" in item && item.count && (
                    <span className="bg-muted px-1.5 font-mono text-[10px] leading-4 text-muted-foreground">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* 右侧：Carbon 风格搜索栏 + 直角按钮 + 紧凑数据行 */}
        <div className="flex flex-col justify-between gap-3 border border-border bg-card p-3.5">
          <div className="space-y-2">
            <div className="text-[11px] font-medium text-muted-foreground">高密度表格工具栏与按钮实装</div>
            <div className="relative flex items-center">
              <Search size={16} className="pointer-events-none absolute left-2.5 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="筛选资源节点、报表或日志..."
                aria-label="Carbon 搜索示例"
                className="h-9 w-full border-b border-foreground/40 bg-muted/40 pl-8 pr-8 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-blue-600 dark:focus:border-blue-400"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="清空"
                  className="absolute right-2 flex size-5 cursor-pointer items-center justify-center text-muted-foreground hover:text-foreground"
                >
                  <Close size={16} />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              className="inline-flex h-8 cursor-pointer items-center gap-2 bg-blue-600 px-3 text-xs font-medium text-white transition-colors hover:bg-blue-700"
            >
              <span>下发指令</span>
              <Send size={16} />
            </button>
            <button
              type="button"
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 border border-border bg-secondary px-2.5 text-xs font-medium text-secondary-foreground hover:bg-accent"
            >
              <Upload size={16} />
              <span>导入</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted"
            >
              {copied ? <Checkmark size={16} /> : <Copy size={16} />}
              <span>{copied ? "已复制" : "复制"}</span>
            </button>
            <button
              type="button"
              aria-label="添加"
              className="inline-flex size-8 cursor-pointer items-center justify-center border border-border bg-background text-foreground hover:bg-muted"
            >
              <Add size={16} />
            </button>
            <button
              type="button"
              aria-label="删除"
              className="inline-flex size-8 cursor-pointer items-center justify-center border border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/15"
            >
              <TrashCan size={16} />
            </button>
          </div>

          <div className="flex items-center justify-between border-t border-border pt-2 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <CheckmarkFilled size={16} className="text-emerald-600 dark:text-emerald-400" />
              <span>节点集群同步正常</span>
            </span>
            <span className="inline-flex items-center gap-1 text-foreground">
              <span>详情</span>
              <ArrowRight size={16} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
