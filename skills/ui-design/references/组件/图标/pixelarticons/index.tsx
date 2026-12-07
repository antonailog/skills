// 来源：https://pixelarticons.com/ （https://github.com/halfmage/pixelarticons） | 许可证：MIT（免费 1,036 枚）
// 样张卡：展示 16 枚 24×24 严格像素网格图标，支持 Regular / Sharp 变体与 16/20/24px 尺寸切换，及终端风按钮/侧栏/输入框实装
import { useState, type ComponentType, type SVGProps } from "react";
import {
  ArrowRight,
  Bell,
  BellSharp,
  Check,
  Close,
  Copy,
  CopySharp,
  File,
  FileSharp,
  Gear,
  GearSolid,
  Home,
  HomeSharp,
  Menu,
  Message,
  MessageSharp,
  Plus,
  Search,
  Send,
  Trash,
  TrashSharp,
  Upload,
  UploadSharp,
  User,
  UserSharp,
} from "pixelarticons/react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";

type VariantKey = "regular" | "sharp";
type SizeKey = "16" | "20" | "24";

const VARIANT_TABS = [
  { key: "regular", label: "Regular 常规" },
  { key: "sharp", label: "Sharp 锐角变体" },
] as const;

const SIZE_TABS = [
  { key: "16", label: "16px" },
  { key: "20", label: "20px" },
  { key: "24", label: "24px 原生网格" },
] as const;

type PixelIcon = ComponentType<SVGProps<SVGSVGElement>>;

interface PixelItem {
  id: string;
  label: string;
  name: string;
  altName?: string;
  Regular: PixelIcon;
  Alt?: PixelIcon;
}

const ICONS: PixelItem[] = [
  { id: "search", label: "搜索", name: "Search", Regular: Search },
  { id: "settings", label: "设置", name: "Gear", altName: "GearSolid", Regular: Gear, Alt: GearSolid },
  { id: "user", label: "用户", name: "User", altName: "UserSharp", Regular: User, Alt: UserSharp },
  { id: "notification", label: "通知", name: "Bell", altName: "BellSharp", Regular: Bell, Alt: BellSharp },
  { id: "upload", label: "上传", name: "Upload", altName: "UploadSharp", Regular: Upload, Alt: UploadSharp },
  { id: "delete", label: "删除", name: "Trash", altName: "TrashSharp", Regular: Trash, Alt: TrashSharp },
  { id: "chat", label: "对话", name: "Message", altName: "MessageSharp", Regular: Message, Alt: MessageSharp },
  { id: "send", label: "发送", name: "Send", Regular: Send },
  { id: "copy", label: "复制", name: "Copy", altName: "CopySharp", Regular: Copy, Alt: CopySharp },
  { id: "check", label: "勾", name: "Check", Regular: Check },
  { id: "close", label: "叉", name: "Close", Regular: Close },
  { id: "arrow", label: "箭头", name: "ArrowRight", Regular: ArrowRight },
  { id: "plus", label: "加号", name: "Plus", Regular: Plus },
  { id: "menu", label: "菜单", name: "Menu", Regular: Menu },
  { id: "home", label: "主页", name: "Home", altName: "HomeSharp", Regular: Home, Alt: HomeSharp },
  { id: "file", label: "文件", name: "File", altName: "FileSharp", Regular: File, Alt: FileSharp },
];

const NAV_ITEMS = [
  { key: "home", label: "HOME", Regular: Home, Sharp: HomeSharp },
  { key: "chat", label: "CHAT", Regular: Message, Sharp: MessageSharp, badge: "4" },
  { key: "file", label: "FILES", Regular: File, Sharp: FileSharp },
  { key: "notification", label: "ALERTS", Regular: Bell, Sharp: BellSharp, badge: "1" },
  { key: "settings", label: "CONFIG", Regular: Gear, Sharp: GearSolid },
] as const;

export default function PixelarticonsDemo() {
  const [variantKey, setVariantKey] = useState<VariantKey>("regular");
  const [sizeKey, setSizeKey] = useState<SizeKey>("24");
  const [selectedIcon, setSelectedIcon] = useState<string>("chat");
  const [activeNav, setActiveNav] = useState<string>("chat");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const size = Number(sizeKey);
  const activeMeta = ICONS.find((item) => item.id === selectedIcon) ?? ICONS[0];
  const activeName =
    variantKey === "sharp" && activeMeta.altName ? activeMeta.altName : activeMeta.name;

  const handleCopy = () => {
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="mx-auto w-full max-w-[600px] space-y-4 text-foreground">
      {/* 顶部控制栏 */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border-2 border-border bg-card p-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] font-medium text-muted-foreground">STYLE</span>
          <VariantTabs items={VARIANT_TABS} value={variantKey} onChange={setVariantKey} ariaLabel="Pixelarticons 变体" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <VariantTabs items={SIZE_TABS} value={sizeKey} onChange={setSizeKey} ariaLabel="Pixelarticons 尺寸" />
        </div>
      </div>

      {/* 16 枚常用图标并排陈列 */}
      <div className="rounded-lg border-2 border-border bg-card p-3.5">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-1 text-[11px] text-muted-foreground">
          <span>24×24 零抗锯齿像素网格（方块标记含 Sharp/Solid 变体）</span>
          <code className="bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
            {activeName}
          </code>
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {ICONS.map((item) => {
            const isSelected = item.id === selectedIcon;
            const IconComp = variantKey === "sharp" && item.Alt ? item.Alt : item.Regular;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedIcon(item.id)}
                className={cn(
                  "relative flex cursor-pointer flex-col items-center justify-center gap-1.5 border-2 px-1.5 py-2.5 transition-colors",
                  isSelected
                    ? "border-foreground bg-accent text-foreground"
                    : "border-transparent bg-muted/50 text-foreground/90 hover:border-border hover:bg-muted",
                )}
              >
                {item.Alt && (
                  <span
                    title={`含 ${item.altName} 变体`}
                    className={cn(
                      "absolute top-1.5 right-1.5 size-1.5",
                      variantKey === "sharp" ? "bg-foreground" : "bg-muted-foreground/40",
                    )}
                  />
                )}
                <span className="flex h-7 w-7 items-center justify-center">
                  <IconComp width={size} height={size} />
                </span>
                <span className="font-mono text-[11px] leading-none text-muted-foreground">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 真实界面实装：复古极客终端风侧栏 + 输入框 + 按钮 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[185px_1fr]">
        <div className="rounded-lg border-2 border-border bg-card p-2.5">
          <div className="mb-2 flex items-center justify-between border-b border-dashed border-border px-1.5 pb-1.5 font-mono text-[11px] font-bold">
            <span className="flex items-center gap-1.5">
              <Menu width={16} height={16} />
              <span>PIXEL_OS</span>
            </span>
            <User width={16} height={16} className="text-muted-foreground" />
          </div>
          <nav className="space-y-1" aria-label="Pixelarticons 侧栏示例">
            {NAV_ITEMS.map((item) => {
              const active = activeNav === item.key;
              const IconComp = variantKey === "sharp" ? item.Sharp : item.Regular;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveNav(item.key)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between px-2 py-1.5 font-mono text-xs transition-colors",
                    active
                      ? "bg-foreground text-background font-bold"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <span className="flex items-center gap-2">
                    <IconComp width={16} height={16} />
                    <span>{item.label}</span>
                  </span>
                  {"badge" in item && item.badge && (
                    <span
                      className={cn(
                        "px-1 text-[10px] leading-4 tabular-nums",
                        active ? "bg-background text-foreground" : "bg-muted text-muted-foreground",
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

        <div className="flex flex-col justify-between gap-3 rounded-lg border-2 border-border bg-card p-3.5">
          <div className="space-y-2">
            <div className="font-mono text-[11px] text-muted-foreground">&gt; 终端工具栏与按钮实装</div>
            <div className="relative flex items-center">
              <Search width={16} height={16} className="pointer-events-none absolute left-2.5 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="SEARCH COMMANDS..."
                aria-label="像素搜索示例"
                className="h-9 w-full border-2 border-input bg-background pl-8 pr-8 font-mono text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-foreground"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="清空"
                  className="absolute right-2 flex size-5 cursor-pointer items-center justify-center text-muted-foreground hover:text-foreground"
                >
                  <Close width={16} height={16} />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              className="inline-flex h-8 cursor-pointer items-center gap-1 border-2 border-foreground bg-foreground px-2.5 font-mono text-xs font-bold text-background transition-opacity hover:opacity-90"
            >
              <Send width={16} height={16} />
              <span>SEND</span>
            </button>
            <button
              type="button"
              className="inline-flex h-8 cursor-pointer items-center gap-1 border-2 border-border bg-secondary px-2 font-mono text-xs font-medium text-secondary-foreground hover:border-foreground"
            >
              {variantKey === "sharp" ? <UploadSharp width={16} height={16} /> : <Upload width={16} height={16} />}
              <span>UPLOAD</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-8 cursor-pointer items-center gap-1 border-2 border-border bg-background px-2 font-mono text-xs font-medium text-foreground hover:border-foreground"
            >
              {copied ? (
                <Check width={16} height={16} />
              ) : variantKey === "sharp" ? (
                <CopySharp width={16} height={16} />
              ) : (
                <Copy width={16} height={16} />
              )}
              <span>{copied ? "OK" : "COPY"}</span>
            </button>
            <button
              type="button"
              aria-label="新建"
              className="inline-flex size-8 cursor-pointer items-center justify-center border-2 border-border bg-background text-foreground hover:border-foreground"
            >
              <Plus width={16} height={16} />
            </button>
            <button
              type="button"
              aria-label="删除"
              className="inline-flex size-8 cursor-pointer items-center justify-center border-2 border-destructive/50 bg-destructive/10 text-destructive hover:bg-destructive/15"
            >
              {variantKey === "sharp" ? <TrashSharp width={16} height={16} /> : <Trash width={16} height={16} />}
            </button>
          </div>

          <div className="flex items-center justify-between border-t border-dashed border-border pt-2 font-mono text-[11px] text-muted-foreground">
            <span>GRID: {size}x{size}px · {variantKey.toUpperCase()}</span>
            <span className="inline-flex items-center gap-1 text-foreground">
              <span>NEXT</span>
              <ArrowRight width={14} height={14} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
