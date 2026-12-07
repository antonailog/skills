// 来源：https://bencho.dev/blocks/image-compare (cabralorenzo/bencho) | 许可证：MIT
// 移植改动：完整保留果冻弹簧弯曲分割线（clip-path: path() 同步弯曲）、拖拽擦洗、快速轻甩惯性滑翔至边缘与键盘方向键微调；CSS 类名与 token 加 bic- 前缀隔离并移除仅开发页使用的 .sxs；原作本地静态图替换为同构对位的 X-Ray / 彩色内联 SVG，补充标签显隐切换与一键轻甩演示按钮。

import { useRef, useState } from "react";
import { ArrowLeftToLine, ArrowRightToLine, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Compare, type CompareHandle } from "./compare";

type LabelMode = "labels" | "clean";

const MODES: readonly { key: LabelMode; label: string }[] = [
  { key: "labels", label: "显示标签" },
  { key: "clean", label: "隐藏标签" },
];

export default function BenchoImageCompareDemo() {
  const [mode, setMode] = useState<LabelMode>("labels");
  const [corner, setCorner] = useState(20);
  const [pct, setPct] = useState(50);
  const compareRef = useRef<CompareHandle>(null);

  return (
    <div className="bic-root flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs items={MODES} value={mode} onChange={setMode} />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => compareRef.current?.glideTo(0)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <ArrowLeftToLine className="size-3.5" />
            甩至左
          </button>
          <button
            type="button"
            onClick={() => compareRef.current?.glideTo(0.5)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <RotateCcw className="size-3.5" />
            居中
          </button>
          <button
            type="button"
            onClick={() => compareRef.current?.glideTo(1)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            甩至右
            <ArrowRightToLine className="size-3.5" />
          </button>
        </div>
      </div>

      <div className="flex w-full items-center justify-center py-2">
        <Compare
          ref={compareRef}
          labels={mode === "labels"}
          corner={corner}
          w={270}
          h={360}
          tags={["X-Ray", "Color"]}
          onPositionChange={(v) => setPct(Math.round(v * 100))}
        />
      </div>

      <div className="flex w-full max-w-sm items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-white/80 px-4 py-2.5 text-xs dark:border-neutral-800 dark:bg-neutral-900/80">
        <label className="flex flex-1 items-center gap-2.5">
          <span className="shrink-0 text-neutral-500 dark:text-neutral-400">圆角</span>
          <input
            type="range"
            min={0}
            max={28}
            value={corner}
            onChange={(e) => setCorner(Number(e.target.value))}
            className="w-full accent-neutral-900 dark:accent-white"
          />
          <span className="w-9 text-right font-mono text-neutral-800 dark:text-neutral-200">
            {corner}px
          </span>
        </label>
        <span className="font-mono text-neutral-500 dark:text-neutral-400">{pct}%</span>
      </div>
    </div>
  );
}
