// 来源：https://furin.dev/components/typewriter/ ｜ 许可证：MIT（https://github.com/MTVelazquez/furin/blob/main/LICENSE）
// 移植改动：1) 完整保留原作 Typewriter.tsx 与 Typewriter.css，将自定义 CSS 变量前缀统一为 --furin-typewriter-*；2) 还原官网深色展示舞台与薄荷绿光标质感，支持切换 bar / block / underscore 三种光标与拟人失误纠错比例，并附重放按钮。

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Typewriter } from "./Typewriter";

const VARIANTS = [
  { key: "human", label: "拟人节奏 · bar" },
  { key: "typo", label: "高频失误纠错 · block" },
  { key: "terminal", label: "标点停顿 · underscore" },
] as const;

type DemoVariant = (typeof VARIANTS)[number]["key"];

export default function FurinTypewriterDemo() {
  const [variant, setVariant] = useState<DemoVariant>("human");
  const [replayKey, setReplayKey] = useState(0);

  const config =
    variant === "human"
      ? {
          prefix: "We create",
          phrases: [
            "interfaces that breathe.",
            "software with craft.",
            "brands people remember.",
          ],
          cursor: "bar" as const,
          speed: 62,
          deleteSpeed: 30,
          hold: 1700,
          mistakes: 0.05,
          accent: "#7CF5C6",
          meta: "speed 62ms · mistakes 5% · cursor bar",
        }
      : variant === "typo"
        ? {
            prefix: "Drafting copy",
            phrases: [
              "human rhythm, with real typos.",
              "pause, notice, backspace, retype.",
              "crafted to feel genuinely alive.",
            ],
            cursor: "block" as const,
            speed: 58,
            deleteSpeed: 28,
            hold: 1500,
            mistakes: 0.16,
            accent: "#7CF5C6",
            meta: "speed 58ms · mistakes 16% · cursor block",
          }
        : {
            prefix: "System status",
            phrases: [
              "Syncing workspace, please wait...",
              "Checks passed; preparing bundle.",
              "Ready to ship!",
            ],
            cursor: "underscore" as const,
            speed: 74,
            deleteSpeed: 32,
            hold: 1600,
            mistakes: 0.03,
            accent: "#60A5FA",
            meta: "speed 74ms · 逗号/句号停顿 · cursor underscore",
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
        <button
          type="button"
          onClick={() => setReplayKey((k) => k + 1)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3.5" />
          重放
        </button>
      </div>

      <div className="relative flex min-h-[260px] w-full flex-col justify-between overflow-hidden rounded-xl border border-neutral-800 bg-[#0b0d11] px-6 py-8 shadow-sm">
        <div className="flex items-center justify-between text-[11px] font-mono text-neutral-500">
          <span>furin / typewriter</span>
          <span>{config.meta}</span>
        </div>

        <div className="my-auto py-4">
          <Typewriter
            key={`${variant}-${replayKey}`}
            prefix={config.prefix}
            phrases={config.phrases}
            size={32}
            speed={config.speed}
            deleteSpeed={config.deleteSpeed}
            hold={config.hold}
            mistakes={config.mistakes}
            cursor={config.cursor}
            color="#F4F5F7"
            accent={config.accent}
            loop
          />
        </div>

        <p className="text-xs text-neutral-500">
          按键速度服从类高斯抖动，遇到空格与标点自动停顿，并按比例模拟邻键误触后退格重写。
        </p>
      </div>
    </div>
  );
}
