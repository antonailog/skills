// 来源：https://bencho.dev/r/carousel.json（依赖 https://bencho.dev/r/bencho-tokens.json），许可证：MIT (cabralorenzo/bencho LICENSE - free block)
// 移植说明：完整保留零依赖手写弹簧物理内核、无限环形无边界拖拽惯性、卡片悬停 3D 下沉压痕/边缘反光、独立周期呼吸漂浮与键盘方向键导航；将 CSS 类名、keyframes 与 token 变量统一加 bencho-3d-carousel 前缀作用域隔离。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Carousel } from "./Carousel";

type BenchoMode = "default" | "spin" | "deep";

const MODES: readonly { key: BenchoMode; label: string }[] = [
  { key: "default", label: "默认交互" },
  { key: "spin", label: "自动慢转" },
  { key: "deep", label: "强景深宽轨" },
];

export default function Bencho3DCarouselDemo() {
  const [mode, setMode] = useState<BenchoMode>("default");

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={MODES} value={mode} onChange={setMode} />

      <div className="flex w-full items-center justify-center py-4">
        <Carousel
          orbit={mode === "deep" ? 156 : 138}
          depth={mode === "deep" ? 135 : 100}
          float={15}
          sink={50}
          settle={50}
          spin={mode === "spin" ? 14 : 0}
        />
      </div>

      <p className="text-center text-xs text-muted-foreground">
        左右拖拽无限循环甩动 · 悬停卡片触发弹簧 3D 压陷反光 · 聚焦后支持 ← → 切换
      </p>
    </div>
  );
}
