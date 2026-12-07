// https://platejs.org/ | MIT (udecode/plate)
// 移植说明：基于已安装的 platejs 53.5.2 (Slate) + @platejs/floating 还原 Plate editor-ai 套件：固定/浮动双工具栏、Cmd+J AI 改写菜单、光标幽灵续写（Tab 采纳）、/ 斜杠命令、@提及芯片、块左侧拖拽排序、行内评论与修订建议审阅侧栏及 Markdown 导出。

import {
  flip,
  offset,
  useFloatingToolbar,
  useFloatingToolbarState,
} from "@platejs/floating";
import {
  ArrowDownWideNarrow,
  AtSign,
  Bold,
  Check,
  CheckCheck,
  ChevronDown,
  Code2,
  FileText,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  Italic,
  Lightbulb,
  List,
  MessageSquareText,
  PencilLine,
  Pilcrow,
  Quote,
  Redo2,
  RefreshCcwDot,
  RotateCcw,
  Send,
  Sparkles,
  SquareCheck,
  StepForward,
  Strikethrough,
  Trash2,
  Underline,
  Undo2,
  WandSparkles,
  WrapText,
  X,
} from "lucide-react";
import type { TElement, Value } from "platejs";
import {
  Plate,
  PlateContent,
  useEditorId,
  useEventEditorValue,
  usePlateEditor,
} from "platejs/react";
import { useEffect, useMemo, useRef, useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/ui/avatar";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu";
import { Input } from "@/ui/input";
import { Separator } from "@/ui/separator";

import {
  PLATE_DEMO_PLUGINS,
  PlateDemoContext,
  plateValueToMarkdown,
} from "./plugins";
import "./style.css";

/* ---------------- Initial Playground Value (from Plate editor-ai) ---------------- */

const INITIAL_VALUE: Value = [
  {
    id: "p-h1",
    type: "h1",
    children: [{ text: "Welcome to the Plate AI Playground" }],
  },
  {
    id: "p-intro",
    type: "p",
    children: [
      { text: "Experience a modular rich-text editor built with " },
      { bold: true, text: "Slate" },
      { text: " and " },
      { bold: true, text: "Plate v53" },
      { text: ". Press " },
      { kbd: true, text: "⌘+J" },
      { text: " for AI commands, type " },
      { code: true, text: "/" },
      { text: " for blocks, or " },
      { code: true, text: "@" },
      { text: " to mention teammates like " },
      { type: "mention", value: "Alice", children: [{ text: "" }] },
      { text: "." },
    ],
  },
  {
    id: "p-h2-collab",
    type: "h2",
    children: [{ text: "Collaborative Editing · Comments & Suggestions" }],
  },
  {
    id: "p-collab",
    type: "p",
    children: [
      { text: "Review and refine content seamlessly. Use " },
      {
        suggestionInsert: true,
        suggestionId: "sug-1",
        text: "tracked suggestions like this added text",
      },
      { text: " or " },
      {
        suggestionRemove: true,
        suggestionId: "sug-2",
        text: "mark legacy phrasing for removal",
      },
      { text: ". Discuss changes using " },
      {
        comment: true,
        commentId: "cmt-1",
        text: "inline comments on any selected segment",
      },
      { text: " right beside the document." },
    ],
  },
  {
    id: "p-h2-ai",
    type: "h2",
    children: [{ text: "AI-Powered Writing & Ghost Text" }],
  },
  {
    id: "p-ai-1",
    type: "p",
    listStyleType: "disc",
    children: [
      { text: "Generate content with " },
      { kbd: true, text: "⌘+J" },
      { text: " (improve writing, fix grammar, shorten, expand, summarize)" },
    ],
  },
  {
    id: "p-ai-2",
    type: "p",
    listStyleType: "todo",
    checked: true,
    children: [
      { text: "Pause typing or click Ghost Text to preview inline Copilot completion (press Tab to accept)" },
    ],
  },
  {
    id: "p-callout",
    type: "callout",
    children: [
      {
        text: "Hover the left edge of any block to drag & reorder blocks, or select text to open the FloatingToolbar.",
      },
    ],
  },
  {
    id: "p-table",
    type: "table",
    children: [
      {
        type: "tr",
        children: [
          { type: "th", children: [{ bold: true, text: "Feature" }] },
          { type: "th", children: [{ bold: true, text: "Plate (OSS)" }] },
          { type: "th", children: [{ bold: true, text: "Status" }] },
        ],
      },
      {
        type: "tr",
        children: [
          { type: "td", children: [{ text: "Cmd+J AI Menu & Ghost Text" }] },
          { type: "td", children: [{ text: "✅ Included" }] },
          { type: "td", children: [{ text: "Interactive" }] },
        ],
      },
      {
        type: "tr",
        children: [
          { type: "td", children: [{ text: "Comments & Tracked Suggestions" }] },
          { type: "td", children: [{ text: "✅ Included" }] },
          { type: "td", children: [{ text: "Accept / Reject" }] },
        ],
      },
    ],
  },
];

interface DiscussionItem {
  id: string;
  kind: "comment" | "suggestion-insert" | "suggestion-remove";
  author: string;
  initials: string;
  time: string;
  quote: string;
  body: string;
  resolved?: boolean;
  replies?: { author: string; text: string; time: string }[];
}

const INITIAL_DISCUSSIONS: DiscussionItem[] = [
  {
    id: "sug-1",
    kind: "suggestion-insert",
    author: "Alice Chen",
    initials: "AC",
    time: "2m ago",
    quote: "tracked suggestions like this added text",
    body: "Clarified that suggestions are tracked inline with attribution.",
  },
  {
    id: "sug-2",
    kind: "suggestion-remove",
    author: "Bob Lin",
    initials: "BL",
    time: "8m ago",
    quote: "mark legacy phrasing for removal",
    body: "Suggested removing redundant wording.",
  },
  {
    id: "cmt-1",
    kind: "comment",
    author: "Charlie Wu",
    initials: "CW",
    time: "15m ago",
    quote: "inline comments on any selected segment",
    body: "Should we also expose keyboard shortcut ⌘⇧M for commenting?",
    replies: [
      {
        author: "Alice Chen",
        text: "Great call — adding it to the floating toolbar too.",
        time: "10m ago",
      },
    ],
  },
];

const MENTION_USERS = [
  { id: "alice", name: "Alice" },
  { id: "bob", name: "Bob" },
  { id: "charlie", name: "Charlie" },
  { id: "diana", name: "Diana" },
  { id: "ethan", name: "Ethan" },
];

const SLASH_COMMANDS = [
  { key: "ai", label: "Ask AI", group: "AI", icon: Sparkles },
  { key: "h1", label: "Heading 1", group: "Basic blocks", icon: Heading1 },
  { key: "h2", label: "Heading 2", group: "Basic blocks", icon: Heading2 },
  { key: "h3", label: "Heading 3", group: "Basic blocks", icon: Heading3 },
  { key: "disc", label: "Bulleted list", group: "Basic blocks", icon: List },
  { key: "todo", label: "To-do list", group: "Basic blocks", icon: SquareCheck },
  { key: "blockquote", label: "Blockquote", group: "Basic blocks", icon: Quote },
  { key: "code_block", label: "Code Block", group: "Basic blocks", icon: Code2 },
  { key: "callout", label: "Callout", group: "Basic blocks", icon: Lightbulb },
] as const;

const AI_COMMANDS = [
  { key: "improve", label: "Improve writing", icon: RefreshCcwDot },
  { key: "fix", label: "Fix spelling & grammar", icon: CheckCheck },
  { key: "shorter", label: "Make shorter", icon: ArrowDownWideNarrow },
  { key: "longer", label: "Make longer", icon: WrapText },
  { key: "continue", label: "Continue writing", icon: StepForward },
] as const;

function generateMockPlateAI(action: string, selectionText: string, custom?: string) {
  const base = selectionText.trim() || "Plate delivers a composable Slate block editor with built-in AI assistance.";
  switch (action) {
    case "improve":
      return `**Polished:** ${base.replace(/\.$/, "")} — engineered with modular shadcn/ui primitives so every toolbar, slash command, and AI workflow stays customizable.`;
    case "fix":
      return `${base.charAt(0).toUpperCase()}${base.slice(1).replace(/\s+/g, " ")}${base.endsWith(".") ? "" : "."}`;
    case "shorter": {
      const words = base.split(/\s+/);
      return `${words.slice(0, Math.max(7, Math.ceil(words.length * 0.55))).join(" ")}.`;
    }
    case "longer":
      return `${base}\n\nTeams can combine floating formatting controls, tracked redline suggestions, and Tab-accepted ghost text within a single unified Slate schema.`;
    case "continue":
      return `With local state synchronization, reviewers can accept or reject tracked edits inline while keeping Markdown serialization lossless.`;
    default:
      return `**${custom || "AI Revision"}:** ${base} *(refined for clarity and executive readability).*`;
  }
}

/* ---------------- Floating Toolbar (powered by @platejs/floating) ---------------- */

function PlateFloatingToolbar({
  onAskAI,
  onAddComment,
  onAddSuggestion,
  onToggleMark,
  onSetBlockType,
  isMarkActive,
}: {
  onAskAI: () => void;
  onAddComment: () => void;
  onAddSuggestion: () => void;
  onToggleMark: (mark: string) => void;
  onSetBlockType: (type: string) => void;
  isMarkActive: (mark: string) => boolean;
}) {
  const editorId = useEditorId();
  const focusedEditorId = useEventEditorValue("focus");

  const state = useFloatingToolbarState({
    editorId,
    focusedEditorId,
    floatingOptions: {
      middleware: [offset(10), flip({ padding: 12 })],
      placement: "top",
    },
  });

  const { clickOutsideRef, hidden, props: rootProps, ref: floatingRef } =
    useFloatingToolbar(state);

  if (hidden) return null;

  return (
    <div ref={clickOutsideRef}>
      <div
        {...rootProps}
        ref={floatingRef}
        className="z-40 flex items-center gap-0.5 rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg"
      >
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onAskAI}
          className="h-7 gap-1 px-2 text-xs font-medium text-purple-600 dark:text-purple-400"
        >
          <WandSparkles className="size-3.5" />
          Ask AI
        </Button>

        <Separator orientation="vertical" className="mx-0.5 h-4" />

        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onMouseDown={(e) => e.preventDefault()}
              className="h-7 gap-1 px-1.5 text-xs"
            >
              <Pilcrow className="size-3.5" />
              <ChevronDown className="size-3 opacity-60" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-36">
            <DropdownMenuItem onClick={() => onSetBlockType("p")}>Text</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onSetBlockType("h1")}>Heading 1</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onSetBlockType("h2")}>Heading 2</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onSetBlockType("blockquote")}>Quote</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onSetBlockType("callout")}>Callout</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {[
          { key: "bold", icon: Bold },
          { key: "italic", icon: Italic },
          { key: "underline", icon: Underline },
          { key: "strikethrough", icon: Strikethrough },
          { key: "code", icon: Code2 },
        ].map((m) => (
          <Button
            key={m.key}
            type="button"
            variant="ghost"
            size="icon"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onToggleMark(m.key)}
            className={cn("size-7", isMarkActive(m.key) && "bg-accent text-primary")}
          >
            <m.icon className="size-3.5" />
          </Button>
        ))}

        <Separator orientation="vertical" className="mx-0.5 h-4" />

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onAddComment}
          className="h-7 gap-1 px-2 text-xs"
        >
          <MessageSquareText className="size-3.5" />
          Comment
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onAddSuggestion}
          className="h-7 gap-1 px-2 text-xs text-emerald-600 dark:text-emerald-400"
        >
          <PencilLine className="size-3.5" />
          Suggest
        </Button>
      </div>
    </div>
  );
}

/* ---------------- Main Demo Component ---------------- */

export default function PlateEditorAIDemo() {
  const editor = usePlateEditor({
    plugins: PLATE_DEMO_PLUGINS,
    value: INITIAL_VALUE,
  });

  const [docValue, setDocValue] = useState<Value>(INITIAL_VALUE);
  const [showSidebar, setShowSidebar] = useState(true);
  const [showMarkdown, setShowMarkdown] = useState(false);
  const [discussions, setDiscussions] =
    useState<DiscussionItem[]>(INITIAL_DISCUSSIONS);
  const [activeDiscussionId, setActiveDiscussionId] = useState<string | null>(
    "sug-1",
  );
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // AI Menu state
  const [aiOpen, setAiOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiOutput, setAiOutput] = useState("");
  const [aiStreaming, setAiStreaming] = useState(false);
  const [lastAiAction, setLastAiAction] = useState<string>("improve");
  const aiTimerRef = useRef<number | null>(null);

  // Ghost text state
  const [ghostBlockId, setGhostBlockId] = useState<string | null>("p-intro");
  const [ghostText, setGhostText] = useState<string>(
    " Try pressing Tab to accept this inline Copilot suggestion.",
  );
  const ghostPauseTimerRef = useRef<number | null>(null);

  // Slash & Mention popover state
  const [inlinePopup, setInlinePopup] = useState<null | "slash" | "mention">(
    null,
  );

  // Block drag index
  const dragFromRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (aiTimerRef.current) window.clearInterval(aiTimerRef.current);
      if (ghostPauseTimerRef.current)
        window.clearTimeout(ghostPauseTimerRef.current);
    };
  }, []);

  const getSelectedText = () => {
    try {
      return editor.api.string(editor.selection ?? undefined) || "";
    } catch {
      return "";
    }
  };

  const toggleMark = (key: string) => {
    const marks = (editor.api.marks() ?? {}) as Record<string, unknown>;
    if (marks[key]) {
      editor.tf.removeMark(key);
    } else {
      editor.tf.addMark(key, true);
    }
    editor.tf.focus();
  };

  const isMarkActive = (key: string) => {
    try {
      const marks = (editor.api.marks() ?? {}) as Record<string, unknown>;
      return Boolean(marks[key]);
    } catch {
      return false;
    }
  };

  const setBlockType = (type: string) => {
    if (type === "disc" || type === "todo") {
      editor.tf.setNodes({
        type: "p",
        listStyleType: type,
        checked: type === "todo" ? false : undefined,
      } as Partial<TElement>);
    } else {
      editor.tf.setNodes({
        type,
        listStyleType: undefined,
      } as Partial<TElement>);
    }
    editor.tf.focus();
  };

  const triggerGhostSuggestion = () => {
    const firstP = docValue.find((n) => (n as TElement).type === "p") as
      | TElement
      | undefined;
    const currentPath = editor.selection?.anchor.path;
    const targetBlock =
      (currentPath ? (editor.children[currentPath[0]] as TElement) : firstP) ??
      (editor.children[0] as TElement);
    if (!targetBlock) return;
    const id = (targetBlock.id as string | undefined) || "p-intro";
    setGhostBlockId(id);
    setGhostText(
      " Furthermore, Plate plugins compose cleanly with zero runtime lock-in.",
    );
  };

  const acceptGhostText = () => {
    if (!ghostText) return;
    const idx = editor.children.findIndex(
      (b) => (b as TElement).id === ghostBlockId,
    );
    const targetIdx = idx >= 0 ? idx : 1;
    const endPoint = editor.api.end([targetIdx]);
    if (endPoint) {
      editor.tf.select(endPoint);
      editor.tf.insertText(ghostText);
    }
    setGhostText("");
    setGhostBlockId(null);
    editor.tf.focus();
  };

  const startAIStream = (action: string, custom?: string) => {
    if (aiTimerRef.current) window.clearInterval(aiTimerRef.current);
    setLastAiAction(action);
    const full = generateMockPlateAI(action, getSelectedText(), custom);
    setAiOutput("");
    setAiStreaming(true);
    let i = 0;
    aiTimerRef.current = window.setInterval(() => {
      i += 5;
      if (i >= full.length) {
        setAiOutput(full);
        setAiStreaming(false);
        if (aiTimerRef.current) window.clearInterval(aiTimerRef.current);
        aiTimerRef.current = null;
      } else {
        setAiOutput(full.slice(0, i));
      }
    }, 22);
  };

  const applyAIResult = (mode: "replace" | "insert") => {
    const plain = aiOutput.replace(/\*\*/g, "");
    if (!plain) return;
    if (mode === "replace" && editor.selection) {
      editor.tf.insertText(plain);
    } else {
      const insertAt = editor.selection
        ? [editor.selection.focus.path[0] + 1]
        : [editor.children.length];
      editor.tf.insertNodes(
        {
          id: `ai-${Date.now()}`,
          type: "p",
          children: [{ text: plain }],
        } as TElement,
        { at: insertAt },
      );
    }
    setAiOutput("");
    setAiOpen(false);
    editor.tf.focus();
  };

  const handleAddComment = () => {
    const selected = getSelectedText().trim();
    if (!selected) return;
    const id = `cmt-${Date.now()}`;
    editor.tf.addMark("comment", true);
    editor.tf.addMark("commentId", id);
    setDiscussions((prev) => [
      {
        id,
        kind: "comment",
        author: "You",
        initials: "YO",
        time: "Just now",
        quote: selected.slice(0, 80),
        body: "Added an inline review comment on this selection.",
        replies: [],
      },
      ...prev,
    ]);
    setActiveDiscussionId(id);
    setShowSidebar(true);
  };

  const handleAddSuggestion = () => {
    const selected = getSelectedText().trim();
    if (!selected) return;
    const id = `sug-${Date.now()}`;
    editor.tf.addMark("suggestionInsert", true);
    editor.tf.addMark("suggestionId", id);
    setDiscussions((prev) => [
      {
        id,
        kind: "suggestion-insert",
        author: "You",
        initials: "YO",
        time: "Just now",
        quote: selected.slice(0, 80),
        body: "Proposed tracked edit for team approval.",
      },
      ...prev,
    ]);
    setActiveDiscussionId(id);
    setShowSidebar(true);
  };

  const resolveSuggestion = (item: DiscussionItem, accept: boolean) => {
    // 遍历 Slate 文档，按 accept/reject 清理对应 suggestionId 的叶子节点
    const transformNode = (node: Record<string, unknown>): Record<string, unknown> | null => {
      if (typeof node.text === "string") {
        if (node.suggestionId === item.id) {
          if (
            (item.kind === "suggestion-remove" && accept) ||
            (item.kind === "suggestion-insert" && !accept)
          ) {
            return { text: "" };
          }
          const cleaned = { ...node };
          delete cleaned.suggestionInsert;
          delete cleaned.suggestionRemove;
          delete cleaned.suggestionId;
          return cleaned;
        }
        return node;
      }
      if (Array.isArray(node.children)) {
        return {
          ...node,
          children: node.children.map((c) =>
            transformNode(c as Record<string, unknown>),
          ),
        };
      }
      return node;
    };

    const nextValue = editor.children.map((n) =>
      transformNode(n as Record<string, unknown>),
    ) as Value;
    editor.tf.setValue(nextValue);
    setDocValue(nextValue);
    setDiscussions((prev) => prev.filter((d) => d.id !== item.id));
  };

  const insertMention = (name: string) => {
    if (inlinePopup === "mention") {
      editor.tf.deleteBackward("character");
    }
    editor.tf.insertNodes({
      type: "mention",
      value: name,
      children: [{ text: "" }],
    } as TElement);
    editor.tf.insertText(" ");
    setInlinePopup(null);
    editor.tf.focus();
  };

  const runSlashItem = (key: string) => {
    if (inlinePopup === "slash") {
      editor.tf.deleteBackward("character");
    }
    setInlinePopup(null);
    if (key === "ai") {
      setAiOpen(true);
      return;
    }
    setBlockType(key);
  };

  const moveBlock = (fromIdx: number, toIdx: number) => {
    if (
      fromIdx < 0 ||
      toIdx < 0 ||
      fromIdx === toIdx ||
      fromIdx >= editor.children.length ||
      toIdx >= editor.children.length
    ) {
      return;
    }
    editor.tf.moveNodes({ at: [fromIdx], to: [toIdx] });
  };

  const markdownPreview = useMemo(
    () => plateValueToMarkdown(docValue),
    [docValue],
  );

  const openDiscussionCount = discussions.filter((d) => !d.resolved).length;

  return (
    <div className="plate-ai-shell relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
      <Plate
        editor={editor}
        onChange={({ value }) => {
          setDocValue(value);
          if (ghostPauseTimerRef.current)
            window.clearTimeout(ghostPauseTimerRef.current);
          ghostPauseTimerRef.current = window.setTimeout(() => {
            const path = editor.selection?.anchor.path;
            if (!path) return;
            const blk = editor.children[path[0]] as TElement | undefined;
            if (blk && blk.type === "p" && blk.id) {
              setGhostBlockId(String(blk.id));
              setGhostText(" — press Tab to accept Copilot autocomplete.");
            }
          }, 1200);
        }}
      >
        {/* FixedToolbar */}
        <div className="no-scrollbar sticky top-0 z-20 flex h-11 shrink-0 items-center justify-between gap-1 overflow-x-auto border-b bg-background/95 px-2.5 backdrop-blur-sm">
          <div className="flex shrink-0 items-center gap-0.5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-7"
              title="Undo"
              onClick={() => editor.tf.undo()}
            >
              <Undo2 className="size-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-7"
              title="Redo"
              onClick={() => editor.tf.redo()}
            >
              <Redo2 className="size-3.5" />
            </Button>

            <Separator orientation="vertical" className="mx-1 h-4" />

            <Button
              type="button"
              variant={aiOpen ? "secondary" : "ghost"}
              size="sm"
              className="h-7 gap-1 px-2 text-xs font-medium text-purple-600 dark:text-purple-400"
              onClick={() => setAiOpen((v) => !v)}
            >
              <WandSparkles className="size-3.5" />
              Ask AI
              <kbd className="ml-0.5 hidden rounded border px-1 text-[10px] text-muted-foreground sm:inline">
                ⌘J
              </kbd>
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 gap-1 px-2 text-xs text-muted-foreground"
              onClick={triggerGhostSuggestion}
            >
              <Sparkles className="size-3.5" />
              幽灵续写
            </Button>

            <Separator orientation="vertical" className="mx-1 h-4" />

            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 gap-1 px-2 text-xs"
                >
                  <span>Turn into</span>
                  <ChevronDown className="size-3 opacity-60" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-40">
                <DropdownMenuItem onClick={() => setBlockType("p")}>
                  Paragraph
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setBlockType("h1")}>
                  Heading 1
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setBlockType("h2")}>
                  Heading 2
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setBlockType("h3")}>
                  Heading 3
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setBlockType("disc")}>
                  Bulleted list
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setBlockType("todo")}>
                  To-do list
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setBlockType("blockquote")}>
                  Blockquote
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setBlockType("callout")}>
                  Callout
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setBlockType("code_block")}>
                  Code block
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Separator orientation="vertical" className="mx-1 h-4" />

            {[
              { key: "bold", icon: Bold, title: "Bold" },
              { key: "italic", icon: Italic, title: "Italic" },
              { key: "underline", icon: Underline, title: "Underline" },
              { key: "strikethrough", icon: Strikethrough, title: "Strikethrough" },
              { key: "code", icon: Code2, title: "Code" },
              { key: "highlight", icon: Highlighter, title: "Highlight" },
            ].map((item) => (
              <Button
                key={item.key}
                type="button"
                variant="ghost"
                size="icon"
                title={item.title}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => toggleMark(item.key)}
                className={cn(
                  "size-7",
                  isMarkActive(item.key) && "bg-accent text-primary",
                )}
              >
                <item.icon className="size-3.5" />
              </Button>
            ))}

            <Separator orientation="vertical" className="mx-1 h-4" />

            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 gap-1 px-2 text-xs"
              onClick={() =>
                setInlinePopup((p) => (p === "slash" ? null : "slash"))
              }
            >
              / Slash
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 gap-1 px-2 text-xs"
              onClick={() =>
                setInlinePopup((p) => (p === "mention" ? null : "mention"))
              }
            >
              <AtSign className="size-3.5" />
              Mention
            </Button>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              variant={showMarkdown ? "secondary" : "ghost"}
              size="sm"
              className="h-7 gap-1 px-2 text-xs"
              onClick={() => setShowMarkdown((v) => !v)}
            >
              <FileText className="size-3.5" />
              MD
            </Button>
            <Button
              type="button"
              variant={showSidebar ? "secondary" : "ghost"}
              size="sm"
              className="h-7 gap-1 px-2 text-xs"
              onClick={() => setShowSidebar((v) => !v)}
            >
              <MessageSquareText className="size-3.5" />
              <span>Review</span>
              {openDiscussionCount > 0 && (
                <Badge
                  variant="secondary"
                  className="ml-0.5 h-4 px-1 text-[10px]"
                >
                  {openDiscussionCount}
                </Badge>
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-7"
              title="重置示例"
              onClick={() => {
                editor.tf.setValue(INITIAL_VALUE);
                setDocValue(INITIAL_VALUE);
                setDiscussions(INITIAL_DISCUSSIONS);
                setGhostBlockId("p-intro");
                setGhostText(" Try pressing Tab to accept this inline Copilot suggestion.");
                setAiOpen(false);
                setInlinePopup(null);
              }}
            >
              <RotateCcw className="size-3.5" />
            </Button>
          </div>
        </div>

        {/* 主工作区：左侧 Slate 画布 + 右侧评论建议/Markdown 边栏 */}
        <div className="relative flex min-h-0 flex-1 overflow-hidden">
          <div className="relative min-h-0 flex-1 overflow-y-auto px-10 py-6 sm:px-14">
            <PlateDemoContext.Provider
              value={{
                ghostBlockId,
                ghostText,
                onAcceptGhost: acceptGhostText,
                onDragStartBlock: (idx) => {
                  dragFromRef.current = idx;
                },
                onDropBlock: (targetIdx) => {
                  if (dragFromRef.current !== null) {
                    moveBlock(dragFromRef.current, targetIdx);
                    dragFromRef.current = null;
                  }
                },
                activeDiscussionId,
                onSelectDiscussion: (id) => {
                  setActiveDiscussionId(id);
                  setShowSidebar(true);
                },
              }}
            >
              <div className="mx-auto max-w-3xl pb-16">
                <PlateContent
                  placeholder="Type / for commands, @ to mention, or ⌘J for AI..."
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") {
                      e.preventDefault();
                      setAiOpen(true);
                      return;
                    }
                    if (e.key === "Tab" && ghostText) {
                      e.preventDefault();
                      acceptGhostText();
                      return;
                    }
                    if (e.key === "Escape") {
                      setGhostText("");
                      setInlinePopup(null);
                      setAiOpen(false);
                      return;
                    }
                    if (e.key === "/") {
                      setInlinePopup("slash");
                    } else if (e.key === "@") {
                      setInlinePopup("mention");
                    } else if (inlinePopup && e.key === "Backspace") {
                      setInlinePopup(null);
                    }
                  }}
                />
              </div>

              <PlateFloatingToolbar
                onAskAI={() => setAiOpen(true)}
                onAddComment={handleAddComment}
                onAddSuggestion={handleAddSuggestion}
                onToggleMark={toggleMark}
                onSetBlockType={setBlockType}
                isMarkActive={isMarkActive}
              />
            </PlateDemoContext.Provider>

            {/* Cmd+J AI Commands 浮动菜单 */}
            {aiOpen && (
              <div className="absolute left-1/2 top-5 z-40 w-[390px] max-w-[92%] -translate-x-1/2 overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-2xl">
                <div className="flex items-center gap-2 border-b px-3 py-2">
                  <WandSparkles className="size-4 shrink-0 text-purple-500" />
                  <input
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && aiPrompt.trim()) {
                        e.preventDefault();
                        startAIStream("custom", aiPrompt.trim());
                        setAiPrompt("");
                      }
                    }}
                    placeholder="Ask AI anything (e.g. Rewrite as release note)..."
                    className="flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground"
                  />
                  <Button
                    type="button"
                    size="icon"
                    className="size-6 rounded-full bg-purple-600 text-white hover:bg-purple-700"
                    onClick={() => {
                      startAIStream("custom", aiPrompt.trim() || "Polish selection");
                      setAiPrompt("");
                    }}
                  >
                    <Send className="size-3" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="size-6"
                    onClick={() => setAiOpen(false)}
                  >
                    <X className="size-3.5" />
                  </Button>
                </div>

                {(aiStreaming || aiOutput) && (
                  <div className="max-h-44 overflow-y-auto border-b bg-purple-500/5 px-3.5 py-2.5 text-xs leading-relaxed">
                    {aiStreaming && (
                      <div className="mb-1.5 flex items-center gap-1.5 font-medium text-purple-600 dark:text-purple-400">
                        <span className="plate-ai-streaming-dot size-1.5 rounded-full bg-purple-500" />
                        Generating with Plate AI...
                      </div>
                    )}
                    <Markdown remarkPlugins={[remarkGfm]}>{aiOutput}</Markdown>
                  </div>
                )}

                <div className="p-1.5">
                  {aiOutput && !aiStreaming ? (
                    <div className="flex flex-col gap-0.5">
                      <button
                        type="button"
                        onClick={() => applyAIResult("replace")}
                        className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs hover:bg-accent"
                      >
                        <Check className="size-3.5 text-emerald-600" />
                        Accept & replace
                      </button>
                      <button
                        type="button"
                        onClick={() => applyAIResult("insert")}
                        className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs hover:bg-accent"
                      >
                        <StepForward className="size-3.5 text-muted-foreground" />
                        Insert below
                      </button>
                      <button
                        type="button"
                        onClick={() => startAIStream(lastAiAction)}
                        className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs hover:bg-accent"
                      >
                        <RefreshCcwDot className="size-3.5 text-muted-foreground" />
                        Try again
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAiOutput("");
                          setAiOpen(false);
                        }}
                        className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-destructive hover:bg-accent"
                      >
                        <Trash2 className="size-3.5" />
                        Discard
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-0.5">
                      {AI_COMMANDS.map((cmd) => (
                        <button
                          key={cmd.key}
                          type="button"
                          onClick={() => startAIStream(cmd.key)}
                          className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs hover:bg-accent"
                        >
                          <cmd.icon className="size-3.5 text-purple-500" />
                          <span>{cmd.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Slash / Mention 轻量弹窗 */}
            {inlinePopup && (
              <div className="absolute left-14 top-12 z-40 w-60 rounded-lg border bg-popover p-1.5 text-popover-foreground shadow-xl">
                <div className="flex items-center justify-between px-2 py-1 text-[11px] font-medium text-muted-foreground">
                  <span>
                    {inlinePopup === "slash" ? "Slash Commands (/)" : "Mention People (@)"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setInlinePopup(null)}
                    className="hover:text-foreground"
                  >
                    <X className="size-3" />
                  </button>
                </div>
                {inlinePopup === "slash" ? (
                  <div className="max-h-56 overflow-y-auto">
                    {SLASH_COMMANDS.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => runSlashItem(item.key)}
                        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs hover:bg-accent"
                      >
                        <item.icon className="size-3.5 text-muted-foreground" />
                        <span>{item.label}</span>
                        <span className="ml-auto text-[10px] text-muted-foreground">
                          {item.group}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col gap-0.5">
                    {MENTION_USERS.map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => insertMention(u.name)}
                        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs hover:bg-accent"
                      >
                        <Avatar className="size-5">
                          <AvatarFallback className="text-[10px]">
                            {u.name.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span>@{u.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 右侧评论 & 修订建议侧栏 */}
          {showSidebar && !showMarkdown && (
            <aside className="flex w-72 shrink-0 flex-col border-l bg-muted/20">
              <div className="flex h-10 shrink-0 items-center justify-between border-b px-3">
                <span className="text-xs font-semibold">
                  Discussions & Suggestions
                </span>
                <Badge variant="outline" className="text-[10px]">
                  {openDiscussionCount} open
                </Badge>
              </div>
              <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3">
                {discussions.length === 0 ? (
                  <div className="py-8 text-center text-xs text-muted-foreground">
                    All suggestions & comments resolved.
                  </div>
                ) : (
                  discussions.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => setActiveDiscussionId(item.id)}
                      className={cn(
                        "cursor-pointer rounded-lg border bg-background p-2.5 text-xs shadow-2xs transition-colors",
                        activeDiscussionId === item.id && "ring-1 ring-primary",
                        item.resolved && "opacity-55",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <Avatar className="size-5">
                            <AvatarFallback className="text-[9px]">
                              {item.initials}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{item.author}</span>
                          <span className="text-[10px] text-muted-foreground">
                            {item.time}
                          </span>
                        </div>
                        {item.kind !== "comment" && (
                          <div className="flex items-center gap-0.5">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="size-6 text-emerald-600 hover:bg-emerald-500/10"
                              title="Accept suggestion"
                              onClick={(e) => {
                                e.stopPropagation();
                                resolveSuggestion(item, true);
                              }}
                            >
                              <Check className="size-3.5" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="size-6 text-rose-600 hover:bg-rose-500/10"
                              title="Reject suggestion"
                              onClick={(e) => {
                                e.stopPropagation();
                                resolveSuggestion(item, false);
                              }}
                            >
                              <X className="size-3.5" />
                            </Button>
                          </div>
                        )}
                      </div>

                      <div
                        className={cn(
                          "mt-1.5 rounded px-2 py-1 text-[11px]",
                          item.kind === "suggestion-insert" &&
                            "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                          item.kind === "suggestion-remove" &&
                            "bg-rose-500/10 text-rose-700 line-through dark:text-rose-300",
                          item.kind === "comment" &&
                            "bg-amber-500/10 text-amber-800 dark:text-amber-300",
                        )}
                      >
                        “{item.quote}”
                      </div>

                      <p className="mt-1.5 leading-relaxed text-muted-foreground">
                        {item.body}
                      </p>

                      {item.replies && item.replies.length > 0 && (
                        <div className="mt-2 space-y-1 border-l-2 border-border pl-2">
                          {item.replies.map((r, idx) => (
                            <div key={idx} className="text-[11px]">
                              <span className="font-medium">{r.author}: </span>
                              <span className="text-muted-foreground">{r.text}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {item.kind === "comment" && !item.resolved && (
                        <div className="mt-2 flex items-center gap-1">
                          <Input
                            value={replyDrafts[item.id] || ""}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({
                                ...prev,
                                [item.id]: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && replyDrafts[item.id]?.trim()) {
                                e.preventDefault();
                                const text = replyDrafts[item.id].trim();
                                setDiscussions((prev) =>
                                  prev.map((d) =>
                                    d.id === item.id
                                      ? {
                                          ...d,
                                          replies: [
                                            ...(d.replies ?? []),
                                            { author: "You", text, time: "now" },
                                          ],
                                        }
                                      : d,
                                  ),
                                );
                                setReplyDrafts((prev) => ({ ...prev, [item.id]: "" }));
                              }
                            }}
                            placeholder="Reply..."
                            className="h-6 text-[11px]"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-6 px-1.5 text-[10px]"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDiscussions((prev) =>
                                prev.map((d) =>
                                  d.id === item.id ? { ...d, resolved: true } : d,
                                ),
                              );
                            }}
                          >
                            Resolve
                          </Button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </aside>
          )}

          {/* Markdown 序列化侧栏 */}
          {showMarkdown && (
            <aside className="flex w-80 shrink-0 flex-col border-l bg-muted/30">
              <div className="flex h-10 shrink-0 items-center justify-between border-b px-3 text-xs font-semibold">
                <span>Serialized Markdown</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-6"
                  onClick={() => setShowMarkdown(false)}
                >
                  <X className="size-3.5" />
                </Button>
              </div>
              <pre className="min-h-0 flex-1 overflow-auto p-3 font-mono text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap">
                {markdownPreview}
              </pre>
            </aside>
          )}
        </div>
      </Plate>
    </div>
  );
}
