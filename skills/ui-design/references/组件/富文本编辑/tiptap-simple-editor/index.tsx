// https://tiptap.dev/docs/ui-components/templates/simple-editor | MIT (ueberdosis/tiptap-ui-components)
// 移植说明：完整还原 Tiptap 官方 Simple Editor 居中吸顶工具栏、多色高亮与链接弹层、移动端二级子工具栏与亮暗切换，适配 1500x560 迷你应用框。

import Highlight from "@tiptap/extension-highlight";
import Image from "@tiptap/extension-image";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import TextAlign from "@tiptap/extension-text-align";
import Typography from "@tiptap/extension-typography";
import { Selection } from "@tiptap/extensions";
import { type Editor, EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ArrowLeft,
  Ban,
  Bold,
  CheckSquare,
  ChevronDown,
  Code,
  CornerDownLeft,
  ExternalLink,
  FileCode,
  Heading,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Highlighter,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Monitor,
  Moon,
  Quote,
  Redo2,
  Smartphone,
  Strikethrough,
  Subscript as SubscriptIcon,
  Sun,
  Superscript as SuperscriptIcon,
  Trash2,
  Underline,
  Undo2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip";

import "./style.css";

const PLACEHOLDER_ILLUSTRATION =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="220" viewBox="0 0 600 220">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ede9fe"/>
          <stop offset="50%" stop-color="#dbeafe"/>
          <stop offset="100%" stop-color="#dcfce7"/>
        </linearGradient>
      </defs>
      <rect width="600" height="220" rx="12" fill="url(#g)"/>
      <rect x="44" y="34" width="512" height="152" rx="10" fill="#ffffff" fill-opacity="0.88" stroke="#e2e8f0"/>
      <circle cx="72" cy="58" r="5" fill="#f87171"/>
      <circle cx="90" cy="58" r="5" fill="#fbbf24"/>
      <circle cx="108" cy="58" r="5" fill="#34d399"/>
      <rect x="68" y="84" width="180" height="14" rx="4" fill="#1e293b"/>
      <rect x="68" y="110" width="420" height="8" rx="4" fill="#94a3b8"/>
      <rect x="68" y="128" width="350" height="8" rx="4" fill="#cbd5e1"/>
      <rect x="68" y="148" width="120" height="18" rx="6" fill="#fef08a"/>
      <text x="80" y="161" font-family="system-ui,sans-serif" font-size="11" fill="#713f12">Simple Editor</text>
    </svg>`,
  );

const INITIAL_CONTENT = {
  type: "doc",
  content: [
    {
      type: "heading",
      attrs: { textAlign: null, level: 1 },
      content: [{ type: "text", text: "Getting started" }],
    },
    {
      type: "paragraph",
      attrs: { textAlign: null },
      content: [
        { type: "text", text: "Welcome to the " },
        {
          type: "text",
          marks: [
            { type: "italic" },
            {
              type: "highlight",
              attrs: { color: "var(--tt-color-highlight-yellow)" },
            },
          ],
          text: "Simple Editor",
        },
        { type: "text", text: " template! This template integrates " },
        { type: "text", marks: [{ type: "bold" }], text: "open source" },
        { type: "text", text: " UI components and Tiptap extensions licensed under " },
        { type: "text", marks: [{ type: "bold" }], text: "MIT" },
        { type: "text", text: "." },
      ],
    },
    {
      type: "paragraph",
      attrs: { textAlign: null },
      content: [
        { type: "text", text: "Integrate it by following the " },
        {
          type: "text",
          marks: [
            {
              type: "link",
              attrs: {
                href: "https://tiptap.dev/docs/ui-components/templates/simple-editor",
                target: "_blank",
                rel: "noopener noreferrer nofollow",
              },
            },
          ],
          text: "Tiptap UI Components docs",
        },
        { type: "text", text: " or using our CLI tool." },
      ],
    },
    {
      type: "codeBlock",
      attrs: { language: null },
      content: [{ type: "text", text: "npx @tiptap/cli init" }],
    },
    {
      type: "heading",
      attrs: { textAlign: null, level: 2 },
      content: [{ type: "text", text: "Features" }],
    },
    {
      type: "blockquote",
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              marks: [{ type: "italic" }],
              text: "A fully responsive rich text editor with built-in support for common formatting and layout tools. Type markdown ",
            },
            { type: "text", marks: [{ type: "code" }], text: "**" },
            {
              type: "text",
              marks: [{ type: "italic" }],
              text: " or use keyboard shortcuts ",
            },
            { type: "text", marks: [{ type: "code" }], text: "⌘+B" },
            { type: "text", text: " for " },
            { type: "text", marks: [{ type: "strike" }], text: "most" },
            { type: "text", text: " all common markdown marks. 🪄" },
          ],
        },
      ],
    },
    {
      type: "paragraph",
      attrs: { textAlign: "left" },
      content: [
        { type: "text", text: "Add images, customize alignment, and apply " },
        {
          type: "text",
          marks: [
            {
              type: "highlight",
              attrs: { color: "var(--tt-color-highlight-blue)" },
            },
          ],
          text: "advanced formatting",
        },
        { type: "text", text: " to make your writing more engaging and professional." },
      ],
    },
    {
      type: "image",
      attrs: {
        src: PLACEHOLDER_ILLUSTRATION,
        alt: "Tiptap Simple Editor illustration",
        title: "Tiptap Simple Editor",
      },
    },
    {
      type: "bulletList",
      content: [
        {
          type: "listItem",
          content: [
            {
              type: "paragraph",
              content: [
                { type: "text", marks: [{ type: "bold" }], text: "Superscript" },
                { type: "text", text: " (x" },
                { type: "text", marks: [{ type: "superscript" }], text: "2" },
                { type: "text", text: ") and " },
                { type: "text", marks: [{ type: "bold" }], text: "Subscript" },
                { type: "text", text: " (H" },
                { type: "text", marks: [{ type: "subscript" }], text: "2" },
                { type: "text", text: "O) for precision." },
              ],
            },
          ],
        },
        {
          type: "listItem",
          content: [
            {
              type: "paragraph",
              content: [
                { type: "text", marks: [{ type: "bold" }], text: "Typographic conversion" },
                { type: "text", text: ": automatically convert " },
                { type: "text", marks: [{ type: "code" }], text: "->" },
                { type: "text", text: " to an arrow " },
                { type: "text", marks: [{ type: "bold" }], text: "→" },
                { type: "text", text: "." },
              ],
            },
          ],
        },
      ],
    },
    { type: "horizontalRule" },
    {
      type: "heading",
      attrs: { textAlign: "left", level: 2 },
      content: [{ type: "text", text: "Make it your own" }],
    },
    {
      type: "taskList",
      content: [
        {
          type: "taskItem",
          attrs: { checked: true },
          content: [
            { type: "paragraph", content: [{ type: "text", text: "Test template" }] },
          ],
        },
        {
          type: "taskItem",
          attrs: { checked: false },
          content: [
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Try switching to Mobile Viewport on the top-right to test the secondary sub-toolbar",
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};

const HIGHLIGHT_COLORS = [
  { label: "Green", value: "var(--tt-color-highlight-green)", swatch: "#86efac" },
  { label: "Blue", value: "var(--tt-color-highlight-blue)", swatch: "#93c5fd" },
  { label: "Red", value: "var(--tt-color-highlight-red)", swatch: "#fca5a5" },
  { label: "Purple", value: "var(--tt-color-highlight-purple)", swatch: "#d8b4fe" },
  { label: "Yellow", value: "var(--tt-color-highlight-yellow)", swatch: "#fde047" },
];

function ToolBtn({
  active,
  disabled,
  tooltip,
  onClick,
  children,
  className,
}: {
  active?: boolean;
  disabled?: boolean;
  tooltip: string;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          onClick={onClick}
          aria-label={tooltip}
          aria-pressed={active}
          className={cn(
            "inline-flex h-8 min-w-8 items-center justify-center gap-1 rounded-lg px-1.5 text-sm transition-colors",
            "text-foreground/75 hover:bg-accent hover:text-foreground",
            "disabled:pointer-events-none disabled:opacity-35",
            active && "bg-accent text-primary font-medium",
            className,
          )}
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom">{tooltip}</TooltipContent>
    </Tooltip>
  );
}

function ToolbarSep() {
  return <div className="mx-1 h-4 w-px shrink-0 bg-border" />;
}

function HighlightColorRow({ editor }: { editor: Editor }) {
  return (
    <div className="flex items-center gap-1">
      {HIGHLIGHT_COLORS.map((c) => {
        const isActive = editor.isActive("highlight", { color: c.value });
        return (
          <button
            key={c.label}
            type="button"
            title={`${c.label} highlight`}
            onClick={() => editor.chain().focus().toggleHighlight({ color: c.value }).run()}
            className={cn(
              "flex size-7 items-center justify-center rounded-md transition-transform hover:scale-105",
              isActive && "ring-2 ring-primary ring-offset-1",
            )}
          >
            <span
              className="size-4 rounded-full border border-black/15"
              style={{ backgroundColor: c.swatch }}
            />
          </button>
        );
      })}
      <ToolbarSep />
      <button
        type="button"
        title="Remove highlight"
        onClick={() => editor.chain().focus().unsetHighlight().run()}
        className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
      >
        <Ban className="size-4" />
      </button>
    </div>
  );
}

function LinkInlineForm({
  editor,
  onDone,
}: {
  editor: Editor;
  onDone?: () => void;
}) {
  const [url, setUrl] = useState(() => editor.getAttributes("link").href ?? "");
  const isActive = editor.isActive("link");

  const apply = () => {
    const trimmed = url.trim();
    if (!trimmed) {
      editor.chain().focus().unsetLink().run();
      onDone?.();
      return;
    }
    const href = /^https?:\/\//.test(trimmed) ? trimmed : `https://${trimmed}`;
    editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
    onDone?.();
  };

  return (
    <div className="flex items-center gap-1">
      <input
        type="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            apply();
          }
        }}
        placeholder="Paste a link..."
        className="h-7 w-44 rounded-md bg-transparent px-2 text-xs outline-none placeholder:text-muted-foreground"
      />
      <button
        type="button"
        title="Apply link"
        onClick={apply}
        disabled={!url && !isActive}
        className="flex size-7 items-center justify-center rounded-md hover:bg-accent disabled:opacity-35"
      >
        <CornerDownLeft className="size-3.5" />
      </button>
      <ToolbarSep />
      <button
        type="button"
        title="Open in new window"
        disabled={!url}
        onClick={() => {
          if (url) window.open(url, "_blank", "noopener,noreferrer");
        }}
        className="flex size-7 items-center justify-center rounded-md hover:bg-accent disabled:opacity-35"
      >
        <ExternalLink className="size-3.5" />
      </button>
      <button
        type="button"
        title="Remove link"
        disabled={!url && !isActive}
        onClick={() => {
          editor.chain().focus().extendMarkRange("link").unsetLink().run();
          setUrl("");
          onDone?.();
        }}
        className="flex size-7 items-center justify-center rounded-md text-destructive hover:bg-accent disabled:opacity-35"
      >
        <Trash2 className="size-3.5" />
      </button>
    </div>
  );
}

export default function TiptapSimpleEditorDemo() {
  const [isMobilePreview, setIsMobilePreview] = useState(false);
  const [mobileView, setMobileView] = useState<"main" | "highlighter" | "link">(
    "main",
  );
  const [darkOverride, setDarkOverride] = useState<boolean | null>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const [hlOpen, setHlOpen] = useState(false);
  const [, setTick] = useState(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    autofocus: false,
    content: INITIAL_CONTENT,
    editorProps: {
      attributes: {
        autocomplete: "off",
        autocorrect: "off",
        autocapitalize: "off",
        "aria-label": "Main content area, start typing to enter text.",
        class: "tt-simple-editor",
      },
    },
    extensions: [
      StarterKit.configure({
        link: { openOnClick: false, enableClickSelection: true },
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Highlight.configure({ multicolor: true }),
      Image.configure({ allowBase64: true }),
      Typography,
      Superscript,
      Subscript,
      Selection,
    ],
    onTransaction: () => setTick((t) => t + 1),
  });

  useEffect(() => {
    if (!isMobilePreview && mobileView !== "main") {
      setMobileView("main");
    }
  }, [isMobilePreview, mobileView]);

  const handleImageFile = (file: File | undefined) => {
    if (!file || !editor) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        editor.chain().focus().setImage({ src: reader.result, alt: file.name }).run();
      }
    };
    reader.readAsDataURL(file);
  };

  const renderMainToolbar = () => {
    if (!editor) return null;
    const activeHeading = ([1, 2, 3, 4] as const).find((l) =>
      editor.isActive("heading", { level: l }),
    );
    const HeadingIcons = { 1: Heading1, 2: Heading2, 3: Heading3, 4: Heading4 };
    const ActiveHeadingIcon = activeHeading ? HeadingIcons[activeHeading] : Heading;

    return (
      <>
        {!isMobilePreview && <div className="flex-1" />}

        <div className="flex shrink-0 items-center gap-0.5">
          <ToolBtn
            tooltip="Undo (⌘Z)"
            disabled={!editor.can().undo()}
            onClick={() => editor.chain().focus().undo().run()}
          >
            <Undo2 className="size-4" />
          </ToolBtn>
          <ToolBtn
            tooltip="Redo (⌘⇧Z)"
            disabled={!editor.can().redo()}
            onClick={() => editor.chain().focus().redo().run()}
          >
            <Redo2 className="size-4" />
          </ToolBtn>
        </div>

        <ToolbarSep />

        <div className="flex shrink-0 items-center gap-0.5">
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Heading"
                className={cn(
                  "inline-flex h-8 items-center gap-0.5 rounded-lg px-2 text-foreground/75 hover:bg-accent hover:text-foreground",
                  activeHeading && "bg-accent text-primary",
                )}
              >
                <ActiveHeadingIcon className="size-4" />
                <ChevronDown className="size-3 opacity-60" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-36">
              {([1, 2, 3, 4] as const).map((level) => {
                const Icon = HeadingIcons[level];
                return (
                  <DropdownMenuItem
                    key={level}
                    onClick={() => editor.chain().focus().toggleHeading({ level }).run()}
                    className={cn(
                      "gap-2",
                      editor.isActive("heading", { level }) && "bg-accent font-medium",
                    )}
                  >
                    <Icon className="size-4" />
                    Heading {level}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="List"
                className={cn(
                  "inline-flex h-8 items-center gap-0.5 rounded-lg px-2 text-foreground/75 hover:bg-accent hover:text-foreground",
                  (editor.isActive("bulletList") ||
                    editor.isActive("orderedList") ||
                    editor.isActive("taskList")) &&
                    "bg-accent text-primary",
                )}
              >
                <List className="size-4" />
                <ChevronDown className="size-3 opacity-60" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-36">
              <DropdownMenuItem
                className="gap-2"
                onClick={() => editor.chain().focus().toggleBulletList().run()}
              >
                <List className="size-4" /> Bullet List
              </DropdownMenuItem>
              <DropdownMenuItem
                className="gap-2"
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
              >
                <ListOrdered className="size-4" /> Ordered List
              </DropdownMenuItem>
              <DropdownMenuItem
                className="gap-2"
                onClick={() =>
                  editor.chain().focus().toggleList("taskList", "taskItem").run()
                }
              >
                <CheckSquare className="size-4" /> Task List
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <ToolBtn
            tooltip="Blockquote"
            active={editor.isActive("blockquote")}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
          >
            <Quote className="size-4" />
          </ToolBtn>
          <ToolBtn
            tooltip="Code Block"
            active={editor.isActive("codeBlock")}
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          >
            <FileCode className="size-4" />
          </ToolBtn>
        </div>

        <ToolbarSep />

        <div className="flex shrink-0 items-center gap-0.5">
          <ToolBtn
            tooltip="Bold"
            active={editor.isActive("bold")}
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            <Bold className="size-4" />
          </ToolBtn>
          <ToolBtn
            tooltip="Italic"
            active={editor.isActive("italic")}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            <Italic className="size-4" />
          </ToolBtn>
          <ToolBtn
            tooltip="Strike"
            active={editor.isActive("strike")}
            onClick={() => editor.chain().focus().toggleStrike().run()}
          >
            <Strikethrough className="size-4" />
          </ToolBtn>
          <ToolBtn
            tooltip="Code"
            active={editor.isActive("code")}
            onClick={() => editor.chain().focus().toggleCode().run()}
          >
            <Code className="size-4" />
          </ToolBtn>
          <ToolBtn
            tooltip="Underline"
            active={editor.isActive("underline")}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
          >
            <Underline className="size-4" />
          </ToolBtn>

          {!isMobilePreview ? (
            <Popover modal={false} open={hlOpen} onOpenChange={setHlOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  aria-label="Highlight"
                  className={cn(
                    "inline-flex h-8 w-8 items-center justify-center rounded-lg text-foreground/75 hover:bg-accent hover:text-foreground",
                    editor.isActive("highlight") && "bg-accent text-primary",
                  )}
                >
                  <Highlighter className="size-4" />
                </button>
              </PopoverTrigger>
              <PopoverContent align="center" className="w-fit p-1.5">
                <HighlightColorRow editor={editor} />
              </PopoverContent>
            </Popover>
          ) : (
            <ToolBtn
              tooltip="Highlight"
              active={editor.isActive("highlight")}
              onClick={() => setMobileView("highlighter")}
            >
              <Highlighter className="size-4" />
            </ToolBtn>
          )}

          {!isMobilePreview ? (
            <Popover modal={false} open={linkOpen} onOpenChange={setLinkOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  aria-label="Link"
                  className={cn(
                    "inline-flex h-8 w-8 items-center justify-center rounded-lg text-foreground/75 hover:bg-accent hover:text-foreground",
                    editor.isActive("link") && "bg-accent text-primary",
                  )}
                >
                  <Link2 className="size-4" />
                </button>
              </PopoverTrigger>
              <PopoverContent align="center" className="w-fit p-1.5">
                <LinkInlineForm editor={editor} onDone={() => setLinkOpen(false)} />
              </PopoverContent>
            </Popover>
          ) : (
            <ToolBtn
              tooltip="Link"
              active={editor.isActive("link")}
              onClick={() => setMobileView("link")}
            >
              <Link2 className="size-4" />
            </ToolBtn>
          )}
        </div>

        <ToolbarSep />

        <div className="flex shrink-0 items-center gap-0.5">
          <ToolBtn
            tooltip="Superscript"
            active={editor.isActive("superscript")}
            onClick={() => editor.chain().focus().toggleSuperscript().run()}
          >
            <SuperscriptIcon className="size-4" />
          </ToolBtn>
          <ToolBtn
            tooltip="Subscript"
            active={editor.isActive("subscript")}
            onClick={() => editor.chain().focus().toggleSubscript().run()}
          >
            <SubscriptIcon className="size-4" />
          </ToolBtn>
        </div>

        <ToolbarSep />

        <div className="flex shrink-0 items-center gap-0.5">
          <ToolBtn
            tooltip="Align Left"
            active={editor.isActive({ textAlign: "left" })}
            onClick={() => editor.chain().focus().setTextAlign("left").run()}
          >
            <AlignLeft className="size-4" />
          </ToolBtn>
          <ToolBtn
            tooltip="Align Center"
            active={editor.isActive({ textAlign: "center" })}
            onClick={() => editor.chain().focus().setTextAlign("center").run()}
          >
            <AlignCenter className="size-4" />
          </ToolBtn>
          <ToolBtn
            tooltip="Align Right"
            active={editor.isActive({ textAlign: "right" })}
            onClick={() => editor.chain().focus().setTextAlign("right").run()}
          >
            <AlignRight className="size-4" />
          </ToolBtn>
          <ToolBtn
            tooltip="Align Justify"
            active={editor.isActive({ textAlign: "justify" })}
            onClick={() => editor.chain().focus().setTextAlign("justify").run()}
          >
            <AlignJustify className="size-4" />
          </ToolBtn>
        </div>

        <ToolbarSep />

        <div className="flex shrink-0 items-center gap-0.5">
          <ToolBtn
            tooltip="Add Image"
            className="px-2 text-xs font-medium"
            onClick={() => fileInputRef.current?.click()}
          >
            <ImagePlus className="size-4" />
            <span>Add</span>
          </ToolBtn>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              handleImageFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </div>

        {!isMobilePreview && <div className="flex-1" />}

        <ToolbarSep />

        <div className="flex shrink-0 items-center gap-0.5">
          <ToolBtn
            tooltip={darkOverride ? "Switch to Light" : "Switch to Dark"}
            onClick={() => setDarkOverride((d) => !(d ?? false))}
          >
            {darkOverride ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </ToolBtn>
          <ToolBtn
            tooltip={isMobilePreview ? "切换桌面宽度" : "演示移动端二级工具栏"}
            active={isMobilePreview}
            onClick={() => setIsMobilePreview((m) => !m)}
          >
            {isMobilePreview ? (
              <Monitor className="size-4" />
            ) : (
              <Smartphone className="size-4" />
            )}
          </ToolBtn>
        </div>
      </>
    );
  };

  const renderMobileSubToolbar = () => {
    if (!editor) return null;
    return (
      <div className="flex w-full items-center gap-1.5">
        <button
          type="button"
          onClick={() => setMobileView("main")}
          className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-foreground/80 hover:bg-accent"
        >
          <ArrowLeft className="size-4" />
          {mobileView === "highlighter" ? (
            <Highlighter className="size-4" />
          ) : (
            <Link2 className="size-4" />
          )}
        </button>
        <ToolbarSep />
        {mobileView === "highlighter" ? (
          <HighlightColorRow editor={editor} />
        ) : (
          <LinkInlineForm editor={editor} onDone={() => setMobileView("main")} />
        )}
      </div>
    );
  };

  return (
    <div
      className={cn(
        "tt-simple-shell relative flex h-[560px] w-full items-center justify-center overflow-hidden rounded-xl border bg-muted/30",
        darkOverride === true && "dark",
      )}
    >
      <div
        className={cn(
          "relative flex h-full flex-col overflow-hidden bg-background text-foreground transition-all duration-200",
          isMobilePreview
            ? "w-[390px] max-w-full border-x shadow-lg"
            : "w-full",
        )}
      >
        {/* 桌面端顶部吸顶居中工具栏 */}
        {!isMobilePreview && (
          <div className="no-scrollbar sticky top-0 z-10 flex h-11 shrink-0 items-center gap-0.5 overflow-x-auto border-b bg-background/95 px-2 backdrop-blur-sm">
            {renderMainToolbar()}
          </div>
        )}

        {/* 文档内容区 */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div
            className={cn(
              "mx-auto w-full max-w-[648px]",
              isMobilePreview ? "px-5 py-5 pb-16" : "px-10 py-8 pb-20",
            )}
          >
            <EditorContent editor={editor} />
          </div>
        </div>

        {/* 移动端底部吸底主/二级工具栏 */}
        {isMobilePreview && (
          <div className="no-scrollbar flex h-11 shrink-0 items-center gap-0.5 overflow-x-auto border-t bg-background px-2">
            {mobileView === "main" ? renderMainToolbar() : renderMobileSubToolbar()}
          </div>
        )}
      </div>
    </div>
  );
}
