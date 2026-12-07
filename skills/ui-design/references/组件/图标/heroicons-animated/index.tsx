// 来源：https://heroicons-animated.com/（https://github.com/Aniket-508/heroicons-animated） | 许可证：MIT
// 移植说明：完整保留原作 8 枚 1.5px 圆润 Heroicons 动效图标源码（magnifying-glass/home/bell/cog-6-tooth/check/sun/sparkles/clipboard），提供 16/20/24px 尺寸切换、波浪重放、悬停/点击触发，以及与静态 @heroicons/react/24/outline 混排的侧栏/输入框/按钮实装。
import {
  useRef,
  useState,
  type ComponentType,
  type ForwardRefExoticComponent,
  type RefAttributes,
} from "react";
import {
  ArrowRightIcon,
  ArrowUpTrayIcon,
  Bars3Icon,
  ChatBubbleLeftRightIcon,
  DocumentTextIcon,
  PaperAirplaneIcon,
  PlusIcon,
  TrashIcon,
  UserIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { BellIcon } from "./icons/bell";
import { CheckIcon } from "./icons/check";
import { ClipboardIcon } from "./icons/clipboard";
import { Cog6ToothIcon } from "./icons/cog-6-tooth";
import { HomeIcon } from "./icons/home";
import { MagnifyingGlassIcon } from "./icons/magnifying-glass";
import { SparklesIcon } from "./icons/sparkles";
import { SunIcon } from "./icons/sun";

interface AnimatedHandle {
  startAnimation: () => void;
  stopAnimation: () => void;
}

type AnimatedIconComp = ForwardRefExoticComponent<
  { size?: number; className?: string } & RefAttributes<AnimatedHandle>
>;

type SizeKey = "16" | "20" | "24";

const SIZE_TABS: readonly { key: SizeKey; label: string }[] = [
  { key: "16", label: "16px" },
  { key: "20", label: "20px" },
  { key: "24", label: "24px" },
];

interface AnimatedEntry {
  id: string;
  label: string;
  name: string;
  motionNote: string;
  Icon: AnimatedIconComp;
}

const ANIMATED_ICONS: AnimatedEntry[] = [
  { id: "search", label: "搜索", name: "MagnifyingGlassIcon", motionNote: "镜面轻移扫视", Icon: MagnifyingGlassIcon },
  { id: "home", label: "主页", name: "HomeIcon", motionNote: "轻盈弹性抬起", Icon: HomeIcon },
  { id: "bell", label: "通知", name: "BellIcon", motionNote: "铃铛摆动", Icon: BellIcon },
  { id: "settings", label: "设置", name: "Cog6ToothIcon", motionNote: "六齿弹簧旋转", Icon: Cog6ToothIcon },
  { id: "check", label: "勾", name: "CheckIcon", motionNote: "路径描边缩放", Icon: CheckIcon },
  { id: "clipboard", label: "复制", name: "ClipboardIcon", motionNote: "夹板压弹微动", Icon: ClipboardIcon },
  { id: "sun", label: "光照", name: "SunIcon", motionNote: "八向射线渐显", Icon: SunIcon },
  { id: "sparkles", label: "AI", name: "SparklesIcon", motionNote: "三星错峰闪烁", Icon: SparklesIcon },
];

const STATIC_PAIR: readonly { label: string; Icon: ComponentType<{ className?: string }> }[] = [
  { label: "用户", Icon: UserIcon },
  { label: "上传", Icon: ArrowUpTrayIcon },
  { label: "删除", Icon: TrashIcon },
  { label: "对话", Icon: ChatBubbleLeftRightIcon },
  { label: "发送", Icon: PaperAirplaneIcon },
  { label: "叉", Icon: XMarkIcon },
  { label: "箭头", Icon: ArrowRightIcon },
  { label: "加号", Icon: PlusIcon },
];

export default function HeroiconsAnimatedDemo() {
  const [sizeKey, setSizeKey] = useState<SizeKey>("24");
  const [selectedId, setSelectedId] = useState<string>("sparkles");
  const [activeNav, setActiveNav] = useState<string>("home");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [playingAll, setPlayingAll] = useState(false);

  const gridRefs = useRef<Record<string, AnimatedHandle | null>>({});
  const navHomeRef = useRef<AnimatedHandle | null>(null);
  const navBellRef = useRef<AnimatedHandle | null>(null);
  const navSparklesRef = useRef<AnimatedHandle | null>(null);
  const navCogRef = useRef<AnimatedHandle | null>(null);
  const inputSearchRef = useRef<AnimatedHandle | null>(null);
  const btnClipRef = useRef<AnimatedHandle | null>(null);
  const btnCheckRef = useRef<AnimatedHandle | null>(null);
  const btnSparklesRef = useRef<AnimatedHandle | null>(null);
  const btnSunRef = useRef<AnimatedHandle | null>(null);

  const size = Number(sizeKey);
  const activeEntry = ANIMATED_ICONS.find((i) => i.id === selectedId) ?? ANIMATED_ICONS[0];

  const handlePlayAll = () => {
    setPlayingAll(true);
    ANIMATED_ICONS.forEach((item, index) => {
      window.setTimeout(() => {
        gridRefs.current[item.id]?.startAnimation();
      }, index * 90);
      window.setTimeout(() => {
        gridRefs.current[item.id]?.stopAnimation();
      }, index * 90 + 1000);
    });
    window.setTimeout(() => setPlayingAll(false), ANIMATED_ICONS.length * 90 + 1050);
  };

  const handleCopyClick = () => {
    setCopied(true);
    window.setTimeout(() => {
      btnCheckRef.current?.startAnimation();
    }, 20);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const navItems = [
    { key: "home", label: "主页概览", Icon: HomeIcon, ref: navHomeRef },
    { key: "bell", label: "通知消息", Icon: BellIcon, ref: navBellRef, badge: "2" },
    { key: "sparkles", label: "智能推荐", Icon: SparklesIcon, ref: navSparklesRef },
    { key: "settings", label: "偏好设置", Icon: Cog6ToothIcon, ref: navCogRef },
  ] as const;

  return (
    <div className="mx-auto w-full max-w-[600px] space-y-4 text-foreground">
      {/* 顶部控制栏：尺寸 + 全部重放 */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-3 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium text-muted-foreground">尺寸</span>
          <VariantTabs items={SIZE_TABS} value={sizeKey} onChange={setSizeKey} ariaLabel="heroicons-animated 尺寸" />
        </div>
        <button
          type="button"
          onClick={handlePlayAll}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90"
        >
          <span>{playingAll ? "播放中..." : "全部重放"}</span>
        </button>
      </div>

      {/* 8 枚原作 Heroicons 动效图标网格 */}
      <div className="rounded-xl border border-border bg-card p-3.5 shadow-xs">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-1 text-[11px] text-muted-foreground">
          <span>1.5px 圆润 Heroicons 轮廓 · 悬停或点击触发</span>
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
            {`<${activeEntry.name} size={${size}} />`}
          </code>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {ANIMATED_ICONS.map((item) => {
            const isSelected = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  gridRefs.current[item.id]?.stopAnimation();
                  window.setTimeout(() => gridRefs.current[item.id]?.startAnimation(), 20);
                }}
                onMouseEnter={() => gridRefs.current[item.id]?.startAnimation()}
                onMouseLeave={() => gridRefs.current[item.id]?.stopAnimation()}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-3 transition-colors",
                  isSelected
                    ? "border-foreground/40 bg-accent shadow-xs"
                    : "border-transparent bg-muted/45 hover:border-border hover:bg-muted/80",
                )}
              >
                <span className="flex h-8 w-8 items-center justify-center text-foreground">
                  <item.Icon
                    ref={(el) => {
                      gridRefs.current[item.id] = el;
                    }}
                    size={size}
                  />
                </span>
                <span className="text-xs font-medium leading-none text-foreground">{item.label}</span>
                <span className="text-[10px] leading-none text-muted-foreground">{item.motionNote}</span>
              </button>
            );
          })}
        </div>

        {/* 与静态 Heroicons 24/outline 零割裂配对参考 */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/75 bg-muted/35 px-2.5 py-1.5">
          <span className="text-[10px] text-muted-foreground">静态 Heroicons 24/outline 补齐（同 1.5px 线宽）</span>
          <div className="flex items-center gap-2.5 text-muted-foreground">
            {STATIC_PAIR.map(({ label, Icon }) => (
              <span key={label} title={label} className="inline-flex items-center">
                <Icon className="size-4" />
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 真实界面实装 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[195px_1fr]">
        <div className="rounded-xl border border-border bg-card p-2.5 shadow-xs">
          <div className="mb-2 flex items-center justify-between px-2 py-1">
            <span className="flex items-center gap-1.5 text-xs font-semibold">
              <Bars3Icon className="size-4" />
              <span>Heroicons 导航</span>
            </span>
            <DocumentTextIcon className="size-4 text-muted-foreground" />
          </div>
          <nav className="space-y-0.5" aria-label="heroicons-animated 侧栏示例">
            {navItems.map((item) => {
              const active = activeNav === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setActiveNav(item.key);
                    item.ref.current?.startAnimation();
                  }}
                  onMouseEnter={() => item.ref.current?.startAnimation()}
                  onMouseLeave={() => item.ref.current?.stopAnimation()}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors",
                    active
                      ? "bg-accent font-semibold text-foreground"
                      : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                  )}
                >
                  <span className="flex items-center gap-2">
                    <item.Icon ref={item.ref} size={16} />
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
            <div className="text-[11px] font-medium text-muted-foreground">输入框与按钮实装（父容器悬停联动）</div>
            <div
              className="relative flex items-center"
              onMouseEnter={() => inputSearchRef.current?.startAnimation()}
              onMouseLeave={() => inputSearchRef.current?.stopAnimation()}
            >
              <span className="pointer-events-none absolute left-2.5 text-muted-foreground">
                <MagnifyingGlassIcon ref={inputSearchRef} size={16} />
              </span>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => inputSearchRef.current?.startAnimation()}
                placeholder="搜索 316 枚 Heroicons 动效图标..."
                aria-label="heroicons-animated 搜索示例"
                className="h-9 w-full rounded-lg border border-input bg-background pl-8 pr-8 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-ring"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="清空"
                  className="absolute right-2 flex size-5 cursor-pointer items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <XMarkIcon className="size-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => btnSparklesRef.current?.startAnimation()}
              onMouseEnter={() => btnSparklesRef.current?.startAnimation()}
              onMouseLeave={() => btnSparklesRef.current?.stopAnimation()}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90"
            >
              <SparklesIcon ref={btnSparklesRef} size={15} />
              <span>智能润色</span>
            </button>
            <button
              type="button"
              onClick={handleCopyClick}
              onMouseEnter={() =>
                copied ? btnCheckRef.current?.startAnimation() : btnClipRef.current?.startAnimation()
              }
              onMouseLeave={() =>
                copied ? btnCheckRef.current?.stopAnimation() : btnClipRef.current?.stopAnimation()
              }
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted"
            >
              {copied ? <CheckIcon ref={btnCheckRef} size={15} /> : <ClipboardIcon ref={btnClipRef} size={15} />}
              <span>{copied ? "已复制" : "复制"}</span>
            </button>
            <button
              type="button"
              onClick={() => btnSunRef.current?.startAnimation()}
              onMouseEnter={() => btnSunRef.current?.startAnimation()}
              onMouseLeave={() => btnSunRef.current?.stopAnimation()}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-secondary px-2.5 text-xs font-medium text-secondary-foreground hover:bg-accent"
            >
              <SunIcon ref={btnSunRef} size={15} />
              <span>主题</span>
            </button>
          </div>

          <div className="rounded-lg border border-border/70 bg-muted/35 px-2.5 py-1.5 text-[11px] text-muted-foreground">
            克制顺滑的 Tailwind Labs 几何与动效语言，支持复制源码或安装 <code className="font-mono text-foreground">@heroicons-animated/react</code>
          </div>
        </div>
      </div>
    </div>
  );
}
