// 自建仿制：参考 https://shadcnstore.com/blocks/marketing/pricing-sections#pricing-section-7，不是原作代码
// 说明：按原站独立预览页与截图自建三滑块按量计费定价器（7 档离散滑块 + 免费额度与超额说明 + Standard/Volume/Enterprise 三档阶梯折扣 + Monthly/Yearly 18% 年付切换 + NumberFlow 滚动数字），放进 560px 高迷你落地页框。

import { UsagePricingSection } from "./usage-pricing";

export default function Demo() {
  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <div className="h-full overflow-y-auto">
        <div className="flex min-h-full items-center justify-center">
          <UsagePricingSection />
        </div>
      </div>
    </div>
  );
}
