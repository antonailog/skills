// 来源：https://kokonutui.com/docs/components/bento-grid （https://kokonutui.com/r/bento-grid.json），许可证 MIT
// 移植：组件本体照抄进 bento-grid.tsx，CSS 变量 --wg-accent 加前缀为 --kokonut-bento-draggable-accent，并用 JS 同步的列数与 span 直接写 gridColumn/gridTemplateColumns 以避免自定义属性 col-span 兼容问题；
// 演示：放进 560px 高迷你落地页框（overflow-y-auto），顶部用 VariantTabs 切换桌面 6 列 / 窄屏 2 列，并提供复位布局按钮。

import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import WidgetGrid, { DEMO_WIDGETS, type WidgetLayoutItem } from "./bento-grid";

const VARIANTS = [
  { key: "desktop", label: "桌面 6 列" },
  { key: "narrow", label: "窄容器 2 列" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const INITIAL_LAYOUT: WidgetLayoutItem[] = DEMO_WIDGETS.map((w) => ({
  id: w.id,
  span: w.defaultSpan ?? 2,
}));

export default function Demo() {
  const [v, setV] = useState<Variant>("desktop");
  const [layout, setLayout] = useState<WidgetLayoutItem[]>(INITIAL_LAYOUT);

  const isModified = layout.some(
    (entry, idx) =>
      entry.id !== INITIAL_LAYOUT[idx]?.id ||
      entry.span !== INITIAL_LAYOUT[idx]?.span
  );

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={v} onChange={setV} />
        <button
          type="button"
          onClick={() => setLayout(INITIAL_LAYOUT)}
          disabled={!isModified}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-45"
        >
          <RotateCcw className="size-3.5" />
          重置排布
        </button>
      </div>
      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <div className="h-full overflow-y-auto bg-zinc-50/70 px-6 py-5 dark:bg-zinc-950/60">
          <div
            className={cn(
              "mx-auto flex flex-col gap-3",
              v === "narrow" ? "max-w-[460px]" : "max-w-5xl"
            )}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                  Interactive Workspace Bento
                </p>
                <h2 className="text-lg font-semibold tracking-tight text-foreground">
                  Drag any grip to reorder, pull bottom-right corners to resize
                </h2>
              </div>
              <span className="text-xs text-muted-foreground">
                {v === "narrow" ? "2-column compact" : "6-column spring grid"}
              </span>
            </div>
            <WidgetGrid
              className="max-w-none"
              layout={layout}
              onLayoutChange={setLayout}
              rowHeight={156}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
