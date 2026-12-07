// 来源：https://kokonutui.com/docs/components/notification-stack （Kokonut UI，kokonut-labs/kokonutui） · 许可证：MIT
// 移植：NotificationStack.tsx 照原作搬运，外层包卡片容器并加右上角「重放」按钮以便滑走全部通知后重置继续试用。
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import NotificationStack from "./NotificationStack";

export default function Demo() {
  const [run, setRun] = useState(0);
  const [dismissedCount, setDismissedCount] = useState(0);

  const reset = () => {
    setRun((r) => r + 1);
    setDismissedCount(0);
  };

  return (
    <div className="relative flex min-h-[390px] w-full flex-col items-center justify-start overflow-hidden rounded-xl border border-border bg-background px-6 pt-12 pb-6">
      <button
        type="button"
        onClick={reset}
        className="absolute top-3 right-3 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <RotateCcw className="size-3.5" />
        重放{dismissedCount > 0 ? ` (${dismissedCount} 已关)` : ""}
      </button>

      <NotificationStack
        key={run}
        onDismiss={() => setDismissedCount((c) => c + 1)}
      />
    </div>
  );
}
