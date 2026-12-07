// Source: https://github.com/Georgegriff/react-dnd-kit-tailwind-shadcn-ui | License: MIT
// Ported into 560px mini app frame; avoided in-place task mutation in onDragOver for React 19 StrictMode safety; added live screen-reader announcement preview bar and Reset button.

import { Keyboard, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/ui/button";
import { KanbanBoard } from "./KanbanBoard";

export default function GeorgegriffDndkitA11yDemo() {
  const [resetKey, setResetKey] = useState(0);
  const [lastAnnouncement, setLastAnnouncement] = useState(
    "Focus a grip handle and press Space + Arrow keys, or drag columns & tasks with pointer.",
  );

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      <header className="flex shrink-0 items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold tracking-tight">
            Drag and Drop Kanban Board
          </span>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            Column &amp; Task SortableContext + multipleContainersKeyboardPreset
          </span>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="h-7 gap-1.5 px-2.5 text-xs"
          onClick={() => {
            setResetKey((k) => k + 1);
            setLastAnnouncement("Board reset to initial state.");
          }}
        >
          <RotateCcw className="size-3" />
          Reset
        </Button>
      </header>

      <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden p-3">
        <KanbanBoard key={resetKey} onAnnounce={setLastAnnouncement} />
      </div>

      <footer className="flex shrink-0 items-center gap-2 border-t bg-muted/20 px-4 py-1.5 text-xs text-muted-foreground">
        <Keyboard className="size-3.5 shrink-0 text-foreground/70" />
        <span className="truncate font-mono text-[11px]">
          {lastAnnouncement}
        </span>
      </footer>
    </div>
  );
}
