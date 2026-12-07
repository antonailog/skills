// 来源：https://www.prompt-kit.com/c/loader.json（演示页 https://www.prompt-kit.com/docs/loader） | 许可证：MIT（ibelick/prompt-kit）
// 移植改动：按 registry-loader.json 提取 11 组纯 CSS @keyframes 到 loader.css 并统一加 prompt-kit-loader- 前缀避免撞名；完整保留 12 种加载态与 3 档尺寸（sm/md/lg），Demo 支持切换尺寸与自定义 AI 等待文案。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Loader, type LoaderProps } from "./loader";

type VariantKey = NonNullable<LoaderProps["variant"]>;
type SizeKey = NonNullable<LoaderProps["size"]>;

const VARIANTS: readonly VariantKey[] = [
  "circular",
  "classic",
  "pulse",
  "pulse-dot",
  "dots",
  "typing",
  "wave",
  "bars",
  "terminal",
  "text-blink",
  "text-shimmer",
  "loading-dots",
];

const SIZES: readonly { key: SizeKey; label: string }[] = [
  { key: "sm", label: "小 sm" },
  { key: "md", label: "中 md" },
  { key: "lg", label: "大 lg" },
];

const TEXT_PRESETS = ["Thinking", "Generating", "Searching"] as const;

export default function PromptKitLoaderDemo() {
  const [size, setSize] = useState<SizeKey>("md");
  const [text, setText] = useState<string>("Thinking");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={SIZES} value={size} onChange={setSize} />
        <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-background p-0.5 text-xs">
          {TEXT_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setText(preset)}
              className={`cursor-pointer rounded-md px-2 py-1 transition-colors ${
                text === preset
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {VARIANTS.map((variant) => (
          <div
            key={variant}
            className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-background px-3 py-5"
          >
            <div className="flex h-9 items-center justify-center">
              <Loader variant={variant} size={size} text={text} />
            </div>
            <span className="font-mono text-[11px] text-muted-foreground">
              {variant}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
