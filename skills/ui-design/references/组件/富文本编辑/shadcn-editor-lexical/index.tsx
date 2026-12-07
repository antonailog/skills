// Source: https://shadcn-editor.vercel.app/ | License: MIT (htmujahid/shadcn-editor)
// Ported Editor X on Meta Lexical (@lexical/react, @lexical/rich-text, @lexical/list, @lexical/link, @lexical/table,
// @lexical/code-core, @lexical/markdown, @lexical/selection, @lexical/history) with authentic editorTheme, top formatting
// toolbar, floating selection toolbar, draggable block handle, `/` slash component picker, `@` mention typeahead,
// Markdown shortcuts, and export viewer inside a 1500x560 mini app frame.
// Note: omitted @lexical/code-shiki to avoid bundling all Shiki grammars into the single-file candidate page.

import "./shadcn-editor-lexical.css";

import * as React from "react";
import {
  $createParagraphNode,
  $createTextNode,
  $getRoot,
} from "lexical";
import { CodeHighlightNode, CodeNode } from "@lexical/code-core";
import { AutoLinkNode, LinkNode } from "@lexical/link";
import { ListItemNode, ListNode } from "@lexical/list";
import {
  $convertFromMarkdownString,
  CHECK_LIST,
  TRANSFORMERS,
} from "@lexical/markdown";
import { CheckListPlugin } from "@lexical/react/LexicalCheckListPlugin";
import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { HorizontalRuleNode } from "@lexical/react/LexicalHorizontalRuleNode";
import { HorizontalRulePlugin } from "@lexical/react/LexicalHorizontalRulePlugin";
import { LinkPlugin } from "@lexical/react/LexicalLinkPlugin";
import { ListPlugin } from "@lexical/react/LexicalListPlugin";
import { MarkdownShortcutPlugin } from "@lexical/react/LexicalMarkdownShortcutPlugin";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { TabIndentationPlugin } from "@lexical/react/LexicalTabIndentationPlugin";
import { TablePlugin } from "@lexical/react/LexicalTablePlugin";
import { HeadingNode, QuoteNode } from "@lexical/rich-text";
import {
  $createTableNodeWithDimensions,
  TableCellNode,
  TableNode,
  TableRowNode,
} from "@lexical/table";
import {
  CheckIcon,
  CopyIcon,
  LockIcon,
  UnlockIcon,
  XIcon,
} from "lucide-react";
import { Button } from "@/ui/button";
import {
  ComponentPickerSlashPlugin,
  DraggableBlockHandlePlugin,
  EditorToolbarPlugin,
  FloatingFormatToolbarPlugin,
  MentionTypeaheadPlugin,
} from "./plugins";
import {
  $createMentionNode,
  editorTheme,
  MentionNode,
} from "./theme-and-nodes";

const INITIAL_MD = `# Shadcn Editor X (Lexical)

Built on **Meta Lexical** + *shadcn/ui*. Use the fixed top toolbar, select any phrase for the floating format bar, hover the left edge of any block to drag & reorder, type \`/\` to insert blocks, or type \`@\` to mention teammates.

> Markdown shortcuts work live: try \`## \`, \`- \`, \`> \`, or \`**bold**\` directly in the canvas.

## Sprint Deliverables

- [x] Fixed toolbar with font family, size stepper, color & alignment
- [x] Floating text format toolbar & draggable block handles
- [ ] Type \`/\` on a new line to test the component picker

\`\`\`typescript
const editorConfig = {
  namespace: "EditorX",
  theme: editorTheme,
  nodes: [HeadingNode, QuoteNode, ListNode, TableNode, CodeNode, MentionNode],
};
\`\`\``;

const ALL_TRANSFORMERS = [CHECK_LIST, ...TRANSFORMERS];

function initSampleDocument() {
  $convertFromMarkdownString(INITIAL_MD, ALL_TRANSFORMERS);
  const root = $getRoot();

  const mentionPara = $createParagraphNode();
  mentionPara.append(
    $createTextNode("Reviewers assigned: "),
    $createMentionNode("Alex Morgan"),
    $createTextNode(" and "),
    $createMentionNode("Sam Rivera"),
    $createTextNode(" — click any cell below or type @ to mention more."),
  );
  root.append(mentionPara);

  const table = $createTableNodeWithDimensions(3, 3, true);
  const rows = table.getChildren();
  const sampleData = [
    ["Plugin", "Trigger", "Status"],
    ["Component Picker", "Type / on line", "Active"],
    ["Mention Typeahead", "Type @name", "Active"],
  ];
  rows.forEach((row, rIdx) => {
    const cells = (row as TableRowNode).getChildren();
    cells.forEach((cell, cIdx) => {
      const p = (cell as TableCellNode).getFirstChild();
      if (p && "append" in p && typeof p.append === "function") {
        (p as ReturnType<typeof $createParagraphNode>).append(
          $createTextNode(sampleData[rIdx]?.[cIdx] ?? ""),
        );
      }
    });
  });
  root.append(table);
}

function ReadOnlySyncPlugin({ readOnly }: { readOnly: boolean }) {
  const [editor] = useLexicalComposerContext();
  React.useEffect(() => {
    editor.setEditable(!readOnly);
  }, [editor, readOnly]);
  return null;
}

function ActivityStatsPlugin({
  onStats,
}: {
  onStats: (stats: { words: number; chars: number }) => void;
}) {
  const [editor] = useLexicalComposerContext();
  React.useEffect(() => {
    const compute = () => {
      const text = editor.getEditorState().read(() => $getRoot().getTextContent());
      const trimmed = text.trim();
      onStats({
        words: trimmed ? trimmed.split(/\s+/).length : 0,
        chars: text.length,
      });
    };
    compute();
    return editor.registerUpdateListener(() => compute());
  }, [editor, onStats]);
  return null;
}

export default function ShadcnEditorLexicalDemo() {
  const [readOnly, setReadOnly] = React.useState(false);
  const [stats, setStats] = React.useState({ words: 0, chars: 0 });
  const [exportModal, setExportModal] = React.useState<{
    format: "markdown" | "html" | "json";
    content: string;
  } | null>(null);
  const [copied, setCopied] = React.useState(false);
  const [scrollElem, setScrollElem] = React.useState<HTMLDivElement | null>(
    null,
  );
  const [frameElem, setFrameElem] = React.useState<HTMLDivElement | null>(null);

  const initialConfig = React.useMemo(
    () => ({
      namespace: "ShadcnEditorX",
      theme: editorTheme,
      editorState: initSampleDocument,
      onError(error: Error) {
        console.error(error);
      },
      nodes: [
        HeadingNode,
        QuoteNode,
        ListNode,
        ListItemNode,
        LinkNode,
        AutoLinkNode,
        CodeNode,
        CodeHighlightNode,
        TableNode,
        TableRowNode,
        TableCellNode,
        HorizontalRuleNode,
        MentionNode,
      ],
    }),
    [],
  );

  const handleCopyExport = () => {
    if (!exportModal) return;
    void navigator.clipboard?.writeText(exportModal.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      ref={setFrameElem}
      className="shadcn-editor-lexical-root relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background"
    >
      <LexicalComposer initialConfig={initialConfig}>
        <ReadOnlySyncPlugin readOnly={readOnly} />
        <ActivityStatsPlugin onStats={setStats} />

        {/* Fixed top formatting toolbar */}
        <EditorToolbarPlugin
          readOnly={readOnly}
          onExportOpen={(format, content) => setExportModal({ format, content })}
        />

        {/* Scrollable editor canvas with draggable block handles & floating toolbar */}
        <div
          ref={setScrollElem}
          className="relative min-h-0 flex-1 overflow-y-auto"
        >
          <RichTextPlugin
            contentEditable={
              <ContentEditable
                aria-label="Lexical rich text editor"
                className="min-h-full w-full px-12 py-5 text-sm text-foreground outline-none"
              />
            }
            placeholder={
              <div className="pointer-events-none absolute start-12 top-5 text-sm text-muted-foreground select-none">
                Press / for commands or @ to mention…
              </div>
            }
            ErrorBoundary={LexicalErrorBoundary}
          />
          <HistoryPlugin />
          <ListPlugin />
          <CheckListPlugin />
          <LinkPlugin />
          <TablePlugin hasCellMerge={false} hasCellBackgroundColor={false} />
          <HorizontalRulePlugin />
          <TabIndentationPlugin />
          <MarkdownShortcutPlugin transformers={ALL_TRANSFORMERS} />
          <DraggableBlockHandlePlugin anchorElem={scrollElem} />
          <FloatingFormatToolbarPlugin
            anchorElem={scrollElem}
            readOnly={readOnly}
          />
          <ComponentPickerSlashPlugin portalElem={frameElem} />
          <MentionTypeaheadPlugin portalElem={frameElem} />
        </div>

        {/* Bottom Activity Bar */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-t bg-muted/25 px-3 py-1.5 text-xs text-muted-foreground">
          <div className="flex items-center gap-3 tabular-nums">
            <span>{stats.words} words</span>
            <span>{stats.chars} chars</span>
            <span className="hidden sm:inline text-muted-foreground/75">
              Type <kbd className="rounded border bg-background px-1 font-mono text-[10px]">/</kbd> for blocks ·{" "}
              <kbd className="rounded border bg-background px-1 font-mono text-[10px]">@</kbd> for mentions
            </span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-6 gap-1 px-2 text-xs text-muted-foreground"
            onClick={() => setReadOnly((v) => !v)}
          >
            {readOnly ? (
              <LockIcon className="size-3" />
            ) : (
              <UnlockIcon className="size-3" />
            )}
            {readOnly ? "Read-only" : "Editable"}
          </Button>
        </div>
      </LexicalComposer>

      {/* In-frame Export Preview Drawer (avoids Radix Dialog global Esc conflicts) */}
      {exportModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/70 p-6 backdrop-blur-xs">
          <div className="flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-xl">
            <div className="flex items-center justify-between border-b px-4 py-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Exported {exportModal.format}
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 gap-1.5 text-xs"
                  onClick={handleCopyExport}
                >
                  {copied ? (
                    <CheckIcon className="size-3.5 text-emerald-600" />
                  ) : (
                    <CopyIcon className="size-3.5" />
                  )}
                  {copied ? "Copied" : "Copy"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  onClick={() => setExportModal(null)}
                  aria-label="Close export preview"
                >
                  <XIcon className="size-4" />
                </Button>
              </div>
            </div>
            <pre className="min-h-0 flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap">
              {exportModal.content}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
