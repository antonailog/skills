// 来源: https://kokonutui.com/r/dynamic-text.json | 许可证: MIT (https://github.com/kokonut-labs/kokonutui/blob/main/LICENSE)
// 移植说明: 保留原作零依赖 rAF 物理形变引擎与三种模式（morph 共享字母弧线飞移/数字滚动、decode 乱码逐位锁定、cycle 多语问候节奏），CSS 变量名加 kokonut-dynamic-text 前缀防冲突。

import { useState } from "react";
import { RotateCw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import DynamicText from "./dynamic-text";

type Variant = "morph" | "decode" | "cycle" | "numbers";

const VARIANTS: readonly { key: Variant; label: string }[] = [
  { key: "morph", label: "弧线形变" },
  { key: "decode", label: "乱码解码" },
  { key: "cycle", label: "问候节奏" },
  { key: "numbers", label: "数字滚动" },
];

const MORPH_PRESETS = ["Create", "Iterate", "Repeat", "Ship", "Listen", "Silent"];
const NUMBER_PRESETS = ["$49.00", "$128.50", "$1,024.00", "$89.99"];

export default function KokonutDynamicTextDemo() {
  const [variant, setVariant] = useState<Variant>("morph");
  const [manualWord, setManualWord] = useState<string | null>(null);
  const [priceIndex, setPriceIndex] = useState(0);
  const [cycleKey, setCycleKey] = useState(0);
  const [cycleDone, setCycleDone] = useState(false);

  return (
    <div className="flex w-full flex-col items-center gap-6 py-4">
      <VariantTabs
        items={VARIANTS}
        value={variant}
        onChange={(next) => {
          setVariant(next);
          setManualWord(null);
          setCycleDone(false);
        }}
      />

      {variant === "morph" && (
        <div className="flex w-full flex-col items-center gap-5">
          <div className="flex min-h-36 w-full items-center justify-center overflow-hidden rounded-xl border border-neutral-200/80 bg-white/80 px-6 py-10 dark:border-neutral-800 dark:bg-neutral-950/60">
            <DynamicText
              mode="morph"
              text={manualWord ?? undefined}
              words={MORPH_PRESETS}
              interval={2000}
              className="text-4xl font-semibold tracking-tight text-neutral-900 sm:text-5xl dark:text-neutral-100"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {MORPH_PRESETS.map((word) => {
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
              onClick={() => setManualWord(null)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              <RotateCw className="size-3" />
              自动轮播
            </button>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            点击任意词可中途打断并重定向；共享字母沿浅弧线飞移（试试 Listen ↔ Silent）
          </p>
        </div>
      )}

      {variant === "decode" && (
        <div className="flex w-full flex-col items-center gap-4">
          <div className="flex min-h-36 w-full items-center justify-center rounded-xl border border-neutral-200/80 bg-neutral-950 px-6 py-10 text-neutral-100">
            <DynamicText
              mode="decode"
              interval={2600}
              className="text-xl font-medium tracking-tight sm:text-3xl"
            />
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            等宽字符格随机跳动并自左向右依次闪绿锁定，仅重算变化位
          </p>
        </div>
      )}

      {variant === "cycle" && (
        <div className="flex w-full flex-col items-center gap-5">
          <div className="flex min-h-36 w-full items-center justify-center overflow-hidden rounded-xl border border-neutral-200/80 bg-white/80 px-6 py-10 dark:border-neutral-800 dark:bg-neutral-950/60">
            <DynamicText
              key={cycleKey}
              mode="cycle"
              onComplete={() => setCycleDone(true)}
              className="text-4xl font-semibold tracking-tight text-neutral-900 sm:text-5xl dark:text-neutral-100"
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setCycleDone(false);
                setCycleKey((k) => k + 1);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
            >
              <RotateCw className="size-3.5" />
              重放多语问候
            </button>
            <span className="text-xs text-neutral-500 dark:text-neutral-400">
              {cycleDone ? "已完成单次节奏停驻" : "首词停顿 → 中段加速 → 末词落定"}
            </span>
          </div>
        </div>
      )}

      {variant === "numbers" && (
        <div className="flex w-full flex-col items-center gap-5">
          <div className="flex min-h-36 w-full items-center justify-center overflow-hidden rounded-xl border border-neutral-200/80 bg-white/80 px-6 py-10 dark:border-neutral-800 dark:bg-neutral-950/60">
            <DynamicText
              mode="morph"
              text={NUMBER_PRESETS[priceIndex]}
              className="text-4xl font-semibold tracking-tight text-neutral-900 sm:text-5xl dark:text-neutral-100"
            />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {NUMBER_PRESETS.map((price, idx) => (
              <button
                key={price}
                type="button"
                onClick={() => setPriceIndex(idx)}
                className={
                  priceIndex === idx
                    ? "cursor-pointer rounded-md bg-neutral-900 px-3 py-1.5 font-mono text-xs font-medium text-white dark:bg-white dark:text-neutral-900"
                    : "cursor-pointer rounded-md border border-neutral-300 bg-white px-3 py-1.5 font-mono text-xs font-medium text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
                }
              >
                {price}
              </button>
            ))}
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            按右侧数字位对齐，增减数值自动朝对应方向上下滚动
          </p>
        </div>
      )}
    </div>
  );
}
