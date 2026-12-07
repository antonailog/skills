// 来源: https://smoothui.dev/docs/components/reviews-carousel | 许可证: MIT (educlopez/smoothui LICENSE)
// 移植调整: 内联 SmoothButton 原语并定义带前缀的 --smoothui-reviews-carousel-brand 主题色变量还原底部胶囊指示条；将 window 全局键盘监听改为容器聚焦时响应避免干扰候选页；支持点击后方预览卡与顶部切换手动/自动轮播模式。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import ReviewsCarousel, { type Review } from "./reviews-carousel";

const DEMO_REVIEWS: Review[] = [
  {
    id: 1,
    author: "Elena Rostova",
    title: "Staff Design Engineer · Linearis",
    body: "The spring physics and time-machine depth stack make reading customer quotes genuinely tactile. We dropped it into our pricing page and saw visitors click through every single card.",
  },
  {
    id: 2,
    author: "Marcus Vance",
    title: "Principal Frontend Architect · FinFlow",
    body: "Motion blur on passed cards, crisp optical border compensation when scaled down, and full reduced-motion support out of the box. Zero visual jank across Safari and Chrome.",
  },
  {
    id: 3,
    author: "Sora Takahashi",
    title: "Head of Product · CloudCraft",
    body: "Unlike bulky testimonial sliders that hijack horizontal scrolling, this stacked deck stays compact in narrow sidebars while keeping the active quote completely legible.",
  },
  {
    id: 4,
    author: "Devon Wright",
    title: "Founding Engineer · OmniStream",
    body: "Super clean React + Motion implementation. We wired it directly to our CMS reviews array and had both manual navigation and subtle autoplay running in under ten minutes.",
  },
];

const MODES = [
  { key: "manual", label: "手动切换" },
  { key: "autoplay", label: "自动轮播" },
] as const;

type Mode = (typeof MODES)[number]["key"];

export default function SmoothuiReviewsCarouselDemo() {
  const [mode, setMode] = useState<Mode>("manual");

  return (
    <div className="w-full space-y-2">
      <div className="flex justify-center">
        <VariantTabs
          items={MODES}
          value={mode}
          onChange={setMode}
          ariaLabel="轮播模式"
        />
      </div>

      <ReviewsCarousel
        reviews={DEMO_REVIEWS}
        height="340px"
        autoPlay={mode === "autoplay"}
        autoPlayInterval={3000}
        showIndicators
        showNavigation
      />
    </div>
  );
}
