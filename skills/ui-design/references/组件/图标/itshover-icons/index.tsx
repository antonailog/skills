// 来源：https://www.itshover.com/icons（https://github.com/itshover/itshover） | 许可证：Apache-2.0（仓库根目录 LICENSE；package.json 标注 MIT）
// 移植说明：完整保留原作 types.ts 与 8 枚基于 motion/react useAnimate 编排的动效图标源码（magnifier/home/bell-off/gear/checked/sparkles/copy/moon），支持 16/20/24px 尺寸与 1.5/2.0/2.5 线宽调节、波浪重放及父按钮/侧栏/输入框联动实装。
import {
  useRef,
  useState,
  type ForwardRefExoticComponent,
  type RefAttributes,
} from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import type { AnimatedIconHandle, AnimatedIconProps } from "./icons/types";
import BellOffIcon from "./icons/bell-off-icon";
import CheckedIcon from "./icons/checked-icon";
import CopyIcon from "./icons/copy-icon";
import GearIcon from "./icons/gear-icon";
import HomeIcon from "./icons/home-icon";
import MagnifierIcon from "./icons/magnifier-icon";
import MoonIcon from "./icons/moon-icon";
import SparklesIcon from "./icons/sparkles-icon";

type AnimatedIconComp = ForwardRefExoticComponent<
  AnimatedIconProps & RefAttributes<AnimatedIconHandle>
>;

type SizeKey = "16" | "20" | "24";
type StrokeKey = "1.5" | "2" | "2.5";

const SIZE_TABS: readonly { key: SizeKey; label: string }[] = [
  { key: "16", label: "16px" },
  { key: "20", label: "20px" },
  { key: "24", label: "24px" },
];

const STROKE_TABS: readonly { key: StrokeKey; label: string }[] = [
  { key: "1.5", label: "1.5" },
  { key: "2", label: "2.0" },
  { key: "2.5", label: "2.5" },
];

interface AnimatedEntry {
  id: string;
  label: string;
  name: string;
  motionNote: string;
  Icon: AnimatedIconComp;
}

const ANIMATED_ICONS: AnimatedEntry[] = [
  { id: "magnifier", label: "搜索", name: "MagnifierIcon", motionNote: "镜身摆动扫视", Icon: MagnifierIcon },
  { id: "home", label: "主页", name: "HomeIcon", motionNote: "屋顶→墙→门序贯", Icon: HomeIcon },
  { id: "bell-off", label: "静音", name: "BellOffIcon", motionNote: "铃抖+斜线描边", Icon: BellOffIcon },
  { id: "gear", label: "设置", name: "GearIcon", motionNote: "外齿360°+内芯脉动", Icon: GearIcon },
  { id: "checked", label: "完成", name: "CheckedIcon", motionNote: "缩放+勾线重绘", Icon: CheckedIcon },
  { id: "copy", label: "复制", name: "CopyIcon", motionNote: "前页微推错位", Icon: CopyIcon },
  { id: "moon", label: "深色", name: "MoonIcon", motionNote: "弯月微倾缩放", Icon: MoonIcon },
  { id: "sparkles", label: "AI", name: "SparklesIcon", motionNote: "三星异速旋闪", Icon: SparklesIcon },
];

export default function ItsHoverIconsDemo() {
  const [sizeKey, setSizeKey] = useState<SizeKey>("24");
  const [strokeKey, setStrokeKey] = useState<StrokeKey>("2");
  const [selectedId, setSelectedId] = useState<string>("gear");
  const [activeNav, setActiveNav] = useState<string>("home");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [muted, setMuted] = useState(true);
  const [playingAll, setPlayingAll] = useState(false);

  const gridRefs = useRef<Record<string, AnimatedIconHandle | null>>({});
  const navHomeRef = useRef<AnimatedIconHandle | null>(null);
  const navBellRef = useRef<AnimatedIconHandle | null>(null);
  const navSparklesRef = useRef<AnimatedIconHandle | null>(null);
  const navGearRef = useRef<AnimatedIconHandle | null>(null);
  const inputSearchRef = useRef<AnimatedIconHandle | null>(null);
  const btnCopyRef = useRef<AnimatedIconHandle | null>(null);
  const btnCheckedRef = useRef<AnimatedIconHandle | null>(null);
  const btnSparklesRef = useRef<AnimatedIconHandle | null>(null);
  const btnMoonRef = useRef<AnimatedIconHandle | null>(null);
  const btnBellRef = useRef<AnimatedIconHandle | null>(null);

  const size = Number(sizeKey);
  const strokeWidth = Number(strokeKey);
  const activeEntry = ANIMATED_ICONS.find((i) => i.id === selectedId) ?? ANIMATED_ICONS[0];

  const handlePlayAll = () => {
    setPlayingAll(true);
    ANIMATED_ICONS.forEach((item, index) => {
      window.setTimeout(() => {
        gridRefs.current[item.id]?.startAnimation();
      }, index * 100);
      window.setTimeout(() => {
        gridRefs.current[item.id]?.stopAnimation();
      }, index * 100 + 1000);
    });
    window.setTimeout(() => setPlayingAll(false), ANIMATED_ICONS.length * 100 + 1050);
  };

  const handleCopyClick = () => {
    setCopied(true);
    window.setTimeout(() => {
      btnCheckedRef.current?.startAnimation();
    }, 30);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const navItems = [
    { key: "home", label: "工作台主页", Icon: HomeIcon, ref: navHomeRef },
    { key: "bell", label: "免打扰通知", Icon: BellOffIcon, ref: navBellRef },
    { key: "sparkles", label: "智能工作流", Icon: SparklesIcon, ref: navSparklesRef },
    { key: "gear", label: "引擎配置", Icon: GearIcon, ref: navGearRef },
  ] as const;

  return (
    <div className="mx-auto w-full max-w-[600px] space-y-4 text-foreground">
      {/* 顶部控制栏：尺寸 + 线宽 + 全部重放 */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <VariantTabs items={SIZE_TABS} value={sizeKey} onChange={setSizeKey} ariaLabel="itshover 尺寸" />
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-medium text-muted-foreground">线宽</span>
            <VariantTabs items={STROKE_TABS} value={strokeKey} onChange={setStrokeKey} ariaLabel="itshover 线宽" />
          </div>
        </div>
        <button
          type="button"
          onClick={handlePlayAll}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90"
        >
          <span>{playingAll ? "播放中..." : "全部重放"}</span>
        </button>
      </div>

      {/* 8 枚原作 useAnimate 分部件编排动效图标 */}
      <div className="rounded-xl border border-border bg-card p-3.5 shadow-xs">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-1 text-[11px] text-muted-foreground">
          <span>useAnimate 分部件时间轴编排 · 悬停或点击触发</span>
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
            {`<${activeEntry.name} size={${size}} strokeWidth={${strokeWidth}} />`}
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
                  window.setTimeout(() => gridRefs.current[item.id]?.startAnimation(), 30);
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
                <span className="pointer-events-none flex h-8 w-8 items-center justify-center text-foreground">
                  <item.Icon
                    ref={(el) => {
                      gridRefs.current[item.id] = el;
                    }}
                    size={size}
                    strokeWidth={strokeWidth}
                  />
                </span>
                <span className="text-xs font-medium leading-none text-foreground">{item.label}</span>
                <span className="text-[10px] leading-none text-muted-foreground">{item.motionNote}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 真实界面实装：侧栏 + 搜索框 + 按钮 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[195px_1fr]">
        <div className="rounded-xl border border-border bg-card p-2.5 shadow-xs">
          <div className="mb-2 flex items-center justify-between px-2 py-1">
            <span className="text-xs font-semibold">Its Hover 侧栏</span>
            <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground">
              useAnimate
            </span>
          </div>
          <nav className="space-y-0.5" aria-label="itshover-icons 侧栏示例">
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
                    <span className="pointer-events-none inline-flex">
                      <item.Icon ref={item.ref} size={16} strokeWidth={strokeWidth} />
                    </span>
                    <span>{item.label}</span>
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-3.5 shadow-xs">
          <div className="space-y-2">
            <div className="text-[11px] font-medium text-muted-foreground">输入框与按钮实装（支持 scaledStrokeWidth 等粗）</div>
            <div
              className="relative flex items-center"
              onMouseEnter={() => inputSearchRef.current?.startAnimation()}
              onMouseLeave={() => inputSearchRef.current?.stopAnimation()}
            >
              <span className="pointer-events-none absolute left-2.5 text-muted-foreground">
                <MagnifierIcon ref={inputSearchRef} size={16} strokeWidth={strokeWidth} />
              </span>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => inputSearchRef.current?.startAnimation()}
                placeholder="搜索 263 枚有目的运动的图标..."
                aria-label="itshover-icons 搜索示例"
                className="h-9 w-full rounded-lg border border-input bg-background pl-8 pr-3 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-ring"
              />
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
              <span className="pointer-events-none inline-flex">
                <SparklesIcon ref={btnSparklesRef} size={15} strokeWidth={strokeWidth} />
              </span>
              <span>AI 编排</span>
            </button>
            <button
              type="button"
              onClick={handleCopyClick}
              onMouseEnter={() =>
                copied ? btnCheckedRef.current?.startAnimation() : btnCopyRef.current?.startAnimation()
              }
              onMouseLeave={() =>
                copied ? btnCheckedRef.current?.stopAnimation() : btnCopyRef.current?.stopAnimation()
              }
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted"
            >
              <span className="pointer-events-none inline-flex">
                {copied ? (
                  <CheckedIcon ref={btnCheckedRef} size={15} strokeWidth={strokeWidth} />
                ) : (
                  <CopyIcon ref={btnCopyRef} size={15} strokeWidth={strokeWidth} />
                )}
              </span>
              <span>{copied ? "已复制" : "复制"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMuted((v) => !v);
                btnBellRef.current?.startAnimation();
              }}
              onMouseEnter={() => btnBellRef.current?.startAnimation()}
              onMouseLeave={() => btnBellRef.current?.stopAnimation()}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-secondary px-2.5 text-xs font-medium text-secondary-foreground hover:bg-accent"
            >
              <span className="pointer-events-none inline-flex">
                <BellOffIcon ref={btnBellRef} size={15} strokeWidth={strokeWidth} />
              </span>
              <span>{muted ? "已静音" : "静音"}</span>
            </button>
            <button
              type="button"
              onClick={() => btnMoonRef.current?.startAnimation()}
              onMouseEnter={() => btnMoonRef.current?.startAnimation()}
              onMouseLeave={() => btnMoonRef.current?.stopAnimation()}
              aria-label="夜间模式"
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-foreground hover:bg-muted"
            >
              <span className="pointer-events-none inline-flex">
                <MoonIcon ref={btnMoonRef} size={15} strokeWidth={strokeWidth} />
              </span>
            </button>
          </div>

          <div className="rounded-lg border border-border/70 bg-muted/35 px-2.5 py-1.5 text-[11px] text-muted-foreground">
            32×32 图标（放大镜/齿轮）经 <code className="font-mono text-foreground">scaledStrokeWidth</code> 自动与 24×24 保持视觉等粗
          </div>
        </div>
      </div>
    </div>
  );
}
