// 来源：https://magicui.design/docs/components/dia-text-reveal ｜ 许可证：MIT（https://github.com/magicuidesign/magicui/blob/main/LICENSE.md）
// 移植改动：1) 保留原作 DiaTextReveal（dia-text-reveal.tsx），将非标准 CSS 值 verticalAlign: "text-center" 修正为合法的 "bottom"，并在未播完即被清理时重置 hasPlayedRef 以兼容 React 19 StrictMode 双挂载；2) 通过 VariantTabs 演示单次扫光落定、多词轮播（repeat + 自动宽度过渡）与自定义色带，并附重放按钮。

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { DiaTextReveal } from "./dia-text-reveal";

const VARIANTS = [
  { key: "single", label: "单次扫光落定" },
  { key: "rotate", label: "多词轮播 · repeat" },
  { key: "palette", label: "自定义色带" },
] as const;

type DemoVariant = (typeof VARIANTS)[number]["key"];

const OCEAN_COLORS = ["#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"];

export default function MagicUIDiaTextRevealDemo() {
  const [variant, setVariant] = useState<DemoVariant>("single");
  const [replayKey, setReplayKey] = useState(0);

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
        <button
          type="button"
          onClick={() => setReplayKey((k) => k + 1)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3.5" />
          重放
        </button>
      </div>

      <div className="relative flex min-h-[230px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-border bg-card px-6 py-10 text-center shadow-sm">
        {variant === "single" && (
          <div key={`single-${replayKey}`} className="space-y-3">
            <h3 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              <DiaTextReveal
                text="Magic UI is the new way"
                duration={1.5}
                startOnView={false}
              />
            </h3>
            <p className="font-mono text-xs text-muted-foreground">
              彩色光带自左向右扫过后落定为 var(--foreground) · 点右上角可反复重看
            </p>
          </div>
        )}

        {variant === "rotate" && (
          <div key={`rotate-${replayKey}`} className="space-y-3">
            <h3 className="relative flex flex-wrap items-baseline justify-center gap-x-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              <span>Built to</span>
              <DiaTextReveal
                text={["think faster", "write clearly", "search smarter", "stay focused"]}
                repeat
                repeatDelay={1.1}
                duration={1.3}
                startOnView={false}
                className="font-bold"
              />
            </h3>
            <p className="font-mono text-xs text-muted-foreground">
              repeat=true · repeatDelay=1.1s · 轮播切换时自动量测并平滑过渡宽度
            </p>
          </div>
        )}

        {variant === "palette" && (
          <div key={`palette-${replayKey}`} className="space-y-4">
            <h3 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              <DiaTextReveal
                text="Chromatic Sweep Reveal"
                colors={OCEAN_COLORS}
                duration={2.0}
                startOnView={false}
              />
            </h3>
            <div className="flex items-center justify-center gap-1.5">
              {OCEAN_COLORS.map((hex) => (
                <span
                  key={hex}
                  className="inline-block size-3 rounded-full border border-black/10"
                  style={{ backgroundColor: hex }}
                  title={hex}
                />
              ))}
              <span className="ml-1.5 font-mono text-xs text-muted-foreground">
                custom colors · duration=2.0s
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
