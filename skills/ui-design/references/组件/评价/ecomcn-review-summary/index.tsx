// 来源: https://ecomcn.vercel.app/blocks/review-summary | 许可证: MIT (its-Inbarajan/ecomcn LICENSE)
// 移植调整: 完整保留原作 ReviewSummary 组合式组件、可点击 5–1 星直方图、Fit 五档标尺与 Motion 高度缓动；将 shadcn 导入路径指向 @/ui/badge 与 @/ui/button，并加入容器查询断点与顶部状态切换（默认汇总 / 加载骨架 / 无评价空态）。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ReviewSummary, type Review } from "./review-summary";

const DEMO_REVIEWS: Review[] = [
  {
    id: "r1",
    rating: 5,
    title: "Broke in after a single afternoon walk",
    body: "The unlined calfskin molds right away without heel slip. Stitching along the welt is tight and even, and the crepe sole absorbs city pavement effortlessly.",
    author: "Claire M.",
    date: "2026-09-18",
    verified: true,
    fit: -0.25,
    variant: "Tan · EU 41",
  },
  {
    id: "r2",
    rating: 5,
    title: "True minimalist silhouette",
    body: "Wore these straight out of the box for a 10-hour gallery day. Pairs equally well with tailored wool trousers and cuffed selvedge denim.",
    author: "Daniel K.",
    date: "2026-09-14",
    verified: true,
    fit: 0,
    variant: "Espresso · EU 43",
  },
  {
    id: "r3",
    rating: 4,
    title: "Half size up if you wear thicker socks",
    body: "Build quality punches well above the price point. The toe box runs slightly narrow at first, so going up half a size made all the difference.",
    author: "Hanna S.",
    date: "2026-09-09",
    verified: true,
    fit: -0.5,
    variant: "Black · EU 39",
  },
  {
    id: "r4",
    rating: 5,
    title: "Second pair in a different colorway",
    body: "My first pair from last autumn still looks sharp after two resoles. Ordered the tan suede as soon as it restocked.",
    author: "Owen T.",
    date: "2026-09-02",
    verified: true,
    fit: -0.2,
    variant: "Tan · EU 42",
  },
  {
    id: "r5",
    rating: 3,
    title: "Great leather, stiff tongue out of the box",
    body: "Took about a week before the tongue softened up against the ankle. Once broken in, comfort is solid.",
    author: "Priya N.",
    date: "2026-08-27",
    verified: true,
    fit: -0.35,
    variant: "Espresso · EU 38",
  },
  {
    id: "r6",
    rating: 2,
    title: "Too narrow for wide feet",
    body: "Loved the finish and weight, but even sizing up left pressure on the outer edge of my foot. Returned without hassle.",
    author: "Lucas R.",
    date: "2026-08-19",
    verified: false,
    fit: -0.8,
    variant: "Black · EU 44",
  },
  {
    id: "r7",
    rating: 1,
    title: "Arrived with a scuffed heel",
    body: "Box was dented in transit and the left heel counter had a noticeable mark. Customer support issued a replacement right away.",
    author: "Nina B.",
    date: "2026-08-11",
    verified: true,
    fit: 0,
    variant: "Tan · EU 40",
  },
];

const VIEW_MODES = [
  { key: "default", label: "默认汇总" },
  { key: "loading", label: "加载骨架" },
  { key: "empty", label: "暂无评价" },
] as const;

type ViewMode = (typeof VIEW_MODES)[number]["key"];

export default function EcomcnReviewSummaryDemo() {
  const [mode, setMode] = useState<ViewMode>("default");

  return (
    <div className="w-full space-y-5">
      <div className="flex justify-center">
        <VariantTabs
          items={VIEW_MODES}
          value={mode}
          onChange={setMode}
          ariaLabel="状态切换"
        />
      </div>

      <div className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs sm:p-6">
        <ReviewSummary
          reviews={mode === "empty" ? [] : DEMO_REVIEWS}
          loading={mode === "loading"}
          pageSize={3}
          locale="en-US"
        />
      </div>
    </div>
  );
}
