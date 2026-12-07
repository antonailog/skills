// 来源：https://solar-icons.dev/（https://github.com/saoudi-h/solar-icons） | 许可证：代码 MIT + 图标集 CC BY 4.0（480 Design）
// 移植说明：使用 @solar-icons/react@2.7.0 的 SolarProvider + useSolar() 与 /dynamic 动态组件，展示 16 枚常用图标的 6 种风格（Linear/Outline/Bold/Broken/LineDuotone/BoldDuotone）、16/20/24px 尺寸、线宽与双色主题调节及按钮/侧栏/输入框实装。
import { useEffect, useState, type ComponentType } from "react";
import { SolarProvider, useSolar } from "@solar-icons/react";
import {
  AddIcon,
  ArrowRightIcon,
  BellIcon,
  ChatRoundDotsIcon,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  DocumentTextIcon,
  HamburgerMenuIcon,
  HomeIcon,
  MagnifierIcon,
  Plane2Icon,
  SettingsIcon,
  TrashBinTrashIcon,
  UploadIcon,
  UserIcon,
} from "@solar-icons/react/dynamic";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";

type SolarWeight = "Linear" | "Outline" | "Bold" | "Broken" | "LineDuotone" | "BoldDuotone";
type SizeKey = "16" | "20" | "24";
type StrokeKey = "1.25" | "1.5" | "2";
type ToneKey = "current" | "indigo" | "emerald" | "amber";

type DynamicIconComponent = ComponentType<{
  weight?: SolarWeight;
  size?: number | string;
  color?: string;
  strokeWidth?: number | string;
  secondaryColor?: string;
  secondaryOpacity?: number;
  className?: string;
}>;

const WEIGHT_TABS: readonly { key: SolarWeight; label: string }[] = [
  { key: "Linear", label: "Linear" },
  { key: "Outline", label: "Outline" },
  { key: "Bold", label: "Bold" },
  { key: "Broken", label: "Broken" },
  { key: "LineDuotone", label: "Line Duo" },
  { key: "BoldDuotone", label: "Bold Duo" },
];

const SIZE_TABS: readonly { key: SizeKey; label: string }[] = [
  { key: "16", label: "16px" },
  { key: "20", label: "20px" },
  { key: "24", label: "24px" },
];

const STROKE_OPTIONS: readonly { key: StrokeKey; label: string }[] = [
  { key: "1.25", label: "1.25" },
  { key: "1.5", label: "1.5" },
  { key: "2", label: "2.0" },
];

const TONES: readonly {
  key: ToneKey;
  label: string;
  swatch: string;
  className: string;
  secondaryColor?: string;
}[] = [
  { key: "current", label: "中性", swatch: "bg-foreground", className: "text-foreground" },
  {
    key: "indigo",
    label: "靛蓝",
    swatch: "bg-indigo-500",
    className: "text-indigo-600 dark:text-indigo-400",
    secondaryColor: "#818cf8",
  },
  {
    key: "emerald",
    label: "翡翠",
    swatch: "bg-emerald-500",
    className: "text-emerald-600 dark:text-emerald-400",
    secondaryColor: "#34d399",
  },
  {
    key: "amber",
    label: "琥珀",
    swatch: "bg-amber-500",
    className: "text-amber-600 dark:text-amber-400",
    secondaryColor: "#fbbf24",
  },
];

interface SolarItem {
  id: string;
  label: string;
  name: string;
  Icon: DynamicIconComponent;
}

const ICONS: SolarItem[] = [
  { id: "search", label: "搜索", name: "MagnifierIcon", Icon: MagnifierIcon },
  { id: "settings", label: "设置", name: "SettingsIcon", Icon: SettingsIcon },
  { id: "user", label: "用户", name: "UserIcon", Icon: UserIcon },
  { id: "notification", label: "通知", name: "BellIcon", Icon: BellIcon },
  { id: "upload", label: "上传", name: "UploadIcon", Icon: UploadIcon },
  { id: "delete", label: "删除", name: "TrashBinTrashIcon", Icon: TrashBinTrashIcon },
  { id: "chat", label: "对话", name: "ChatRoundDotsIcon", Icon: ChatRoundDotsIcon },
  { id: "send", label: "发送", name: "Plane2Icon", Icon: Plane2Icon },
  { id: "copy", label: "复制", name: "CopyIcon", Icon: CopyIcon },
  { id: "check", label: "勾", name: "CheckIcon", Icon: CheckIcon },
  { id: "close", label: "叉", name: "CloseIcon", Icon: CloseIcon },
  { id: "arrow", label: "箭头", name: "ArrowRightIcon", Icon: ArrowRightIcon },
  { id: "plus", label: "加号", name: "AddIcon", Icon: AddIcon },
  { id: "menu", label: "菜单", name: "HamburgerMenuIcon", Icon: HamburgerMenuIcon },
  { id: "home", label: "主页", name: "HomeIcon", Icon: HomeIcon },
  { id: "file", label: "文件", name: "DocumentTextIcon", Icon: DocumentTextIcon },
];

const NAV_ITEMS = [
  { key: "home", label: "主页概览", Icon: HomeIcon },
  { key: "chat", label: "协作对话", Icon: ChatRoundDotsIcon, badge: "6" },
  { key: "file", label: "设计文档", Icon: DocumentTextIcon },
  { key: "notification", label: "动态通知", Icon: BellIcon, badge: "3" },
  { key: "settings", label: "工作区设置", Icon: SettingsIcon },
] as const;

function SolarIconsDemoInner() {
  const solar = useSolar();
  const [weight, setWeight] = useState<SolarWeight>("BoldDuotone");
  const [sizeKey, setSizeKey] = useState<SizeKey>("24");
  const [strokeKey, setStrokeKey] = useState<StrokeKey>("1.5");
  const [toneKey, setToneKey] = useState<ToneKey>("indigo");
  const [selectedId, setSelectedId] = useState<string>("chat");
  const [activeNav, setActiveNav] = useState<string>("chat");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const size = Number(sizeKey);
  const strokeWidth = Number(strokeKey);
  const tone = TONES.find((t) => t.key === toneKey) ?? TONES[0];
  const activeMeta = ICONS.find((item) => item.id === selectedId) ?? ICONS[0];
  const supportsStroke = weight === "Linear" || weight === "Broken" || weight === "LineDuotone";

  useEffect(() => {
    solar.setSize(size);
  }, [size, solar]);

  useEffect(() => {
    solar.setStrokeWidth(strokeWidth);
  }, [strokeWidth, solar]);

  useEffect(() => {
    solar.setSecondaryColor(tone.secondaryColor ?? "currentColor");
    solar.setSecondaryOpacity(tone.secondaryColor ? 0.42 : 0.35);
  }, [tone, solar]);

  const handleCopy = () => {
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="mx-auto w-full max-w-[600px] space-y-4 text-foreground">
      {/* 顶部控制栏：6 风格 + 尺寸 + 线宽 + 双色色相 */}
      <div className="space-y-2.5 rounded-xl border border-border bg-card p-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-muted-foreground">风格</span>
          <VariantTabs items={WEIGHT_TABS} value={weight} onChange={setWeight} ariaLabel="Solar 风格" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <VariantTabs items={SIZE_TABS} value={sizeKey} onChange={setSizeKey} ariaLabel="Solar 尺寸" />
            <div
              className={cn(
                "inline-flex items-center gap-1 rounded-lg border border-border bg-muted/50 px-1.5 py-1 transition-opacity",
                !supportsStroke && "opacity-45",
              )}
              title="线宽仅作用于 Linear / Broken / LineDuotone"
            >
              <span className="text-[10px] text-muted-foreground">线宽</span>
              {STROKE_OPTIONS.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setStrokeKey(s.key)}
                  className={cn(
                    "cursor-pointer rounded px-1.5 py-0.5 font-mono text-[10px] transition-colors",
                    strokeKey === s.key
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5" role="group" aria-label="双色演示色相">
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
          <span>SolarProvider 全局双色与线宽 · 含独有 Broken 断线</span>
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
            {`<${activeMeta.name} weight="${weight}" />`}
          </code>
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {ICONS.map((item) => {
            const isSelected = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border px-1.5 py-2.5 transition-all",
                  isSelected
                    ? "border-foreground/40 bg-accent shadow-xs"
                    : "border-transparent bg-muted/45 hover:border-border hover:bg-muted/80",
                )}
              >
                <span className={cn("flex h-7 w-7 items-center justify-center", tone.className)}>
                  <item.Icon weight={weight} />
                </span>
                <span className="text-[11px] leading-none text-muted-foreground">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 真实界面实装：侧栏 + 输入框 + 按钮 + 6 风格横向对照 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[195px_1fr]">
        <div className="rounded-xl border border-border bg-card p-2.5 shadow-xs">
          <div className="mb-2 flex items-center justify-between px-2 py-1">
            <span className="flex items-center gap-1.5 text-xs font-semibold">
              <HamburgerMenuIcon weight={weight} size={16} />
              <span>Solar UI</span>
            </span>
            <UserIcon weight={weight} size={16} className={tone.className} />
          </div>
          <nav className="space-y-0.5" aria-label="Solar 侧栏示例">
            {NAV_ITEMS.map((item) => {
              const active = activeNav === item.key;
              const navWeight: SolarWeight = active
                ? weight === "LineDuotone" || weight === "BoldDuotone"
                  ? "BoldDuotone"
                  : "Bold"
                : weight === "Bold" || weight === "BoldDuotone"
                  ? "Broken"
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
                    <item.Icon weight={navWeight} size={16} className={active ? tone.className : undefined} />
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

        <div className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-3.5 shadow-xs">
          <div className="space-y-2">
            <div className="text-[11px] font-medium text-muted-foreground">输入框与控件实装（联动全局 SolarProvider）</div>
            <div className="relative flex items-center">
              <MagnifierIcon
                weight={weight}
                size={16}
                className="pointer-events-none absolute left-2.5 text-muted-foreground"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索 1,596 × 6 风格图标..."
                aria-label="Solar 搜索示例"
                className="h-9 w-full rounded-lg border border-input bg-background pl-8 pr-8 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-ring"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="清空"
                  className="absolute right-2 flex size-5 cursor-pointer items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <CloseIcon weight={weight} size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90"
            >
              <Plane2Icon weight={weight} size={15} />
              <span>发送</span>
            </button>
            <button
              type="button"
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-secondary px-2.5 text-xs font-medium text-secondary-foreground hover:bg-accent"
            >
              <UploadIcon weight={weight} size={15} />
              <span>上传</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted"
            >
              {copied ? <CheckIcon weight={weight} size={15} /> : <CopyIcon weight={weight} size={15} />}
              <span>{copied ? "已复制" : "复制"}</span>
            </button>
            <button
              type="button"
              aria-label="新建"
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-foreground hover:bg-muted"
            >
              <AddIcon weight={weight} size={16} />
            </button>
            <button
              type="button"
              aria-label="删除"
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/15"
            >
              <TrashBinTrashIcon weight={weight} size={15} />
            </button>
          </div>

          {/* 同图标 6 风格横向速览条 */}
          <div className="flex items-center justify-between rounded-lg border border-border/80 bg-muted/40 px-2 py-1.5">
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
            <ArrowRightIcon weight={weight} size={13} className="hidden text-muted-foreground sm:block" />
          </div>
        </div>
      </div>

      <p className="text-right text-[10px] text-muted-foreground">
        Icons by 480 Design (CC BY 4.0) · React wrapper by saoudi-h (MIT)
      </p>
    </div>
  );
}

export default function SolarIconsDemo() {
  return (
    <SolarProvider size={24} strokeWidth={1.5} secondaryColor="#818cf8" secondaryOpacity={0.42}>
      <SolarIconsDemoInner />
    </SolarProvider>
  );
}
