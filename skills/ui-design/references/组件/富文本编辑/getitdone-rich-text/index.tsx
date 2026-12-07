// Source: https://zero-design.itdone.de | License: MIT (getitdone-gmbh/ui)
// Ported rich-text-markdown.ts, rich-text-toolbar.tsx, and rich-text-editor.tsx with zero third-party editor dependencies.
// Mapped Zero Design token utilities to standard shadcn Tailwind v4 tokens and framed in a 1500x560 mini app box.

import * as React from "react";
import { RotateCcwIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Label } from "@/ui/label";
import { Switch } from "@/ui/switch";
import { RichTextEditor } from "./rich-text-editor";
import {
  RICH_TEXT_ACTION_LABELS,
  type RichTextAction,
} from "./rich-text-toolbar";

const INITIAL_CONTENT = `# Q3 Product Launch Brief

Place your cursor inside **bold**, *italic*, or \`inline code\` markers to see the toolbar buttons highlight automatically.

## Rollout Checklist

- Press Enter at the end of this list item to auto-continue the bullet list
- Press Enter on an empty bullet line to cleanly exit the list
- Use arrow keys inside the toolbar (roving tabindex)

1. Verify API migration script
2. Publish [release notes](https://zero-design.itdone.de)

> Zero external npm dependencies — pure markdown transforms over a native textarea.`;

type Preset = "default" | "message" | "invalid";

const VARIANTS: { key: Preset; label: string }[] = [
  { key: "default", label: "Full Form Field" },
  { key: "message", label: "Message Compact" },
  { key: "invalid", label: "Validation Error" },
];

export default function GetItDoneRichTextDemo() {
  const [preset, setPreset] = React.useState<Preset>("default");
  const [value, setValue] = React.useState(INITIAL_CONTENT);
  const [disabled, setDisabled] = React.useState(false);
  const [readOnly, setReadOnly] = React.useState(false);
  const [active, setActive] = React.useState<
    Partial<Record<RichTextAction, boolean>>
  >({});

  const activeNames = (
    Object.entries(active) as [RichTextAction, boolean | undefined][]
  )
    .filter(([, on]) => on)
    .map(([key]) => RICH_TEXT_ACTION_LABELS[key]);

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      {/* Top workspace bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2.5">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-foreground">
            Get IT Done · Rich Text
          </span>
          <VariantTabs items={VARIANTS} value={preset} onChange={setPreset} />
        </div>
        <div className="flex items-center gap-4">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
            <Switch checked={readOnly} onCheckedChange={setReadOnly} />
            Read-only
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
            <Switch checked={disabled} onCheckedChange={setDisabled} />
            Disabled
          </label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 gap-1 text-xs text-muted-foreground"
            onClick={() => setValue(INITIAL_CONTENT)}
          >
            <RotateCcwIcon className="size-3.5" />
            Reset
          </Button>
        </div>
      </div>

      {/* Centered form canvas inside mini app frame */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-6 py-5">
        <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="gid-rte-field" className="text-sm font-medium">
              {preset === "message"
                ? "Comment body"
                : preset === "invalid"
                  ? "Release summary (required)"
                  : "Document description"}
            </Label>
            <span className="text-xs text-muted-foreground">
              Ctrl/⌘ B · I · U · E · K · Enter continues lists
            </span>
          </div>

          <RichTextEditor
            id="gid-rte-field"
            type={preset === "message" ? "message" : "default"}
            groups={
              preset === "default"
                ? [
                    ["bold", "italic", "underline", "code"],
                    ["heading1", "heading2", "quote"],
                    ["bulletList", "orderedList"],
                    ["link", "image"],
                  ]
                : undefined
            }
            value={value}
            onValueChange={setValue}
            onActiveChange={setActive}
            disabled={disabled}
            readOnly={readOnly}
            invalid={preset === "invalid"}
            error={
              preset === "invalid"
                ? "Description must include a changelog summary."
                : undefined
            }
            placeholder="Write markdown… try - item then press Enter"
            className="min-h-0 flex-1"
          />

          {/* Live active selection format status strip */}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 pt-1 text-xs text-muted-foreground">
            <div className="flex flex-wrap items-center gap-1.5">
              <span>Detected at caret:</span>
              {activeNames.length > 0 ? (
                activeNames.map((label) => (
                  <Badge
                    key={label}
                    variant="secondary"
                    className="h-5 px-1.5 text-[11px] font-normal"
                  >
                    {label}
                  </Badge>
                ))
              ) : (
                <span className="text-muted-foreground/70">Plain text</span>
              )}
            </div>
            <span className="tabular-nums">
              {value.length} chars · {value.split("\n").length} lines
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
