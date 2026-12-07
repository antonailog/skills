// 来源：https://kokonutui.com/docs/ai/ai-tool-approval （kokonut-labs/kokonutui，registry ai-tool-approval.json） · 许可证：MIT
// 移植：组件原样搬过来（自带演示数据和计时器）；Demo 外加一个「重放」按钮，随时从头再走一遍，原作只在三条都批完后才出现 Replay
import { useState } from "react";
import { RotateCcwIcon } from "lucide-react";
import AIToolApproval from "./ai-tool-approval";

export default function Demo() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex w-full justify-end">
        <button
          type="button"
          onClick={() => setRun((n) => n + 1)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <RotateCcwIcon className="size-3.5" />
          重放
        </button>
      </div>
      <AIToolApproval key={run} />
    </div>
  );
}
