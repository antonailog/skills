// 来源: https://bencho.dev/blocks/card-swap | 许可: MIT（cabralorenzo/bencho 仓库 LICENSE）
// 移植改动: 将 CardSwap.css 类名与自定义变量加 bencho-card-swap- 前缀并内联暗色 token；替换原作本地 /lab/*.jpg 为 4 张内联 SVG 封面图；支持点击后方任意卡直切至顶层，并通过 VariantTabs 切换手动与自动轮换（悬停暂停）

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { CardSwap } from "./card-swap";

const MODES = [
  { key: "manual", label: "手动点击 / 拖拽" },
  { key: "auto", label: "自动轮换 (悬停暂停)" },
] as const;

export default function BenchoCardSwapDemo() {
  const [mode, setMode] = useState<(typeof MODES)[number]["key"]>("manual");

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={MODES} value={mode} onChange={setMode} />
      <CardSwap auto={mode === "auto"} every={2.5} />
    </div>
  );
}
