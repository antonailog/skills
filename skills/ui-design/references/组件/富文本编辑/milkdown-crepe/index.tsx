// Source: https://milkdown.dev/playground | License: MIT (Milkdown/milkdown)
// Uses official @milkdown/crepe (ProseMirror + Remark + CodeMirror 6 + KaTeX) with common/style.css and scoped Frame/Nord
// light & dark theme tokens inside a 1500x560 mini app frame, plus a live CommonMark/GFM source inspector.

import "@milkdown/crepe/theme/common/style.css";
import "katex/dist/katex.min.css";
import "./milkdown-crepe.css";

import { Crepe } from "@milkdown/crepe";
import {
  Code2Icon,
  LockIcon,
  RotateCcwIcon,
  UnlockIcon,
} from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";

const INITIAL_MARKDOWN = `# Milkdown Crepe

A **Markdown-first** WYSIWYG block editor powered by *ProseMirror* and *Remark*. Hover any block to reveal the left \`+\` / drag handle, type \`/\` on a new line for the slash menu, or select text for the floating toolbar.

> Every edit serializes back to clean, lossless CommonMark & GFM—toggle **Markdown** in the top bar to inspect live output.

## Key Capabilities

- [x] Real-time Markdown syntax conversion (\`# \`, \`> \`, \`- \`, \`\`\`\`)
- [x] Hover block drag handle & \`/\` slash menu
- [ ] Select any word in this paragraph to surface the inline toolbar

## Comparison Table

| Layer | Engine | Benefit |
| --- | --- | --- |
| Document | ProseMirror | Rich block interactions & selection |
| Serialization | Remark (GFM) | Clean roundtrip Markdown files |
| Code Blocks | CodeMirror 6 | Syntax highlighting & language picker |

\`\`\`typescript
import { Crepe } from "@milkdown/crepe";

const crepe = new Crepe({
  root: "#editor",
  defaultValue: "# Hello Milkdown",
});
await crepe.create();
\`\`\`

Inline math like $E = mc^2$ and block LaTeX equations render via KaTeX:

$$
\\int_0^\\infty e^{-x^2} \\, dx = \\frac{\\sqrt{\\pi}}{2}
$$
`;

type CrepeTheme = "frame" | "nord";

const THEME_VARIANTS: { key: CrepeTheme; label: string }[] = [
  { key: "frame", label: "Frame Theme" },
  { key: "nord", label: "Nord Theme" },
];

export default function MilkdownCrepeDemo() {
  const [theme, setTheme] = React.useState<CrepeTheme>("frame");
  const [showMarkdown, setShowMarkdown] = React.useState(false);
  const [readOnly, setReadOnly] = React.useState(false);
  const [markdown, setMarkdown] = React.useState(INITIAL_MARKDOWN);
  const [resetKey, setResetKey] = React.useState(0);
  const [ready, setReady] = React.useState(false);

  const hostRef = React.useRef<HTMLDivElement>(null);
  const crepeRef = React.useRef<Crepe | null>(null);

  React.useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let disposed = false;
    setReady(false);
    container.innerHTML = "";

    const crepe = new Crepe({
      root: container,
      defaultValue: INITIAL_MARKDOWN,
      features: {
        [Crepe.Feature.CodeMirror]: true,
        [Crepe.Feature.ListItem]: true,
        [Crepe.Feature.LinkTooltip]: true,
        [Crepe.Feature.Cursor]: true,
        [Crepe.Feature.ImageBlock]: true,
        [Crepe.Feature.BlockEdit]: true,
        [Crepe.Feature.Toolbar]: true,
        [Crepe.Feature.Placeholder]: true,
        [Crepe.Feature.Table]: true,
        [Crepe.Feature.Latex]: true,
        [Crepe.Feature.TopBar]: false,
        [Crepe.Feature.AI]: false,
      },
      featureConfigs: {
        [Crepe.Feature.Placeholder]: {
          text: "Type / for slash commands or write Markdown…",
          mode: "block",
        },
      },
    });

    crepe.on((listener) => {
      listener.markdownUpdated((_, nextMarkdown) => {
        if (!disposed) {
          setMarkdown(nextMarkdown);
        }
      });
    });

    crepe
      .create()
      .then(() => {
        if (disposed) {
          void crepe.destroy();
          return;
        }
        crepeRef.current = crepe;
        crepe.setReadonly(readOnly);
        setMarkdown(crepe.getMarkdown());
        setReady(true);
      })
      .catch(() => {
        // Ignore teardown race in StrictMode
      });

    return () => {
      disposed = true;
      crepeRef.current = null;
      void crepe.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  React.useEffect(() => {
    crepeRef.current?.setReadonly(readOnly);
  }, [readOnly]);

  return (
    <div
      className={cn(
        "milkdown-crepe-root relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background",
        theme === "frame"
          ? "milkdown-crepe-theme-frame"
          : "milkdown-crepe-theme-nord",
      )}
    >
      {/* Top application bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2.5">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-foreground">
            Milkdown · Crepe
          </span>
          <VariantTabs
            items={THEME_VARIANTS}
            value={theme}
            onChange={setTheme}
          />
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant={showMarkdown ? "secondary" : "outline"}
            size="sm"
            className="h-7 gap-1.5 text-xs"
            onClick={() => setShowMarkdown((v) => !v)}
          >
            <Code2Icon className="size-3.5" />
            {showMarkdown ? "Hide Markdown" : "Inspect Markdown"}
          </Button>
          <Button
            type="button"
            variant={readOnly ? "secondary" : "ghost"}
            size="sm"
            className="h-7 gap-1 text-xs text-muted-foreground"
            onClick={() => setReadOnly((v) => !v)}
          >
            {readOnly ? (
              <LockIcon className="size-3.5" />
            ) : (
              <UnlockIcon className="size-3.5" />
            )}
            {readOnly ? "Locked" : "Editable"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 gap-1 text-xs text-muted-foreground"
            onClick={() => {
              setMarkdown(INITIAL_MARKDOWN);
              setResetKey((k) => k + 1);
            }}
          >
            <RotateCcwIcon className="size-3.5" />
            Reset
          </Button>
        </div>
      </div>

      {/* Main editor + optional live Markdown pane */}
      <div
        className={cn(
          "grid min-h-0 flex-1",
          showMarkdown ? "grid-cols-1 md:grid-cols-[1fr_360px]" : "grid-cols-1",
        )}
      >
        <div className="relative min-h-0 overflow-y-auto bg-background">
          {!ready && (
            <div className="px-16 py-8 text-sm text-muted-foreground">
              Initializing Milkdown Crepe editor…
            </div>
          )}
          <div ref={hostRef} className="min-h-full" />
        </div>

        {showMarkdown && (
          <aside className="flex min-h-0 flex-col border-t bg-muted/20 md:border-t-0 md:border-l">
            <div className="flex shrink-0 items-center justify-between border-b px-3 py-2 text-xs font-medium text-muted-foreground">
              <span>Live CommonMark / GFM</span>
              <span className="tabular-nums">{markdown.length} chars</span>
            </div>
            <pre className="min-h-0 flex-1 overflow-auto p-3 font-mono text-xs leading-relaxed text-foreground/90 whitespace-pre-wrap">
              {markdown}
            </pre>
          </aside>
        )}
      </div>
    </div>
  );
}
