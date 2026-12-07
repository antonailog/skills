// 来源：https://sureui.com/blocks （SureUI file-manager-01，aidankmcalister/sureui） | 许可证：MIT（仓库 LICENSE）
// 移植说明：完整保留 SureUI 的 FileManager、ConfirmDialog、Consequences、TypeToConfirm、ConfirmButton、confirmation 状态机与 undoToast；将 AlertDialog 与 sonner Toaster 通过专属容器与 toasterId 限定在 Demo 卡片内（禁用全局快捷键 hotkey={[]}），避免干扰候选页其他组件。

import * as React from "react";
import { RotateCcw } from "lucide-react";
import { Toaster } from "sonner";
import "sonner/dist/styles.css";
import { Button } from "@/ui/button";
import { AlertDialogContainerProvider } from "./alert-dialog";
import { FileManager } from "./file-manager";
import { SUREUI_FILE_MANAGER_TOASTER_ID } from "./undo-toast";
import "./sureui-file-manager-trash.css";

function useIsDark() {
  const [dark, setDark] = React.useState(
    () => typeof document !== "undefined" && document.documentElement.classList.contains("dark"),
  );
  React.useEffect(() => {
    const el = document.documentElement;
    const update = () => setDark(el.classList.contains("dark"));
    update();
    const mo = new MutationObserver(update);
    mo.observe(el, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);
  return dark;
}

export default function SureUIFileManagerTrashDemo() {
  const [container, setContainer] = React.useState<HTMLDivElement | null>(null);
  const [resetKey, setResetKey] = React.useState(0);
  const isDark = useIsDark();

  return (
    <div className="flex w-full max-w-[540px] flex-col items-center gap-3">
      <div
        ref={setContainer}
        className="sureui-file-manager-trash-stage relative flex min-h-[430px] w-full flex-col justify-start overflow-hidden rounded-xl p-1"
      >
        <AlertDialogContainerProvider container={container}>
          <FileManager key={resetKey} />
        </AlertDialogContainerProvider>
        <Toaster
          id={SUREUI_FILE_MANAGER_TOASTER_ID}
          theme={isDark ? "dark" : "light"}
          position="bottom-right"
          hotkey={[]}
          offset={12}
        />
      </div>
      <div className="flex w-full items-center justify-between px-1 text-xs text-muted-foreground">
        <span>勾选文件移入回收站触发撤销 Toast，切到 Trash 输入 &quot;empty trash&quot; 清空</span>
        <Button
          variant="ghost"
          size="xs"
          onClick={() => setResetKey((k) => k + 1)}
          className="shrink-0 text-muted-foreground hover:text-foreground"
        >
          <RotateCcw className="size-3" />
          重置演示
        </Button>
      </div>
    </div>
  );
}
