// 来源：https://uipkge.dev/react/blocks/exit-intent-survey/（https://uipkge.dev/r/react/exit-intent-survey.json） · 许可证：MIT（uday-a/uipkge-registry）
// 移植：将全屏 Radix Dialog 与 document mouseout 改为卡片内局部遮罩与顶部移出检测，避免与同页其他 Demo 抢 Esc/焦点；补齐本地 ToggleGroup 组件并将 sessionStorage 改为可重置的本地状态。
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ExitIntentSurvey } from "./exit-intent-survey";

const VARIANTS = [
  { key: "open", label: "调查弹窗（默认展开）" },
  { key: "exit-trigger", label: "退出意图触发演示" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function UipkgeExitIntentSurveyDemo() {
  const [variant, setVariant] = useState<Variant>("open");

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <ExitIntentSurvey
        key={variant}
        defaultOpen={variant === "open"}
        mode={variant}
      />
    </div>
  );
}
