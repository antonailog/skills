// 来源：https://www.fancycomponents.dev/docs/components/text/vertical-cut-reveal ｜ 许可证：MIT（https://github.com/danielpetho/fancy/blob/main/LICENSE）
// 移植改动：1) 保留原作 VerticalCutReveal（vertical-cut-reveal.tsx），收紧 motion/react 的 Transition 类型；2) 还原官网三行经典排版（含 Intl.Segmenter 对 emoji 的完整切分与反向交错）及 center / words / random 变体，并通过 ref 提供 reset / startAnimation 命令式重播。

import { useRef, useState } from "react";
import { ArrowDownUp, EyeOff, Play, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import VerticalCutReveal, { type VerticalCutRevealRef } from "./vertical-cut-reveal";

const VARIANTS = [
  { key: "editorial", label: "多行组合" },
  { key: "center", label: "居中交错" },
  { key: "words", label: "逐词上升" },
  { key: "random", label: "随机交错" },
] as const;

type DemoVariant = (typeof VARIANTS)[number]["key"];

export default function FancyVerticalCutRevealDemo() {
  const [variant, setVariant] = useState<DemoVariant>("editorial");
  const [reverse, setReverse] = useState(false);
  const [replayKey, setReplayKey] = useState(0);

  const line1Ref = useRef<VerticalCutRevealRef>(null);
  const line2Ref = useRef<VerticalCutRevealRef>(null);
  const line3Ref = useRef<VerticalCutRevealRef>(null);
  const singleRef = useRef<VerticalCutRevealRef>(null);

  const handleReset = () => {
    line1Ref.current?.reset();
    line2Ref.current?.reset();
    line3Ref.current?.reset();
    singleRef.current?.reset();
  };

  const handleStart = () => {
    line1Ref.current?.startAnimation();
    line2Ref.current?.startAnimation();
    line3Ref.current?.startAnimation();
    singleRef.current?.startAnimation();
  };

  const handleReplay = () => {
    setReplayKey((k) => k + 1);
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={(next) => {
            setVariant(next);
            setReplayKey((k) => k + 1);
          }}
        />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setReverse((r) => !r);
              setReplayKey((k) => k + 1);
            }}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
              reverse
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-background text-foreground hover:bg-muted",
            )}
          >
            <ArrowDownUp className="size-3.5" />
            {reverse ? "向下 reverse" : "向上默认"}
          </button>
          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <RotateCcw className="size-3.5" />
            重放
          </button>
        </div>
      </div>

      <div className="flex min-h-[250px] w-full flex-col justify-between rounded-xl border border-border bg-card px-6 py-7 shadow-sm">
        <div className="my-auto flex flex-col items-start justify-center py-2 text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {variant === "editorial" && (
            <div key={`ed-${reverse}-${replayKey}`} className="flex flex-col gap-1.5 uppercase">
              <VerticalCutReveal
                ref={line1Ref}
                splitBy="characters"
                staggerDuration={0.025}
                staggerFrom="first"
                reverse={reverse}
                transition={{
                  type: "spring",
                  stiffness: 200,
                  damping: 21,
                }}
              >
                {"HI 👋, FRIEND!"}
              </VerticalCutReveal>
              <VerticalCutReveal
                ref={line2Ref}
                splitBy="characters"
                staggerDuration={0.025}
                staggerFrom="last"
                reverse={!reverse}
                transition={{
                  type: "spring",
                  stiffness: 200,
                  damping: 21,
                  delay: 0.45,
                }}
              >
                {"🌤️ IT IS NICE ⇗ TO"}
              </VerticalCutReveal>
              <VerticalCutReveal
                ref={line3Ref}
                splitBy="characters"
                staggerDuration={0.025}
                staggerFrom="center"
                reverse={reverse}
                transition={{
                  type: "spring",
                  stiffness: 200,
                  damping: 21,
                  delay: 0.9,
                }}
              >
                {"MEET 😊 YOU."}
              </VerticalCutReveal>
            </div>
          )}

          {variant === "center" && (
            <VerticalCutReveal
              key={`center-${reverse}-${replayKey}`}
              ref={singleRef}
              splitBy="characters"
              staggerDuration={0.028}
              staggerFrom="center"
              reverse={reverse}
              transition={{
                type: "spring",
                stiffness: 210,
                damping: 22,
              }}
              containerClassName="leading-tight"
            >
              Editorial Baseline Mask
            </VerticalCutReveal>
          )}

          {variant === "words" && (
            <VerticalCutReveal
              key={`words-${reverse}-${replayKey}`}
              ref={singleRef}
              splitBy="words"
              staggerDuration={0.09}
              staggerFrom="first"
              reverse={reverse}
              transition={{
                type: "spring",
                stiffness: 190,
                damping: 22,
              }}
              containerClassName="leading-snug"
            >
              Clean crisp headlines rising cleanly from the baseline.
            </VerticalCutReveal>
          )}

          {variant === "random" && (
            <VerticalCutReveal
              key={`random-${reverse}-${replayKey}`}
              ref={singleRef}
              splitBy="characters"
              staggerDuration={0.03}
              staggerFrom="random"
              reverse={reverse}
              transition={{
                type: "spring",
                stiffness: 200,
                damping: 20,
              }}
              containerClassName="leading-tight"
            >
              Random Stagger Origin
            </VerticalCutReveal>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
          <span className="font-mono text-[11px] text-muted-foreground">
            overflow-hidden 基线裁切 · 支持 ref 命令式控制
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <EyeOff className="size-3" />
              reset()
            </button>
            <button
              type="button"
              onClick={handleStart}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Play className="size-3" />
              startAnimation()
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
