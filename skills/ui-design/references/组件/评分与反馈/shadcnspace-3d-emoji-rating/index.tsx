// 来源: https://shadcnspace.com/components/rating | 许可证: MIT (shadcnspace/shadcnspace, Copyright (c) 2026 Shadcn Space)
// 移植说明: 保留 Rating02 全部 Motion 弹簧入场、悬停弹跳晃动、选中悬浮循环与灰阶聚焦逻辑；将 5 张 Microsoft Fluent 3D 表情原图本地化到 ./assets/ 以支持离线和单文件打包

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Rating02 } from "./rating-02";

const VARIANTS = [
  { key: "default", label: "默认评分 (md)" },
  { key: "sizes", label: "尺寸与状态" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

const FEEDBACK_TEXT = ["", "Terrible", "Bad", "Okay", "Good", "Awesome"];

export default function Shadcnspace3DEmojiRatingDemo() {
  const [variant, setVariant] = useState<VariantKey>("default");
  const [rating, setRating] = useState(3);
  const [smallRating, setSmallRating] = useState(4);
  const [largeRating, setLargeRating] = useState(5);

  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-5">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "default" ? (
        <div className="flex w-full flex-col items-center gap-5 rounded-xl border border-border bg-card px-6 py-6 shadow-xs">
          <Rating02 value={rating} onValueChange={setRating} size="md" />
          <div className="flex w-full items-center justify-between border-t border-border pt-3.5 text-xs text-muted-foreground">
            <span>
              当前情绪：
              <strong className="ml-1 font-medium text-foreground">
                {rating > 0 ? `${FEEDBACK_TEXT[rating]} (${rating}/5)` : "未选择"}
              </strong>
            </span>
            <button
              type="button"
              onClick={() => setRating(0)}
              className="cursor-pointer rounded-md border border-border px-2 py-1 text-foreground transition-colors hover:bg-accent"
            >
              重置
            </button>
          </div>
        </div>
      ) : (
        <div className="flex w-full flex-col items-center gap-5 rounded-xl border border-border bg-card px-5 py-5 shadow-xs">
          <div className="flex w-full flex-col items-center gap-2">
            <span className="text-xs text-muted-foreground">Small (sm)</span>
            <Rating02 value={smallRating} onValueChange={setSmallRating} size="sm" />
          </div>
          <div className="h-px w-full bg-border" />
          <div className="flex w-full flex-col items-center gap-2">
            <span className="text-xs text-muted-foreground">Large (lg)</span>
            <Rating02 value={largeRating} onValueChange={setLargeRating} size="lg" />
          </div>
          <div className="h-px w-full bg-border" />
          <div className="flex w-full flex-col items-center gap-2">
            <span className="text-xs text-muted-foreground">禁用态 (disabled)</span>
            <Rating02 value={4} disabled size="sm" />
          </div>
        </div>
      )}
    </div>
  );
}
