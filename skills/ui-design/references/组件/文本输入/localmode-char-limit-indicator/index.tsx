// 来源：https://localmode.ai/docs/input-controls/char-limit-indicator （MIT，LocalMode-AI/LocalMode）
// 移植改动：完整保留原作纯 SVG CharLimitIndicator 组件与默认绑定 textarea 演示，新增 VariantTabs 切换默认/仅环模式及快速预设按钮以便体验正常、临近上限与超限标红封顶态。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { CharLimitIndicator } from "./char-limit-indicator";

const MODES = [
  { key: "default", label: "环 + 计数" },
  { key: "ring-only", label: "仅环模式" },
  { key: "sizes", label: "多尺寸对比" },
] as const;

type Mode = (typeof MODES)[number]["key"];

const PRESETS = [
  {
    label: "正常",
    text: "Local-first AI runs entirely in your browser.",
  },
  {
    label: "临近上限",
    text: "Local-first AI runs entirely in your browser with zero server round-trips.",
  },
  {
    label: "超限标红",
    text: "Local-first AI runs entirely in your browser with zero server round-trips, keeping user prompts private.",
  },
  {
    label: "清空",
    text: "",
  },
] as const;

export default function LocalModeCharLimitIndicatorDemo() {
  const [mode, setMode] = useState<Mode>("default");
  const [value, setValue] = useState<string>(PRESETS[0].text);
  const maxLength = 80;

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={MODES} value={mode} onChange={setMode} />

      <div className="flex w-full max-w-md flex-col gap-2">
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          rows={3}
          className="w-full resize-none rounded-md border border-input bg-transparent px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
          placeholder="Type to drive the ring…"
        />

        {mode === "sizes" ? (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-3">
              <CharLimitIndicator
                charCount={value.length}
                maxLength={maxLength}
                size={20}
                strokeWidth={2.5}
              />
              <CharLimitIndicator
                charCount={value.length}
                maxLength={maxLength}
                size={28}
                strokeWidth={3}
              />
              <CharLimitIndicator
                charCount={value.length}
                maxLength={maxLength}
                size={36}
                strokeWidth={3.5}
              />
            </div>
            <CharLimitIndicator
              charCount={value.length}
              maxLength={maxLength}
              ringOnly
            />
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1">
              {PRESETS.map((preset) => (
                <Button
                  key={preset.label}
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-6 px-2 text-xs"
                  onClick={() => setValue(preset.text)}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
            <CharLimitIndicator
              charCount={value.length}
              maxLength={maxLength}
              ringOnly={mode === "ring-only"}
            />
          </div>
        )}
      </div>
    </div>
  );
}
