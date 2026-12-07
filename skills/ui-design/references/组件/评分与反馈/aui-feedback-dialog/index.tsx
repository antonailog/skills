// 来源：https://www.assistant-ui.com/elements/feedback-dialog（https://r.assistant-ui.com/elements-feedback-dialog.json） · 许可证：MIT（assistant-ui/assistant-ui）
// 移植：保留原作 FeedbackDialog 与 surfaces 视觉原语，用本地 state 驱动多选原因芯片、可选备注、提交确认态与重置演示。
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { FeedbackDialog } from "./feedback-dialog";

const REASONS = [
  "Factually wrong",
  "Didn't follow instructions",
  "Too verbose",
  "Out of date",
  "Incomplete",
] as const;

export default function AuiFeedbackDialogDemo() {
  const [selected, setSelected] = useState<string[]>(["Factually wrong"]);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);

  const toggleReason = (reason: string) => {
    setSelected((prev) =>
      prev.includes(reason)
        ? prev.filter((item) => item !== reason)
        : [...prev, reason],
    );
  };

  const reset = () => {
    setSelected([]);
    setNote("");
    setSent(false);
  };

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <FeedbackDialog
        reasons={REASONS}
        selected={selected}
        note={note}
        sent={sent}
        onToggleReason={toggleReason}
        onNoteChange={setNote}
        onSubmit={() => setSent(true)}
      />

      {sent && (
        <button
          type="button"
          onClick={reset}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <RotateCcw className="size-3.5" />
          Reset demo
        </button>
      )}
    </div>
  );
}
