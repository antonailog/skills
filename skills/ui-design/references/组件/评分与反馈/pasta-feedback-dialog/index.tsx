// 来源：https://pastaui.com/docs/component/feedback-dialog（https://pastaui.com/r/feedback-dialog.json） · 许可证：MIT（syeddhasnainn/pastaui）
// 移植：完整保留原作 @solar-icons/react 线性图标、Motion 弹簧展开与 pastaui-styles 的 LCH 卡片阴影（作用域化至 .pasta-feedback-dialog-root）；提供默认底栏与点踩展开双视角切换。
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import "./pasta-feedback-dialog.css";
import { FeedbackDialog } from "./feedback-dialog";

const REASONS = [
  "Inaccurate",
  "Incomplete",
  "Too verbose",
  "Off-topic",
  "Formatting issue",
];

const SAMPLE_REPLY =
  "You can batch independent state updates inside React 19 event handlers automatically, reducing redundant re-renders without manual wrappers.";

const MODES = [
  { key: "collapsed", label: "默认底栏" },
  { key: "expanded", label: "点踩展开" },
] as const;

type Mode = (typeof MODES)[number]["key"];

export default function PastaFeedbackDialogDemo() {
  const [mode, setMode] = useState<Mode>("collapsed");

  return (
    <div className="pasta-feedback-dialog-root flex w-full max-w-md flex-col items-center gap-4">
      <VariantTabs items={MODES} value={mode} onChange={setMode} />

      <div className="w-full space-y-2.5">
        <p className="text-sm leading-relaxed text-foreground/90">{SAMPLE_REPLY}</p>
        <FeedbackDialog
          key={mode}
          defaultRating={mode === "expanded" ? "down" : null}
          reasons={REASONS}
          onCopy={() => {
            if (typeof navigator !== "undefined" && navigator.clipboard) {
              navigator.clipboard.writeText(SAMPLE_REPLY).catch(() => {});
            }
          }}
        />
      </div>
    </div>
  );
}
