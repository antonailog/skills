// 来源：https://smoothui.dev/docs/blocks/pricing （https://smoothui.dev/r/pricing-2.json），许可证 MIT
// 移植：将 PricingModern、SmoothButton、ToggleGroup 与加前缀的 PriceFlow 关键帧和品牌色变量放进本目录；
// 演示：放进 560px 高迷你落地页框（overflow-y-auto），切换 Monthly / Annually 触发数字滚动刷新，点击方案按钮有即时反馈。

import PricingModern from "./pricing-modern";
import "./style.css";

export default function Demo() {
  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <div className="h-full overflow-y-auto">
        <PricingModern />
      </div>
    </div>
  );
}
