// 来源：https://ui.watermelon.sh/animated-components/feedback（registry.watermelon.sh/r/feedback.json & quick-feedback.json） · 许可证：MIT（WatermelonCorp/watermelon-platform）
// 移植：完整保留原作 feedback 与 quick-feedback 两个微交互组件、react-icons/fa6、@hugeicons/react 与 react-use-measure 测量缩放；移除 textarea 自动聚焦，并为 LayoutGroup / layoutId 加前缀隔离。
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { FeedbackComponent } from "./feedback";
import { QuickFeedback } from "./quick-feedback";

const VARIANTS = [
  { key: "feedback", label: "Feedback（变形书面反馈）" },
  { key: "quick", label: "Quick Feedback（即时撤销）" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function WatermelonFeedbackDemo() {
  const [variant, setVariant] = useState<Variant>("feedback");
  const [lastSubmit, setLastSubmit] = useState<{
    rating: "up" | "down";
    feedback: string;
  } | null>(null);

  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "feedback" ? (
        <div className="flex w-full flex-col items-center">
          <FeedbackComponent
            onSubmit={(data) => {
              setLastSubmit(data);
            }}
          />
          {lastSubmit && (
            <p className="text-muted-foreground text-xs">
              已提交：{lastSubmit.rating === "up" ? "赞同" : "反对"}
              {lastSubmit.feedback.trim()
                ? ` · “${lastSubmit.feedback.trim()}”`
                : "（未附文字）"}
            </p>
          )}
        </div>
      ) : (
        <div className="flex min-h-[200px] w-full flex-col items-center justify-center gap-3">
          <QuickFeedback />
          <p className="text-muted-foreground text-xs">
            点击拇指后平滑变形为确认胶囊，可点 Undo 撤回
          </p>
        </div>
      )}
    </div>
  );
}
