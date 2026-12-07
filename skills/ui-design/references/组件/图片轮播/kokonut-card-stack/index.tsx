// 来源: https://kokonutui.com/r/card-stack.json | 许可: MIT (kokonut-labs/kokonutui LICENSE)
// 移植改动: 完整保留原作循环甩牌弹簧物理引擎、5 幅内联版画 SVG、键盘导航与框内共享 layoutId 详情层；为 layoutId 加上 kokonut-card-stack 前缀防碰撞，并补充 Add to cart 按钮交互反馈。
"use client";

import { useState } from "react";
import CardStack, { type DeckCard } from "./card-stack";

export default function KokonutCardStackDemo() {
  const [added, setAdded] = useState<string | null>(null);

  const handleAction = (card: DeckCard) => {
    setAdded(`${card.title} (${card.price ?? ""})`);
  };

  return (
    <div className="flex w-full flex-col items-center overflow-hidden">
      <CardStack
        actionLabel={added ? "Added to cart" : "Add to cart"}
        onAction={handleAction}
        onChange={() => setAdded(null)}
      />
      <p className="pb-2 text-center text-xs text-muted-foreground">
        {added
          ? `已加入购物车：${added}`
          : "拖拽顶卡轻甩绕回牌底 · 点击顶卡展开详情 · 方向键切换"}
      </p>
    </div>
  );
}
