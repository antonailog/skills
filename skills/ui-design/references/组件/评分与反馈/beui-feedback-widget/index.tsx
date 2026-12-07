// 来源：https://beui.dev/components/blocks/feedback-widget（https://beui.dev/r/feedback-widget.json） · 许可证：MIT（starc007/ui-components）
// 移植：完整保留原作 FeedbackWidget、StatefulButton 字母级联动画、缓动曲线与 i18n 钩子；补齐作用域化的成功绿与庆祝粒子变量（--beui-fw-*），并在 Demo 框内演示正常提交、失败重试与左下角中文文案。
import { useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import "./beui-feedback-widget.css";
import { FeedbackWidget } from "./feedback-widget";

const VARIANTS = [
  { key: "success", label: "正常提交（发送→成功）" },
  { key: "error", label: "模拟失败（错误→重试）" },
  { key: "bottom-left", label: "左下角 + 中文 i18n" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function BeuiFeedbackWidgetDemo() {
  const [variant, setVariant] = useState<Variant>("success");
  const [lastMessage, setLastMessage] = useState<string | null>(null);
  const failedOnceRef = useRef(false);

  const handleVariantChange = (next: Variant) => {
    setVariant(next);
    failedOnceRef.current = false;
  };

  return (
    <div className="beui-feedback-widget-root flex w-full max-w-lg flex-col items-center gap-4">
      <VariantTabs
        items={VARIANTS}
        value={variant}
        onChange={handleVariantChange}
      />

      <div className="relative h-[310px] w-full overflow-hidden rounded-xl border border-border bg-card/70 p-5">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/30" />
            <span className="h-2.5 w-24 rounded bg-muted" />
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {variant === "success" &&
              "点击右下角浮动按钮，输入任意内容提交：观察 StatefulButton 字母滚动加载、成功粒子爆裂与 1.6s 自动合拢。"}
            {variant === "error" &&
              "点击右下角按钮并提交：首次提交模拟网络失败进入错误态（保留草稿），点击 Try again 原地重试成功。"}
            {variant === "bottom-left" &&
              "点击左下角按钮：演示 position=\"bottom-left\" 反向变形展开与内置 labels i18n 中文覆盖。"}
          </p>
          {lastMessage && (
            <p className="text-xs text-foreground/80">
              最近收到反馈：“{lastMessage}”
            </p>
          )}
        </div>

        {variant === "success" && (
          <FeedbackWidget
            key="success"
            position="bottom-right"
            onSubmit={async ({ message }) => {
              await new Promise((r) => setTimeout(r, 900));
              setLastMessage(message.trim());
            }}
          />
        )}

        {variant === "error" && (
          <FeedbackWidget
            key="error"
            position="bottom-right"
            onSubmit={async ({ message }) => {
              await new Promise((r) => setTimeout(r, 700));
              if (!failedOnceRef.current) {
                failedOnceRef.current = true;
                throw new Error("Simulated network failure");
              }
              failedOnceRef.current = false;
              setLastMessage(message.trim());
            }}
          />
        )}

        {variant === "bottom-left" && (
          <FeedbackWidget
            key="bottom-left"
            position="bottom-left"
            labels={{
              title: "帮助我们改进",
              placeholder: "写下你的想法或反馈问题",
              cancel: "取消",
              submit: "提交",
              sending: "发送中",
              sentTitle: "感谢反馈！",
              sentDescription: "你的建议会帮助我们把产品打磨得更好。",
            }}
            onSubmit={async ({ message }) => {
              await new Promise((r) => setTimeout(r, 900));
              setLastMessage(message.trim());
            }}
          />
        )}
      </div>
    </div>
  );
}
