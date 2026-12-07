// 来源：https://bencho.dev/r/particles.json（演示页 https://bencho.dev/blocks/particles） · 许可证：MIT（cabralorenzo/bencho；不含 Bencho 名称与山羊标）
// 移植说明：完整保留 720 粒子六角采样、帧率无关弹簧回弹、速度拉伸椭圆与点击冲击波变形，静止落稳自动停 rAF；将 bencho-tokens 与样式作用域化并加 bencho-particles- 前缀，支持点击画布与顶部切换条双向同步形态及粗细颗粒切换。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Particles, type Shape } from "./Particles";

const SHAPE_TABS: readonly { key: Shape; label: string }[] = [
  { key: "Circle", label: "圆形" },
  { key: "Square", label: "圆角方" },
  { key: "Flower", label: "五瓣花" },
];

export default function BenchoParticlesDemo() {
  const [shape, setShape] = useState<Shape>("Circle");
  const [grain, setGrain] = useState<"Fine" | "Coarse">("Fine");

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <VariantTabs items={SHAPE_TABS} value={shape} onChange={setShape} />
        <button
          type="button"
          onClick={() => setGrain((g) => (g === "Fine" ? "Coarse" : "Fine"))}
          className="cursor-pointer rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 shadow-sm transition-colors hover:border-neutral-500 hover:text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:text-white"
        >
          颗粒：{grain === "Fine" ? "细" : "粗"}
        </button>
      </div>
      <div className="bencho-particles-root relative flex w-full flex-col items-center justify-center overflow-hidden rounded-xl border px-3 py-2">
        <Particles shape={shape} grain={grain} reach={80} force={60} onShapeChange={setShape} />
        <p className="pointer-events-none pb-2 text-center text-xs text-neutral-500 select-none dark:text-neutral-400">
          滑动光标驱散粒子 · 点击画布触发冲击波并切换形态
        </p>
      </div>
    </div>
  );
}
