// 来源: https://kokonutui.com/r/split-flap-text.json | 许可证: MIT (https://github.com/kokonut-labs/kokonutui/blob/main/LICENSE)
// 移植说明: 保留原作完整单向滚筒机械翻牌逻辑与 Web Animations API 铰链动画；
// Demo 提供航显轮播、复古琥珀屏、浅色象牙板与自由输入四个变体，并支持手动切词。

import { useState } from "react";
import { RotateCw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import SplitFlapText from "./split-flap-text";

type Variant = "auto" | "amber" | "light" | "custom";

const VARIANTS: readonly { key: Variant; label: string }[] = [
  { key: "auto", label: "航显轮播" },
  { key: "amber", label: "复古琥珀" },
  { key: "light", label: "浅色板面" },
  { key: "custom", label: "自由输入" },
];

const DEFAULT_WORDS = ["NOW BOARDING", "GATE 12", "ON TIME", "LAST CALL"];
const AMBER_WORDS = ["TOKYO  09:40", "PARIS  11:15", "ZURICH 14:05", "SEOUL  18:30"];
const LIGHT_WORDS = ["OPEN", "WAIT", "DONE", "NEXT"];
const CUSTOM_PRESETS = ["DEPARTURE", "BOARDING", "GATE B07", "DELAYED"];

export default function KokonutSplitFlapTextDemo() {
  const [variant, setVariant] = useState<Variant>("auto");
  const [manualWord, setManualWord] = useState<string | null>(null);
  const [customText, setCustomText] = useState("DEPARTURE");
  const [replayKey, setReplayKey] = useState(0);

  return (
    <div className="flex w-full flex-col items-center gap-6 py-4">
      <VariantTabs
        items={VARIANTS}
        value={variant}
        onChange={(next) => {
          setVariant(next);
          setManualWord(null);
        }}
      />

      {variant === "auto" && (
        <div className="flex w-full flex-col items-center gap-5">
          <div className="flex min-h-28 w-full items-center justify-center rounded-xl border border-neutral-200/80 bg-neutral-100/70 px-4 py-6 dark:border-neutral-800 dark:bg-neutral-950/70">
            <SplitFlapText
              key={`auto-${replayKey}`}
              text={manualWord ?? undefined}
              words={DEFAULT_WORDS}
              length={12}
              interval={3800}
              className="text-2xl sm:text-4xl"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {DEFAULT_WORDS.map((word) => {
              const active = manualWord === word;
              return (
                <button
                  key={word}
                  type="button"
                  onClick={() => setManualWord(active ? null : word)}
                  className={
                    active
                      ? "cursor-pointer rounded-md bg-neutral-900 px-2.5 py-1 text-xs font-medium text-white transition-colors dark:bg-white dark:text-neutral-900"
                      : "cursor-pointer rounded-md border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
                  }
                >
                  {word}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setManualWord(null);
                setReplayKey((k) => k + 1);
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              <RotateCw className="size-3" />
              自动轮播
            </button>
          </div>
        </div>
      )}

      {variant === "amber" && (
        <div className="flex w-full flex-col items-center gap-4">
          <div className="flex min-h-28 w-full items-center justify-center rounded-xl border border-amber-950/40 bg-zinc-950 px-4 py-6 shadow-inner">
            <SplitFlapText
              words={AMBER_WORDS}
              length={12}
              interval={3200}
              className="text-2xl sm:text-4xl"
              tileClassName="bg-zinc-900 text-amber-300 shadow-[inset_0_0_0_1px_rgb(251_191_36/0.18)]"
            />
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            通过 <code className="font-mono">tileClassName</code> 定制航显暗底琥珀字色
          </p>
        </div>
      )}

      {variant === "light" && (
        <div className="flex w-full flex-col items-center gap-4">
          <div className="flex min-h-28 w-full items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-6 dark:border-neutral-800 dark:bg-neutral-900">
            <SplitFlapText
              words={LIGHT_WORDS}
              length={4}
              interval={2600}
              className="text-4xl sm:text-5xl"
              tileClassName="bg-white text-zinc-900 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12),0_1px_2px_rgb(0_0_0/0.06)]"
            />
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            浅色翻牌格，中轴铰链与翻落阴影清晰可见
          </p>
        </div>
      )}

      {variant === "custom" && (
        <div className="flex w-full flex-col items-center gap-4">
          <div className="flex min-h-28 w-full items-center justify-center rounded-xl border border-neutral-200/80 bg-neutral-100/70 px-4 py-6 dark:border-neutral-800 dark:bg-neutral-950/70">
            <SplitFlapText
              text={customText}
              length={10}
              className="text-2xl sm:text-4xl"
            />
          </div>
          <div className="flex w-full max-w-md flex-col items-center gap-2.5">
            <input
              type="text"
              value={customText}
              maxLength={10}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="输入英文或数字（最多 10 位）"
              aria-label="翻牌文字内容"
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-center font-mono text-sm uppercase tracking-wider text-neutral-900 outline-none focus:border-neutral-500 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
            />
            <div className="flex flex-wrap justify-center gap-1.5">
              {CUSTOM_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setCustomText(preset)}
                  className="cursor-pointer rounded-md border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
