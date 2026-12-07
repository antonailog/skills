// 来源：https://kokonutui.com/docs/components/undo-button （KokonutUI，kokonut-labs/kokonutui，MIT）
// 移植：undo-button.tsx 照原作；Cmd/Ctrl+Z 从 window 改到按钮外层（候选页不挂全局快捷键），点过按钮、焦点还在按钮上时按 Cmd/Ctrl+Z 能撤。
// Demo：原作文档没有预览示例，这里放默认的 Archive（5 秒倒计时、完成 2.4 秒后复原）和一个换了文字和图标的 Delete，
// 下方一行显示最近触发的回调（onAction / onUndo / onCommit），看得出「时间到了才真正执行」。
import { useState } from "react";
import { Trash2 } from "lucide-react";
import UndoButton from "./undo-button";

export default function Demo() {
  const [log, setLog] = useState<string[]>([]);
  const push = (s: string) => setLog((l) => [s, ...l].slice(0, 3));

  return (
    <div className="grid w-full justify-items-center gap-6 py-8">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <UndoButton
          onAction={() => push("Archive · onAction")}
          onUndo={() => push("Archive · onUndo")}
          onCommit={() => push("Archive · onCommit")}
        />
        <UndoButton
          label="Delete"
          doneLabel="Deleted"
          icon={Trash2}
          onAction={() => push("Delete · onAction")}
          onUndo={() => push("Delete · onUndo")}
          onCommit={() => push("Delete · onCommit")}
        />
      </div>
      <div className="flex h-5 items-center gap-3 font-mono text-xs text-zinc-500 dark:text-zinc-400">
        {log.map((x, i) => (
          <span key={`${log.length}-${i}`} className={i === 0 ? "text-zinc-900 dark:text-zinc-100" : undefined}>
            {x}
          </span>
        ))}
      </div>
    </div>
  );
}
