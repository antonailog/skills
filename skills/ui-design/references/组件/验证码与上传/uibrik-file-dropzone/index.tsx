// 自建仿制：参考 https://uibrik.com/components/file-dropzone，不是原作代码
// 说明：按原站组件截图与调研说明自建：虚线拖拽落区、容器拖拽唤醒与落手前计数预警、环形批量总进度与实时速率/ETA 统计、
// 失败重试/暂停继续/清除已完成，以及基于 @dnd-kit/sortable 的 6 点手柄拖拽排序；遵循候选页约定不挂全局 window 拖放。

import { useRef, useState } from "react";
import { AlertTriangle, FilePlus2, Hand, RotateCcw } from "lucide-react";
import {
  UibrikFileDropzone,
  type UibrikFileDropzoneHandle,
} from "./file-dropzone";

export default function UibrikFileDropzoneDemo() {
  const dropzoneRef = useRef<UibrikFileDropzoneHandle>(null);
  const [simMode, setSimMode] = useState<"none" | "wake" | "overflow">("none");

  const toggleSim = (next: "wake" | "overflow") => {
    const resolved = simMode === next ? "none" : next;
    setSimMode(resolved);
    dropzoneRef.current?.setSimulatedDrag(resolved);
  };

  return (
    <div className="flex w-full flex-col items-center gap-3.5">
      <div className="flex w-full max-w-[560px] flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => dropzoneRef.current?.addMockFile()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <FilePlus2 className="size-3.5" />
            添加示例文件
          </button>

          <button
            type="button"
            onClick={() => toggleSim("wake")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-medium transition-colors ${
              simMode === "wake"
                ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900"
                : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            }`}
          >
            <Hand className="size-3.5" />
            拖拽唤醒态
          </button>

          <button
            type="button"
            onClick={() => toggleSim("overflow")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-medium transition-colors ${
              simMode === "overflow"
                ? "border-red-600 bg-red-600 text-white"
                : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            }`}
          >
            <AlertTriangle className="size-3.5" />
            超限预警态
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setSimMode("none");
            dropzoneRef.current?.resetDemoQueue();
          }}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1.5 font-medium text-neutral-500 transition-colors hover:bg-neutral-200/70 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
        >
          <RotateCcw className="size-3.5" />
          重置队列
        </button>
      </div>

      <UibrikFileDropzone ref={dropzoneRef} maxFiles={6} maxSizeMB={25} />
    </div>
  );
}
