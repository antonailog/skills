// 来源：https://uipkge.dev/react/blocks/ratings-star-summary/（https://uipkge.dev/r/react/ratings-star-summary.json） · 许可证：MIT（uday-a/uipkge-registry）
// 移植：补齐本地 Card 与 Progress 组件，修正原作 CardContent 三子元素网格列模板为 sm:grid-cols-[auto_auto_1fr] 避免分布条换行；支持点击星级条或一星按钮筛选评论示例，并用 VariantTabs 对比 4.7 与 3.4 小数星局部填充效果。
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { RatingsStarSummary } from "./ratings-star-summary";

const VARIANTS = [
  { key: "default", label: "高分 4.7（原作默认）" },
  { key: "mixed", label: "中性 3.4（半星对比）" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const MIXED_DISTRIBUTION = [
  { stars: 5, count: 142 },
  { stars: 4, count: 118 },
  { stars: 3, count: 96 },
  { stars: 2, count: 64 },
  { stars: 1, count: 50 },
];

export default function UipkgeRatingsStarSummaryDemo() {
  const [variant, setVariant] = useState<Variant>("default");

  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "default" ? (
        <RatingsStarSummary key="default" />
      ) : (
        <RatingsStarSummary
          key="mixed"
          score={3.4}
          total={470}
          distribution={MIXED_DISTRIBUTION}
        />
      )}
    </div>
  );
}
