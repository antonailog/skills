// 来源：https://design.helpmarq.com/components/pricing-scale （https://design.helpmarq.com/r/pricing-scale.json），许可证 MIT
// 移植：组件本体放在 pricing-scale.tsx，ns-ui 色彩变量加前缀放进 style.css；
// 演示：放进 560px 高迷你落地页框，支持月付/年付切换、勾选左右方案功能项实时改变天平倾角与阻尼摆动、悬停单盘微倾反馈。

import { CounterpoiseTiers } from "./pricing-scale";
import "./style.css";

export default function Demo() {
  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <div className="h-full overflow-y-auto px-6 py-4">
        <div className="mx-auto max-w-4xl">
          <CounterpoiseTiers />
        </div>
      </div>
    </div>
  );
}
