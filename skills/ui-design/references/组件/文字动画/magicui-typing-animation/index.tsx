// 来源：https://magicui.design/docs/components/typing-animation ｜ 许可证：MIT（https://github.com/magicuidesign/magicui/blob/main/LICENSE.md）
// 移植改动：1) 保留原作 TypingAnimation 组件，将 registry.json 中的 blink-cursor 关键帧放进本目录 typing-animation.css 并加 magicui-typing-animation- 前缀；2) 通过 VariantTabs 演示 line / block / underscore 三种光标与单句停驻模式，支持重放。

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { TypingAnimation } from "./typing-animation";

const VARIANTS = [
  { key: "line", label: "竖线光标 · line" },
  { key: "block", label: "终端块状 · block" },
  { key: "underscore", label: "下划线 · underscore" },
  { key: "single", label: "单句停驻" },
] as const;

type DemoVariant = (typeof VARIANTS)[number]["key"];

export default function MagicUITypingAnimationDemo() {
  const [variant, setVariant] = useState<DemoVariant>("line");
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

      {variant === "block" ? (
        <div className="w-full overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 text-neutral-100 shadow-sm">
          <div className="flex items-center gap-2 border-b border-neutral-800 px-4 py-2.5">
            <span className="size-2.5 rounded-full bg-red-500/80" />
            <span className="size-2.5 rounded-full bg-amber-500/80" />
            <span className="size-2.5 rounded-full bg-emerald-500/80" />
            <span className="ml-2 font-mono text-xs text-neutral-400">
              zsh — magicui-demo
            </span>
          </div>
          <div className="flex min-h-[196px] flex-col justify-center gap-3 px-5 py-6 font-mono text-base sm:text-lg">
            <div className="flex items-center gap-2 text-emerald-400">
              <span className="select-none text-neutral-500">$</span>
              <TypingAnimation
                key={`block-${replayKey}`}
                words={[
                  "npx shadcn@latest add @magicui/typing-animation",
                  "pnpm run build --filter web",
                  "git push origin main",
                ]}
                cursorStyle="block"
                typeSpeed={55}
                deleteSpeed={30}
                pauseDelay={1400}
                loop
                blinkCursor
                className="text-base leading-normal font-medium tracking-normal text-neutral-100 sm:text-lg"
              />
            </div>
            <p className="text-xs text-neutral-500">
              cursorStyle=&quot;block&quot; · typeSpeed=55ms · deleteSpeed=30ms
            </p>
          </div>
        </div>
      ) : (
        <div className="flex min-h-[240px] w-full flex-col items-center justify-center rounded-xl border border-border bg-card px-6 py-10 text-center shadow-sm">
          {variant === "line" && (
            <>
              <TypingAnimation
                key={`line-${replayKey}`}
                words={["Design faster.", "Ship cleaner.", "Build with Magic UI."]}
                cursorStyle="line"
                typeSpeed={80}
                deleteSpeed={40}
                pauseDelay={1200}
                loop
                blinkCursor
                className="min-h-[2.75rem] text-3xl leading-snug font-bold tracking-tight text-foreground sm:text-4xl"
              />
              <p className="mt-4 font-mono text-xs text-muted-foreground">
                cursorStyle=&quot;line&quot; · loop=true · pauseDelay=1200ms
              </p>
            </>
          )}

          {variant === "underscore" && (
            <>
              <TypingAnimation
                key={`underscore-${replayKey}`}
                words={["Hello, world!", "Typing Animation", "Built with Motion"]}
                cursorStyle="underscore"
                typeSpeed={85}
                deleteSpeed={42}
                pauseDelay={1200}
                loop
                blinkCursor
                className="min-h-[2.75rem] font-mono text-2xl leading-snug font-semibold tracking-tight text-foreground sm:text-3xl"
              />
              <p className="mt-4 font-mono text-xs text-muted-foreground">
                cursorStyle=&quot;underscore&quot; · loop=true · blinkCursor=true
              </p>
            </>
          )}

          {variant === "single" && (
            <>
              <TypingAnimation
                key={`single-${replayKey}`}
                as="h3"
                duration={65}
                loop={false}
                showCursor
                blinkCursor
                cursorStyle="line"
                className="min-h-[2.75rem] text-2xl leading-snug font-bold tracking-tight text-foreground sm:text-3xl"
              >
                Typing Animation Complete.
              </TypingAnimation>
              <p className="mt-4 font-mono text-xs text-muted-foreground">
                loop=false · 单句打完后自动停驻并隐藏光标（点右上角重放）
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
