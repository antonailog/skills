// 来源: https://www.fancycomponents.dev/r/text-rotate.json | 许可证: MIT (https://github.com/danielpetho/fancy/blob/main/LICENSE)
// 移植说明: 还原 Fancy Components 官方彩色胶囊自适应宽度演示（LayoutGroup + TextRotate），
// 补充交错方向(staggerFrom)切换与 ref 手动控制(previous/next/jumpTo/reset)变体。

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { LayoutGroup, motion } from "motion/react";
import { VariantTabs } from "@/lib/variant-tabs";
import TextRotate, { type TextRotateRef } from "./text-rotate";

type Variant = "pill" | "stagger" | "manual";
type StaggerFrom = "first" | "last" | "center" | "random";

const VARIANTS: readonly { key: Variant; label: string }[] = [
  { key: "pill", label: "经典胶囊" },
  { key: "stagger", label: "交错方向" },
  { key: "manual", label: "手动控制" },
];

const PILL_TEXTS = [
  "work!",
  "fancy ✽",
  "right",
  "fast",
  "fun",
  "rock",
  "🕶️🕶️🕶️",
];

const STAGGER_OPTIONS: readonly { key: StaggerFrom; label: string }[] = [
  { key: "first", label: "first" },
  { key: "last", label: "last" },
  { key: "center", label: "center" },
  { key: "random", label: "random" },
];

const MANUAL_TEXTS = [
  "Prototype",
  "Animate",
  "Polish & Ship",
  "Iterate",
];

export default function FancyTextRotateDemo() {
  const [variant, setVariant] = useState<Variant>("pill");
  const [staggerFrom, setStaggerFrom] = useState<StaggerFrom>("last");
  const [manualIndex, setManualIndex] = useState(0);
  const manualRef = useRef<TextRotateRef>(null);

  return (
    <div className="flex w-full flex-col items-center gap-6 py-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "pill" && (
        <div className="flex min-h-40 w-full items-center justify-center rounded-xl border border-neutral-200/80 bg-white/80 px-6 py-10 dark:border-neutral-800 dark:bg-neutral-950/60">
          <LayoutGroup>
            <motion.div
              className="flex flex-wrap items-center justify-center text-3xl font-light tracking-tight text-neutral-900 sm:text-4xl dark:text-neutral-100"
              layout
            >
              <motion.span
                className="pt-0.5 sm:pt-1"
                layout
                transition={{ type: "spring", damping: 30, stiffness: 400 }}
              >
                Make it{" "}
              </motion.span>
              <TextRotate
                texts={PILL_TEXTS}
                mainClassName="ml-2 overflow-hidden rounded-lg bg-[#ff5941] px-3 py-1 font-medium text-white justify-center"
                staggerFrom="last"
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "-120%" }}
                staggerDuration={0.025}
                splitLevelClassName="overflow-hidden pb-0.5 sm:pb-1"
                transition={{ type: "spring", damping: 30, stiffness: 400 }}
                rotationInterval={2000}
              />
            </motion.div>
          </LayoutGroup>
        </div>
      )}

      {variant === "stagger" && (
        <div className="flex w-full flex-col items-center gap-5">
          <div className="flex min-h-40 w-full items-center justify-center rounded-xl border border-neutral-200/80 bg-white/80 px-6 py-10 dark:border-neutral-800 dark:bg-neutral-950/60">
            <LayoutGroup>
              <motion.div
                className="flex flex-wrap items-center justify-center gap-2 text-2xl font-medium text-neutral-800 sm:text-3xl dark:text-neutral-100"
                layout
              >
                <motion.span
                  layout
                  transition={{ type: "spring", damping: 30, stiffness: 400 }}
                >
                  Motion feels
                </motion.span>
                <TextRotate
                  key={staggerFrom}
                  texts={["crisp", "tactile", "effortless", "alive"]}
                  mainClassName="overflow-hidden rounded-lg bg-neutral-900 px-3 py-1 text-white dark:bg-white dark:text-neutral-900"
                  staggerFrom={staggerFrom}
                  staggerDuration={0.035}
                  initial={{ y: "100%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: "-120%", opacity: 0 }}
                  splitLevelClassName="overflow-hidden pb-0.5"
                  transition={{ type: "spring", damping: 28, stiffness: 360 }}
                  rotationInterval={2000}
                />
              </motion.div>
            </LayoutGroup>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
            <span>staggerFrom</span>
            {STAGGER_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setStaggerFrom(opt.key)}
                className={
                  staggerFrom === opt.key
                    ? "cursor-pointer rounded-md bg-neutral-900 px-2.5 py-1 font-mono text-xs text-white dark:bg-white dark:text-neutral-900"
                    : "cursor-pointer rounded-md border border-neutral-300 bg-white px-2.5 py-1 font-mono text-xs text-neutral-600 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800"
                }
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {variant === "manual" && (
        <div className="flex w-full flex-col items-center gap-5">
          <div className="flex min-h-40 w-full items-center justify-center rounded-xl border border-neutral-200/80 bg-white/80 px-6 py-10 dark:border-neutral-800 dark:bg-neutral-950/60">
            <LayoutGroup>
              <motion.div
                className="flex flex-wrap items-center justify-center gap-2 text-2xl font-medium text-neutral-800 sm:text-3xl dark:text-neutral-100"
                layout
              >
                <motion.span
                  layout
                  transition={{ type: "spring", damping: 30, stiffness: 400 }}
                >
                  Step {manualIndex + 1}:
                </motion.span>
                <TextRotate
                  ref={manualRef}
                  texts={MANUAL_TEXTS}
                  auto={false}
                  onNext={setManualIndex}
                  mainClassName="overflow-hidden rounded-lg bg-indigo-600 px-3 py-1 text-white"
                  staggerFrom="first"
                  staggerDuration={0.025}
                  splitLevelClassName="overflow-hidden pb-0.5"
                  transition={{ type: "spring", damping: 28, stiffness: 360 }}
                />
              </motion.div>
            </LayoutGroup>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => manualRef.current?.previous()}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              <ChevronLeft className="size-3.5" />
              上一个
            </button>
            <button
              type="button"
              onClick={() => manualRef.current?.next()}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-neutral-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
            >
              下一个
              <ChevronRight className="size-3.5" />
            </button>
            <div className="mx-1 flex items-center gap-1">
              {MANUAL_TEXTS.map((label, i) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => manualRef.current?.jumpTo(i)}
                  className={
                    manualIndex === i
                      ? "cursor-pointer rounded-md bg-indigo-600 px-2 py-1 text-xs font-medium text-white"
                      : "cursor-pointer rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs text-neutral-600 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800"
                  }
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => manualRef.current?.reset()}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              <RotateCcw className="size-3" />
              重置
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
