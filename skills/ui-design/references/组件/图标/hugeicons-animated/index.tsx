// 来源：https://hugeicons-animated.com/（https://github.com/enesgules/hugeicons-animated） | 许可证：MIT
// 移植说明：完整保留原作 use-icon-animation.ts 与 8 枚超椭圆 Hugeicons 动效图标源码（search-01/home-01/notification-03/settings-01/checkmark-circle-02/sun-03/sparkles/copy-01），仅将共享 hook 引用改为本目录相对路径；提供 16/20/24px 尺寸切换、全部重放、减弱动态效果（prefers-reduced-motion）降级开关及侧栏/输入框/按钮实装。
import {
  useRef,
  useState,
  type ForwardRefExoticComponent,
  type RefAttributes,
} from "react";
import { MotionConfig } from "motion/react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import type { AnimatedIconHandle } from "./use-icon-animation";
import { CheckmarkCircle02Icon } from "./icons/checkmark-circle-02";
import { Copy01Icon } from "./icons/copy-01";
import { Home01Icon } from "./icons/home-01";
import { Notification03Icon } from "./icons/notification-03";
import { Search01Icon } from "./icons/search-01";
import { Settings01Icon } from "./icons/settings-01";
import { SparklesIcon } from "./icons/sparkles";
import { Sun03Icon } from "./icons/sun-03";

type AnimatedIconComp = ForwardRefExoticComponent<
  { size?: number; className?: string } & RefAttributes<AnimatedIconHandle>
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
  loops?: boolean;
  Icon: AnimatedIconComp;
}

const ANIMATED_ICONS: AnimatedEntry[] = [
  { id: "search", label: "搜索", name: "Search01Icon", motionNote: "倾转伸缩扫视", Icon: Search01Icon },
  { id: "home", label: "主页", name: "Home01Icon", motionNote: "挤压轻跳+微笑", Icon: Home01Icon },
  { id: "bell", label: "通知", name: "Notification03Icon", motionNote: "阻尼钟摆+铃舌", Icon: Notification03Icon },
  { id: "settings", label: "设置", name: "Settings01Icon", motionNote: "外齿过冲180°", Icon: Settings01Icon },
  { id: "check", label: "确认", name: "CheckmarkCircle02Icon", motionNote: "擦除重写+抬笔", Icon: CheckmarkCircle02Icon },
  { id: "copy", label: "复制", name: "Copy01Icon", motionNote: "遮罩叠层复刻", Icon: Copy01Icon },
  { id: "sun", label: "光照", name: "Sun03Icon", motionNote: "日冕呼吸循环", loops: true, Icon: Sun03Icon },
  { id: "sparkles", label: "AI", name: "SparklesIcon", motionNote: "双星旋绽+微闪", Icon: SparklesIcon },
];

export default function HugeiconsAnimatedDemo() {
  const [sizeKey, setSizeKey] = useState<SizeKey>("24");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [selectedId, setSelectedId] = useState<string>("copy");
  const [activeNav, setActiveNav] = useState<string>("home");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [playingAll, setPlayingAll] = useState(false);

  const gridRefs = useRef<Record<string, AnimatedIconHandle | null>>({});
  const navHomeRef = useRef<AnimatedIconHandle | null>(null);
  const navBellRef = useRef<AnimatedIconHandle | null>(null);
  const navSparklesRef = useRef<AnimatedIconHandle | null>(null);
  const navSettingsRef = useRef<AnimatedIconHandle | null>(null);
  const inputSearchRef = useRef<AnimatedIconHandle | null>(null);
  const btnCopyRef = useRef<AnimatedIconHandle | null>(null);
  const btnCheckRef = useRef<AnimatedIconHandle | null>(null);
  const btnSparklesRef = useRef<AnimatedIconHandle | null>(null);
  const btnSunRef = useRef<AnimatedIconHandle | null>(null);

  const size = Number(sizeKey);
  const activeEntry = ANIMATED_ICONS.find((i) => i.id === selectedId) ?? ANIMATED_ICONS[0];

  const handlePlayAll = () => {
    setPlayingAll(true);
    ANIMATED_ICONS.forEach((item, index) => {
      window.setTimeout(() => {
        gridRefs.current[item.id]?.startAnimation();
      }, index * 100);
      if (item.loops) {
        window.setTimeout(() => {
          gridRefs.current[item.id]?.stopAnimation();
        }, index * 100 + 1300);
      }
    });
    window.setTimeout(() => setPlayingAll(false), ANIMATED_ICONS.length * 100 + 1350);
  };

  const handleCopyClick = () => {
    setCopied(true);
    window.setTimeout(() => {
      btnCheckRef.current?.startAnimation();
    }, 30);
    window.setTimeout(() => setCopied(false), 1700);
  };

  const navItems = [
    { key: "home", label: "工作台主页", Icon: Home01Icon, ref: navHomeRef },
    { key: "bell", label: "消息提醒", Icon: Notification03Icon, ref: navBellRef, badge: "4" },
    { key: "sparkles", label: "智能创作", Icon: SparklesIcon, ref: navSparklesRef },
    { key: "settings", label: "系统配置", Icon: Settings01Icon, ref: navSettingsRef },
  ] as const;

  return (
    <MotionConfig reducedMotion={reducedMotion ? "always" : "user"}>
      <div className="mx-auto w-full max-w-[600px] space-y-4 text-foreground">
        {/* 顶部控制栏：尺寸 + 无障碍降级模拟 + 全部重放 */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-3 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium text-muted-foreground">尺寸</span>
            <VariantTabs items={SIZE_TABS} value={sizeKey} onChange={setSizeKey} ariaLabel="hugeicons-animated 尺寸" />
            <button
              type="button"
              role="switch"
              aria-checked={reducedMotion}
              onClick={() => setReducedMotion((v) => !v)}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors",
                reducedMotion
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-muted/50 text-muted-foreground hover:text-foreground",
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  reducedMotion ? "bg-amber-400" : "bg-emerald-500",
                )}
              />
              <span>{reducedMotion ? "已降级静态" : "减弱动态"}</span>
            </button>
          </div>
          <button
            type="button"
            onClick={handlePlayAll}
            disabled={reducedMotion}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span>{playingAll ? "播放中..." : "全部重放"}</span>
          </button>
        </div>

        {/* 8 枚原作 Hugeicons 动效图标网格 */}
        <div className="rounded-xl border border-border bg-card p-3.5 shadow-xs">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-1 text-[11px] text-muted-foreground">
            <span>有限手势移出仍优雅播完当前节拍 · 内置 useReducedMotion</span>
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
                    gridRefs.current[item.id]?.startAnimation();
                  }}
                  onMouseEnter={() => gridRefs.current[item.id]?.startAnimation()}
                  onMouseLeave={() => gridRefs.current[item.id]?.stopAnimation()}
                  className={cn(
                    "relative flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-3 transition-colors",
                    isSelected
                      ? "border-foreground/40 bg-accent shadow-xs"
                      : "border-transparent bg-muted/45 hover:border-border hover:bg-muted/80",
                  )}
                >
                  <span
                    className={cn(
                      "absolute right-1.5 top-1.5 rounded px-1 py-0.5 text-[9px] leading-none",
                      item.loops
                        ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {item.loops ? "循环" : "单拍"}
                  </span>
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
        </div>

        {/* 真实界面实装 */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[195px_1fr]">
          <div className="rounded-xl border border-border bg-card p-2.5 shadow-xs">
            <div className="mb-2 flex items-center justify-between px-2 py-1">
              <span className="text-xs font-semibold">Hugeicons 侧栏</span>
              <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground">
                1.5px
              </span>
            </div>
            <nav className="space-y-0.5" aria-label="hugeicons-animated 侧栏示例">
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
              <div className="text-[11px] font-medium text-muted-foreground">输入框与按钮实装（快速滑过也不会中途卡断）</div>
              <div
                className="relative flex items-center"
                onMouseEnter={() => inputSearchRef.current?.startAnimation()}
              >
                <span className="pointer-events-none absolute left-2.5 text-muted-foreground">
                  <Search01Icon ref={inputSearchRef} size={16} />
                </span>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => inputSearchRef.current?.startAnimation()}
                  placeholder="快速划过体验完整节拍收尾..."
                  aria-label="hugeicons-animated 搜索示例"
                  className="h-9 w-full rounded-lg border border-input bg-background pl-8 pr-3 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-ring"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => btnSparklesRef.current?.startAnimation()}
                onMouseEnter={() => btnSparklesRef.current?.startAnimation()}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90"
              >
                <SparklesIcon ref={btnSparklesRef} size={15} />
                <span>生成方案</span>
              </button>
              <button
                type="button"
                onClick={handleCopyClick}
                onMouseEnter={() =>
                  copied ? btnCheckRef.current?.startAnimation() : btnCopyRef.current?.startAnimation()
                }
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted"
              >
                {copied ? (
                  <CheckmarkCircle02Icon ref={btnCheckRef} size={15} />
                ) : (
                  <Copy01Icon ref={btnCopyRef} size={15} />
                )}
                <span>{copied ? "已完成" : "复制片段"}</span>
              </button>
              <button
                type="button"
                onClick={() => btnSunRef.current?.startAnimation()}
                onMouseEnter={() => btnSunRef.current?.startAnimation()}
                onMouseLeave={() => btnSunRef.current?.stopAnimation()}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-secondary px-2.5 text-xs font-medium text-secondary-foreground hover:bg-accent"
              >
                <Sun03Icon ref={btnSunRef} size={15} />
                <span>悬停循环</span>
              </button>
            </div>

            <div className="rounded-lg border border-border/70 bg-muted/35 px-2.5 py-1.5 text-[11px] text-muted-foreground">
              开启顶部「减弱动态」即可验证 <code className="font-mono text-foreground">useReducedMotion</code> 自动静态降级
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
