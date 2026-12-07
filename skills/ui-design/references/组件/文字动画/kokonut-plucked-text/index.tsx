// 来源: https://kokonutui.com/r/plucked-text.json | 许可证: MIT (https://github.com/kokonut-labs/kokonutui/blob/main/LICENSE)
// 移植说明: 保留原作完整多阶驻波阻尼振子物理求解、鼠标扫弦、按住拉成 V 字松手弹回与进视口轻拨亮相，CSS 变量加 kokonut-plucked-text 前缀。

import { useState } from "react";
import { RotateCw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import PluckedText from "./plucked-text";

type Variant = "default" | "taut" | "loose" | "custom";

const VARIANTS: readonly { key: Variant; label: string }[] = [
  { key: "default", label: "标准张力" },
  { key: "taut", label: "紧绷高音" },
  { key: "loose", label: "松弛低音" },
  { key: "custom", label: "自定义文案" },
];

export default function KokonutPluckedTextDemo() {
  const [variant, setVariant] = useState<Variant>("default");
  const [customText, setCustomText] = useState("Pluck & release");
  const [strumEnabled, setStrumEnabled] = useState(true);
  const [pluckKey, setPluckKey] = useState(0);

  const config =
    variant === "taut"
      ? { text: "Snap & Ring", tension: 1.85, strum: true }
      : variant === "loose"
        ? { text: "Slow resonance", tension: 0.55, strum: true }
        : variant === "custom"
          ? {
              text: customText || "Pluck me",
              tension: 1,
              strum: strumEnabled,
            }
          : { text: "Good vibrations", tension: 1, strum: true };

  return (
    <div className="flex w-full flex-col items-center gap-5 py-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="flex min-h-48 w-full items-center justify-center rounded-xl border border-neutral-200/80 bg-white/80 px-4 py-8 dark:border-neutral-800 dark:bg-neutral-950/60">
        <PluckedText
          key={`${variant}-${pluckKey}`}
          text={config.text}
          tension={config.tension}
          strum={config.strum}
        />
      </div>

      {variant === "custom" && (
        <div className="flex w-full max-w-md flex-wrap items-center justify-center gap-2.5">
          <input
            type="text"
            value={customText}
            maxLength={20}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder="输入一行文字（最多 20 字）"
            aria-label="拨弦文字内容"
            className="min-w-44 flex-1 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-center text-sm text-neutral-900 outline-none focus:border-neutral-500 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
          />
          <button
            type="button"
            onClick={() => setStrumEnabled((v) => !v)}
            className={
              strumEnabled
                ? "cursor-pointer rounded-md bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white dark:bg-white dark:text-neutral-900"
                : "cursor-pointer rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
            }
          >
            扫弦：{strumEnabled ? "开" : "关"}
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setPluckKey((k) => k + 1)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
        >
          <RotateCw className="size-3.5" />
          轻拨演示
        </button>
        <span className="text-xs text-neutral-500 dark:text-neutral-400">
          鼠标快速上下划过可扫弦，按住文字向下拖拽拉成 V 字再松手弹回
        </span>
      </div>
    </div>
  );
}
