// 来源：https://www.kibo-ui.com/r/spinner.json（演示页 https://www.kibo-ui.com/components/spinner） | 许可证：MIT（shadcnblocks/kibo）
// 移植改动：内联等价的 shadcn Loader2Icon Spinner 替代 @repo/shadcn-ui 路径；提取 Bars 内联 <style> 至 spinner.css 并加 kibo-spinner- 前缀；为 Ellipsis SMIL id 加 useId() 避免多实例冲突；Demo 提供 8 种形态网格总览与尺寸/颜色/按钮态调试。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { Spinner, type SpinnerProps } from "./spinner";

type SpinnerVariant = NonNullable<SpinnerProps["variant"]>;

const VARIANTS: readonly SpinnerVariant[] = [
  "default",
  "throbber",
  "pinwheel",
  "circle-filled",
  "ellipsis",
  "ring",
  "bars",
  "infinite",
];

const VIEWS = [
  { key: "grid", label: "全部 8 种总览" },
  { key: "playground", label: "单项与按钮态" },
] as const;

type ViewKey = (typeof VIEWS)[number]["key"];

const SIZES = [16, 24, 32, 40] as const;

const COLORS = [
  { key: "default", label: "默认", cls: "text-foreground", dot: "bg-foreground" },
  { key: "blue", label: "蓝", cls: "text-blue-500", dot: "bg-blue-500" },
  { key: "emerald", label: "绿", cls: "text-emerald-500", dot: "bg-emerald-500" },
  { key: "amber", label: "琥珀", cls: "text-amber-500", dot: "bg-amber-500" },
] as const;

export default function KiboSpinnerDemo() {
  const [view, setView] = useState<ViewKey>("grid");
  const [selected, setSelected] = useState<SpinnerVariant>("infinite");
  const [size, setSize] = useState<number>(24);
  const [colorKey, setColorKey] = useState<(typeof COLORS)[number]["key"]>("default");

  const color = COLORS.find((c) => c.key === colorKey) ?? COLORS[0];

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VIEWS} value={view} onChange={setView} />
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-0.5 rounded-lg border border-border bg-background p-0.5 text-xs">
            {SIZES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                className={`cursor-pointer rounded-md px-2 py-0.5 font-mono transition-colors ${
                  size === s
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2 py-1">
            {COLORS.map((c) => (
              <button
                key={c.key}
                type="button"
                title={c.label}
                aria-label={c.label}
                onClick={() => setColorKey(c.key)}
                className={`size-4 cursor-pointer rounded-full transition-transform ${c.dot} ${
                  colorKey === c.key
                    ? "scale-110 ring-2 ring-foreground ring-offset-2 ring-offset-background"
                    : "opacity-65 hover:opacity-100"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {view === "grid" ? (
        <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
          {VARIANTS.map((variant) => (
            <button
              key={variant}
              type="button"
              onClick={() => {
                setSelected(variant);
                setView("playground");
              }}
              className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-border bg-background px-3 py-5 transition-colors hover:border-foreground/30 hover:bg-muted/30"
            >
              <div className={`flex h-11 items-center justify-center ${color.cls}`}>
                <Spinner variant={variant} size={size} />
              </div>
              <span className="font-mono text-xs text-muted-foreground">{variant}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="flex w-full flex-col gap-4 rounded-xl border border-border bg-background p-5">
          <div className="flex flex-wrap gap-1.5">
            {VARIANTS.map((variant) => (
              <button
                key={variant}
                type="button"
                onClick={() => setSelected(variant)}
                className={`cursor-pointer rounded-md border px-2.5 py-1 font-mono text-xs transition-colors ${
                  selected === variant
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                }`}
              >
                {variant}
              </button>
            ))}
          </div>

          <div className="flex flex-col items-center justify-center gap-5 rounded-lg border border-dashed border-border py-8">
            <div className={color.cls}>
              <Spinner variant={selected} size={size} />
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button type="button" disabled className="gap-2">
                <Spinner variant={selected} size={16} />
                Deploying...
              </Button>
              <Button type="button" variant="outline" disabled className="gap-2">
                <Spinner variant={selected} size={16} />
                Syncing
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
