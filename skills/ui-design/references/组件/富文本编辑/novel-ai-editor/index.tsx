// https://novel.sh/ | Apache-2.0 (steven-tey/novel)
// 移植说明：基于统一 @tiptap/* v3 + katex + cmdk + lowlight + react-markdown 还原 Novel 的 Notion 块编辑、悬停拖拽把手、斜杠命令、Math/Color/Node/Link 选中浮动条与 Ask AI 流式改写/续写面板。

import type { Editor, Range } from "@tiptap/core";
import { mergeAttributes, Node } from "@tiptap/core";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import Color from "@tiptap/extension-color";
import Highlight from "@tiptap/extension-highlight";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { TextStyle } from "@tiptap/extension-text-style";
import Typography from "@tiptap/extension-typography";
import { CharacterCount, Placeholder } from "@tiptap/extensions";
import { PluginKey } from "@tiptap/pm/state";
import { EditorContent, ReactRenderer, useEditor } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import StarterKit from "@tiptap/starter-kit";
import Suggestion from "@tiptap/suggestion";
import katex from "katex";
import { common, createLowlight } from "lowlight";
import {
  BoldIcon,
  Check,
  CheckSquare,
  ChevronDown,
  Code,
  CodeIcon,
  GripVertical,
  Heading1,
  Heading2,
  Heading3,
  ItalicIcon,
  List,
  ListOrdered,
  Minus,
  RotateCcw,
  SigmaIcon,
  Sparkles,
  StrikethroughIcon,
  TextIcon,
  TextQuote,
  Trash,
  UnderlineIcon,
} from "lucide-react";
import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import tippy, { type Instance as TippyInstance } from "tippy.js";

import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import {
  Command,
  CommandEmpty,
  CommandItem,
  CommandList,
} from "@/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover";
import { Separator } from "@/ui/separator";

import { AISelector } from "./ai-selector";
import "./style.css";

/* ---------------- Inline KaTeX Math Node ---------------- */

const InlineMath = Node.create({
  name: "inlineMath",
  group: "inline",
  inline: true,
  atom: true,
  addAttributes() {
    return {
      latex: { default: "E = mc^2" },
    };
  },
  parseHTML() {
    return [{ tag: 'span[data-type="inline-math"]' }];
  },
  renderHTML({ node, HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-type": "inline-math",
        "data-latex": node.attrs.latex,
        class:
          "inline-block rounded bg-muted/60 px-1.5 py-0.5 align-middle text-foreground cursor-pointer hover:bg-accent",
      }),
      node.attrs.latex,
    ];
  },
  addNodeView() {
    return ({ node }) => {
      const dom = document.createElement("span");
      dom.setAttribute("data-type", "inline-math");
      dom.className =
        "inline-block rounded bg-muted/60 px-1.5 py-0.5 align-middle text-foreground cursor-pointer hover:bg-accent";
      try {
        katex.render(String(node.attrs.latex || ""), dom, {
          throwOnError: false,
        });
      } catch {
        dom.textContent = String(node.attrs.latex || "");
      }
      return { dom };
    };
  },
});

/* ---------------- Slash Command ---------------- */

interface NovelSlashItem {
  title: string;
  description: string;
  searchTerms: string[];
  icon: React.ReactNode;
  command: (props: { editor: Editor; range: Range }) => void;
}

const SLASH_ITEMS: NovelSlashItem[] = [
  {
    title: "Text",
    description: "Just start typing with plain text.",
    searchTerms: ["p", "paragraph"],
    icon: <TextIcon size={17} />,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).setParagraph().run(),
  },
  {
    title: "To-do List",
    description: "Track tasks with a to-do list.",
    searchTerms: ["todo", "task", "check"],
    icon: <CheckSquare size={17} />,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).toggleList("taskList", "taskItem").run(),
  },
  {
    title: "Heading 1",
    description: "Big section heading.",
    searchTerms: ["title", "h1", "big"],
    icon: <Heading1 size={17} />,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).setNode("heading", { level: 1 }).run(),
  },
  {
    title: "Heading 2",
    description: "Medium section heading.",
    searchTerms: ["subtitle", "h2"],
    icon: <Heading2 size={17} />,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).setNode("heading", { level: 2 }).run(),
  },
  {
    title: "Heading 3",
    description: "Small section heading.",
    searchTerms: ["subtitle", "h3"],
    icon: <Heading3 size={17} />,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).setNode("heading", { level: 3 }).run(),
  },
  {
    title: "Bullet List",
    description: "Create a simple bullet list.",
    searchTerms: ["unordered", "point"],
    icon: <List size={17} />,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).toggleBulletList().run(),
  },
  {
    title: "Numbered List",
    description: "Create a list with numbering.",
    searchTerms: ["ordered"],
    icon: <ListOrdered size={17} />,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).toggleOrderedList().run(),
  },
  {
    title: "Quote",
    description: "Capture a quote.",
    searchTerms: ["blockquote"],
    icon: <TextQuote size={17} />,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).toggleBlockquote().run(),
  },
  {
    title: "Code",
    description: "Capture a code snippet.",
    searchTerms: ["codeblock"],
    icon: <Code size={17} />,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).toggleCodeBlock().run(),
  },
  {
    title: "Math Formula",
    description: "Insert inline KaTeX formula.",
    searchTerms: ["math", "latex", "katex", "sigma"],
    icon: <SigmaIcon size={17} />,
    command: ({ editor, range }) =>
      editor
        .chain()
        .focus()
        .deleteRange(range)
        .insertContent({ type: "inlineMath", attrs: { latex: "\\sum_{i=1}^{n} x_i = \\mu n" } })
        .run(),
  },
  {
    title: "Divider",
    description: "Visually divide blocks.",
    searchTerms: ["hr", "line"],
    icon: <Minus size={17} />,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).setHorizontalRule().run(),
  },
];

function SlashMenuPopup({
  items,
  editor,
  range,
}: {
  items: NovelSlashItem[];
  editor: Editor;
  range: Range;
}) {
  return (
    <Command
      id="novel-ai-slash-command"
      className="z-50 h-auto max-h-[300px] w-72 overflow-y-auto rounded-md border border-muted bg-popover px-1 py-1.5 shadow-md"
    >
      <CommandEmpty className="px-2 py-3 text-center text-xs text-muted-foreground">
        No results
      </CommandEmpty>
      <CommandList>
        {items.map((item) => (
          <CommandItem
            key={item.title}
            value={item.title}
            onSelect={() => item.command({ editor, range })}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm"
          >
            <div className="flex size-9 shrink-0 items-center justify-center rounded-md border border-muted bg-background">
              {item.icon}
            </div>
            <div>
              <p className="font-medium leading-tight">{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.description}</p>
            </div>
          </CommandItem>
        ))}
      </CommandList>
    </Command>
  );
}

const NovelSlashExtension = Node.create({
  name: "novelSlash",
  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        char: "/",
        pluginKey: new PluginKey("novel-ai-slash"),
        items: ({ query }) => {
          const q = query.trim().toLowerCase();
          if (!q) return SLASH_ITEMS;
          return SLASH_ITEMS.filter(
            (i) =>
              i.title.toLowerCase().includes(q) ||
              i.description.toLowerCase().includes(q) ||
              i.searchTerms.some((t) => t.includes(q)),
          );
        },
        render: () => {
          let component: ReactRenderer;
          let popup: TippyInstance;
          return {
            onStart: (props) => {
              component = new ReactRenderer(SlashMenuPopup, {
                props,
                editor: props.editor,
              });
              const host =
                props.editor.view.dom.closest(".novel-ai-shell") ?? document.body;
              popup = tippy(document.body, {
                getReferenceClientRect: () =>
                  props.clientRect?.() || new DOMRect(),
                appendTo: () => host,
                content: component.element,
                showOnCreate: true,
                interactive: true,
                trigger: "manual",
                placement: "bottom-start",
              });
            },
            onUpdate: (props) => {
              component.updateProps(props);
              popup.setProps({
                getReferenceClientRect: () =>
                  props.clientRect?.() || new DOMRect(),
              });
            },
            onKeyDown: ({ event }) => {
              if (event.key === "Escape") {
                popup.hide();
                return true;
              }
              if (["ArrowUp", "ArrowDown", "Enter"].includes(event.key)) {
                const el = document.querySelector("#novel-ai-slash-command");
                if (el) {
                  event.preventDefault();
                  el.dispatchEvent(
                    new KeyboardEvent("keydown", {
                      key: event.key,
                      cancelable: true,
                      bubbles: true,
                    }),
                  );
                  return true;
                }
              }
              return false;
            },
            onExit: () => {
              popup?.destroy();
              component?.destroy();
            },
          };
        },
      }),
    ];
  },
});

/* ---------------- Bubble Menu Selectors ---------------- */

const TEXT_COLORS = [
  { name: "Default", color: "inherit" },
  { name: "Purple", color: "#9333EA" },
  { name: "Red", color: "#E00000" },
  { name: "Yellow", color: "#CA8A04" },
  { name: "Blue", color: "#2563EB" },
  { name: "Green", color: "#008A00" },
  { name: "Orange", color: "#EA580C" },
  { name: "Pink", color: "#BA4081" },
  { name: "Gray", color: "#78716C" },
];

const HIGHLIGHT_COLORS = [
  { name: "Default", color: "var(--novel-highlight-default)" },
  { name: "Purple", color: "var(--novel-highlight-purple)" },
  { name: "Red", color: "var(--novel-highlight-red)" },
  { name: "Yellow", color: "var(--novel-highlight-yellow)" },
  { name: "Blue", color: "var(--novel-highlight-blue)" },
  { name: "Green", color: "var(--novel-highlight-green)" },
  { name: "Orange", color: "var(--novel-highlight-orange)" },
  { name: "Pink", color: "var(--novel-highlight-pink)" },
  { name: "Gray", color: "var(--novel-highlight-gray)" },
];

function NodeSelector({
  editor,
  open,
  onOpenChange,
}: {
  editor: Editor;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const items = [
    {
      name: "Text",
      icon: TextIcon,
      command: () => editor.chain().focus().clearNodes().run(),
      isActive: () =>
        editor.isActive("paragraph") &&
        !editor.isActive("bulletList") &&
        !editor.isActive("orderedList"),
    },
    {
      name: "Heading 1",
      icon: Heading1,
      command: () => editor.chain().focus().clearNodes().toggleHeading({ level: 1 }).run(),
      isActive: () => editor.isActive("heading", { level: 1 }),
    },
    {
      name: "Heading 2",
      icon: Heading2,
      command: () => editor.chain().focus().clearNodes().toggleHeading({ level: 2 }).run(),
      isActive: () => editor.isActive("heading", { level: 2 }),
    },
    {
      name: "Heading 3",
      icon: Heading3,
      command: () => editor.chain().focus().clearNodes().toggleHeading({ level: 3 }).run(),
      isActive: () => editor.isActive("heading", { level: 3 }),
    },
    {
      name: "To-do List",
      icon: CheckSquare,
      command: () => editor.chain().focus().clearNodes().toggleList("taskList", "taskItem").run(),
      isActive: () => editor.isActive("taskItem"),
    },
    {
      name: "Bullet List",
      icon: List,
      command: () => editor.chain().focus().clearNodes().toggleBulletList().run(),
      isActive: () => editor.isActive("bulletList"),
    },
    {
      name: "Numbered List",
      icon: ListOrdered,
      command: () => editor.chain().focus().clearNodes().toggleOrderedList().run(),
      isActive: () => editor.isActive("orderedList"),
    },
    {
      name: "Quote",
      icon: TextQuote,
      command: () => editor.chain().focus().clearNodes().toggleBlockquote().run(),
      isActive: () => editor.isActive("blockquote"),
    },
    {
      name: "Code",
      icon: Code,
      command: () => editor.chain().focus().clearNodes().toggleCodeBlock().run(),
      isActive: () => editor.isActive("codeBlock"),
    },
  ];
  const activeItem = items.filter((i) => i.isActive()).pop() ?? { name: "Multiple" };

  return (
    <Popover modal={false} open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button type="button" size="sm" variant="ghost" className="h-8 gap-1.5 rounded-none px-2.5">
          <span className="whitespace-nowrap text-xs">{activeItem.name}</span>
          <ChevronDown className="size-3.5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent sideOffset={5} align="start" className="w-48 p-1">
        {items.map((item) => (
          <button
            key={item.name}
            type="button"
            onClick={() => {
              item.command();
              onOpenChange(false);
            }}
            className="flex w-full cursor-pointer items-center justify-between rounded-sm px-2 py-1.5 text-xs hover:bg-accent"
          >
            <div className="flex items-center gap-2">
              <div className="rounded-sm border p-1">
                <item.icon className="size-3" />
              </div>
              <span>{item.name}</span>
            </div>
            {activeItem.name === item.name && <Check className="size-3.5" />}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
}

function LinkSelector({
  editor,
  open,
  onOpenChange,
}: {
  editor: Editor;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (open) setUrl(editor.getAttributes("link").href || "");
  }, [open, editor]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) return;
    const href = /^https?:\/\//.test(trimmed) ? trimmed : `https://${trimmed}`;
    editor.chain().focus().setLink({ href }).run();
    onOpenChange(false);
  };

  return (
    <Popover modal={false} open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button type="button" size="sm" variant="ghost" className="h-8 gap-1.5 rounded-none px-2.5">
          <span className="text-xs">↗</span>
          <span
            className={cn("text-xs underline decoration-stone-400 underline-offset-4", {
              "text-blue-500": editor.isActive("link"),
            })}
          >
            Link
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-60 p-1" sideOffset={8}>
        <form onSubmit={onSubmit} className="flex items-center gap-1">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste a link"
            className="flex-1 bg-background p-1 text-xs outline-none"
          />
          {editor.getAttributes("link").href ? (
            <Button
              type="button"
              size="icon"
              variant="outline"
              className="size-7 text-red-600"
              onClick={() => {
                editor.chain().focus().unsetLink().run();
                onOpenChange(false);
              }}
            >
              <Trash className="size-3.5" />
            </Button>
          ) : (
            <Button type="submit" size="icon" className="size-7">
              <Check className="size-3.5" />
            </Button>
          )}
        </form>
      </PopoverContent>
    </Popover>
  );
}

function ColorSelector({
  editor,
  open,
  onOpenChange,
}: {
  editor: Editor;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const activeColor = TEXT_COLORS.find(({ color }) =>
    editor.isActive("textStyle", { color }),
  );
  const activeBg = HIGHLIGHT_COLORS.find(({ color }) =>
    editor.isActive("highlight", { color }),
  );

  return (
    <Popover modal={false} open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button type="button" size="sm" variant="ghost" className="h-8 gap-1 rounded-none px-2.5">
          <span
            className="rounded-sm px-1 text-xs font-semibold"
            style={{
              color: activeColor?.color,
              backgroundColor: activeBg?.color,
            }}
          >
            A
          </span>
          <ChevronDown className="size-3.5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        sideOffset={5}
        align="start"
        className="flex max-h-72 w-48 flex-col overflow-y-auto p-1"
      >
        <div className="px-2 py-1 text-xs font-semibold text-muted-foreground">Color</div>
        {TEXT_COLORS.map(({ name, color }) => (
          <button
            key={name}
            type="button"
            onClick={() => {
              editor.commands.unsetColor();
              if (name !== "Default") editor.chain().focus().setColor(color).run();
              onOpenChange(false);
            }}
            className="flex w-full items-center justify-between rounded-sm px-2 py-1 text-xs hover:bg-accent"
          >
            <span className="flex items-center gap-2">
              <span className="rounded-sm border px-1.5 font-medium" style={{ color }}>
                A
              </span>
              {name}
            </span>
          </button>
        ))}
        <div className="mt-1 px-2 py-1 text-xs font-semibold text-muted-foreground">
          Background
        </div>
        {HIGHLIGHT_COLORS.map(({ name, color }) => (
          <button
            key={name}
            type="button"
            onClick={() => {
              editor.commands.unsetHighlight();
              if (name !== "Default") editor.chain().focus().setHighlight({ color }).run();
              onOpenChange(false);
            }}
            className="flex w-full items-center justify-between rounded-sm px-2 py-1 text-xs hover:bg-accent"
          >
            <span className="flex items-center gap-2">
              <span
                className="rounded-sm border px-1.5 font-medium"
                style={{ backgroundColor: color }}
              >
                A
              </span>
              {name}
            </span>
            {editor.isActive("highlight", { color }) && <Check className="size-3.5" />}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
}

/* ---------------- Initial Content ---------------- */

const lowlight = createLowlight(common);

const INITIAL_DOC = {
  type: "doc",
  content: [
    {
      type: "heading",
      attrs: { level: 1 },
      content: [{ type: "text", text: "Introducing Novel AI Editor" }],
    },
    {
      type: "paragraph",
      content: [
        {
          type: "text",
          text: "Novel is a Notion-style WYSIWYG editor with AI-powered autocompletion. Select any sentence below and click ",
        },
        {
          type: "text",
          marks: [{ type: "bold" }],
          text: "Ask AI",
        },
        {
          type: "text",
          text: " in the floating toolbar to improve writing, fix grammar, shorten, expand, or continue writing with streamed preview.",
        },
      ],
    },
    {
      type: "paragraph",
      content: [
        { type: "text", text: "It also supports inline KaTeX math such as " },
        { type: "inlineMath", attrs: { latex: "f(x) = \\int_{-\\infty}^{\\infty} \\hat{f}(\\xi) e^{2\\pi i \\xi x} d\\xi" } },
        { type: "text", text: ", slash commands via " },
        { type: "text", marks: [{ type: "code" }], text: "/" },
        { type: "text", text: ", and hover drag handles on every block." },
      ],
    },
    {
      type: "heading",
      attrs: { level: 2 },
      content: [{ type: "text", text: "Try These Workflows" }],
    },
    {
      type: "taskList",
      content: [
        {
          type: "taskItem",
          attrs: { checked: true },
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: "Select text → Click Ask AI → Stream rewrite & Replace selection" }],
            },
          ],
        },
        {
          type: "taskItem",
          attrs: { checked: false },
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: "Hover left gutter of any block to drag and reorder paragraphs" }],
            },
          ],
        },
        {
          type: "taskItem",
          attrs: { checked: false },
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: "Type / on a new line to insert headings, quotes, code, or KaTeX math" }],
            },
          ],
        },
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
              text: "Great writing tools stay quiet until you highlight a sentence — then give you surgical formatting and AI iteration right at the cursor.",
            },
          ],
        },
      ],
    },
  ],
};

export default function NovelAIEditorDemo() {
  const [saveStatus, setSaveStatus] = useState("Saved");
  const [wordsCount, setWordsCount] = useState(0);
  const [openNode, setOpenNode] = useState(false);
  const [openColor, setOpenColor] = useState(false);
  const [openLink, setOpenLink] = useState(false);
  const [openAI, setOpenAI] = useState(false);

  // 悬停 6 点块拖拽把手状态
  const paperRef = useRef<HTMLDivElement | null>(null);
  const [dragHandle, setDragHandle] = useState<{
    top: number;
    blockIndex: number;
    visible: boolean;
  }>({ top: 0, blockIndex: -1, visible: false });
  const dragSourceIndexRef = useRef<number | null>(null);

  const saveTimerRef = useRef<number | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    autofocus: false,
    content: INITIAL_DOC,
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        bulletList: { HTMLAttributes: { class: "list-disc list-outside pl-5" } },
        orderedList: { HTMLAttributes: { class: "list-decimal list-outside pl-5" } },
      }),
      Placeholder.configure({
        placeholder: "Press '/' for commands, or select text to Ask AI...",
      }),
      TaskList,
      TaskItem.configure({ nested: true }),
      CodeBlockLowlight.configure({ lowlight }),
      Highlight.configure({ multicolor: true }),
      TextStyle,
      Color,
      Typography,
      CharacterCount,
      InlineMath,
      NovelSlashExtension,
    ],
    onCreate: ({ editor: ed }) => {
      setWordsCount(ed.storage.characterCount.words());
    },
    onUpdate: ({ editor: ed }) => {
      setSaveStatus("Unsaved");
      setWordsCount(ed.storage.characterCount.words());
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(() => setSaveStatus("Saved"), 450);
    },
  });

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  const handlePaperMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const paper = paperRef.current;
      if (!paper) return;
      const pm = paper.querySelector(".ProseMirror");
      if (!pm) return;
      const children = Array.from(pm.children) as HTMLElement[];
      const paperRect = paper.getBoundingClientRect();

      for (let i = 0; i < children.length; i++) {
        const rect = children[i].getBoundingClientRect();
        if (e.clientY >= rect.top - 4 && e.clientY <= rect.bottom + 4) {
          setDragHandle({
            top: rect.top - paperRect.top + 4,
            blockIndex: i,
            visible: true,
          });
          return;
        }
      }
    },
    [],
  );

  const moveTopLevelBlock = (fromIdx: number, toIdx: number) => {
    if (!editor || fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return;
    const json = editor.getJSON();
    if (!json.content || fromIdx >= json.content.length || toIdx >= json.content.length) return;
    const next = [...json.content];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    editor.commands.setContent({ ...json, content: next });
  };

  const triggerDemoAskAI = () => {
    if (!editor) return;
    // 选中第二段文字并直接打开 Ask AI 面板，方便用户一键体验流式改写
    const doc = editor.state.doc;
    let pos = 1;
    let from = 1;
    let to = 1;
    doc.forEach((node, offset) => {
      if (from === 1 && node.type.name === "paragraph" && node.textContent.length > 20) {
        from = offset + 1;
        to = offset + node.nodeSize - 1;
      }
      pos = offset;
    });
    void pos;
    if (to > from) {
      editor.chain().focus().setTextSelection({ from, to }).run();
      setOpenAI(true);
    }
  };

  return (
    <div className="novel-ai-shell relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-muted/25 text-foreground">
      {/* 迷你应用框顶栏 */}
      <header className="flex h-11 shrink-0 items-center justify-between border-b bg-background/95 px-4">
        <div className="flex items-center gap-2 text-sm font-medium">
          <span className="flex size-5 items-center justify-center rounded bg-foreground text-[11px] font-bold text-background">
            N
          </span>
          <span>Novel</span>
          <span className="rounded bg-purple-500/10 px-1.5 py-0.5 text-[11px] font-medium text-purple-600 dark:text-purple-400">
            AI Copilot
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="h-7 gap-1.5 text-xs text-purple-600 dark:text-purple-400"
            onClick={triggerDemoAskAI}
          >
            <Sparkles className="size-3.5" />
            试用 Ask AI 改写
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 gap-1 px-2 text-xs"
            onClick={() => {
              setOpenAI(false);
              editor?.commands.setContent(INITIAL_DOC);
              setSaveStatus("Saved");
            }}
          >
            <RotateCcw className="size-3.5" />
            重置
          </Button>
        </div>
      </header>

      {/* Novel 标志性居中纸面画布 */}
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-8">
        <div
          ref={paperRef}
          onMouseMove={handlePaperMouseMove}
          onMouseLeave={() => setDragHandle((d) => ({ ...d, visible: false }))}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (dragSourceIndexRef.current === null) return;
            const paper = paperRef.current;
            const pm = paper?.querySelector(".ProseMirror");
            if (!pm) return;
            const children = Array.from(pm.children) as HTMLElement[];
            let targetIdx = children.length - 1;
            for (let i = 0; i < children.length; i++) {
              const r = children[i].getBoundingClientRect();
              if (e.clientY < r.top + r.height / 2) {
                targetIdx = i;
                break;
              }
            }
            moveTopLevelBlock(dragSourceIndexRef.current, targetIdx);
            dragSourceIndexRef.current = null;
          }}
          className="relative mx-auto min-h-[460px] w-full max-w-3xl rounded-lg border bg-background shadow-sm"
        >
          {/* 原作右上角 Saved + Words 状态胶囊 */}
          <div className="absolute right-4 top-4 z-10 flex gap-2">
            <div className="rounded-lg bg-accent px-2 py-0.5 text-xs text-muted-foreground">
              {saveStatus}
            </div>
            {wordsCount > 0 && (
              <div className="rounded-lg bg-accent px-2 py-0.5 text-xs text-muted-foreground tabular-nums">
                {wordsCount} Words
              </div>
            )}
          </div>

          {/* 悬停块左侧 6 点拖拽把手 */}
          <div
            draggable
            onDragStart={(e) => {
              dragSourceIndexRef.current = dragHandle.blockIndex;
              e.dataTransfer.effectAllowed = "move";
            }}
            onDragEnd={() => {
              dragSourceIndexRef.current = null;
            }}
            title="拖拽重排块"
            style={{ top: dragHandle.top }}
            className={cn(
              "absolute left-3 z-20 flex h-6 w-5 cursor-grab items-center justify-center rounded text-muted-foreground transition-opacity hover:bg-accent hover:text-foreground active:cursor-grabbing",
              dragHandle.visible ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          >
            <GripVertical className="size-4" />
          </div>

          {editor && (
            <BubbleMenu
              editor={editor}
              shouldShow={({ editor: ed, state }) => {
                if (openAI) return true;
                return !state.selection.empty && ed.isEditable;
              }}
              className="z-30 flex w-fit max-w-[90vw] overflow-hidden rounded-md border border-muted bg-background shadow-xl"
            >
              {openAI ? (
                <AISelector editor={editor} onOpenChange={setOpenAI} />
              ) : (
                <div className="flex items-center">
                  <Button
                    type="button"
                    className="h-8 gap-1 rounded-none px-2.5 text-xs font-medium text-purple-600 hover:text-purple-700 dark:text-purple-400"
                    variant="ghost"
                    size="sm"
                    onClick={() => setOpenAI(true)}
                  >
                    <Sparkles className="size-3.5" />
                    Ask AI
                  </Button>
                  <Separator orientation="vertical" className="h-5" />
                  <NodeSelector
                    editor={editor}
                    open={openNode}
                    onOpenChange={setOpenNode}
                  />
                  <Separator orientation="vertical" className="h-5" />
                  <LinkSelector
                    editor={editor}
                    open={openLink}
                    onOpenChange={setOpenLink}
                  />
                  <Separator orientation="vertical" className="h-5" />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8 rounded-none px-2"
                    title="Convert selection to KaTeX Math"
                    onClick={() => {
                      const { from, to } = editor.state.selection;
                      const latex = editor.state.doc.textBetween(from, to).trim();
                      if (!latex) return;
                      editor
                        .chain()
                        .focus()
                        .insertContentAt({ from, to }, { type: "inlineMath", attrs: { latex } })
                        .run();
                    }}
                  >
                    <SigmaIcon className="size-3.5" />
                  </Button>
                  <Separator orientation="vertical" className="h-5" />
                  <div className="flex">
                    {[
                      {
                        name: "bold",
                        icon: BoldIcon,
                        active: editor.isActive("bold"),
                        cmd: () => editor.chain().focus().toggleBold().run(),
                      },
                      {
                        name: "italic",
                        icon: ItalicIcon,
                        active: editor.isActive("italic"),
                        cmd: () => editor.chain().focus().toggleItalic().run(),
                      },
                      {
                        name: "underline",
                        icon: UnderlineIcon,
                        active: editor.isActive("underline"),
                        cmd: () => editor.chain().focus().toggleUnderline().run(),
                      },
                      {
                        name: "strike",
                        icon: StrikethroughIcon,
                        active: editor.isActive("strike"),
                        cmd: () => editor.chain().focus().toggleStrike().run(),
                      },
                      {
                        name: "code",
                        icon: CodeIcon,
                        active: editor.isActive("code"),
                        cmd: () => editor.chain().focus().toggleCode().run(),
                      },
                    ].map((btn) => (
                      <Button
                        key={btn.name}
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 rounded-none p-0"
                        onClick={btn.cmd}
                      >
                        <btn.icon
                          className={cn("size-3.5", { "text-blue-500": btn.active })}
                        />
                      </Button>
                    ))}
                  </div>
                  <Separator orientation="vertical" className="h-5" />
                  <ColorSelector
                    editor={editor}
                    open={openColor}
                    onOpenChange={setOpenColor}
                  />
                </div>
              )}
            </BubbleMenu>
          )}

          <EditorContent editor={editor} />
        </div>
      </div>
    </div>
  );
}
