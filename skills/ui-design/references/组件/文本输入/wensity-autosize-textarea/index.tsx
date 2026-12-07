// 来源：https://ui.wensity.com/components/text-area （MIT，wensity/registry，text-area.json）
// 移植改动：把原作 registry.json 中的 primitive 变量与 data-surface="field" 样式作用域化到 .wensity-autosize-textarea-scope（跟随 html.dark 切换），保留全部 3 尺寸、3 表面风格、自动增高与底角字数预警计数；顶部加 VariantTabs 供逐项体验。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { Textarea } from "./text-area";
import "./wensity-autosize-textarea.css";

const VIEWS = [
  { key: "autosize", label: "自动增高 + 计数" },
  { key: "variants", label: "三种表面风格" },
  { key: "sizes", label: "三种尺寸" },
  { key: "states", label: "报错与禁用" },
] as const;

type View = (typeof VIEWS)[number]["key"];

const MAX = 160;
const NEAR_TEXT =
  "Lightweight auto-resizing textarea with corner character count. Keep typing past 90% to see the amber warning color, or reach 160 to hit the red limit.";
const FULL_TEXT =
  "Lightweight auto-resizing textarea with corner character count. Keep typing past 90% to see the amber warning color, or reach the 160-character cap right here!!";

export default function WensityAutosizeTextareaDemo() {
  const [view, setView] = useState<View>("autosize");
  const [value, setValue] = useState(
    "A flexible writing field for notes, prompts, and support flows.\nTry adding more lines to watch it grow.",
  );

  return (
    <div className="wensity-autosize-textarea-scope flex w-full flex-col items-center gap-4">
      <VariantTabs items={VIEWS} value={view} onChange={setView} />

      {view === "autosize" && (
        <div className="flex w-full max-w-md flex-col gap-2.5">
          <Textarea
            label="Support note"
            hint="Auto-resizes from 3 to 7 rows; counter turns amber above 90% and red at limit."
            placeholder="Write a note…"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoResize
            minRows={3}
            maxRows={7}
            showCount
            maxLength={MAX}
          />
          <div className="flex flex-wrap gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 px-2.5 text-xs"
              onClick={() => setValue(NEAR_TEXT)}
            >
              临近上限 (&gt;90%)
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 px-2.5 text-xs"
              onClick={() => setValue(FULL_TEXT.slice(0, MAX))}
            >
              达到上限 (160/160)
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() => setValue("")}
            >
              清空
            </Button>
          </div>
        </div>
      )}

      {view === "variants" && (
        <div className="flex w-full max-w-md flex-col gap-3">
          <Textarea
            label="Default (surface field)"
            variant="default"
            minRows={2}
            autoResize
            defaultValue="Elevated surface with subtle top catchlight and drop shadow."
          />
          <Textarea
            label="Filled"
            variant="filled"
            minRows={2}
            autoResize
            defaultValue="Muted surface fill for dense panels and secondary forms."
          />
          <Textarea
            label="Ghost"
            variant="ghost"
            minRows={2}
            autoResize
            defaultValue="Transparent until hovered or focused."
          />
        </div>
      )}

      {view === "sizes" && (
        <div className="flex w-full max-w-md flex-col gap-3">
          <Textarea
            label="Small (sm)"
            textareaSize="sm"
            minRows={2}
            showCount
            maxLength={120}
            defaultValue="Compact 12px text and tighter padding."
          />
          <Textarea
            label="Medium (md · default)"
            textareaSize="md"
            minRows={2}
            showCount
            maxLength={200}
            defaultValue="Default 14px body rhythm."
          />
          <Textarea
            label="Large (lg)"
            textareaSize="lg"
            minRows={2}
            showCount
            maxLength={300}
            defaultValue="Spacious 15px writing field."
          />
        </div>
      )}

      {view === "states" && (
        <div className="flex w-full max-w-md flex-col gap-3">
          <Textarea
            label="Error state"
            minRows={2}
            showCount
            maxLength={100}
            defaultValue="Too short"
            error="Please provide at least 20 characters explaining the issue."
          />
          <Textarea
            label="Read-only"
            minRows={2}
            readOnly
            defaultValue="Archived summary — read-only field with muted surface."
          />
          <Textarea
            label="Disabled"
            minRows={2}
            disabled
            defaultValue="Disabled textarea cannot be edited."
          />
        </div>
      )}
    </div>
  );
}
