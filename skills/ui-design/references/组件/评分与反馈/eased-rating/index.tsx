// 来源: https://eased.dev/components/rating | 许可证: MIT (easedui/ui, Copyright (c) 2026 Eased)
// 移植说明: 保留 Base UI RadioGroup + motion 弹性星标与原版菜谱评价 Demo；将 Eased CSS token 作用域限定在 .eased-rating-scope，未包含在原始提取包里的 NumberRoll / TextSwap / DemoFrame 按原设计意图用 @number-flow/react 与 motion.ts 的 swap 预设还原

import { useId, useState, type CSSProperties } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import "./eased-rating.css";
import { DemoFrame, NumberRoll, TextSwap } from "./primitives";
import { Rating } from "./rating";

const VARIANTS = [
  { key: "recipe", label: "菜谱评价演示" },
  { key: "half", label: "半星与自定义图标" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

const WORDS = ["Tap a star to rate", "Not for me", "Could be better", "Good", "Really good", "Loved it"];

// The ratings before yours: 5★ down to 1★.
const SPREAD = [812, 291, 102, 41, 38];
const COUNT = SPREAD.reduce((a, b) => a + b, 0);
const SUM = SPREAD.reduce((a, n, i) => a + n * (5 - i), 0);

const REVIEWS = [
  {
    name: "Priya Raman",
    when: "2 days ago",
    stars: 5,
    text: "The glaze caramelised exactly as described. Ten minutes start to finish.",
  },
  {
    name: "Tomás Ortega",
    when: "last week",
    stars: 4,
    text: "Great weeknight dinner. I halved the sugar and it was still lovely.",
  },
];

const HeartIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden>
    <path d="M12 20.4l-1.3-1.18C5.4 14.42 2 11.34 2 7.55 2 4.46 4.42 2.1 7.5 2.1c1.74 0 3.41.81 4.5 2.09A5.97 5.97 0 0 1 16.5 2.1C19.58 2.1 22 4.46 22 7.55c0 3.79-3.4 6.87-8.7 11.68L12 20.4z" />
  </svg>
);

export default function EasedRatingDemo() {
  const [variant, setVariant] = useState<VariantKey>("recipe");
  const [mine, setMine] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [halfVal, setHalfVal] = useState(3.5);
  const [halfHover, setHalfHover] = useState<number | null>(null);
  const [heartVal, setHeartVal] = useState(4);
  const labelId = useId();

  const count = COUNT + (mine ? 1 : 0);
  const average = (SUM + mine) / count;
  const word = WORDS[Math.round(hover ?? mine)];
  const halfShown = halfHover ?? halfVal;

  return (
    <div className="eased-rating-scope flex w-full max-w-md flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "recipe" ? (
        <DemoFrame title="Miso-glazed salmon" meta="Reviews">
          <div className="flex min-h-0 flex-1 flex-col gap-5 p-(--eased-pad)">
            <div className="flex items-center gap-4">
              <p className="text-3xl font-semibold text-(--eased-text) tabular-nums">
                <NumberRoll value={average} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} />
              </p>
              <div className="flex min-w-0 flex-col gap-1">
                <Rating readOnly value={average} size="sm" />
                <p className="text-[0.8125rem]/[1.4] text-(--eased-text-muted) tabular-nums">
                  <NumberRoll value={count} locale="en-US" /> ratings
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2 rounded-(--eased-radius-control) border border-(--eased-line-subtle) bg-(--eased-surface-sunken) px-4 py-3">
              <p id={labelId} className="text-[0.875rem]/[1.45] font-medium tracking-[-0.006em] text-(--eased-text)">
                Your rating
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <Rating
                  aria-labelledby={labelId}
                  size="lg"
                  value={mine}
                  onValueChange={setMine}
                  onHoverChange={setHover}
                  clearable
                  className="-my-2"
                />
                <p className="text-[0.8125rem]/[1.4] text-(--eased-text-secondary)" aria-hidden>
                  <TextSwap>{word}</TextSwap>
                </p>
              </div>
            </div>

            <ul className="flex flex-col gap-4">
              {REVIEWS.map((r) => (
                <li key={r.name} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-[0.875rem]/[1.45] font-medium text-(--eased-text)">{r.name}</p>
                    <p className="shrink-0 text-[0.8125rem]/[1.4] text-(--eased-text-muted)">{r.when}</p>
                  </div>
                  <Rating readOnly value={r.stars} size="sm" />
                  <p className="text-[0.8125rem]/[1.4] text-pretty text-(--eased-text-secondary)">{r.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </DemoFrame>
      ) : (
        <DemoFrame title="Half steps & custom icons" meta="Base UI RadioGroup">
          <div className="flex flex-col gap-5 p-(--eased-pad)">
            <div className="flex flex-col gap-2 rounded-(--eased-radius-control) border border-(--eased-line-subtle) bg-(--eased-surface-sunken) px-4 py-3">
              <div className="flex items-center justify-between">
                <span className="text-[0.875rem]/[1.45] font-medium text-(--eased-text)">半星打分 (allowHalf + clearable)</span>
                <span className="text-[0.8125rem]/[1.4] font-medium text-(--eased-text-secondary) tabular-nums">
                  {halfShown.toFixed(1)} / 5
                </span>
              </div>
              <Rating
                aria-label="Half star rating"
                size="lg"
                allowHalf
                clearable
                value={halfVal}
                onValueChange={setHalfVal}
                onHoverChange={setHalfHover}
                className="-my-1"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-[0.875rem]/[1.45] text-(--eased-text-secondary)">自定义心形图标</span>
              <Rating
                aria-label="Heart rating"
                size="md"
                allowHalf
                clearable
                value={heartVal}
                onValueChange={setHeartVal}
                icon={<HeartIcon />}
                style={{ "--rating": "oklch(62% 0.22 14)" } as CSSProperties}
              />
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-(--eased-line-subtle) pt-4">
              <span className="text-[0.875rem]/[1.45] text-(--eased-text-secondary)">只读小数 (4.3 / 5)</span>
              <div className="flex items-center gap-2">
                <Rating readOnly value={4.3} size="md" />
                <span className="text-[0.8125rem]/[1.4] text-(--eased-text-muted) tabular-nums">4.3</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-[0.875rem]/[1.45] text-(--eased-text-secondary)">禁用态</span>
              <Rating value={3} disabled size="sm" aria-label="Disabled rating" />
            </div>
          </div>
        </DemoFrame>
      )}
    </div>
  );
}
