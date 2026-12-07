// 来源：https://lucide-animated.com/（https://github.com/pqoqubbw/icons） | 许可证：MIT
// 移植说明：完整保留原作 8 枚 motion/react 动效图标源码（search/home/bell/settings/check/sun/sparkles/copy），增加 16/20/24px 尺寸切换、全部波浪重放、悬停/点击触发，以及父按钮与侧栏通过 forwardRef startAnimation/stopAnimation 联动的界面实装演示。
import {
  useRef,
  useState,
  type ComponentType,
  type ForwardRefExoticComponent,
  type RefAttributes,
} from "react";
import {
  ArrowRight,
  FileText,
  Menu,
  MessageSquare,
  Plus,
  Send,
  Trash2,
  Upload,
  User,
  X,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { BellIcon } from "./icons/bell";
import { CheckIcon } from "./icons/check";
import { CopyIcon } from "./icons/copy";
import { HomeIcon } from "./icons/home";
import { SearchIcon } from "./icons/search";
import { SettingsIcon } from "./icons/settings";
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
  { id: "search", label: "搜索", name: "SearchIcon", motionNote: "放大镜扫视", Icon: SearchIcon },
  { id: "home", label: "主页", name: "HomeIcon", motionNote: "门框描边", Icon: HomeIcon },
  { id: "bell", label: "通知", name: "BellIcon", motionNote: "铃铛轻摇", Icon: BellIcon },
  { id: "settings", label: "设置", name: "SettingsIcon", motionNote: "齿轮弹簧旋", Icon: SettingsIcon },
  { id: "check", label: "勾", name: "CheckIcon", motionNote: "勾选描边", Icon: CheckIcon },
  { id: "copy", label: "复制", name: "CopyIcon", motionNote: "双层错位", Icon: CopyIcon },
  { id: "sun", label: "主题", name: "SunIcon", motionNote: "光芒逐束亮", Icon: SunIcon },
  { id: "sparkles", label: "AI", name: "SparklesIcon", motionNote: "星芒填色闪", Icon: SparklesIcon },
];

const STATIC_PAIR: readonly { label: string; Icon: ComponentType<{ size?: number }> }[] = [
  { label: "用户", Icon: User },
  { label: "上传", Icon: Upload },
  { label: "删除", Icon: Trash2 },
  { label: "对话", Icon: MessageSquare },
  { label: "发送", Icon: Send },
  { label: "叉", Icon: X },
  { label: "箭头", Icon: ArrowRight },
  { label: "加号", Icon: Plus },
];

export default function LucideAnimatedDemo() {
  const [sizeKey, setSizeKey] = useState<SizeKey>("24");
  const [selectedId, setSelectedId] = useState<string>("bell");
  const [activeNav, setActiveNav] = useState<string>("home");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [playingAll, setPlayingAll] = useState(false);

  const gridRefs = useRef<Record<string, AnimatedHandle | null>>({});
  const navHomeRef = useRef<AnimatedHandle | null>(null);
  const navBellRef = useRef<AnimatedHandle | null>(null);
  const navSparklesRef = useRef<AnimatedHandle | null>(null);
  const navSettingsRef = useRef<AnimatedHandle | null>(null);
  const inputSearchRef = useRef<AnimatedHandle | null>(null);
  const btnCopyRef = useRef<AnimatedHandle | null>(null);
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
      }, index * 90 + 950);
    });
    window.setTimeout(() => setPlayingAll(false), ANIMATED_ICONS.length * 90 + 1000);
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
    { key: "bell", label: "通知中心", Icon: BellIcon, ref: navBellRef, badge: "3" },
    { key: "sparkles", label: "AI 助手", Icon: SparklesIcon, ref: navSparklesRef },
    { key: "settings", label: "工作区设置", Icon: SettingsIcon, ref: navSettingsRef },
  ] as const;

  return (
    <div className="mx-auto w-full max-w-[600px] space-y-4 text-foreground">
      {/* 顶部控制栏：尺寸 + 全部重放 */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-3 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium text-muted-foreground">尺寸</span>
          <VariantTabs items={SIZE_TABS} value={sizeKey} onChange={setSizeKey} ariaLabel="lucide-animated 尺寸" />
        </div>
        <button
          type="button"
          onClick={handlePlayAll}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90"
        >
          <span>{playingAll ? "播放中..." : "全部重放"}</span>
        </button>
      </div>

      {/* 8 枚原作动效图标网格：悬停或点击触发 */}
      <div className="rounded-xl border border-border bg-card p-3.5 shadow-xs">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-1 text-[11px] text-muted-foreground">
          <span>悬停或点击卡片触发语义动效 · 2px Lucide 几何</span>
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
            {`<${activeEntry.name} size={${size}} ref={iconRef} />`}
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

        {/* 与静态 Lucide 同屏零割裂混排参考 */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/75 bg-muted/35 px-2.5 py-1.5">
          <span className="text-[10px] text-muted-foreground">静态 Lucide 补齐（像素 1:1 一致）</span>
          <div className="flex items-center gap-2.5 text-muted-foreground">
            {STATIC_PAIR.map(({ label, Icon }) => (
              <span key={label} title={label} className="inline-flex items-center">
                <Icon size={15} />
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 真实界面实装：父容器悬停 via forwardRef 驱动子动效图标 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[195px_1fr]">
        <div className="rounded-xl border border-border bg-card p-2.5 shadow-xs">
          <div className="mb-2 flex items-center justify-between px-2 py-1">
            <span className="flex items-center gap-1.5 text-xs font-semibold">
              <Menu size={15} />
              <span>父容器 ref 联动</span>
            </span>
            <FileText size={14} className="text-muted-foreground" />
          </div>
          <nav className="space-y-0.5" aria-label="lucide-animated 侧栏示例">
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
            <div className="text-[11px] font-medium text-muted-foreground">输入框与按钮实装（悬停整颗按钮联动图标）</div>
            <div
              className="relative flex items-center"
              onMouseEnter={() => inputSearchRef.current?.startAnimation()}
              onMouseLeave={() => inputSearchRef.current?.stopAnimation()}
            >
              <span className="pointer-events-none absolute left-2.5 text-muted-foreground">
                <SearchIcon ref={inputSearchRef} size={16} />
              </span>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => inputSearchRef.current?.startAnimation()}
                placeholder="悬停或聚焦触发放大镜扫视..."
                aria-label="lucide-animated 搜索示例"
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
              onClick={() => btnSparklesRef.current?.startAnimation()}
              onMouseEnter={() => btnSparklesRef.current?.startAnimation()}
              onMouseLeave={() => btnSparklesRef.current?.stopAnimation()}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90"
            >
              <SparklesIcon ref={btnSparklesRef} size={15} />
              <span>AI 生成</span>
            </button>
            <button
              type="button"
              onClick={handleCopyClick}
              onMouseEnter={() =>
                copied ? btnCheckRef.current?.startAnimation() : btnCopyRef.current?.startAnimation()
              }
              onMouseLeave={() =>
                copied ? btnCheckRef.current?.stopAnimation() : btnCopyRef.current?.stopAnimation()
              }
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted"
            >
              {copied ? <CheckIcon ref={btnCheckRef} size={15} /> : <CopyIcon ref={btnCopyRef} size={15} />}
              <span>{copied ? "已复制" : "复制代码"}</span>
            </button>
            <button
              type="button"
              onClick={() => btnSunRef.current?.startAnimation()}
              onMouseEnter={() => btnSunRef.current?.startAnimation()}
              onMouseLeave={() => btnSunRef.current?.stopAnimation()}
              aria-label="切换光照"
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-secondary px-2.5 text-xs font-medium text-secondary-foreground hover:bg-accent"
            >
              <SunIcon ref={btnSunRef} size={15} />
              <span>外观</span>
            </button>
          </div>

          <div className="rounded-lg border border-border/70 bg-muted/35 px-2.5 py-1.5 text-[11px] text-muted-foreground">
            每枚图标均暴露 <code className="font-mono text-foreground">startAnimation()</code> /{" "}
            <code className="font-mono text-foreground">stopAnimation()</code>，可直接绑定父按钮事件
          </div>
        </div>
      </div>
    </div>
  );
}
