// https://www.blocknotejs.org/examples/ui-components/shadcn | MPL-2.0 (TypeCellOS/BlockNote)
// 移植说明：基于 @blocknote/core + @blocknote/react 0.57.0 移植官方 @blocknote/shadcn 适配层，适配为 1500x560 迷你应用框并支持亮/暗主题与 Markdown 导出预览。

import type { PartialBlock } from "@blocknote/core";
import { useCreateBlockNote } from "@blocknote/react";
import {
  FileText,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
} from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";

import { BlockNoteView } from "./shadcn-view";
import "./style.css";

const INITIAL_BLOCKS: PartialBlock[] = [
  {
    type: "heading",
    props: { level: 1 },
    content: "BlockNote + shadcn/ui Workspace",
  },
  {
    type: "paragraph",
    content: [
      {
        type: "text",
        text: "Welcome to the ",
        styles: {},
      },
      {
        type: "text",
        text: "Notion-style block editor",
        styles: { bold: true },
      },
      {
        type: "text",
        text: " powered by ProseMirror & Tiptap. Hover any block on the left to drag or add blocks, type ",
        styles: {},
      },
      {
        type: "text",
        text: "/",
        styles: { code: true },
      },
      {
        type: "text",
        text: " for the slash menu, or select text to reveal the floating formatting toolbar.",
        styles: {},
      },
    ],
  },
  {
    type: "heading",
    props: { level: 2 },
    content: "Release Checklist",
  },
  {
    type: "checkListItem",
    props: { checked: true },
    content: "Drag handle side menu (+ insert & 6-dot drag reorder)",
  },
  {
    type: "checkListItem",
    props: { checked: true },
    content: "Slash suggestion menu with block categories & keyboard navigation",
  },
  {
    type: "checkListItem",
    props: { checked: false },
    content: "Try hovering the table below to add/remove rows and columns",
  },
  {
    type: "heading",
    props: { level: 2 },
    content: "Editable Table with Row/Column Handles",
  },
  {
    type: "table",
    content: {
      type: "tableContent",
      rows: [
        {
          cells: ["Module", "Engine", "Status"],
        },
        {
          cells: ["BlockNote ShadCN", "ProseMirror + Tiptap", "Ready"],
        },
        {
          cells: ["Table Handles", "Drag & Extend", "Interactive"],
        },
      ],
    },
  },
  {
    type: "paragraph",
    content: "Click here and type / to insert headings, callouts, code blocks, or images...",
  },
];

function useHostDarkMode() {
  const [isDark, setIsDark] = useState(
    () =>
      typeof document !== "undefined" &&
      document.documentElement.classList.contains("dark"),
  );

  useEffect(() => {
    const root = document.documentElement;
    const obs = new MutationObserver(() => {
      setIsDark(root.classList.contains("dark"));
    });
    obs.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  return isDark;
}

export default function BlockNoteShadcnDemo() {
  const hostDark = useHostDarkMode();
  const [themeOverride, setThemeOverride] = useState<"auto" | "light" | "dark">(
    "auto",
  );
  const [showMarkdown, setShowMarkdown] = useState(false);
  const [markdownOutput, setMarkdownOutput] = useState("");
  const [blockCount, setBlockCount] = useState(INITIAL_BLOCKS.length);

  const editor = useCreateBlockNote({
    initialContent: INITIAL_BLOCKS,
  });

  const effectiveTheme =
    themeOverride === "auto" ? (hostDark ? "dark" : "light") : themeOverride;

  const handleToggleMarkdown = async () => {
    if (!showMarkdown) {
      const md = await editor.blocksToMarkdownLossy(editor.document);
      setMarkdownOutput(md);
    }
    setShowMarkdown((v) => !v);
  };

  const handleReset = () => {
    editor.replaceBlocks(editor.document, INITIAL_BLOCKS);
    setBlockCount(INITIAL_BLOCKS.length);
  };

  return (
    <div
      className={cn(
        "bn-shadcn-demo relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground",
        effectiveTheme === "dark" ? "dark" : "",
      )}
    >
      {/* 迷你应用框文档顶栏 */}
      <header className="flex h-11 shrink-0 items-center justify-between border-b bg-background/95 px-4">
        <div className="flex items-center gap-2 text-sm">
          <FileText className="text-muted-foreground size-4" />
          <span className="font-medium">Product Spec · Q4</span>
          <span className="text-muted-foreground hidden text-xs sm:inline">
            · {blockCount} blocks
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground mr-2 hidden items-center gap-1 text-xs md:inline-flex">
            <Sparkles className="size-3.5" />
            输入 / 插块 · 悬停行首拖拽 · 选中文字浮出格式条
          </span>
          <Button
            type="button"
            variant={showMarkdown ? "secondary" : "ghost"}
            size="sm"
            className="h-7 px-2.5 text-xs"
            onClick={handleToggleMarkdown}
          >
            {showMarkdown ? "返回编辑" : "Markdown"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            title="切换编辑器明暗主题"
            onClick={() =>
              setThemeOverride((t) =>
                (t === "auto" ? (hostDark ? "dark" : "light") : t) === "dark"
                  ? "light"
                  : "dark",
              )
            }
          >
            {effectiveTheme === "dark" ? (
              <Sun className="size-3.5" />
            ) : (
              <Moon className="size-3.5" />
            )}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            title="重置示例文档"
            onClick={handleReset}
          >
            <RotateCcw className="size-3.5" />
          </Button>
        </div>
      </header>

      {/* 主编辑画布 */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden bg-background">
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-10">
          <div className="mx-auto max-w-3xl">
            <BlockNoteView
              editor={editor}
              theme={effectiveTheme}
              onChange={() => setBlockCount(editor.document.length)}
            />
          </div>
        </div>

        {showMarkdown && (
          <aside className="bg-muted/40 flex w-80 shrink-0 flex-col border-l">
            <div className="border-b px-3 py-2 text-xs font-medium">
              Exported Markdown
            </div>
            <pre className="text-muted-foreground flex-1 overflow-auto p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap">
              {markdownOutput}
            </pre>
          </aside>
        )}
      </div>
    </div>
  );
}
