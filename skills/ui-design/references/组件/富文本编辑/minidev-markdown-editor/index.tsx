// Source: https://ui.minidev.pro/docs/components/markdown-editor | License: MIT (amankaushik481/minidev-ui)
// Ported markdown-editor.tsx and segmented-control.tsx verbatim in logic; scoped MiniDev custom CSS tokens under
// .minidev-markdown-editor-root for light/dark parity and framed inside a 1500x560 mini app container.

import * as React from "react";
import { FileTextIcon, RotateCcwIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/ui/button";
import {
  MINIDEV_SAMPLE,
  MarkdownEditor,
  type MarkdownEditorMode,
} from "./markdown-editor";
import "./minidev-markdown-editor.css";

export default function MiniDevMarkdownEditorDemo() {
  const [content, setContent] = React.useState(MINIDEV_SAMPLE);
  const [mode, setMode] = React.useState<MarkdownEditorMode>("split");

  return (
    <div className="minidev-markdown-editor-root relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-(--minidev-bg)">
      {/* Subtle workspace chrome */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-(--minidev-border) bg-(--minidev-surface) px-4 py-2">
        <div className="flex items-center gap-2 text-xs text-(--minidev-fg-muted)">
          <FileTextIcon className="size-3.5" />
          <span className="font-medium text-(--minidev-fg)">
            release-notes-v2.4.md
          </span>
          <span className="text-(--minidev-fg-subtle)">
            · Zero-kernel React preview
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 gap-1 text-xs text-muted-foreground"
            onClick={() => setContent("")}
            disabled={content === ""}
          >
            <Trash2Icon className="size-3.5" />
            Empty state
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 gap-1 text-xs text-muted-foreground"
            onClick={() => setContent(MINIDEV_SAMPLE)}
            disabled={content === MINIDEV_SAMPLE}
          >
            <RotateCcwIcon className="size-3.5" />
            Reset sample
          </Button>
        </div>
      </div>

      {/* Main editor fills the wide 1500x560 box */}
      <div className="flex min-h-0 flex-1 p-4">
        <MarkdownEditor
          value={content}
          onChange={setContent}
          mode={mode}
          onModeChange={setMode}
          minHeight={0}
          className="h-full max-w-none flex-1"
        />
      </div>
    </div>
  );
}
