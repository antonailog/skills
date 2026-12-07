// 来源: https://kokonutui.com/r/carousel-cards.json | 许可: MIT (kokonut-labs/kokonutui LICENSE)
// 移植改动: 完整保留零动画库物理惯性甩动引擎、8 组多层视差内联 SVG 场景、心形收藏剪裁动画与 CSS Scroll-Driven 3D 景深；将内联 <style> 抽离为独立 momentum-rail.css 并为所有 keyframes/类名/view-timeline 加上 kokonut-momentum-carousel 前缀防碰撞。
"use client";

import { useState } from "react";
import CarouselCards, { type RailItem } from "./carousel-cards";

export default function KokonutMomentumCarouselDemo() {
  const [selected, setSelected] = useState<RailItem | null>(null);
  const [savedCount, setSavedCount] = useState(0);

  return (
    <div className="flex w-full flex-col">
      <CarouselCards
        onSelect={setSelected}
        onToggleFavorite={(_, fav) =>
          setSavedCount((c) => Math.max(0, c + (fav ? 1 : -1)))
        }
      />
      <p className="px-4 pb-2 text-center text-xs text-muted-foreground">
        {selected
          ? `已选行程：${selected.title} · ${selected.location}`
          : "鼠标按住横向拖拽或轻甩体验物理惯性吸附 · 点击心形收藏 · 聚焦轨区支持 ← →"}
        {savedCount > 0 ? ` · 已收藏 ${savedCount} 项` : ""}
      </p>
    </div>
  );
}
