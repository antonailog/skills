// 自建仿制：参考 https://www.shadcnblocks.com/block/application-shell34，不是原作代码
// 还原 Shadcn Blocks Application Shell 34（Google Docs 式双行顶栏 + 胶囊格式化功能区 + 居中白纸画布），支持原作骨架/可编辑 Tiptap 文稿/窄屏三种演示模式。

import * as React from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import { TextStyle, FontSize } from "@tiptap/extension-text-style";
import { TableKit } from "@tiptap/extension-table";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Check,
  ChevronDown,
  FileText,
  Highlighter,
  History,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Lock,
  Menu,
  MessageSquare,
  MessageSquareText,
  Minus,
  Plus,
  Printer,
  Redo2,
  Star,
  Strikethrough,
  Underline as UnderlineIcon,
  Undo2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/ui/tooltip";
import {
  CloudCheckIcon,
  CollaboratorAvatarMaya,
  CollaboratorAvatarNoah,
  OwnerAvatarAlex,
} from "./avatars";
import {
  CommentsDrawer,
  FindReplaceBar,
  INITIAL_COMMENTS,
  INITIAL_VERSIONS,
  LinkInsertPopover,
  ShareOverlay,
  VersionHistoryDrawer,
  WordCountCard,
  type DocComment,
  type DocVersion,
} from "./panels";
import "./styles.css";

type DemoVariant = "skeleton" | "editable" | "mobile";
type AlignMode = "left" | "center" | "right";
type TextStyleKey = "normal" | "title" | "h1" | "h2" | "h3";
type MenuKey = "File" | "Edit" | "View" | "Insert" | "Format" | "Tools" | "Help";

const VARIANTS = [
  { key: "skeleton", label: "原作骨架（默认）" },
  { key: "editable", label: "可编辑文稿（Tiptap）" },
  { key: "mobile", label: "窄屏视图" },
] as const;

const ZOOM_OPTIONS = [50, 75, 100, 125, 150] as const;

const STYLE_OPTIONS: { key: TextStyleKey; label: string }[] = [
  { key: "normal", label: "Normal text" },
  { key: "title", label: "Title" },
  { key: "h1", label: "Heading 1" },
  { key: "h2", label: "Heading 2" },
  { key: "h3", label: "Heading 3" },
];

const INITIAL_DOC_HTML = `
<h1>Q4 Product Roadmap</h1>
<p><strong>Owner:</strong> Platform Core &amp; Design Systems · <strong>Target window:</strong> Oct – Dec</p>
<p>This quarter focuses on accelerating collaborative editing performance, rolling out unified permission controls, and shipping a predictable workspace export pipeline for enterprise teams.</p>
<h2>Key Milestones</h2>
<p>Each workstream below tracks its primary owner, readiness status, and target launch window across the Q4 release train.</p>
<table>
  <thead>
    <tr>
      <th>Workstream</th>
      <th>Owner</th>
      <th>Target Window</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Real-time presence &amp; cursors</td>
      <td>Maya Lin</td>
      <td>Oct 28 · In Progress</td>
    </tr>
    <tr>
      <td>Self-serve workspace billing</td>
      <td>Noah Patel</td>
      <td>Nov 14 · On Track</td>
    </tr>
    <tr>
      <td>Structured PDF / DOCX export</td>
      <td>Alex Rivera</td>
      <td>Dec 06 · Planned</td>
    </tr>
  </tbody>
</table>
<p>Success will be measured by sub-120ms p95 sync latency, zero formatting regressions on pasted tables, and a 35% reduction in support tickets related to document sharing permissions.</p>
`;

interface MenuItemSpec {
  label?: string;
  shortcut?: string;
  checked?: boolean;
  separator?: boolean;
  onSelect?: () => void;
}

/** 框内轻量下拉菜单（非模态、不 Portal 到 body、不抢其他 Demo 的 Esc） */
function ShellDropdown({
  id,
  openId,
  onOpenChange,
  trigger,
  items,
  align = "left",
  widthClass = "w-52",
  checkPosition = "left",
}: {
  id: string;
  openId: string | null;
  onOpenChange: (next: string | null) => void;
  trigger: React.ReactNode;
  items: MenuItemSpec[];
  align?: "left" | "right";
  widthClass?: string;
  checkPosition?: "left" | "right";
}) {
  const isOpen = openId === id;
  return (
    <div className="relative" data-shell-dropdown={id}>
      <div
        onClick={(e) => {
          e.stopPropagation();
          onOpenChange(isOpen ? null : id);
        }}
      >
        {trigger}
      </div>
      {isOpen && (
        <div
          role="menu"
          className={cn(
            "absolute top-full z-40 mt-1 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg animate-in fade-in-0 zoom-in-95 duration-100",
            align === "right" ? "right-0" : "left-0",
            widthClass,
          )}
          onClick={(e) => e.stopPropagation()}
        >
          {items.map((item, idx) =>
            item.separator ? (
              <div key={`sep-${idx}`} className="-mx-1 my-1 h-px bg-border" />
            ) : (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                onClick={() => {
                  item.onSelect?.();
                  onOpenChange(null);
                }}
                className="flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-1.5 text-left text-[13px] text-popover-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                <span className="flex items-center gap-2">
                  {checkPosition === "left" && typeof item.checked === "boolean" && (
                    <span className="inline-flex size-3.5 items-center justify-center">
                      {item.checked && <Check className="size-3.5" />}
                    </span>
                  )}
                  <span>{item.label}</span>
                </span>
                {checkPosition === "right" && typeof item.checked === "boolean" ? (
                  <span className="inline-flex size-3.5 items-center justify-center">
                    {item.checked && <Check className="size-3.5" />}
                  </span>
                ) : (
                  item.shortcut && (
                    <span className="text-[11px] tracking-wide text-muted-foreground">
                      {item.shortcut}
                    </span>
                  )
                )}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}

function ToolbarIconButton({
  label,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          aria-pressed={active}
          disabled={disabled}
          onClick={onClick}
          className={cn(
            "inline-flex size-7 shrink-0 items-center justify-center rounded-md text-foreground/85 transition-colors hover:bg-foreground/[0.06] hover:text-foreground disabled:pointer-events-none disabled:opacity-40",
            active && "bg-foreground/[0.08] text-foreground dark:bg-foreground/15",
          )}
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom" sideOffset={6} className="text-[11px]">
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

function ToolbarDivider() {
  return <div className="mx-1 h-4 w-px shrink-0 bg-border/90" aria-hidden="true" />;
}

/** 原作默认居中纸面骨架（严格对齐原站截图比例与结构） */
function SkeletonDocumentPage({
  align,
  fontSize,
  styleKey,
  formats,
}: {
  align: AlignMode;
  fontSize: number;
  styleKey: TextStyleKey;
  formats: {
    bold: boolean;
    italic: boolean;
    underline: boolean;
    strike: boolean;
    highlight: boolean;
    bulletList: boolean;
    orderedList: boolean;
  };
}) {
  const alignClass =
    align === "center"
      ? "items-center"
      : align === "right"
        ? "items-end"
        : "items-start";

  const titleHeightClass =
    styleKey === "title"
      ? "h-10 w-[68%]"
      : styleKey === "h1"
        ? "h-8 w-[60%]"
        : styleKey === "h2"
          ? "h-7 w-[52%]"
          : styleKey === "h3"
            ? "h-6 w-[44%]"
            : "h-8 w-[57%]";

  const lineHeightPx = Math.max(8, Math.min(16, Math.round(fontSize * 0.95)));
  const blockTone = formats.highlight
    ? "bg-amber-200/75 dark:bg-amber-500/25"
    : formats.bold
      ? "bg-muted/90 dark:bg-muted/75"
      : "bg-muted/65 dark:bg-muted/50";

  const lineDecor = cn(
    "rounded-sm transition-all duration-150",
    blockTone,
    formats.italic && "-skew-x-12",
    formats.underline && "border-b-2 border-foreground/20",
    formats.strike && "opacity-60",
  );

  return (
    <div className="space-y-7">
      {/* 文档主标题 + 副标题骨架 */}
      <div className={cn("flex flex-col gap-3", alignClass)}>
        <div
          className={cn(
            "rounded-md bg-muted/85 transition-all duration-150 dark:bg-muted/70",
            titleHeightClass,
            formats.highlight && "bg-amber-200/75 dark:bg-amber-500/25",
          )}
        />
        <div
          className={cn("w-[29%] rounded-sm bg-muted/65 dark:bg-muted/50")}
          style={{ height: Math.max(8, lineHeightPx - 1) }}
        />
      </div>

      {/* 首段 4 行正文骨架 */}
      <div className={cn("flex flex-col gap-3", alignClass)}>
        {["w-[89%]", "w-[85%]", "w-[87%]", "w-[64%]"].map((w, i) => (
          <div
            key={i}
            className={cn("flex items-center gap-2.5", w)}
          >
            {formats.bulletList && (
              <span className="size-1.5 shrink-0 rounded-full bg-muted-foreground/45" />
            )}
            {formats.orderedList && (
              <span className="text-[10px] font-medium tabular-nums text-muted-foreground/60">
                {i + 1}.
              </span>
            )}
            <div
              className={cn("w-full", lineDecor)}
              style={{ height: lineHeightPx }}
            />
          </div>
        ))}
      </div>

      {/* 小节标题 + 3 行正文骨架 */}
      <div className={cn("flex flex-col gap-3 pt-1", alignClass)}>
        <div className="mb-1 h-5 w-[28%] rounded bg-muted/85 dark:bg-muted/70" />
        {["w-[83%]", "w-[89%]", "w-[78%]"].map((w, i) => (
          <div
            key={i}
            className={cn(w, lineDecor)}
            style={{ height: lineHeightPx }}
          />
        ))}
      </div>

      {/* 3×3 圆角边框表格骨架 */}
      <div className="overflow-hidden rounded-lg border border-border/80">
        {[0, 1, 2].map((row) => (
          <div
            key={row}
            className={cn(
              "grid grid-cols-3 divide-x divide-border/80",
              row < 2 && "border-b border-border/80",
              row === 0 && "bg-muted/20",
            )}
          >
            {[0, 1, 2].map((col) => (
              <div key={col} className="px-4 py-3.5">
                <div
                  className={cn(
                    "h-2.5 rounded-full bg-muted/80 dark:bg-muted/60",
                    col === 0 ? "w-[62%]" : col === 1 ? "w-[68%]" : "w-[60%]",
                  )}
                />
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* 末段 4 行正文骨架 */}
      <div className={cn("flex flex-col gap-3", alignClass)}>
        {["w-[89%]", "w-[80%]", "w-[86%]", "w-[53%]"].map((w, i) => (
          <div
            key={i}
            className={cn(w, lineDecor)}
            style={{ height: lineHeightPx }}
          />
        ))}
      </div>
    </div>
  );
}

export default function ShadcnblocksDocEditorShellDemo() {
  const [variant, setVariant] = React.useState<DemoVariant>("skeleton");

  // 文档元数据与 UI 状态
  const [docTitle, setDocTitle] = React.useState("Q4 product roadmap");
  const [editingTitle, setEditingTitle] = React.useState(false);
  const [starred, setStarred] = React.useState(false);
  const [saveState, setSaveState] = React.useState<"Saved" | "Saving...">("Saved");
  const [zoom, setZoom] = React.useState<number>(100);
  const [styleKey, setStyleKey] = React.useState<TextStyleKey>("normal");
  const [fontSize, setFontSize] = React.useState<number>(11);
  const [fontSizeInput, setFontSizeInput] = React.useState<string>("11");

  // 原作默认激活态：Bold 与 AlignLeft 激活（对照原站截图）
  const [skeletonFormats, setSkeletonFormats] = React.useState({
    bold: true,
    italic: false,
    underline: false,
    strike: false,
    highlight: false,
    bulletList: false,
    orderedList: false,
  });
  const [align, setAlign] = React.useState<AlignMode>("left");

  // 视图选项与浮层状态
  const [showRuler, setShowRuler] = React.useState(false);
  const [showOutline, setShowOutline] = React.useState(false);
  const [focusMode, setFocusMode] = React.useState(false);
  const [openDropdown, setOpenDropdown] = React.useState<string | null>(null);
  const [shareOpen, setShareOpen] = React.useState(false);
  const [shareAccess, setShareAccess] = React.useState<"restricted" | "anyone">("restricted");
  const [activeDrawer, setActiveDrawer] = React.useState<"none" | "comments" | "history">("none");
  const [findOpen, setFindOpen] = React.useState(false);
  const [linkOpen, setLinkOpen] = React.useState(false);
  const [wordCountOpen, setWordCountOpen] = React.useState(false);

  const [comments, setComments] = React.useState<DocComment[]>(INITIAL_COMMENTS);
  const [versions, setVersions] = React.useState<DocVersion[]>(INITIAL_VERSIONS);
  const [selectedVersionId, setSelectedVersionId] = React.useState<string>("v4");
  const [toastMsg, setToastMsg] = React.useState<string | null>(null);
  const [, setEditorTick] = React.useState(0);

  const saveTimerRef = React.useRef<number | null>(null);
  const toastTimerRef = React.useRef<number | null>(null);

  const triggerSave = React.useCallback(() => {
    setSaveState("Saving...");
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      setSaveState("Saved");
    }, 650);
  }, []);

  const notify = React.useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2200);
  }, []);

  React.useEffect(() => {
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Tiptap v3 实例（用于可编辑文稿模式，不自动聚焦）
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      TextStyle,
      FontSize,
      Highlight,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      TableKit.configure({
        table: { resizable: false },
      }),
    ],
    content: INITIAL_DOC_HTML,
    autofocus: false,
    onUpdate: () => {
      triggerSave();
      setEditorTick((t) => t + 1);
    },
    onSelectionUpdate: () => {
      setEditorTick((t) => t + 1);
    },
  });

  const isEditableMode = variant === "editable";
  const isMobileMode = variant === "mobile";

  // 同步字体大小调整
  const applyFontSize = (next: number) => {
    const clamped = Math.max(8, Math.min(72, next));
    setFontSize(clamped);
    setFontSizeInput(String(clamped));
    if (isEditableMode && editor) {
      editor.chain().focus().setFontSize(`${clamped}px`).run();
    }
    triggerSave();
  };

  // 切换样式
  const applyStyle = (key: TextStyleKey) => {
    setStyleKey(key);
    if (isEditableMode && editor) {
      if (key === "normal") {
        editor.chain().focus().setParagraph().run();
      } else if (key === "title" || key === "h1") {
        editor.chain().focus().toggleHeading({ level: 1 }).run();
      } else if (key === "h2") {
        editor.chain().focus().toggleHeading({ level: 2 }).run();
      } else if (key === "h3") {
        editor.chain().focus().toggleHeading({ level: 3 }).run();
      }
    }
    triggerSave();
  };

  // 读取当前激活态（skeleton 模式走本地 state，editable 模式走 Tiptap）
  const isBold = isEditableMode && editor ? editor.isActive("bold") : skeletonFormats.bold;
  const isItalic = isEditableMode && editor ? editor.isActive("italic") : skeletonFormats.italic;
  const isUnderline =
    isEditableMode && editor ? editor.isActive("underline") : skeletonFormats.underline;
  const isStrike = isEditableMode && editor ? editor.isActive("strike") : skeletonFormats.strike;
  const isHighlight =
    isEditableMode && editor ? editor.isActive("highlight") : skeletonFormats.highlight;
  const isBullet =
    isEditableMode && editor ? editor.isActive("bulletList") : skeletonFormats.bulletList;
  const isOrdered =
    isEditableMode && editor ? editor.isActive("orderedList") : skeletonFormats.orderedList;

  const activeAlign: AlignMode =
    isEditableMode && editor
      ? editor.isActive({ textAlign: "center" })
        ? "center"
        : editor.isActive({ textAlign: "right" })
          ? "right"
          : "left"
      : align;

  const activeStyleLabel = React.useMemo(() => {
    if (isEditableMode && editor) {
      if (editor.isActive("heading", { level: 1 })) return "Heading 1";
      if (editor.isActive("heading", { level: 2 })) return "Heading 2";
      if (editor.isActive("heading", { level: 3 })) return "Heading 3";
      return "Normal text";
    }
    return STYLE_OPTIONS.find((s) => s.key === styleKey)?.label ?? "Normal text";
  }, [isEditableMode, editor, styleKey]);

  const toggleFormat = (
    key: "bold" | "italic" | "underline" | "strike" | "highlight" | "bulletList" | "orderedList",
  ) => {
    if (isEditableMode && editor) {
      const chain = editor.chain().focus();
      if (key === "bold") chain.toggleBold().run();
      else if (key === "italic") chain.toggleItalic().run();
      else if (key === "underline") chain.toggleUnderline().run();
      else if (key === "strike") chain.toggleStrike().run();
      else if (key === "highlight") chain.toggleHighlight().run();
      else if (key === "bulletList") chain.toggleBulletList().run();
      else if (key === "orderedList") chain.toggleOrderedList().run();
    } else {
      setSkeletonFormats((prev) => ({
        ...prev,
        [key]: !prev[key],
        ...(key === "bulletList" && !prev.bulletList ? { orderedList: false } : {}),
        ...(key === "orderedList" && !prev.orderedList ? { bulletList: false } : {}),
      }));
    }
    triggerSave();
  };

  const handleAlign = (next: AlignMode) => {
    setAlign(next);
    if (isEditableMode && editor) {
      editor.chain().focus().setTextAlign(next).run();
    }
    triggerSave();
  };

  const handleClearFormatting = () => {
    setStyleKey("normal");
    setFontSize(11);
    setFontSizeInput("11");
    setAlign("left");
    setSkeletonFormats({
      bold: false,
      italic: false,
      underline: false,
      strike: false,
      highlight: false,
      bulletList: false,
      orderedList: false,
    });
    if (isEditableMode && editor) {
      editor.chain().focus().clearNodes().unsetAllMarks().run();
    }
    notify("Formatting cleared");
  };

  const menuDefinitions: Record<MenuKey, MenuItemSpec[]> = {
    File: [
      {
        label: "New document",
        shortcut: "⌘N",
        onSelect: () => {
          setDocTitle("Untitled document");
          if (isEditableMode && editor) {
            editor.commands.setContent("<h1>Untitled document</h1><p>Start writing...</p>");
          }
          triggerSave();
          notify("Created new document");
        },
      },
      {
        label: "Open",
        shortcut: "⌘O",
        onSelect: () => notify("Open file picker (demo)"),
      },
      {
        label: "Make a copy",
        onSelect: () => {
          setDocTitle((t) => (t.startsWith("Copy of ") ? t : `Copy of ${t}`));
          triggerSave();
          notify("Duplicated document");
        },
      },
      { separator: true },
      {
        label: "Download",
        onSelect: () => notify(`Exported "${docTitle}.docx"`),
      },
      {
        label: "Version history",
        onSelect: () => setActiveDrawer((d) => (d === "history" ? "none" : "history")),
      },
      { separator: true },
      {
        label: "Print",
        shortcut: "⌘P",
        onSelect: () => notify("Print preview ready"),
      },
    ],
    Edit: [
      {
        label: "Undo",
        shortcut: "⌘Z",
        onSelect: () => {
          if (isEditableMode && editor) editor.chain().focus().undo().run();
          else notify("Undid last change");
        },
      },
      {
        label: "Redo",
        shortcut: "⇧⌘Z",
        onSelect: () => {
          if (isEditableMode && editor) editor.chain().focus().redo().run();
          else notify("Redid last change");
        },
      },
      { separator: true },
      { label: "Cut", shortcut: "⌘X", onSelect: () => notify("Cut selection") },
      { label: "Copy", shortcut: "⌘C", onSelect: () => notify("Copied selection") },
      { label: "Paste", shortcut: "⌘V", onSelect: () => notify("Pasted from clipboard") },
      { separator: true },
      {
        label: "Find and replace",
        shortcut: "⌘F",
        onSelect: () => setFindOpen(true),
      },
    ],
    View: [
      {
        label: "Show ruler",
        checked: showRuler,
        onSelect: () => setShowRuler((v) => !v),
      },
      {
        label: "Show outline",
        shortcut: "⌥⌘A",
        checked: showOutline,
        onSelect: () => setShowOutline((v) => !v),
      },
      { separator: true },
      {
        label: "Full screen",
        checked: focusMode,
        onSelect: () => setFocusMode((v) => !v),
      },
    ],
    Insert: [
      {
        label: "Image",
        onSelect: () => notify("Inserted placeholder image"),
      },
      {
        label: "Table",
        onSelect: () => {
          if (isEditableMode && editor) {
            editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
            notify("Inserted 3×3 table");
          } else {
            notify("Table block is shown in canvas");
          }
        },
      },
      {
        label: "Link",
        shortcut: "⌘K",
        onSelect: () => setLinkOpen(true),
      },
      {
        label: "Comment",
        shortcut: "⌥⌘M",
        onSelect: () => setActiveDrawer("comments"),
      },
    ],
    Format: [
      {
        label: "Text",
        onSelect: () => toggleFormat("bold"),
      },
      {
        label: "Paragraph styles",
        onSelect: () => applyStyle(styleKey === "h1" ? "normal" : "h1"),
      },
      {
        label: "Line spacing",
        onSelect: () => notify("Line spacing set to 1.5"),
      },
      { separator: true },
      {
        label: "Clear formatting",
        shortcut: "⌘\\",
        onSelect: handleClearFormatting,
      },
    ],
    Tools: [
      {
        label: "Word count",
        shortcut: "⇧⌘C",
        onSelect: () => setWordCountOpen(true),
      },
      {
        label: "Dictionary",
        onSelect: () => notify("Dictionary lookup ready"),
      },
    ],
    Help: [
      { label: "Help", onSelect: () => notify("Shadcn Blocks · Application Shell 34") },
      {
        label: "Keyboard shortcuts",
        onSelect: () => notify("⌘B Bold · ⌘I Italic · ⌘U Underline"),
      },
    ],
  };

  // 计算字数统计
  const docStats = React.useMemo(() => {
    if (isEditableMode && editor) {
      const text = editor.getText().trim();
      const words = text ? text.split(/\s+/).length : 0;
      const paragraphs = editor.state.doc.childCount;
      return { words, chars: text.length, paragraphs };
    }
    return { words: 124, chars: 786, paragraphs: 5 };
  }, [isEditableMode, editor]);

  const outlineItems = [
    { id: "o1", label: docTitle || "Q4 product roadmap", level: 1 },
    { id: "o2", label: "Executive summary", level: 2 },
    { id: "o3", label: "Key milestones", level: 2 },
    { id: "o4", label: "Success metrics", level: 2 },
  ];

  return (
    <div className="flex w-full flex-col gap-3">
      {/* 顶部变体切换条 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={(v) => {
            setVariant(v);
            setOpenDropdown(null);
            if (v === "mobile") {
              setShowOutline(false);
              setActiveDrawer("none");
            }
          }}
          ariaLabel="文档壳演示模式"
        />
        <span className="text-xs text-muted-foreground">
          {variant === "skeleton"
            ? "原作默认骨架画布 · 点击菜单栏、缩放、样式、星标、历史、评论、Share 均可交互"
            : variant === "editable"
              ? "内嵌真实 Tiptap 画布 · 工具栏与格式选项实时生效"
              : "窄屏响应式壳层 · 菜单收纳为折叠入口，工具栏支持横向滚动"}
        </span>
      </div>

      {/* 迷你应用框（布局类模块标准 560px 高外框） */}
      <div
        className={cn(
          "relative h-[560px] w-full overflow-hidden rounded-xl border border-border bg-muted/35",
          isMobileMode && "flex items-center justify-center p-3",
        )}
        onClick={() => setOpenDropdown(null)}
      >
        <div
          className={cn(
            "relative flex h-full flex-col overflow-hidden bg-background text-foreground transition-all duration-200",
            isMobileMode
              ? "w-[410px] max-w-full rounded-xl border border-border shadow-lg"
              : "w-full",
          )}
        >
          {/* 顶部两段式 Header（标题/菜单栏 + 胶囊格式化工具条） */}
          <header className="shrink-0 border-b border-border bg-background px-3.5 pt-2.5 pb-2.5">
            {/* 第一行：文档图标 + 标题/保存态/菜单栏 + 右侧协作与 Share */}
            {!focusMode && (
              <div className="flex items-center justify-between gap-3">
                {/* 左侧：黑底圆角文档图标 + 标题行 + 菜单行 */}
                <div className="flex min-w-0 items-center gap-2.5">
                  <div
                    className={cn(
                      "flex shrink-0 items-center justify-center rounded-[10px] bg-foreground text-background",
                      isMobileMode ? "size-9" : "size-10",
                    )}
                    aria-hidden="true"
                  >
                    <FileText className="size-5" strokeWidth={1.9} />
                  </div>

                  <div className="flex min-w-0 flex-col">
                    {/* 标题 + 星标 + 保存状态 */}
                    <div className="flex items-center gap-1.5">
                      {editingTitle ? (
                        <input
                          type="text"
                          value={docTitle}
                          onChange={(e) => setDocTitle(e.target.value)}
                          onBlur={() => {
                            setEditingTitle(false);
                            if (!docTitle.trim()) setDocTitle("Untitled document");
                            triggerSave();
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === "Escape") {
                              setEditingTitle(false);
                              if (!docTitle.trim()) setDocTitle("Untitled document");
                              triggerSave();
                            }
                          }}
                          className="h-6 w-44 rounded border border-ring bg-background px-1.5 text-[15px] font-semibold tracking-tight text-foreground outline-none"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => setEditingTitle(true)}
                          title="Click to rename document"
                          className="max-w-[200px] truncate rounded px-1 -ml-1 text-[15px] font-semibold leading-snug tracking-tight text-foreground hover:bg-muted/70 sm:max-w-[280px]"
                        >
                          {docTitle}
                        </button>
                      )}

                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            aria-label="Star"
                            aria-pressed={starred}
                            onClick={() => {
                              setStarred((s) => !s);
                              notify(!starred ? "Added to starred" : "Removed from starred");
                            }}
                            className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-foreground/75 transition-colors hover:bg-muted hover:text-foreground"
                          >
                            <Star
                              className={cn(
                                "size-3.5 transition-colors",
                                starred && "fill-amber-400 text-amber-400",
                              )}
                            />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="bottom" className="text-[11px]">
                          {starred ? "Starred" : "Star document"}
                        </TooltipContent>
                      </Tooltip>

                      {!isMobileMode && (
                        <span className="ml-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground select-none">
                          <CloudCheckIcon className="size-3.5" />
                          <span>{saveState}</span>
                        </span>
                      )}
                    </div>

                    {/* 菜单栏（桌面横排 File..Help，窄屏折叠成 Menu 下拉） */}
                    {isMobileMode ? (
                      <div className="mt-0.5 flex items-center gap-1.5">
                        <ShellDropdown
                          id="mobile-menu"
                          openId={openDropdown}
                          onOpenChange={setOpenDropdown}
                          widthClass="w-48"
                          trigger={
                            <button
                              type="button"
                              className="inline-flex h-5 items-center gap-1 rounded px-1 -ml-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
                            >
                              <Menu className="size-3" />
                              <span>Menu</span>
                              <ChevronDown className="size-3" />
                            </button>
                          }
                          items={[
                            {
                              label: "Show ruler",
                              checked: showRuler,
                              onSelect: () => setShowRuler((v) => !v),
                            },
                            {
                              label: "Version history",
                              onSelect: () => setActiveDrawer("history"),
                            },
                            {
                              label: "Comments",
                              onSelect: () => setActiveDrawer("comments"),
                            },
                            { separator: true },
                            {
                              label: "Word count",
                              onSelect: () => setWordCountOpen(true),
                            },
                            {
                              label: "Clear formatting",
                              onSelect: handleClearFormatting,
                            },
                          ]}
                        />
                        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                          <CloudCheckIcon className="size-3" />
                          {saveState}
                        </span>
                      </div>
                    ) : (
                      <nav
                        aria-label="Document menu bar"
                        className="-ml-1.5 mt-0.5 flex items-center gap-0.5"
                      >
                        {(Object.keys(menuDefinitions) as MenuKey[]).map((menuKey) => {
                          const isOpen = openDropdown === `menu-${menuKey}`;
                          return (
                            <ShellDropdown
                              key={menuKey}
                              id={`menu-${menuKey}`}
                              openId={openDropdown}
                              onOpenChange={setOpenDropdown}
                              items={menuDefinitions[menuKey]}
                              trigger={
                                <button
                                  type="button"
                                  className={cn(
                                    "rounded px-1.5 py-0.5 text-[13px] leading-5 font-normal text-foreground/90 transition-colors hover:bg-muted",
                                    isOpen && "bg-muted text-foreground",
                                  )}
                                >
                                  {menuKey}
                                </button>
                              }
                            />
                          );
                        })}
                      </nav>
                    )}
                  </div>
                </div>

                {/* 右侧：历史 + 协作者双环头像 + 评论 + Share 药丸 + 个人头像 */}
                <div className="flex shrink-0 items-center gap-2">
                  {!isMobileMode && (
                    <>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            aria-label="Version history"
                            onClick={() =>
                              setActiveDrawer((d) => (d === "history" ? "none" : "history"))
                            }
                            className={cn(
                              "inline-flex size-8 items-center justify-center rounded-full text-foreground/80 transition-colors hover:bg-muted hover:text-foreground",
                              activeDrawer === "history" && "bg-muted text-foreground",
                            )}
                          >
                            <History className="size-[17px]" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="bottom" className="text-[11px]">
                          Version history
                        </TooltipContent>
                      </Tooltip>

                      {/* 协作者头像堆（还原截图里的蓝环 + 橙环双头像） */}
                      <div className="flex items-center -space-x-1.5 px-0.5">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="relative inline-flex size-8 cursor-default overflow-hidden rounded-full border-2 border-background ring-2 ring-sky-500">
                              <CollaboratorAvatarMaya />
                            </span>
                          </TooltipTrigger>
                          <TooltipContent side="bottom" className="text-[11px]">
                            Maya Lin · Editing
                          </TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="relative inline-flex size-8 cursor-default overflow-hidden rounded-full border-2 border-background ring-2 ring-amber-500">
                              <CollaboratorAvatarNoah />
                            </span>
                          </TooltipTrigger>
                          <TooltipContent side="bottom" className="text-[11px]">
                            Noah Patel · Viewing
                          </TooltipContent>
                        </Tooltip>
                      </div>

                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            aria-label="Comments"
                            onClick={() =>
                              setActiveDrawer((d) => (d === "comments" ? "none" : "comments"))
                            }
                            className={cn(
                              "inline-flex size-8 items-center justify-center rounded-full text-foreground/80 transition-colors hover:bg-muted hover:text-foreground",
                              activeDrawer === "comments" && "bg-muted text-foreground",
                            )}
                          >
                            <MessageSquare className="size-[17px]" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="bottom" className="text-[11px]">
                          Comments ({comments.filter((c) => !c.resolved).length})
                        </TooltipContent>
                      </Tooltip>
                    </>
                  )}

                  {/* Share 药丸主按钮 */}
                  <button
                    type="button"
                    onClick={() => setShareOpen(true)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full bg-foreground font-medium text-background transition-colors hover:bg-foreground/90",
                      isMobileMode ? "h-8 px-3 text-xs" : "h-9 px-4 text-[13px]",
                    )}
                  >
                    <Lock className="size-3.5" />
                    <span>Share</span>
                  </button>

                  {/* 当前用户头像 */}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        aria-label="Account"
                        onClick={() => notify("Signed in as Alex Rivera (Owner)")}
                        className="inline-flex size-8 shrink-0 overflow-hidden rounded-full ring-1 ring-border transition-opacity hover:opacity-90"
                      >
                        <OwnerAvatarAlex />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="text-[11px]">
                      Alex Rivera (Owner)
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>
            )}

            {/* 第二行：圆角胶囊格式化功能区 */}
            <div
              className={cn(
                "flex items-center gap-0.5 rounded-full bg-muted/65 px-2.5 py-1.5 dark:bg-muted/45",
                !focusMode && "mt-2.5",
                isMobileMode ? "overflow-x-auto no-scrollbar" : "flex-wrap",
              )}
            >
              {/* 撤销 / 重做 / 打印 / 缩放 */}
              <ToolbarIconButton
                label="Undo"
                onClick={() => {
                  if (isEditableMode && editor) editor.chain().focus().undo().run();
                  else notify("Undo");
                }}
              >
                <Undo2 className="size-4" />
              </ToolbarIconButton>
              <ToolbarIconButton
                label="Redo"
                onClick={() => {
                  if (isEditableMode && editor) editor.chain().focus().redo().run();
                  else notify("Redo");
                }}
              >
                <Redo2 className="size-4" />
              </ToolbarIconButton>
              <ToolbarIconButton
                label="Print"
                onClick={() => notify("Print preview ready")}
              >
                <Printer className="size-4" />
              </ToolbarIconButton>

              {/* 缩放下拉 */}
              <ShellDropdown
                id="zoom-select"
                openId={openDropdown}
                onOpenChange={setOpenDropdown}
                widthClass="w-24"
                checkPosition="right"
                trigger={
                  <button
                    type="button"
                    aria-label="Zoom"
                    className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[13px] font-medium tabular-nums text-foreground/90 transition-colors hover:bg-foreground/[0.06]"
                  >
                    <span>{zoom}%</span>
                    <ChevronDown className="size-3.5 text-muted-foreground" />
                  </button>
                }
                items={ZOOM_OPTIONS.map((z) => ({
                  label: `${z}%`,
                  checked: zoom === z,
                  onSelect: () => setZoom(z),
                }))}
              />

              <ToolbarDivider />

              {/* 段落样式下拉 */}
              <ShellDropdown
                id="style-select"
                openId={openDropdown}
                onOpenChange={setOpenDropdown}
                widthClass="w-40"
                checkPosition="right"
                trigger={
                  <button
                    type="button"
                    aria-label="Text style"
                    className="inline-flex h-7 w-[122px] items-center justify-between gap-2 rounded-md px-2 text-[13px] font-medium text-foreground/90 transition-colors hover:bg-foreground/[0.06]"
                  >
                    <span className="truncate">{activeStyleLabel}</span>
                    <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
                  </button>
                }
                items={STYLE_OPTIONS.map((opt) => ({
                  label: opt.label,
                  checked: activeStyleLabel === opt.label,
                  onSelect: () => applyStyle(opt.key),
                }))}
              />

              <ToolbarDivider />

              {/* 字号步进器 */}
              <div className="flex items-center gap-0.5">
                <ToolbarIconButton
                  label="Decrease font size"
                  onClick={() => applyFontSize(fontSize - 1)}
                >
                  <Minus className="size-3.5" />
                </ToolbarIconButton>
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label="Font size"
                  value={fontSizeInput}
                  onChange={(e) => setFontSizeInput(e.target.value)}
                  onBlur={() => {
                    const parsed = parseInt(fontSizeInput, 10);
                    if (!Number.isNaN(parsed)) applyFontSize(parsed);
                    else setFontSizeInput(String(fontSize));
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const parsed = parseInt(fontSizeInput, 10);
                      if (!Number.isNaN(parsed)) applyFontSize(parsed);
                      else setFontSizeInput(String(fontSize));
                    }
                  }}
                  className="h-7 w-9 rounded-md border border-border/80 bg-background text-center text-[13px] font-medium tabular-nums text-foreground shadow-2xs outline-none focus:border-ring"
                />
                <ToolbarIconButton
                  label="Increase font size"
                  onClick={() => applyFontSize(fontSize + 1)}
                >
                  <Plus className="size-3.5" />
                </ToolbarIconButton>
              </div>

              <ToolbarDivider />

              {/* 行内格式组：B / I / U / S / Highlight */}
              <ToolbarIconButton
                label="Bold"
                active={isBold}
                onClick={() => toggleFormat("bold")}
              >
                <Bold className="size-4" strokeWidth={2.25} />
              </ToolbarIconButton>
              <ToolbarIconButton
                label="Italic"
                active={isItalic}
                onClick={() => toggleFormat("italic")}
              >
                <Italic className="size-4" />
              </ToolbarIconButton>
              <ToolbarIconButton
                label="Underline"
                active={isUnderline}
                onClick={() => toggleFormat("underline")}
              >
                <UnderlineIcon className="size-4" />
              </ToolbarIconButton>
              <ToolbarIconButton
                label="Strikethrough"
                active={isStrike}
                onClick={() => toggleFormat("strike")}
              >
                <Strikethrough className="size-4" />
              </ToolbarIconButton>
              <ToolbarIconButton
                label="Highlight"
                active={isHighlight}
                onClick={() => toggleFormat("highlight")}
              >
                <Highlighter className="size-4" />
              </ToolbarIconButton>

              <ToolbarDivider />

              {/* 插入组：Link / Comment / Image */}
              <ToolbarIconButton
                label="Insert link"
                active={linkOpen}
                onClick={() => setLinkOpen((v) => !v)}
              >
                <Link2 className="size-4" />
              </ToolbarIconButton>
              <ToolbarIconButton
                label="Add comment"
                active={activeDrawer === "comments"}
                onClick={() =>
                  setActiveDrawer((d) => (d === "comments" ? "none" : "comments"))
                }
              >
                <MessageSquareText className="size-4" />
              </ToolbarIconButton>
              <ToolbarIconButton
                label="Insert image"
                onClick={() => notify("Image insertion picker (demo)")}
              >
                <ImageIcon className="size-4" />
              </ToolbarIconButton>

              <ToolbarDivider />

              {/* 对齐与列表组 */}
              <ToolbarIconButton
                label="Align left"
                active={activeAlign === "left"}
                onClick={() => handleAlign("left")}
              >
                <AlignLeft className="size-4" />
              </ToolbarIconButton>
              <ToolbarIconButton
                label="Align center"
                active={activeAlign === "center"}
                onClick={() => handleAlign("center")}
              >
                <AlignCenter className="size-4" />
              </ToolbarIconButton>
              <ToolbarIconButton
                label="Align right"
                active={activeAlign === "right"}
                onClick={() => handleAlign("right")}
              >
                <AlignRight className="size-4" />
              </ToolbarIconButton>
              <ToolbarIconButton
                label="Bulleted list"
                active={isBullet}
                onClick={() => toggleFormat("bulletList")}
              >
                <List className="size-4" />
              </ToolbarIconButton>
              <ToolbarIconButton
                label="Numbered list"
                active={isOrdered}
                onClick={() => toggleFormat("orderedList")}
              >
                <ListOrdered className="size-4" />
              </ToolbarIconButton>

              {focusMode && (
                <button
                  type="button"
                  onClick={() => setFocusMode(false)}
                  className="ml-auto rounded-full bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-2xs hover:bg-accent"
                >
                  Exit full screen
                </button>
              )}
            </div>
          </header>

          {/* 可选标尺条（View → Show ruler 开启） */}
          {showRuler && (
            <div className="flex h-5 shrink-0 items-end justify-center border-b border-border bg-muted/25 px-6 text-[10px] text-muted-foreground/70 select-none">
              <div className="shadcnblocks-doc-editor-shell-ruler flex h-full w-full max-w-[780px] items-start justify-between px-12 pt-0.5 tabular-nums">
                {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </div>
            </div>
          )}

          {/* 主工作区：浅灰底 + 可选左侧大纲 + 居中纯白分页纸面画布 */}
          <div className="relative flex min-h-0 flex-1 overflow-hidden bg-muted/40 dark:bg-black/35">
            {/* 可选左侧大纲栏（View → Show outline 开启） */}
            {showOutline && !isMobileMode && (
              <aside className="w-48 shrink-0 border-r border-border/70 bg-background/70 p-3 text-xs">
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Outline
                </div>
                <ul className="space-y-1">
                  {outlineItems.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => notify(`Jumped to "${item.label}"`)}
                        className={cn(
                          "w-full truncate rounded px-2 py-1 text-left transition-colors hover:bg-muted",
                          item.level === 1
                            ? "font-medium text-foreground"
                            : "pl-4 text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </aside>
            )}

            {/* 查找浮条 / 链接浮卡 */}
            {findOpen && (
              <FindReplaceBar
                onClose={() => setFindOpen(false)}
                onNotify={notify}
              />
            )}
            {linkOpen && (
              <LinkInsertPopover
                onClose={() => setLinkOpen(false)}
                onApply={(url) => {
                  if (isEditableMode && editor) {
                    editor.chain().focus().setLink({ href: url }).run();
                  }
                  setLinkOpen(false);
                  notify(`Linked to ${url}`);
                }}
              />
            )}

            {/* 居中白纸画布滚动区 */}
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <div
                className="mx-auto origin-top transition-transform duration-150"
                style={{
                  maxWidth: isMobileMode ? "100%" : "780px",
                  transform: zoom === 100 ? undefined : `scale(${zoom / 100})`,
                }}
              >
                <div
                  className={cn(
                    "min-h-[620px] rounded-md border border-border/80 bg-background shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-card",
                    isMobileMode ? "px-5 py-6" : "px-16 py-12",
                  )}
                >
                  {isEditableMode ? (
                    <div
                      className="shadcnblocks-doc-editor-shell-prose"
                      style={{ fontSize: `${Math.max(12, fontSize + 3)}px` }}
                    >
                      <EditorContent editor={editor} />
                    </div>
                  ) : (
                    <SkeletonDocumentPage
                      align={align}
                      fontSize={fontSize}
                      styleKey={styleKey}
                      formats={skeletonFormats}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* 右侧评论抽屉 */}
            {activeDrawer === "comments" && (
              <CommentsDrawer
                comments={comments}
                onClose={() => setActiveDrawer("none")}
                onAdd={(body) => {
                  setComments((prev) => [
                    {
                      id: `c-${Date.now()}`,
                      author: "Alex Rivera",
                      avatar: "alex",
                      time: "Just now",
                      quote: docTitle,
                      body,
                      resolved: false,
                    },
                    ...prev,
                  ]);
                  notify("Comment posted");
                }}
                onToggleResolve={(id) => {
                  setComments((prev) =>
                    prev.map((c) =>
                      c.id === id ? { ...c, resolved: !c.resolved } : c,
                    ),
                  );
                }}
              />
            )}

            {/* 右侧版本历史抽屉 */}
            {activeDrawer === "history" && (
              <VersionHistoryDrawer
                versions={versions}
                selectedId={selectedVersionId}
                onSelect={setSelectedVersionId}
                onClose={() => setActiveDrawer("none")}
                onRestore={(v) => {
                  setVersions((prev) =>
                    prev.map((item) => ({ ...item, current: item.id === v.id })),
                  );
                  triggerSave();
                  notify(`Restored "${v.label}"`);
                }}
              />
            )}
          </div>

          {/* 框内 Share 弹窗 */}
          {shareOpen && (
            <ShareOverlay
              docTitle={docTitle}
              access={shareAccess}
              onAccessChange={setShareAccess}
              onClose={() => setShareOpen(false)}
              onNotify={notify}
            />
          )}

          {/* 框内 Word Count 卡片 */}
          {wordCountOpen && (
            <WordCountCard
              words={docStats.words}
              chars={docStats.chars}
              paragraphs={docStats.paragraphs}
              onClose={() => setWordCountOpen(false)}
            />
          )}

          {/* 轻提示 Toast（框内底部居中，不干扰全局） */}
          {toastMsg && (
            <div className="pointer-events-none absolute bottom-3 left-1/2 z-40 -translate-x-1/2 rounded-full bg-foreground px-3.5 py-1.5 text-xs font-medium text-background shadow-md animate-in fade-in-0 slide-in-from-bottom-2 duration-150">
              {toastMsg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
