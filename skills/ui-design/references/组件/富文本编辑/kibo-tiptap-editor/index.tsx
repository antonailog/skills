// https://www.kibo-ui.com/components/editor | MIT (shadcnblocks/kibo)
// 移植说明：完整保留 Kibo UI 组合式 Tiptap 原语（Fuse.js 斜杠菜单、FloatingMenu、BubbleMenu、表格操作浮层与实时字数统计），放入 1500x560 迷你应用框。

import { FileCode2, RotateCcw } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/ui/button";

import {
  EditorBubbleMenu,
  EditorCharacterCount,
  EditorClearFormatting,
  EditorFloatingMenu,
  EditorFormatBold,
  EditorFormatCode,
  EditorFormatItalic,
  EditorFormatStrike,
  EditorFormatSubscript,
  EditorFormatSuperscript,
  EditorFormatUnderline,
  EditorLinkSelector,
  EditorNodeBulletList,
  EditorNodeCode,
  EditorNodeHeading1,
  EditorNodeHeading2,
  EditorNodeHeading3,
  EditorNodeOrderedList,
  EditorNodeQuote,
  EditorNodeTable,
  EditorNodeTaskList,
  EditorNodeText,
  EditorProvider,
  EditorSelector,
  EditorTableColumnAfter,
  EditorTableColumnBefore,
  EditorTableColumnDelete,
  EditorTableColumnMenu,
  EditorTableDelete,
  EditorTableFix,
  EditorTableGlobalMenu,
  EditorTableHeaderColumnToggle,
  EditorTableHeaderRowToggle,
  EditorTableMenu,
  EditorTableMergeCells,
  EditorTableRowAfter,
  EditorTableRowBefore,
  EditorTableRowDelete,
  EditorTableRowMenu,
  EditorTableSplitCell,
  type JSONContent,
} from "./kibo-editor";
import "./style.css";

const INITIAL_CONTENT: JSONContent = {
  type: "doc",
  content: [
    {
      type: "heading",
      attrs: { level: 1 },
      content: [{ type: "text", text: "Kibo UI · Composable Tiptap Editor" }],
    },
    {
      type: "paragraph",
      content: [
        { type: "text", text: "Select any text to open the " },
        { type: "text", marks: [{ type: "bold" }], text: "BubbleMenu" },
        { type: "text", text: ", click an empty line for the " },
        { type: "text", marks: [{ type: "code" }], text: "FloatingMenu" },
        { type: "text", text: ", or type " },
        { type: "text", marks: [{ type: "code" }], text: "/" },
        { type: "text", text: " to fuzzy-search block commands with Fuse.js." },
      ],
    },
    {
      type: "blockquote",
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "Every control is composed declaratively — EditorProvider, EditorBubbleMenu, EditorFloatingMenu, and EditorTableMenu.",
            },
          ],
        },
      ],
    },
    {
      type: "heading",
      attrs: { level: 2 },
      content: [{ type: "text", text: "Interactive Table Controls" }],
    },
    {
      type: "paragraph",
      content: [
        {
          type: "text",
          text: "Click inside any cell below to reveal column, row, and global table menus:",
        },
      ],
    },
    {
      type: "table",
      content: [
        {
          type: "tableRow",
          content: [
            { type: "tableHeader", content: [{ type: "paragraph", content: [{ type: "text", text: "Primitive" }] }] },
            { type: "tableHeader", content: [{ type: "paragraph", content: [{ type: "text", text: "Trigger" }] }] },
            { type: "tableHeader", content: [{ type: "paragraph", content: [{ type: "text", text: "Capability" }] }] },
          ],
        },
        {
          type: "tableRow",
          content: [
            { type: "tableCell", content: [{ type: "paragraph", content: [{ type: "text", text: "EditorSlashCommand" }] }] },
            { type: "tableCell", content: [{ type: "paragraph", content: [{ type: "text", text: "Type /" }] }] },
            { type: "tableCell", content: [{ type: "paragraph", content: [{ type: "text", text: "Fuse.js fuzzy block picker" }] }] },
          ],
        },
        {
          type: "tableRow",
          content: [
            { type: "tableCell", content: [{ type: "paragraph", content: [{ type: "text", text: "EditorBubbleMenu" }] }] },
            { type: "tableCell", content: [{ type: "paragraph", content: [{ type: "text", text: "Select text" }] }] },
            { type: "tableCell", content: [{ type: "paragraph", content: [{ type: "text", text: "Marks, node swap, link editor" }] }] },
          ],
        },
      ],
    },
    {
      type: "codeBlock",
      attrs: { language: "typescript" },
      content: [
        {
          type: "text",
          text: `export function DocEditor() {\n  return (\n    <EditorProvider placeholder="Start typing or press / ...">\n      <EditorBubbleMenu />\n      <EditorFloatingMenu />\n    </EditorProvider>\n  );\n}`,
        },
      ],
    },
    {
      type: "paragraph",
      content: [],
    },
  ],
};

export default function KiboTiptapEditorDemo() {
  const [content, setContent] = useState<JSONContent>(INITIAL_CONTENT);
  const [resetKey, setResetKey] = useState(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  return (
    <div className="kibo-editor-shell relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
      {/* 迷你应用框顶栏 */}
      <header className="flex h-11 shrink-0 items-center justify-between border-b bg-muted/30 px-4">
        <div className="flex items-center gap-2 text-sm">
          <FileCode2 className="text-muted-foreground size-4" />
          <span className="font-medium">kibo-editor-demo.mdx</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground hidden text-xs md:inline">
            空行点击浮出 FloatingMenu · 输入 / 模糊搜索 · 划词浮出格式条 · 点击表格显操作柄
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 gap-1 px-2 text-xs"
            onClick={() => {
              setContent(INITIAL_CONTENT);
              setResetKey((k) => k + 1);
            }}
          >
            <RotateCcw className="size-3.5" />
            重置
          </Button>
        </div>
      </header>

      {/* 可滚动编辑画布 */}
      <div
        ref={scrollRef}
        className="relative min-h-0 flex-1 overflow-y-auto px-6 py-6 sm:px-12"
      >
        <div className="mx-auto max-w-3xl pb-14">
          <EditorProvider
            key={resetKey}
            content={content}
            onUpdate={({ editor }) => {
              setContent(editor.getJSON());
            }}
            placeholder="Start typing or press / for commands..."
            scrollContainerRef={scrollRef}
          >
            <EditorFloatingMenu>
              <EditorNodeHeading1 hideName />
              <EditorNodeHeading2 hideName />
              <EditorNodeBulletList hideName />
              <EditorNodeTaskList hideName />
              <EditorNodeQuote hideName />
              <EditorNodeCode hideName />
              <EditorNodeTable hideName />
            </EditorFloatingMenu>

            <EditorBubbleMenu>
              <EditorSelector title="Text">
                <EditorNodeText />
                <EditorNodeHeading1 />
                <EditorNodeHeading2 />
                <EditorNodeHeading3 />
                <EditorNodeBulletList />
                <EditorNodeOrderedList />
                <EditorNodeTaskList />
                <EditorNodeQuote />
                <EditorNodeCode />
              </EditorSelector>
              <EditorSelector title="Format">
                <EditorFormatBold />
                <EditorFormatItalic />
                <EditorFormatUnderline />
                <EditorFormatStrike />
                <EditorFormatCode />
                <EditorFormatSuperscript />
                <EditorFormatSubscript />
              </EditorSelector>
              <EditorLinkSelector />
              <EditorClearFormatting />
            </EditorBubbleMenu>

            <EditorTableMenu>
              <EditorTableColumnMenu>
                <EditorTableColumnBefore />
                <EditorTableColumnAfter />
                <EditorTableColumnDelete />
              </EditorTableColumnMenu>
              <EditorTableRowMenu>
                <EditorTableRowBefore />
                <EditorTableRowAfter />
                <EditorTableRowDelete />
              </EditorTableRowMenu>
              <EditorTableGlobalMenu>
                <EditorTableHeaderColumnToggle />
                <EditorTableHeaderRowToggle />
                <EditorTableDelete />
                <EditorTableMergeCells />
                <EditorTableSplitCell />
                <EditorTableFix />
              </EditorTableGlobalMenu>
            </EditorTableMenu>

            <div className="pointer-events-none sticky bottom-3 mt-4 flex justify-end gap-2">
              <EditorCharacterCount.Words className="pointer-events-auto">
                Words:{" "}
              </EditorCharacterCount.Words>
              <EditorCharacterCount.Characters className="pointer-events-auto">
                Chars:{" "}
              </EditorCharacterCount.Characters>
            </div>
          </EditorProvider>
        </div>
      </div>
    </div>
  );
}
