// 来源：https://bencho.dev/blocks/action-node | 许可证：MIT（cabralorenzo/bencho）
// 移植说明：完整保留原作自定义弹簧求解器（useSpring）、角弧偏移几何（ride/hideAt/gapPx）与隐形防脱焦热区（nod-reach）；所有样式类、CSS 变量与 @property --bencho-an-zoom 均以 bencho-an- 隔离；包装进 1500×560 布局迷你应用框，内置原作参数调校面板（Bounce / Stagger / Buttons / Corner / Stroke / 展开锁定）与画布上下文对比视图。
import { useState } from "react";
import {
  GitCommitHorizontal,
  MessageSquare,
  Pin,
  PinOff,
  RotateCcw,
  SlidersHorizontal,
  Webhook,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { ActionNode } from "./action-node";

const VIEWS = [
  { key: "single", label: "单节点聚焦（原作）" },
  { key: "canvas", label: "画布连线上下文" },
] as const;

type ViewKey = (typeof VIEWS)[number]["key"];

export default function BenchoActionNodeDemo() {
  const [view, setView] = useState<ViewKey>("single");
  const [bounce, setBounce] = useState(20);
  const [stagger, setStagger] = useState(55);
  const [count, setCount] = useState(4);
  const [corner, setCorner] = useState(20);
  const [stroke, setStroke] = useState(true);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const [lastAction, setLastAction] = useState<string>(
    "将鼠标移到 Node 07 卡片上，角落工具栏会沿圆弧弹簧展开",
  );

  const handleAction = (_id: string, label: string) => {
    setLastAction(`已触发操作：「${label}」（Node 07）`);
  };

  const resetDefaults = () => {
    setBounce(20);
    setStagger(55);
    setCount(4);
    setCorner(20);
    setStroke(true);
    setPinnedOpen(false);
    setLastAction("已恢复 bencho.dev 原作默认参数（Bounce 20 / Stagger 55 / 4 按钮 / 20px 圆角）");
  };

  return (
    <div
      className="bencho-an-scope relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground"
      data-stroke={stroke ? "on" : "off"}
    >
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b bg-card/70 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="grid size-7 place-items-center rounded-lg border bg-muted/60 text-foreground">
            <GitCommitHorizontal className="size-4" />
          </span>
          <div>
            <div className="text-[13px] font-semibold leading-tight">
              bencho.dev · Action Node
            </div>
            <div className="text-[11px] text-muted-foreground">
              静息时按钮完全藏于卡片角落下方，悬停按真实弹簧物理沿圆弧展开，移出反向折叠收起
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <VariantTabs items={VIEWS} value={view} onChange={setView} />
          <button
            type="button"
            onClick={() => setPinnedOpen((v) => !v)}
            className={cn(
              "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors",
              pinnedOpen
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-card text-foreground hover:bg-muted",
            )}
          >
            {pinnedOpen ? (
              <PinOff className="size-3.5" />
            ) : (
              <Pin className="size-3.5" />
            )}
            {pinnedOpen ? "取消锁定展开" : "锁定展开调参"}
          </button>
          <button
            type="button"
            onClick={resetDefaults}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border bg-card px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <RotateCcw className="size-3.5" />
            重置参数
          </button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 divide-y lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Stage */}
        <div className="bencho-an-stage relative flex flex-col items-center justify-center overflow-auto p-6 lg:col-span-8">
          {view === "single" ? (
            <ActionNode
              bounce={bounce}
              stagger={stagger}
              count={count}
              corner={corner}
              pinnedOpen={pinnedOpen}
              onAction={handleAction}
            />
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-4">
              {/* Upstream passive node */}
              <div className="w-[184px] rounded-2xl border bg-card/90 p-4 text-left shadow-xs">
                <div className="flex items-center gap-2">
                  <span className="grid size-7 place-items-center rounded-lg bg-muted text-foreground">
                    <Webhook className="size-3.5" />
                  </span>
                  <span className="text-[13px] font-medium">Trigger 01</span>
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                  New message in #product-feedback
                </p>
              </div>

              <svg
                width="36"
                height="16"
                viewBox="0 0 36 16"
                className="shrink-0 text-muted-foreground/60"
                aria-hidden="true"
              >
                <path
                  d="M0 8 H30 M26 4 L31 8 L26 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              {/* Center Bencho ActionNode */}
              <ActionNode
                bounce={bounce}
                stagger={stagger}
                count={count}
                corner={corner}
                pinnedOpen={pinnedOpen}
                onAction={handleAction}
              />

              <svg
                width="36"
                height="16"
                viewBox="0 0 36 16"
                className="shrink-0 text-muted-foreground/60"
                aria-hidden="true"
              >
                <path
                  d="M0 8 H30 M26 4 L31 8 L26 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              {/* Downstream passive node */}
              <div className="w-[184px] rounded-2xl border bg-card/90 p-4 text-left shadow-xs">
                <div className="flex items-center gap-2">
                  <span className="grid size-7 place-items-center rounded-lg bg-muted text-foreground">
                    <MessageSquare className="size-3.5" />
                  </span>
                  <span className="text-[13px] font-medium">Output 08</span>
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                  Post digest back to origin thread
                </p>
              </div>
            </div>
          )}

          <div
            data-action-feedback
            className="mt-4 rounded-full border bg-background/90 px-3.5 py-1.5 text-xs text-muted-foreground shadow-xs"
          >
            {lastAction}
          </div>
        </div>

        {/* Bencho-style tuning inspector */}
        <aside className="flex min-h-0 flex-col justify-between overflow-y-auto bg-card/60 p-5 lg:col-span-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <SlidersHorizontal className="size-3.5 text-muted-foreground" />
              弹簧与几何参数（bencho.dev 同款）
            </div>

            {/* Quick presets */}
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setStagger(55);
                  setBounce(20);
                  setLastAction("已切至交错展开（Stagger 55 / Bounce 20）");
                }}
                className={cn(
                  "cursor-pointer rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors",
                  stagger === 55 && bounce === 20
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-background text-muted-foreground hover:text-foreground",
                )}
              >
                交错展开（默认）
              </button>
              <button
                type="button"
                onClick={() => {
                  setStagger(0);
                  setBounce(30);
                  setLastAction("已切至同步展开（Stagger 0 / Bounce 30）");
                }}
                className={cn(
                  "cursor-pointer rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors",
                  stagger === 0
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-background text-muted-foreground hover:text-foreground",
                )}
              >
                同步展开（Stagger 0）
              </button>
              <button
                type="button"
                onClick={() => {
                  setStagger(70);
                  setBounce(85);
                  setLastAction("已切至高弹力模式（Bounce 85 / Stagger 70）");
                }}
                className={cn(
                  "cursor-pointer rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors",
                  bounce === 85
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-background text-muted-foreground hover:text-foreground",
                )}
              >
                高弹力回弹
              </button>
            </div>

            <div className="space-y-3.5 pt-1">
              <label className="block space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Bounce（弹簧弹性）</span>
                  <span className="font-mono font-medium">{bounce}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={bounce}
                  onChange={(e) => setBounce(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Stagger（交错延迟）</span>
                  <span className="font-mono font-medium">{stagger}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={stagger}
                  onChange={(e) => setStagger(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Buttons（按钮数量）</span>
                  <span className="font-mono font-medium">{count}</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={4}
                  step={1}
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Corner（卡片圆角）</span>
                  <span className="font-mono font-medium">{corner}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={32}
                  step={1}
                  value={corner}
                  onChange={(e) => setCorner(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </label>

              <div className="flex items-center justify-between rounded-lg border bg-background px-3 py-2 text-xs">
                <span className="text-muted-foreground">Stroke（1px 外描边）</span>
                <button
                  type="button"
                  onClick={() => setStroke((s) => !s)}
                  className={cn(
                    "cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors",
                    stroke
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {stroke ? "On" : "Off"}
                </button>
              </div>
            </div>
          </div>

          <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">
            提示：拖动 Corner 或 Buttons 时可点击顶栏「锁定展开调参」，直观观察按钮如何始终沿卡片外缘等距圆弧排布。
          </p>
        </aside>
      </div>
    </div>
  );
}
