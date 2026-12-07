// https://github.com/Aslam97/shadcn-minimal-tiptap | MIT (Aslam97/shadcn-minimal-tiptap)
// 移植说明：完整还原 Minimal Tiptap 五段紧凑工具条、3x7 色彩面板、LinkBubbleMenu、Lowlight 代码高亮、可缩放/调宽图片节点（react-medium-image-zoom）与表单校验错误态边框；用 lucide-react 替代未安装的 @radix-ui/react-icons。

import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import Color from "@tiptap/extension-color";
import Image from "@tiptap/extension-image";
import { TextStyle } from "@tiptap/extension-text-style";
import Typography from "@tiptap/extension-typography";
import { Placeholder } from "@tiptap/extensions";
import {
  type Editor,
  EditorContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  useEditor,
} from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import StarterKit from "@tiptap/starter-kit";
import { common, createLowlight } from "lowlight";
import {
  AlertCircle,
  Bold,
  Check,
  ChevronDown,
  Code,
  Copy,
  ExternalLink,
  FileCode2,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  MoreHorizontal,
  Plus,
  Quote,
  RemoveFormatting,
  Strikethrough,
  Trash2,
  Underline,
  Unlink,
  ZoomIn,
} from "lucide-react";
import { type FormEvent, useCallback, useMemo, useRef, useState } from "react";
import Zoom from "react-medium-image-zoom";

import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover";
import { Separator } from "@/ui/separator";
import { Switch } from "@/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip";

import "./style.css";

/* ---------------- Resizable + Zoomable Image NodeView ---------------- */

const SAMPLE_IMAGE_DATA_URI =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="200" viewBox="0 0 560 200">
      <defs>
        <linearGradient id="mtbg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f1f5f9"/>
          <stop offset="100%" stop-color="#e0f2fe"/>
        </linearGradient>
      </defs>
      <rect width="560" height="200" rx="10" fill="url(#mtbg)"/>
      <rect x="28" y="26" width="504" height="148" rx="8" fill="#ffffff" stroke="#cbd5e1"/>
      <rect x="48" y="48" width="120" height="104" rx="6" fill="#0ea5e9" fill-opacity="0.14"/>
      <circle cx="108" cy="88" r="22" fill="#0284c7" fill-opacity="0.35"/>
      <rect x="188" y="54" width="210" height="14" rx="4" fill="#0f172a"/>
      <rect x="188" y="80" width="310" height="9" rx="4" fill="#64748b"/>
      <rect x="188" y="98" width="260" height="9" rx="4" fill="#94a3b8"/>
      <rect x="188" y="126" width="126" height="22" rx="6" fill="#0f172a"/>
      <text x="206" y="141" font-family="system-ui,sans-serif" font-size="11" fill="#ffffff">Click to Zoom</text>
    </svg>`,
  );

function ResizableImageView({
  node,
  updateAttributes,
  deleteNode,
  selected,
}: {
  node: { attrs: { src?: string; alt?: string; width?: number | null } };
  updateAttributes: (attrs: Record<string, unknown>) => void;
  deleteNode: () => void;
  selected: boolean;
}) {
  const startXRef = useRef(0);
  const startWidthRef = useRef(420);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const width = node.attrs.width || 420;

  const beginResize = (e: React.MouseEvent, dir: 1 | -1) => {
    e.preventDefault();
    e.stopPropagation();
    startXRef.current = e.clientX;
    startWidthRef.current = imgRef.current?.offsetWidth || width;

    const onMove = (ev: MouseEvent) => {
      const next = Math.max(
        180,
        Math.min(640, startWidthRef.current + (ev.clientX - startXRef.current) * dir),
      );
      updateAttributes({ width: Math.round(next) });
    };
    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  return (
    <NodeViewWrapper className="my-3 flex justify-start">
      <div
        className={cn(
          "group relative inline-block max-w-full rounded-lg transition-all",
          selected && "ring-2 ring-primary ring-offset-2",
        )}
        style={{ width }}
      >
        <Zoom>
          <img
            ref={imgRef}
            src={node.attrs.src}
            alt={node.attrs.alt || "Uploaded image"}
            className="block h-auto w-full rounded-lg border border-border"
          />
        </Zoom>

        {/* 悬停操作条：放大提示 + 删除 */}
        <div className="absolute right-2 top-2 flex items-center gap-1 rounded-md border bg-background/90 p-0.5 opacity-0 shadow-xs backdrop-blur-xs transition-opacity group-hover:opacity-100">
          <span className="flex items-center gap-1 px-1.5 text-[10px] text-muted-foreground">
            <ZoomIn className="size-3" /> {width}px
          </span>
          <button
            type="button"
            title="Remove image"
            onClick={deleteNode}
            className="rounded p-1 text-destructive hover:bg-accent"
          >
            <Trash2 className="size-3" />
          </button>
        </div>

        {/* 左右拖拽调宽手柄 */}
        <div
          onMouseDown={(e) => beginResize(e, -1)}
          title="Drag to resize"
          className="absolute left-1.5 top-1/2 h-10 w-1.5 -translate-y-1/2 cursor-ew-resize rounded-full bg-foreground/60 opacity-0 transition-opacity group-hover:opacity-100"
        />
        <div
          onMouseDown={(e) => beginResize(e, 1)}
          title="Drag to resize"
          className="absolute right-1.5 top-1/2 h-10 w-1.5 -translate-y-1/2 cursor-ew-resize rounded-full bg-foreground/60 opacity-0 transition-opacity group-hover:opacity-100"
        />
      </div>
    </NodeViewWrapper>
  );
}

const ResizableImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: 420,
        renderHTML: (attrs) => (attrs.width ? { width: attrs.width } : {}),
      },
    };
  },
  addNodeView() {
    return ReactNodeViewRenderer(ResizableImageView as never);
  },
});

/* ---------------- Color Palettes (Exact 3x7 from Minimal Tiptap) ---------------- */

const COLOR_PALETTES = [
  {
    inverse: "#ffffff",
    colors: [
      { cssVar: "var(--foreground)", label: "Default" },
      { cssVar: "#0055cc", label: "Bold blue" },
      { cssVar: "#206a83", label: "Bold teal" },
      { cssVar: "#216e4e", label: "Bold green" },
      { cssVar: "#a54800", label: "Bold orange" },
      { cssVar: "#ae2e24", label: "Bold red" },
      { cssVar: "#5e4db2", label: "Bold purple" },
    ],
  },
  {
    inverse: "#ffffff",
    colors: [
      { cssVar: "#758195", label: "Gray" },
      { cssVar: "#1d7afc", label: "Blue" },
      { cssVar: "#2898bd", label: "Teal" },
      { cssVar: "#22a06b", label: "Green" },
      { cssVar: "#fea362", label: "Orange" },
      { cssVar: "#c9372c", label: "Red" },
      { cssVar: "#8270db", label: "Purple" },
    ],
  },
  {
    inverse: "#0f172a",
    colors: [
      { cssVar: "#f8fafc", label: "Surface" },
      { cssVar: "#cce0ff", label: "Blue subtle" },
      { cssVar: "#c6edfb", label: "Teal subtle" },
      { cssVar: "#baf3db", label: "Green subtle" },
      { cssVar: "#f8e6a0", label: "Yellow subtle" },
      { cssVar: "#ffd5d2", label: "Red subtle" },
      { cssVar: "#dfd8fd", label: "Purple subtle" },
    ],
  },
];

function ToolbarBtn({
  active,
  tooltip,
  shortcut,
  onClick,
  children,
  className,
}: {
  active?: boolean;
  tooltip: string;
  shortcut?: string;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={onClick}
          aria-label={tooltip}
          aria-pressed={active}
          className={cn(
            "inline-flex h-8 min-w-8 items-center justify-center gap-0.5 rounded-md px-1.5 text-sm transition-colors",
            "hover:bg-accent hover:text-accent-foreground",
            active && "bg-accent text-accent-foreground",
            className,
          )}
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="flex items-center gap-2">
        <span>{tooltip}</span>
        {shortcut && (
          <kbd className="rounded bg-background/20 px-1 text-[10px] font-mono">
            {shortcut}
          </kbd>
        )}
      </TooltipContent>
    </Tooltip>
  );
}

/* ---------------- Link Form Block ---------------- */

function LinkEditBlock({
  defaultUrl = "",
  defaultText = "",
  defaultIsNewTab = true,
  onSave,
}: {
  defaultUrl?: string;
  defaultText?: string;
  defaultIsNewTab?: boolean;
  onSave: (url: string, text?: string, isNewTab?: boolean) => void;
}) {
  const [url, setUrl] = useState(defaultUrl);
  const [text, setText] = useState(defaultText);
  const [isNewTab, setIsNewTab] = useState(defaultIsNewTab);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    const href = /^https?:\/\//.test(url.trim())
      ? url.trim()
      : `https://${url.trim()}`;
    onSave(href, text.trim() || undefined, isNewTab);
  };

  return (
    <form onSubmit={handleSubmit} className="w-72 space-y-3">
      <div className="space-y-1">
        <Label className="text-xs">URL</Label>
        <Input
          type="text"
          required
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="h-8 text-xs"
        />
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Display Text (optional)</Label>
        <Input
          type="text"
          placeholder="Enter display text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="h-8 text-xs"
        />
      </div>
      <div className="flex items-center justify-between">
        <Label className="text-xs font-normal">Open in new tab</Label>
        <Switch checked={isNewTab} onCheckedChange={setIsNewTab} />
      </div>
      <div className="flex justify-end">
        <Button type="submit" size="sm" className="h-7 px-3 text-xs">
          Save
        </Button>
      </div>
    </form>
  );
}

/* ---------------- Main Toolbar (5 Sections) ---------------- */

function FiveSectionToolbar({ editor }: { editor: Editor }) {
  const [colorOpen, setColorOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [imgOpen, setImgOpen] = useState(false);
  const [imgUrl, setImgUrl] = useState("");
  const fileRef = useRef<HTMLInputElement | null>(null);

  const currentColor =
    (editor.getAttributes("textStyle")?.color as string | undefined) ||
    "var(--foreground)";

  const insertImageFile = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        editor.chain().focus().setImage({ src: reader.result, alt: file.name }).run();
        setImgOpen(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="no-scrollbar flex h-12 shrink-0 items-center overflow-x-auto border-b border-border px-2">
      <div className="flex w-max items-center gap-0.5">
        {/* Section 1: Headings */}
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Text styles"
              className={cn(
                "inline-flex h-8 items-center gap-0.5 rounded-md px-2 text-sm font-medium hover:bg-accent",
                editor.isActive("heading") && "bg-accent",
              )}
            >
              <span className="font-serif text-sm">Aa</span>
              <ChevronDown className="size-3.5 opacity-60" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-52">
            <DropdownMenuItem
              className="flex items-center justify-between"
              onClick={() => editor.chain().focus().setParagraph().run()}
            >
              <span className="text-sm">Normal Text</span>
              <kbd className="text-[10px] text-muted-foreground">⌘ ⌥ 0</kbd>
            </DropdownMenuItem>
            {([1, 2, 3, 4] as const).map((level) => (
              <DropdownMenuItem
                key={level}
                className={cn(
                  "flex items-center justify-between",
                  editor.isActive("heading", { level }) && "bg-accent",
                )}
                onClick={() => editor.chain().focus().toggleHeading({ level }).run()}
              >
                <span
                  className={cn(
                    level === 1 && "text-lg font-bold",
                    level === 2 && "text-base font-bold",
                    level === 3 && "text-sm font-semibold",
                    level === 4 && "text-xs font-semibold",
                  )}
                >
                  Heading {level}
                </span>
                <kbd className="text-[10px] text-muted-foreground">
                  ⌘ ⌥ {level}
                </kbd>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Separator orientation="vertical" className="mx-1.5 h-5" />

        {/* Section 2: Inline Marks (3 main + overflow dropdown) */}
        <ToolbarBtn
          tooltip="Bold"
          shortcut="⌘B"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold className="size-4" />
        </ToolbarBtn>
        <ToolbarBtn
          tooltip="Italic"
          shortcut="⌘I"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic className="size-4" />
        </ToolbarBtn>
        <ToolbarBtn
          tooltip="Underline"
          shortcut="⌘U"
          active={editor.isActive("underline")}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <Underline className="size-4" />
        </ToolbarBtn>

        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="More formatting"
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-accent",
                (editor.isActive("strike") || editor.isActive("code")) &&
                  "bg-accent",
              )}
            >
              <MoreHorizontal className="size-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-52">
            <DropdownMenuItem
              className="flex items-center justify-between"
              onClick={() => editor.chain().focus().toggleStrike().run()}
            >
              <span className="flex items-center gap-2">
                <Strikethrough className="size-4" /> Strikethrough
              </span>
              <kbd className="text-[10px] text-muted-foreground">⌘ ⇧ S</kbd>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="flex items-center justify-between"
              onClick={() => editor.chain().focus().toggleCode().run()}
            >
              <span className="flex items-center gap-2">
                <Code className="size-4" /> Code
              </span>
              <kbd className="text-[10px] text-muted-foreground">⌘ E</kbd>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="flex items-center justify-between"
              onClick={() => editor.chain().focus().unsetAllMarks().run()}
            >
              <span className="flex items-center gap-2">
                <RemoveFormatting className="size-4" /> Clear formatting
              </span>
              <kbd className="text-[10px] text-muted-foreground">⌘ \</kbd>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Separator orientation="vertical" className="mx-1.5 h-5" />

        {/* Section 3: Text Color 3x7 Palette */}
        <Popover modal={false} open={colorOpen} onOpenChange={setColorOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label="Text color"
              className="inline-flex h-8 items-center gap-0.5 rounded-md px-1.5 hover:bg-accent"
            >
              <span
                className="flex flex-col items-center leading-none"
                style={{ color: currentColor }}
              >
                <span className="text-sm font-semibold">A</span>
                <span
                  className="mt-0.5 h-0.5 w-3.5 rounded-full"
                  style={{ backgroundColor: currentColor }}
                />
              </span>
              <ChevronDown className="size-3.5 opacity-60" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-fit p-2.5">
            <div className="space-y-1.5">
              {COLOR_PALETTES.map((palette, pIdx) => (
                <div key={pIdx} className="flex items-center gap-1.5">
                  {palette.colors.map((c) => {
                    const isSelected = currentColor === c.cssVar;
                    return (
                      <button
                        key={c.label}
                        type="button"
                        title={c.label}
                        style={{ backgroundColor: c.cssVar }}
                        onClick={() => {
                          if (c.label === "Default") {
                            editor.chain().focus().unsetColor().run();
                          } else {
                            editor.chain().focus().setColor(c.cssVar).run();
                          }
                          setColorOpen(false);
                        }}
                        className="relative flex size-6 items-center justify-center rounded-md border border-black/10 transition-transform hover:scale-110"
                      >
                        {isSelected && (
                          <Check
                            className="size-3.5"
                            style={{ color: palette.inverse }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        <Separator orientation="vertical" className="mx-1.5 h-5" />

        {/* Section 4: Lists */}
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Lists"
              className={cn(
                "inline-flex h-8 items-center gap-0.5 rounded-md px-2 hover:bg-accent",
                (editor.isActive("orderedList") ||
                  editor.isActive("bulletList")) &&
                  "bg-accent",
              )}
            >
              <List className="size-4" />
              <ChevronDown className="size-3.5 opacity-60" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuItem
              className="flex items-center justify-between"
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
            >
              <span className="flex items-center gap-2">
                <ListOrdered className="size-4" /> Numbered list
              </span>
              <kbd className="text-[10px] text-muted-foreground">⌘ ⇧ 7</kbd>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="flex items-center justify-between"
              onClick={() => editor.chain().focus().toggleBulletList().run()}
            >
              <span className="flex items-center gap-2">
                <List className="size-4" /> Bullet list
              </span>
              <kbd className="text-[10px] text-muted-foreground">⌘ ⇧ 8</kbd>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Separator orientation="vertical" className="mx-1.5 h-5" />

        {/* Section 5: Link, Image, Insert Elements */}
        <Popover modal={false} open={linkOpen} onOpenChange={setLinkOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label="Link"
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-accent",
                editor.isActive("link") && "bg-accent",
              )}
            >
              <Link2 className="size-4" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-fit p-3">
            <LinkEditBlock
              defaultUrl={editor.getAttributes("link").href || ""}
              defaultText={editor.state.doc.textBetween(
                editor.state.selection.from,
                editor.state.selection.to,
              )}
              onSave={(href, text, isNewTab) => {
                if (text) {
                  editor
                    .chain()
                    .focus()
                    .extendMarkRange("link")
                    .insertContent({
                      type: "text",
                      text,
                      marks: [
                        {
                          type: "link",
                          attrs: { href, target: isNewTab ? "_blank" : "" },
                        },
                      ],
                    })
                    .run();
                } else {
                  editor
                    .chain()
                    .focus()
                    .extendMarkRange("link")
                    .setLink({ href, target: isNewTab ? "_blank" : "" })
                    .run();
                }
                setLinkOpen(false);
              }}
            />
          </PopoverContent>
        </Popover>

        <Popover modal={false} open={imgOpen} onOpenChange={setImgOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label="Image"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-accent"
            >
              <ImagePlus className="size-4" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-72 space-y-3 p-3">
            <div className="space-y-1">
              <Label className="text-xs">Attach an image link</Label>
              <div className="flex gap-1.5">
                <Input
                  value={imgUrl}
                  onChange={(e) => setImgUrl(e.target.value)}
                  placeholder="https://example.com/photo.png"
                  className="h-8 text-xs"
                />
                <Button
                  type="button"
                  size="sm"
                  className="h-8 px-2.5 text-xs"
                  onClick={() => {
                    if (!imgUrl.trim()) return;
                    editor.chain().focus().setImage({ src: imgUrl.trim() }).run();
                    setImgUrl("");
                    setImgOpen(false);
                  }}
                >
                  Insert
                </Button>
              </div>
            </div>
            <div className="flex gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 flex-1 text-xs"
                onClick={() => fileRef.current?.click()}
              >
                Upload from computer
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="h-8 text-xs"
                onClick={() => {
                  editor
                    .chain()
                    .focus()
                    .setImage({ src: SAMPLE_IMAGE_DATA_URI, alt: "Sample card" })
                    .run();
                  setImgOpen(false);
                }}
              >
                示例图
              </Button>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                insertImageFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </PopoverContent>
        </Popover>

        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Insert elements"
              className={cn(
                "inline-flex h-8 items-center gap-0.5 rounded-md px-1.5 hover:bg-accent",
                (editor.isActive("codeBlock") || editor.isActive("blockquote")) &&
                  "bg-accent",
              )}
            >
              <Plus className="size-4" />
              <ChevronDown className="size-3.5 opacity-60" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuItem
              className="flex items-center justify-between"
              onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            >
              <span className="flex items-center gap-2">
                <FileCode2 className="size-4" /> Code block
              </span>
              <kbd className="text-[10px] text-muted-foreground">⌘ ⌥ C</kbd>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="flex items-center justify-between"
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
            >
              <span className="flex items-center gap-2">
                <Quote className="size-4" /> Blockquote
              </span>
              <kbd className="text-[10px] text-muted-foreground">⌘ ⇧ B</kbd>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="flex items-center justify-between"
              onClick={() => editor.chain().focus().setHorizontalRule().run()}
            >
              <span className="flex items-center gap-2">
                <Minus className="size-4" /> Divider
              </span>
              <kbd className="text-[10px] text-muted-foreground">⌘ ⌥ -</kbd>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

/* ---------------- Link Bubble Menu ---------------- */

function LinkBubbleMenu({ editor }: { editor: Editor }) {
  const [showEdit, setShowEdit] = useState(false);
  const [copied, setCopied] = useState(false);

  const href = (editor.getAttributes("link").href as string | undefined) || "";
  const target = (editor.getAttributes("link").target as string | undefined) || "";

  const shouldShow = useCallback(
    ({ editor: ed, from, to }: { editor: Editor; from: number; to: number }) =>
      from !== to && ed.isActive("link") && ed.isEditable,
    [],
  );

  const bubbleOptions = useMemo(
    () => ({
      placement: "bottom-start" as const,
      onHide: () => setShowEdit(false),
    }),
    [],
  );

  return (
    <BubbleMenu
      editor={editor}
      shouldShow={shouldShow}
      options={bubbleOptions}
    >
      {showEdit ? (
        <div className="rounded-md border bg-popover p-3 text-popover-foreground shadow-md">
          <LinkEditBlock
            defaultUrl={href}
            defaultText={editor.state.doc.textBetween(
              editor.state.selection.from,
              editor.state.selection.to,
              " ",
            )}
            defaultIsNewTab={target === "_blank"}
            onSave={(newUrl, newText, isNewTab) => {
              editor
                .chain()
                .focus()
                .extendMarkRange("link")
                .insertContent({
                  type: "text",
                  text: newText || newUrl,
                  marks: [
                    {
                      type: "link",
                      attrs: { href: newUrl, target: isNewTab ? "_blank" : "" },
                    },
                  ],
                })
                .run();
              setShowEdit(false);
            }}
          />
        </div>
      ) : (
        <div className="flex items-center gap-1 rounded-md border bg-popover p-1 text-popover-foreground shadow-md">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs"
            onClick={() => setShowEdit(true)}
          >
            Edit link
          </Button>
          <Separator orientation="vertical" className="h-4" />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7"
            title="Open link in a new tab"
            onClick={() => window.open(href, "_blank", "noopener,noreferrer")}
          >
            <ExternalLink className="size-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7"
            title="Clear link"
            onClick={() => editor.chain().focus().extendMarkRange("link").unsetLink().run()}
          >
            <Unlink className="size-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7"
            title="Copy link"
            onClick={() => {
              navigator.clipboard?.writeText(href).catch(() => {});
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1200);
            }}
          >
            {copied ? (
              <Check className="size-3.5 text-green-600" />
            ) : (
              <Copy className="size-3.5" />
            )}
          </Button>
        </div>
      )}
    </BubbleMenu>
  );
}

const lowlight = createLowlight(common);

const INITIAL_HTML = `
<h2>Release Notes · v2.4</h2>
<p>Minimal Tiptap is a compact form-ready rich text editor for shadcn/ui. Highlight <a href="https://github.com/Aslam97/shadcn-minimal-tiptap" target="_blank">this link</a> to open the <strong>LinkBubbleMenu</strong> (Edit / Open / Copy / Unlink).</p>
<blockquote><p>Drag the left or right handle on the image below to resize, or click the image to open <code>react-medium-image-zoom</code> full preview.</p></blockquote>
<img src="${SAMPLE_IMAGE_DATA_URI}" alt="Resizable preview" width="420" />
<pre><code class="language-ts">const form = useForm({ defaultValues: { description: "" } });</code></pre>
`;

const STATE_TABS = [
  { key: "default", label: "正常表单态" },
  { key: "error", label: "校验错误态" },
] as const;

export default function MinimalTiptapDemo() {
  const [formState, setFormState] = useState<"default" | "error">("default");
  const [title, setTitle] = useState("Q4 Changelog Announcement");
  const [, setTick] = useState(0);

  const editor = useEditor({
    immediatelyRender: false,
    autofocus: false,
    content: INITIAL_HTML,
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        link: { openOnClick: false },
      }),
      CodeBlockLowlight.configure({ lowlight }),
      TextStyle,
      Color,
      Typography,
      Placeholder.configure({ placeholder: "Enter your description..." }),
      ResizableImage.configure({ allowBase64: true }),
    ],
    onSelectionUpdate: () => setTick((t) => t + 1),
    onUpdate: () => setTick((t) => t + 1),
  });

  return (
    <div className="mt-editor-shell relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-muted/20 text-foreground">
      {/* 表单场景顶栏 */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b bg-background px-4">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold">Edit Announcement</span>
          <VariantTabs
            items={STATE_TABS}
            value={formState}
            onChange={setFormState}
          />
        </div>
        <span className="text-muted-foreground hidden text-xs md:inline">
          五段式工具条 · 划选链接显 BubbleMenu · 图片支持拖拽调宽与点击缩放
        </span>
      </header>

      {/* 居中表单工作区 */}
      <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="mx-auto flex max-w-4xl flex-col gap-3 rounded-xl border bg-background p-4 shadow-xs">
          <div className="grid gap-1.5 sm:grid-cols-[120px_1fr] sm:items-center">
            <Label className="text-xs font-medium text-muted-foreground">
              Title
            </Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-8 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              className={cn(
                "text-xs font-medium",
                formState === "error"
                  ? "text-destructive"
                  : "text-muted-foreground",
              )}
            >
              Description *
            </Label>

            {/* Minimal Tiptap 核心圆角卡片 */}
            <div
              className={cn(
                "flex h-[350px] w-full flex-col overflow-hidden rounded-md border border-input bg-background shadow-xs transition-shadow",
                "focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50",
                formState === "error" &&
                  "border-destructive focus-within:border-destructive focus-within:ring-destructive/25",
              )}
            >
              {editor && <FiveSectionToolbar editor={editor} />}
              <div className="min-h-0 flex-1 overflow-y-auto">
                <EditorContent editor={editor} />
              </div>
              {editor && <LinkBubbleMenu editor={editor} />}
            </div>

            {formState === "error" && (
              <p className="flex items-center gap-1.5 text-xs text-destructive">
                <AlertCircle className="size-3.5" />
                Description must include at least one release milestone before publishing.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
