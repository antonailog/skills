// 来源：https://motion-primitives.com/docs/text-scramble ｜ 许可证：MIT（https://github.com/ibelick/motion-primitives）
// 移植改动：1) 保留原作 TextScramble 核心逐位解码逻辑，用 useMemo 缓存 motion.create 避免每次字符刷新卸载重挂（修复 onHoverStart 悬停打断问题），并补充卸载时清理 setInterval；2) 还原官网默认解码、悬停触发与自定义字符集三种示例，展示 onScrambleComplete 状态回调。

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { TextScramble } from "./text-scramble";

const VARIANTS = [
  { key: "basic", label: "挂载解码" },
  { key: "hover", label: "悬停触发" },
  { key: "charset", label: "自定义字符集" },
] as const;

type DemoVariant = (typeof VARIANTS)[number]["key"];

export default function MpTextScrambleDemo() {
  const [variant, setVariant] = useState<DemoVariant>("basic");
  const [replayKey, setReplayKey] = useState(0);
  const [hoverTrigger, setHoverTrigger] = useState(false);
  const [done, setDone] = useState(false);

  const handleReplay = () => {
    setDone(false);
    if (variant === "hover") {
      setHoverTrigger(true);
    } else {
      setReplayKey((k) => k + 1);
    }
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={(next) => {
            setVariant(next);
            setDone(false);
            setHoverTrigger(false);
            setReplayKey((k) => k + 1);
          }}
        />
        <button
          type="button"
          onClick={handleReplay}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3.5" />
          {variant === "hover" ? "触发解码" : "重放"}
        </button>
      </div>

      <div className="flex min-h-[230px] w-full flex-col items-center justify-center gap-4 rounded-xl border border-border bg-card px-6 py-10 text-center shadow-sm">
        {variant === "basic" && (
          <>
            <TextScramble
              key={`basic-${replayKey}`}
              as="h3"
              duration={1.0}
              speed={0.04}
              onScrambleComplete={() => setDone(true)}
              className="font-mono text-2xl font-semibold tracking-wider text-foreground uppercase sm:text-3xl"
            >
              Text Scramble
            </TextScramble>
            <span className="rounded-md bg-muted px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
              {done ? "onScrambleComplete · 已锁定" : "解码中 · duration=1.0s speed=0.04s"}
            </span>
          </>
        )}

        {variant === "hover" && (
          <>
            <button
              type="button"
              onClick={() => {
                setDone(false);
                setHoverTrigger(true);
              }}
              className="cursor-pointer rounded-lg border border-border bg-muted/40 px-5 py-3 transition-colors hover:border-foreground/40 hover:bg-muted/70"
            >
              <TextScramble
                as="span"
                className="font-mono text-xl font-medium tracking-wide text-foreground uppercase sm:text-2xl"
                speed={0.03}
                duration={0.85}
                trigger={hoverTrigger}
                onHoverStart={() => {
                  setDone(false);
                  setHoverTrigger(true);
                }}
                onScrambleComplete={() => {
                  setHoverTrigger(false);
                  setDone(true);
                }}
              >
                Hover to decrypt
              </TextScramble>
            </button>
            <p className="font-mono text-xs text-muted-foreground">
              {hoverTrigger
                ? "正在破译随机字符…"
                : done
                  ? "破译完成 · 再次悬停或点击即可重播"
                  : "把鼠标移到上方文字（或点击）触发悬停解码"}
            </p>
          </>
        )}

        {variant === "charset" && (
          <div key={`charset-${replayKey}`} className="flex flex-col items-center gap-5">
            <div className="space-y-1">
              <div className="font-mono text-[11px] text-muted-foreground">
                characterSet=&quot;. &quot;（符号渐显）
              </div>
              <TextScramble
                as="p"
                duration={1.2}
                speed={0.04}
                characterSet=". "
                className="font-mono text-xl font-semibold tracking-wide text-foreground uppercase sm:text-2xl"
              >
                Generating the interface...
              </TextScramble>
            </div>
            <div className="space-y-1">
              <div className="font-mono text-[11px] text-muted-foreground">
                characterSet=&quot;01&quot;（二进制解码）
              </div>
              <TextScramble
                as="p"
                duration={1.35}
                speed={0.035}
                characterSet="01"
                onScrambleComplete={() => setDone(true)}
                className="font-mono text-xl font-semibold tracking-widest text-emerald-600 uppercase sm:text-2xl dark:text-emerald-400"
              >
                ACCESS GRANTED
              </TextScramble>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
