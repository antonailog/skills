// 来源: https://magicui.design/r/highlighter.json | 许可证: MIT (https://github.com/magicuidesign/magicui/blob/main/LICENSE.md)
// 移植说明: 保留原作 rough-notation 手绘笔迹标注与 ResizeObserver 折行重绘，Demo 还原官方组合句并补充 7 种笔迹形态一览与描边遍数交互。

import { useState } from "react";
import { RotateCw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Highlighter, type AnnotationAction } from "./highlighter";

type Variant = "sentence" | "gallery" | "playground";

const VARIANTS: readonly { key: Variant; label: string }[] = [
  { key: "sentence", label: "经典句内组合" },
  { key: "gallery", label: "全部 7 种笔迹" },
  { key: "playground", label: "自由调参" },
];

const ACTIONS: readonly {
  key: AnnotationAction;
  label: string;
  color: string;
  sample: string;
}[] = [
  { key: "highlight", label: "荧光笔", color: "#fde047", sample: "重点高亮" },
  { key: "underline", label: "下划线", color: "#ff9800", sample: "手绘下划线" },
  { key: "box", label: "方框", color: "#3b82f6", sample: "框选关键词" },
  { key: "circle", label: "圆圈", color: "#ec4899", sample: "手绘圈选" },
  { key: "strike-through", label: "删除线", color: "#ef4444", sample: "划掉旧方案" },
  { key: "crossed-off", label: "交叉划掉", color: "#f97316", sample: "废弃文案" },
  { key: "bracket", label: "括号", color: "#10b981", sample: "旁注区间" },
];

export default function MagicuiHighlighterDemo() {
  const [variant, setVariant] = useState<Variant>("sentence");
  const [replayKey, setReplayKey] = useState(0);
  const [selectedAction, setSelectedAction] =
    useState<AnnotationAction>("highlight");
  const [iterations, setIterations] = useState(2);

  const activeMeta =
    ACTIONS.find((a) => a.key === selectedAction) ?? ACTIONS[0];

  return (
    <div className="flex w-full flex-col items-center gap-5 py-4">
      <VariantTabs
        items={VARIANTS}
        value={variant}
        onChange={(next) => {
          setVariant(next);
          setReplayKey((k) => k + 1);
        }}
      />

      {variant === "sentence" && (
        <div
          key={`sentence-${replayKey}`}
          className="flex min-h-40 w-full items-center justify-center rounded-xl border border-neutral-200/80 bg-white/80 px-6 py-10 text-center dark:border-neutral-800 dark:bg-neutral-950/60"
        >
          <p className="max-w-md text-xl leading-relaxed font-medium text-neutral-900 sm:text-2xl dark:text-neutral-100">
            The{" "}
            <Highlighter action="underline" color="#FF9800" strokeWidth={2}>
              Magic UI Highlighter
            </Highlighter>{" "}
            makes important{" "}
            <Highlighter action="highlight" color="#87CEFA">
              <span className="dark:text-neutral-950">text stand out</span>
            </Highlighter>{" "}
            effortlessly.
          </p>
        </div>
      )}

      {variant === "gallery" && (
        <div
          key={`gallery-${replayKey}`}
          className="grid w-full grid-cols-2 gap-x-6 gap-y-7 rounded-xl border border-neutral-200/80 bg-white/80 px-6 py-8 sm:grid-cols-3 dark:border-neutral-800 dark:bg-neutral-950/60"
        >
          {ACTIONS.map((item) => (
            <div
              key={item.key}
              className="flex flex-col items-center justify-center gap-2 text-center"
            >
              <span className="text-base font-medium text-neutral-900 dark:text-neutral-100">
                <Highlighter
                  action={item.key}
                  color={item.color}
                  strokeWidth={item.key === "highlight" ? 1.5 : 2}
                  padding={item.key === "circle" ? 6 : 3}
                >
                  <span
                    className={
                      item.key === "highlight" ? "dark:text-neutral-950" : ""
                    }
                  >
                    {item.sample}
                  </span>
                </Highlighter>
              </span>
              <span className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
                {item.key}
              </span>
            </div>
          ))}
        </div>
      )}

      {variant === "playground" && (
        <div className="flex w-full flex-col items-center gap-4">
          <div className="flex min-h-36 w-full items-center justify-center rounded-xl border border-neutral-200/80 bg-white/80 px-6 py-8 dark:border-neutral-800 dark:bg-neutral-950/60">
            <span className="text-2xl font-semibold text-neutral-900 sm:text-3xl dark:text-neutral-100">
              <Highlighter
                key={`play-${selectedAction}-${iterations}-${replayKey}`}
                action={selectedAction}
                color={activeMeta.color}
                iterations={iterations}
                strokeWidth={selectedAction === "highlight" ? 1.5 : 2}
                padding={selectedAction === "circle" ? 8 : 4}
              >
                <span
                  className={
                    selectedAction === "highlight"
                      ? "dark:text-neutral-950"
                      : ""
                  }
                >
                  Hand-drawn Emphasis
                </span>
              </Highlighter>
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {ACTIONS.map((a) => (
              <button
                key={a.key}
                type="button"
                onClick={() => setSelectedAction(a.key)}
                className={
                  selectedAction === a.key
                    ? "cursor-pointer rounded-md bg-neutral-900 px-2.5 py-1 text-xs font-medium text-white dark:bg-white dark:text-neutral-900"
                    : "cursor-pointer rounded-md border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
                }
              >
                {a.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
            <span>描边遍数 iterations</span>
            {[1, 2, 3].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setIterations(n)}
                className={
                  iterations === n
                    ? "cursor-pointer rounded-md bg-neutral-900 px-2 py-0.5 font-mono text-white dark:bg-white dark:text-neutral-900"
                    : "cursor-pointer rounded-md border border-neutral-300 bg-white px-2 py-0.5 font-mono text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
                }
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setReplayKey((k) => k + 1)}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
      >
        <RotateCw className="size-3.5" />
        重放手绘笔迹
      </button>
    </div>
  );
}
