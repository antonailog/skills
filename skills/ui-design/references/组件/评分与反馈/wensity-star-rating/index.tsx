// 来源: https://ui.wensity.com/components/star-rating | 许可证: MIT (wensity/registry, Copyright (c) 2026 Wensity)
// 移植说明: 原封不动保留 StarRating 核心实现；补充变体切换展示 cut 切面高光、classic 经典圆角、半星/整星精度、5 种材质及只读/禁用态

import { useState } from "react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { StarRating, type StarRatingTone } from "./star-rating";

const VARIANTS = [
  { key: "cut", label: "切面半星 (Cut)" },
  { key: "classic", label: "经典圆角 (Classic)" },
  { key: "states", label: "只读与禁用" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

const TONE_OPTIONS: { key: StarRatingTone; label: string; swatch: string }[] = [
  { key: "gold", label: "Gold", swatch: "#F5B21C" },
  { key: "silver", label: "Silver", swatch: "#C3C7D0" },
  { key: "chili", label: "Chili", swatch: "#EE5229" },
  { key: "rose", label: "Rose", swatch: "#EF467A" },
  { key: "violet", label: "Violet", swatch: "#8D5BF6" },
];

const LABELS = ["Poor", "Fair", "Good", "Great", "Exceptional"];

export default function WensityStarRatingDemo() {
  const [variant, setVariant] = useState<VariantKey>("cut");
  const [value, setValue] = useState(3.5);
  const [hover, setHover] = useState<number | null>(null);
  const [tone, setTone] = useState<StarRatingTone>("gold");
  const [precision, setPrecision] = useState<0.5 | 1>(0.5);

  const shown = hover ?? value;
  const labelText =
    shown > 0 ? LABELS[Math.min(LABELS.length - 1, Math.ceil(shown) - 1)] : "Hover or drag to rate";

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "states" ? (
        <div className="flex w-full flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-foreground">只读小数 · Cut</p>
              <p className="text-xs text-muted-foreground">精确裁切任意小数评分</p>
            </div>
            <div className="flex items-center gap-2.5">
              <StarRating value={4.7} readOnly size={22} tone={tone} variant="cut" />
              <span className="text-sm font-semibold tabular-nums text-foreground">4.7</span>
            </div>
          </div>

          <div className="h-px bg-border" />

          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-foreground">只读小数 · Classic</p>
              <p className="text-xs text-muted-foreground">柔和圆角星标展示均分</p>
            </div>
            <div className="flex items-center gap-2.5">
              <StarRating value={3.25} readOnly size={22} tone={tone} variant="classic" />
              <span className="text-sm font-semibold tabular-nums text-foreground">3.25</span>
            </div>
          </div>

          <div className="h-px bg-border" />

          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-foreground">禁用态</p>
              <p className="text-xs text-muted-foreground">不可聚焦或修改</p>
            </div>
            <StarRating value={3} disabled size={22} tone={tone} variant="cut" />
          </div>
        </div>
      ) : (
        <div className="flex w-full flex-col items-center gap-5 rounded-xl border border-border bg-card px-6 py-6 shadow-xs">
          <div className="flex flex-col items-center gap-3">
            <StarRating
              value={value}
              onValueChange={setValue}
              onHoverChange={setHover}
              precision={precision}
              size={38}
              variant={variant}
              tone={tone}
              allowClear
              labels={LABELS}
            />
            <div className="flex items-center gap-2 text-sm">
              <span className="font-semibold tabular-nums text-foreground">
                {shown > 0 ? shown.toFixed(precision === 0.5 ? 1 : 0) : "0"} / 5
              </span>
              <span className="text-muted-foreground">·</span>
              <span className="text-muted-foreground">{labelText}</span>
              {hover !== null && hover !== value && (
                <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
                  预览中
                </span>
              )}
            </div>
          </div>

          <div className="flex w-full flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <div className="flex items-center gap-1.5" role="group" aria-label="材质配色">
              {TONE_OPTIONS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  title={t.label}
                  aria-label={`材质 ${t.label}`}
                  aria-pressed={tone === t.key}
                  onClick={() => setTone(t.key)}
                  className={cn(
                    "size-5 cursor-pointer rounded-full border transition-transform",
                    tone === t.key
                      ? "scale-110 ring-2 ring-foreground/40 ring-offset-2 ring-offset-card"
                      : "border-black/15 opacity-75 hover:opacity-100",
                  )}
                  style={{ backgroundColor: t.swatch }}
                />
              ))}
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => {
                  const next = precision === 0.5 ? 1 : 0.5;
                  setPrecision(next);
                  if (next === 1) setValue((v) => Math.round(v));
                }}
                className="cursor-pointer rounded-md border border-border bg-secondary px-2.5 py-1 font-medium text-secondary-foreground transition-colors hover:bg-accent"
              >
                步进：{precision === 0.5 ? "0.5 半星" : "1 整星"}
              </button>
              <button
                type="button"
                onClick={() => setValue(0)}
                className="cursor-pointer rounded-md border border-border px-2 py-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                清空
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
