// 来源：https://motion-primitives.com/docs/text-effect ｜ 许可证：MIT（https://github.com/ibelick/motion-primitives）
// 移植改动：1) 完整保留原作 TextEffect 组件（text-effect.tsx）；2) 提供五套内置 preset 切换、char/word/line 三种拆分粒度、受控 trigger 进退场切换以及重放按钮，演示完整入场与反向交错退场态。

import { useState } from "react";
import { Eye, EyeOff, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { TextEffect, type PerType, type PresetType } from "./text-effect";

const PRESETS = [
  { key: "fade-in-blur", label: "fade-in-blur" },
  { key: "blur", label: "blur" },
  { key: "slide", label: "slide" },
  { key: "scale", label: "scale" },
  { key: "fade", label: "fade" },
] as const satisfies readonly { key: PresetType; label: string }[];

const PER_OPTIONS: { key: PerType; label: string }[] = [
  { key: "char", label: "逐字 char" },
  { key: "word", label: "逐词 word" },
  { key: "line", label: "逐行 line" },
];

export default function MpTextEffectDemo() {
  const [preset, setPreset] = useState<PresetType>("fade-in-blur");
  const [per, setPer] = useState<PerType>("char");
  const [trigger, setTrigger] = useState(true);
  const [replayKey, setReplayKey] = useState(0);
  const [status, setStatus] = useState<"animating" | "done" | "exited">("animating");

  const replay = (nextPreset = preset, nextPer = per) => {
    setPreset(nextPreset);
    setPer(nextPer);
    setTrigger(true);
    setStatus("animating");
    setReplayKey((k) => k + 1);
  };

  const toggleTrigger = () => {
    setTrigger((prev) => {
      const next = !prev;
      setStatus(next ? "animating" : "exited");
      return next;
    });
  };

  const copy =
    per === "line"
      ? "Animate your ideas\nwith Motion Primitives\nline by line."
      : "Animate your ideas with Motion Primitives.";

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={PRESETS}
          value={preset}
          onChange={(next) => replay(next, per)}
        />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleTrigger}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            {trigger ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
            {trigger ? "退场" : "入场"}
          </button>
          <button
            type="button"
            onClick={() => replay()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <RotateCcw className="size-3.5" />
            重放
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-background p-0.5">
          {PER_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => replay(preset, opt.key)}
              className={cn(
                "cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                per === opt.key
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <span className="font-mono text-[11px] text-muted-foreground">
          {status === "animating"
            ? "动画进行中…"
            : status === "done"
              ? "入场完成"
              : "trigger=false（已退场）"}
        </span>
      </div>

      <div className="relative flex min-h-[210px] w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-card px-6 py-10 text-center shadow-sm">
        <TextEffect
          key={`${preset}-${per}-${replayKey}`}
          per={per}
          as="h3"
          preset={preset}
          trigger={trigger}
          speedReveal={1.1}
          speedSegment={0.85}
          onAnimationStart={() => setStatus("animating")}
          onAnimationComplete={() => {
            if (trigger) setStatus("done");
          }}
          className={cn(
            "text-2xl font-semibold tracking-tight text-foreground sm:text-3xl",
            per === "line" ? "leading-relaxed" : "max-w-md leading-snug",
          )}
        >
          {copy}
        </TextEffect>
      </div>
    </div>
  );
}
