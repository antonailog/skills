import * as React from "react";
import { createPortal } from "react-dom";
import {
  $createParagraphNode,
  $createTextNode,
  $getNearestNodeFromDOMNode,
  $getSelection,
  $isElementNode,
  $isRangeSelection,
  $isTextNode,
  COMMAND_PRIORITY_CRITICAL,
  COMMAND_PRIORITY_LOW,
  FORMAT_ELEMENT_COMMAND,
  FORMAT_TEXT_COMMAND,
  INDENT_CONTENT_COMMAND,
  OUTDENT_CONTENT_COMMAND,
  REDO_COMMAND,
  SELECTION_CHANGE_COMMAND,
  UNDO_COMMAND,
  CAN_REDO_COMMAND,
  CAN_UNDO_COMMAND,
  type ElementFormatType,
  type LexicalEditor,
  type TextNode,
} from "lexical";
import { $createCodeNode, $isCodeNode } from "@lexical/code-core";
import { $generateHtmlFromNodes } from "@lexical/html";
import { $isLinkNode, TOGGLE_LINK_COMMAND } from "@lexical/link";
import {
  $isListNode,
  INSERT_CHECK_LIST_COMMAND,
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
  ListNode,
} from "@lexical/list";
import { $convertToMarkdownString, TRANSFORMERS } from "@lexical/markdown";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { DraggableBlockPlugin_EXPERIMENTAL } from "@lexical/react/LexicalDraggableBlockPlugin";
import { INSERT_HORIZONTAL_RULE_COMMAND } from "@lexical/react/LexicalHorizontalRuleNode";
import {
  LexicalTypeaheadMenuPlugin,
  MenuOption,
  useBasicTypeaheadTriggerMatch,
} from "@lexical/react/LexicalTypeaheadMenuPlugin";
import {
  $createHeadingNode,
  $createQuoteNode,
  $isHeadingNode,
  $isQuoteNode,
} from "@lexical/rich-text";
import {
  $getSelectionStyleValueForProperty,
  $patchStyleText,
  $setBlocksType,
} from "@lexical/selection";
import { INSERT_TABLE_COMMAND } from "@lexical/table";
import { $findMatchingParent, $getNearestNodeOfType, mergeRegister } from "@lexical/utils";
import {
  AlignCenterIcon,
  AlignJustifyIcon,
  AlignLeftIcon,
  AlignRightIcon,
  AtSignIcon,
  BoldIcon,
  CheckSquareIcon,
  Code2Icon,
  CodeIcon,
  DownloadIcon,
  EraserIcon,
  GripVerticalIcon,
  Heading1Icon,
  Heading2Icon,
  Heading3Icon,
  HighlighterIcon,
  IndentDecreaseIcon,
  IndentIncreaseIcon,
  ItalicIcon,
  Link2Icon,
  ListIcon,
  ListOrderedIcon,
  MinusIcon,
  PaletteIcon,
  PilcrowIcon,
  PlusIcon,
  QuoteIcon,
  Redo2Icon,
  StrikethroughIcon,
  SubscriptIcon,
  SuperscriptIcon,
  TableIcon,
  UnderlineIcon,
  Undo2Icon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { Separator } from "@/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip";
import { $createMentionNode } from "./theme-and-nodes";

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

type BlockType =
  | "paragraph"
  | "h1"
  | "h2"
  | "h3"
  | "bullet"
  | "number"
  | "check"
  | "quote"
  | "code";

const BLOCK_TYPE_OPTIONS: {
  value: BlockType;
  label: string;
  icon: React.ReactNode;
}[] = [
  { value: "paragraph", label: "Paragraph", icon: <PilcrowIcon className="size-3.5" /> },
  { value: "h1", label: "Heading 1", icon: <Heading1Icon className="size-3.5" /> },
  { value: "h2", label: "Heading 2", icon: <Heading2Icon className="size-3.5" /> },
  { value: "h3", label: "Heading 3", icon: <Heading3Icon className="size-3.5" /> },
  { value: "bullet", label: "Bulleted List", icon: <ListIcon className="size-3.5" /> },
  { value: "number", label: "Numbered List", icon: <ListOrderedIcon className="size-3.5" /> },
  { value: "check", label: "Check List", icon: <CheckSquareIcon className="size-3.5" /> },
  { value: "quote", label: "Quote", icon: <QuoteIcon className="size-3.5" /> },
  { value: "code", label: "Code Block", icon: <Code2Icon className="size-3.5" /> },
];

const FONT_FAMILIES = [
  { value: "ui-sans-serif, system-ui, sans-serif", label: "Sans" },
  { value: "Georgia, Cambria, serif", label: "Serif" },
  { value: "ui-monospace, SFMono-Regular, Menlo, monospace", label: "Mono" },
];

const TEXT_COLORS = [
  { label: "Default", value: "" },
  { label: "Slate", value: "#475569" },
  { label: "Blue", value: "#2563eb" },
  { label: "Emerald", value: "#059669" },
  { label: "Amber", value: "#d97706" },
  { label: "Rose", value: "#e11d48" },
  { label: "Violet", value: "#7c3aed" },
];

function ToolbarIconBtn({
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
          onMouseDown={(e) => e.preventDefault()}
          onClick={onClick}
          className={cn(
            "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors",
            "hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-40",
            active && "bg-accent text-accent-foreground",
          )}
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="text-xs">
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

/* -------------------------------------------------------------------------- */
/* Top Toolbar Plugin (Editor X style)                                        */
/* -------------------------------------------------------------------------- */

export function EditorToolbarPlugin({
  readOnly,
  onExportOpen,
}: {
  readOnly: boolean;
  onExportOpen: (format: "markdown" | "html" | "json", content: string) => void;
}) {
  const [editor] = useLexicalComposerContext();
  const [canUndo, setCanUndo] = React.useState(false);
  const [canRedo, setCanRedo] = React.useState(false);
  const [blockType, setBlockType] = React.useState<BlockType>("paragraph");
  const [fontSize, setFontSize] = React.useState("14px");
  const [fontFamily, setFontFamily] = React.useState(FONT_FAMILIES[0].value);
  const [textColor, setTextColor] = React.useState("");
  const [formats, setFormats] = React.useState({
    bold: false,
    italic: false,
    underline: false,
    strikethrough: false,
    code: false,
    highlight: false,
    subscript: false,
    superscript: false,
    link: false,
  });
  const [elementFormat, setElementFormat] =
    React.useState<ElementFormatType>("left");

  const updateToolbar = React.useCallback(() => {
    const selection = $getSelection();
    if (!$isRangeSelection(selection)) return;

    const anchorNode = selection.anchor.getNode();
    const element =
      anchorNode.getKey() === "root"
        ? anchorNode
        : ($findMatchingParent(anchorNode, (e) => {
            const parent = e.getParent();
            return parent !== null && parent.getKey() === "root";
          }) ?? anchorNode.getTopLevelElementOrThrow());

    if ($isListNode(element)) {
      const parentList = $getNearestNodeOfType<ListNode>(anchorNode, ListNode);
      const listType = parentList
        ? parentList.getListType()
        : element.getListType();
      setBlockType(listType as BlockType);
    } else if ($isHeadingNode(element)) {
      const tag = element.getTag();
      setBlockType((tag === "h1" || tag === "h2" || tag === "h3" ? tag : "paragraph") as BlockType);
    } else if ($isQuoteNode(element)) {
      setBlockType("quote");
    } else if ($isCodeNode(element)) {
      setBlockType("code");
    } else {
      setBlockType("paragraph");
    }

    const parent = anchorNode.getParent();
    const isLink = $isLinkNode(parent) || $isLinkNode(anchorNode);

    setFormats({
      bold: selection.hasFormat("bold"),
      italic: selection.hasFormat("italic"),
      underline: selection.hasFormat("underline"),
      strikethrough: selection.hasFormat("strikethrough"),
      code: selection.hasFormat("code"),
      highlight: selection.hasFormat("highlight"),
      subscript: selection.hasFormat("subscript"),
      superscript: selection.hasFormat("superscript"),
      link: isLink,
    });

    if ($isElementNode(element)) {
      setElementFormat(element.getFormatType() || "left");
    }

    setFontSize($getSelectionStyleValueForProperty(selection, "font-size", "14px"));
    setFontFamily(
      $getSelectionStyleValueForProperty(
        selection,
        "font-family",
        FONT_FAMILIES[0].value,
      ),
    );
    setTextColor($getSelectionStyleValueForProperty(selection, "color", ""));
  }, []);

  React.useEffect(() => {
    return mergeRegister(
      editor.registerUpdateListener(({ editorState }) => {
        editorState.read(() => updateToolbar());
      }),
      editor.registerCommand(
        SELECTION_CHANGE_COMMAND,
        () => {
          updateToolbar();
          return false;
        },
        COMMAND_PRIORITY_CRITICAL,
      ),
      editor.registerCommand(
        CAN_UNDO_COMMAND,
        (payload) => {
          setCanUndo(payload);
          return false;
        },
        COMMAND_PRIORITY_CRITICAL,
      ),
      editor.registerCommand(
        CAN_REDO_COMMAND,
        (payload) => {
          setCanRedo(payload);
          return false;
        },
        COMMAND_PRIORITY_CRITICAL,
      ),
    );
  }, [editor, updateToolbar]);

  const applyBlockType = (next: BlockType) => {
    if (next === "bullet") {
      editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined);
      return;
    }
    if (next === "number") {
      editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined);
      return;
    }
    if (next === "check") {
      editor.dispatchCommand(INSERT_CHECK_LIST_COMMAND, undefined);
      return;
    }
    editor.update(() => {
      const selection = $getSelection();
      if (!$isRangeSelection(selection)) return;
      if (next === "paragraph") {
        $setBlocksType(selection, () => $createParagraphNode());
      } else if (next === "h1" || next === "h2" || next === "h3") {
        $setBlocksType(selection, () => $createHeadingNode(next));
      } else if (next === "quote") {
        $setBlocksType(selection, () => $createQuoteNode());
      } else if (next === "code") {
        $setBlocksType(selection, () => $createCodeNode("typescript"));
      }
    });
  };

  const applyStyle = (styles: Record<string, string>) => {
    editor.update(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection)) {
        $patchStyleText(selection, styles);
      }
    });
  };

  const stepFontSize = (delta: number) => {
    const current = Number.parseInt(fontSize, 10) || 14;
    const next = Math.max(11, Math.min(28, current + delta));
    applyStyle({ "font-size": `${next}px` });
  };

  const clearFormatting = () => {
    editor.update(() => {
      const selection = $getSelection();
      if (!$isRangeSelection(selection)) return;
      selection.getNodes().forEach((node) => {
        if ($isTextNode(node)) {
          node.setFormat(0);
          node.setStyle("");
        }
      });
    });
  };

  const handleExport = (format: "markdown" | "html" | "json") => {
    if (format === "markdown") {
      const md = editor.read(() => $convertToMarkdownString(TRANSFORMERS));
      onExportOpen("markdown", md);
    } else if (format === "html") {
      const html = editor.read(() => $generateHtmlFromNodes(editor));
      onExportOpen("html", html);
    } else {
      const json = JSON.stringify(editor.getEditorState().toJSON(), null, 2);
      onExportOpen("json", json);
    }
  };

  const toggleLink = () => {
    editor.dispatchCommand(
      TOGGLE_LINK_COMMAND,
      formats.link ? null : "https://shadcn-editor.vercel.app/",
    );
  };

  return (
    <div
      data-slot="toolbar"
      role="toolbar"
      aria-label="Editor formatting toolbar"
      className="flex shrink-0 flex-wrap items-center gap-1 border-b bg-muted/30 px-2.5 py-1.5"
    >
      {/* History */}
      <ToolbarIconBtn
        label="Undo"
        disabled={readOnly || !canUndo}
        onClick={() => editor.dispatchCommand(UNDO_COMMAND, undefined)}
      >
        <Undo2Icon className="size-3.5" />
      </ToolbarIconBtn>
      <ToolbarIconBtn
        label="Redo"
        disabled={readOnly || !canRedo}
        onClick={() => editor.dispatchCommand(REDO_COMMAND, undefined)}
      >
        <Redo2Icon className="size-3.5" />
      </ToolbarIconBtn>

      <Separator orientation="vertical" className="mx-0.5 h-5" />

      {/* Block type */}
      <Select
        value={blockType}
        onValueChange={(v) => applyBlockType(v as BlockType)}
        disabled={readOnly}
      >
        <SelectTrigger className="h-7 w-[124px] gap-1 px-2 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {BLOCK_TYPE_OPTIONS.map((opt) => (
            <SelectItem key={opt.value} value={opt.value} className="text-xs">
              <span className="flex items-center gap-2">
                {opt.icon}
                {opt.label}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Font family */}
      <Select
        value={fontFamily}
        onValueChange={(v) => applyStyle({ "font-family": v })}
        disabled={readOnly}
      >
        <SelectTrigger className="h-7 w-[78px] px-2 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {FONT_FAMILIES.map((f) => (
            <SelectItem key={f.value} value={f.value} className="text-xs">
              {f.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Font size stepper */}
      <div className="flex items-center rounded-md border bg-background">
        <button
          type="button"
          disabled={readOnly}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => stepFontSize(-1)}
          aria-label="Decrease font size"
          className="flex size-6 cursor-pointer items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
        >
          <MinusIcon className="size-3" />
        </button>
        <span className="min-w-[2.2rem] text-center font-mono text-[11px] tabular-nums text-foreground">
          {Number.parseInt(fontSize, 10) || 14}
        </span>
        <button
          type="button"
          disabled={readOnly}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => stepFontSize(1)}
          aria-label="Increase font size"
          className="flex size-6 cursor-pointer items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
        >
          <PlusIcon className="size-3" />
        </button>
      </div>

      <Separator orientation="vertical" className="mx-0.5 h-5" />

      {/* Inline text formats */}
      <ToolbarIconBtn
        label="Bold"
        active={formats.bold}
        disabled={readOnly}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "bold")}
      >
        <BoldIcon className="size-3.5" />
      </ToolbarIconBtn>
      <ToolbarIconBtn
        label="Italic"
        active={formats.italic}
        disabled={readOnly}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "italic")}
      >
        <ItalicIcon className="size-3.5" />
      </ToolbarIconBtn>
      <ToolbarIconBtn
        label="Underline"
        active={formats.underline}
        disabled={readOnly}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "underline")}
      >
        <UnderlineIcon className="size-3.5" />
      </ToolbarIconBtn>
      <ToolbarIconBtn
        label="Strikethrough"
        active={formats.strikethrough}
        disabled={readOnly}
        onClick={() =>
          editor.dispatchCommand(FORMAT_TEXT_COMMAND, "strikethrough")
        }
      >
        <StrikethroughIcon className="size-3.5" />
      </ToolbarIconBtn>
      <ToolbarIconBtn
        label="Inline Code"
        active={formats.code}
        disabled={readOnly}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "code")}
      >
        <CodeIcon className="size-3.5" />
      </ToolbarIconBtn>
      <ToolbarIconBtn
        label="Highlight"
        active={formats.highlight}
        disabled={readOnly}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "highlight")}
      >
        <HighlighterIcon className="size-3.5" />
      </ToolbarIconBtn>
      <ToolbarIconBtn
        label="Subscript"
        active={formats.subscript}
        disabled={readOnly}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "subscript")}
      >
        <SubscriptIcon className="size-3.5" />
      </ToolbarIconBtn>
      <ToolbarIconBtn
        label="Superscript"
        active={formats.superscript}
        disabled={readOnly}
        onClick={() =>
          editor.dispatchCommand(FORMAT_TEXT_COMMAND, "superscript")
        }
      >
        <SuperscriptIcon className="size-3.5" />
      </ToolbarIconBtn>
      <ToolbarIconBtn
        label="Toggle Link"
        active={formats.link}
        disabled={readOnly}
        onClick={toggleLink}
      >
        <Link2Icon className="size-3.5" />
      </ToolbarIconBtn>

      {/* Text color popover */}
      <Popover modal={false}>
        <PopoverTrigger asChild>
          <button
            type="button"
            disabled={readOnly}
            aria-label="Text color"
            onMouseDown={(e) => e.preventDefault()}
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:opacity-40"
          >
            <PaletteIcon
              className="size-3.5"
              style={textColor ? { color: textColor } : undefined}
            />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-2" align="start">
          <div className="flex items-center gap-1.5">
            {TEXT_COLORS.map((c) => (
              <button
                key={c.label}
                type="button"
                title={c.label}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => applyStyle({ color: c.value })}
                className={cn(
                  "size-5 cursor-pointer rounded-full border transition-transform hover:scale-110",
                  textColor === c.value && "ring-2 ring-primary ring-offset-1",
                )}
                style={{ backgroundColor: c.value || "var(--foreground)" }}
              />
            ))}
          </div>
        </PopoverContent>
      </Popover>

      <ToolbarIconBtn
        label="Clear formatting"
        disabled={readOnly}
        onClick={clearFormatting}
      >
        <EraserIcon className="size-3.5" />
      </ToolbarIconBtn>

      <Separator orientation="vertical" className="mx-0.5 h-5" />

      {/* Alignment & indent */}
      <ToolbarIconBtn
        label="Align left"
        active={elementFormat === "left"}
        disabled={readOnly}
        onClick={() => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, "left")}
      >
        <AlignLeftIcon className="size-3.5" />
      </ToolbarIconBtn>
      <ToolbarIconBtn
        label="Align center"
        active={elementFormat === "center"}
        disabled={readOnly}
        onClick={() => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, "center")}
      >
        <AlignCenterIcon className="size-3.5" />
      </ToolbarIconBtn>
      <ToolbarIconBtn
        label="Align right"
        active={elementFormat === "right"}
        disabled={readOnly}
        onClick={() => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, "right")}
      >
        <AlignRightIcon className="size-3.5" />
      </ToolbarIconBtn>
      <ToolbarIconBtn
        label="Justify"
        active={elementFormat === "justify"}
        disabled={readOnly}
        onClick={() =>
          editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, "justify")
        }
      >
        <AlignJustifyIcon className="size-3.5" />
      </ToolbarIconBtn>
      <ToolbarIconBtn
        label="Outdent"
        disabled={readOnly}
        onClick={() => editor.dispatchCommand(OUTDENT_CONTENT_COMMAND, undefined)}
      >
        <IndentDecreaseIcon className="size-3.5" />
      </ToolbarIconBtn>
      <ToolbarIconBtn
        label="Indent"
        disabled={readOnly}
        onClick={() => editor.dispatchCommand(INDENT_CONTENT_COMMAND, undefined)}
      >
        <IndentIncreaseIcon className="size-3.5" />
      </ToolbarIconBtn>

      <Separator orientation="vertical" className="mx-0.5 h-5" />

      {/* Insert block menu */}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={readOnly}
            className="h-7 gap-1 px-2 text-xs"
          >
            <PlusIcon className="size-3.5" />
            Insert
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-44">
          <DropdownMenuItem
            onClick={() =>
              editor.dispatchCommand(INSERT_TABLE_COMMAND, {
                rows: "3",
                columns: "3",
                includeHeaders: true,
              })
            }
          >
            <TableIcon className="mr-2 size-3.5" />
            Table (3×3)
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              editor.dispatchCommand(INSERT_HORIZONTAL_RULE_COMMAND, undefined)
            }
          >
            <MinusIcon className="mr-2 size-3.5" />
            Horizontal Rule
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => applyBlockType("code")}>
            <Code2Icon className="mr-2 size-3.5" />
            Code Block
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              editor.update(() => {
                const selection = $getSelection();
                if ($isRangeSelection(selection)) {
                  selection.insertNodes([
                    $createMentionNode("Alex Morgan"),
                    $createTextNode(" "),
                  ]);
                }
              });
            }}
          >
            <AtSignIcon className="mr-2 size-3.5" />
            Mention (@Alex)
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Export dropdown */}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="ms-auto h-7 gap-1 px-2 text-xs text-muted-foreground"
          >
            <DownloadIcon className="size-3.5" />
            Export
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem onClick={() => handleExport("markdown")}>
            View / Copy Markdown
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleExport("html")}>
            View / Copy HTML
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleExport("json")}>
            View / Copy Lexical JSON
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Floating Text Format Toolbar Plugin                                        */
/* -------------------------------------------------------------------------- */

export function FloatingFormatToolbarPlugin({
  anchorElem,
  readOnly,
}: {
  anchorElem: HTMLElement | null;
  readOnly: boolean;
}) {
  const [editor] = useLexicalComposerContext();
  const [coords, setCoords] = React.useState<{ x: number; y: number } | null>(
    null,
  );
  const [state, setState] = React.useState({
    bold: false,
    italic: false,
    underline: false,
    strikethrough: false,
    code: false,
    highlight: false,
    link: false,
  });

  const refresh = React.useCallback(() => {
    if (readOnly || !anchorElem) {
      setCoords(null);
      return;
    }
    const selection = $getSelection();
    const nativeSel = window.getSelection();
    if (
      !$isRangeSelection(selection) ||
      selection.isCollapsed() ||
      !nativeSel ||
      nativeSel.rangeCount === 0 ||
      !selection.getTextContent().trim()
    ) {
      setCoords(null);
      return;
    }
    const range = nativeSel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    const anchorRect = anchorElem.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      setCoords(null);
      return;
    }
    const x = Math.max(
      120,
      Math.min(anchorRect.width - 120, rect.left - anchorRect.left + rect.width / 2),
    );
    const y = Math.max(12, rect.top - anchorRect.top + anchorElem.scrollTop - 44);
    const anchorNode = selection.anchor.getNode();
    const parent = anchorNode.getParent();
    setState({
      bold: selection.hasFormat("bold"),
      italic: selection.hasFormat("italic"),
      underline: selection.hasFormat("underline"),
      strikethrough: selection.hasFormat("strikethrough"),
      code: selection.hasFormat("code"),
      highlight: selection.hasFormat("highlight"),
      link: $isLinkNode(parent) || $isLinkNode(anchorNode),
    });
    setCoords({ x, y });
  }, [anchorElem, readOnly]);

  React.useEffect(() => {
    return mergeRegister(
      editor.registerUpdateListener(({ editorState }) => {
        editorState.read(() => refresh());
      }),
      editor.registerCommand(
        SELECTION_CHANGE_COMMAND,
        () => {
          refresh();
          return false;
        },
        COMMAND_PRIORITY_LOW,
      ),
    );
  }, [editor, refresh]);

  if (!anchorElem || !coords || readOnly) return null;

  return createPortal(
    <div
      data-slot="floating-toolbar"
      role="toolbar"
      aria-label="Selection formatting"
      style={{
        left: coords.x,
        top: coords.y,
        transform: "translateX(-50%)",
      }}
      className="absolute z-30 flex items-center gap-0.5 rounded-lg border bg-popover p-1 text-popover-foreground shadow-md"
    >
      <ToolbarIconBtn
        label="Bold"
        active={state.bold}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "bold")}
      >
        <BoldIcon className="size-3.5" />
      </ToolbarIconBtn>
      <ToolbarIconBtn
        label="Italic"
        active={state.italic}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "italic")}
      >
        <ItalicIcon className="size-3.5" />
      </ToolbarIconBtn>
      <ToolbarIconBtn
        label="Underline"
        active={state.underline}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "underline")}
      >
        <UnderlineIcon className="size-3.5" />
      </ToolbarIconBtn>
      <ToolbarIconBtn
        label="Strikethrough"
        active={state.strikethrough}
        onClick={() =>
          editor.dispatchCommand(FORMAT_TEXT_COMMAND, "strikethrough")
        }
      >
        <StrikethroughIcon className="size-3.5" />
      </ToolbarIconBtn>
      <ToolbarIconBtn
        label="Inline Code"
        active={state.code}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "code")}
      >
        <CodeIcon className="size-3.5" />
      </ToolbarIconBtn>
      <ToolbarIconBtn
        label="Highlight"
        active={state.highlight}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "highlight")}
      >
        <HighlighterIcon className="size-3.5" />
      </ToolbarIconBtn>
      <ToolbarIconBtn
        label="Link"
        active={state.link}
        onClick={() =>
          editor.dispatchCommand(
            TOGGLE_LINK_COMMAND,
            state.link ? null : "https://shadcn-editor.vercel.app/",
          )
        }
      >
        <Link2Icon className="size-3.5" />
      </ToolbarIconBtn>
    </div>,
    anchorElem,
  );
}

/* -------------------------------------------------------------------------- */
/* Draggable Block Handle Plugin                                              */
/* -------------------------------------------------------------------------- */

const DRAGGABLE_MENU_CLASS = "sel-draggable-menu";

export function DraggableBlockHandlePlugin({
  anchorElem,
}: {
  anchorElem: HTMLElement | null;
}) {
  const [editor] = useLexicalComposerContext();
  const menuRef = React.useRef<HTMLDivElement>(null);
  const targetLineRef = React.useRef<HTMLDivElement>(null);
  const [draggableElement, setDraggableElement] =
    React.useState<HTMLElement | null>(null);

  if (!anchorElem) return null;

  const insertSlashBlock = () => {
    if (!draggableElement) return;
    editor.update(() => {
      const node = $getNearestNodeFromDOMNode(draggableElement);
      if (!node) return;
      const paragraph = $createParagraphNode();
      const textNode = $createTextNode("/");
      paragraph.append(textNode);
      node.insertAfter(paragraph);
      textNode.selectEnd();
    });
    editor.focus();
  };

  return (
    <DraggableBlockPlugin_EXPERIMENTAL
      anchorElem={anchorElem}
      menuRef={menuRef}
      targetLineRef={targetLineRef}
      menuComponent={
        <div ref={menuRef} className={DRAGGABLE_MENU_CLASS}>
          <button
            type="button"
            title="Insert block below (/)"
            onClick={insertSlashBlock}
            className="flex size-5 cursor-pointer items-center justify-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <PlusIcon className="size-3.5" />
          </button>
          <div
            title="Drag to reorder block"
            className="flex size-5 cursor-grab items-center justify-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground active:cursor-grabbing"
          >
            <GripVerticalIcon className="size-3.5" />
          </div>
        </div>
      }
      targetLineComponent={
        <div ref={targetLineRef} className="sel-draggable-target-line" />
      }
      isOnMenu={(element) => !!element.closest(`.${DRAGGABLE_MENU_CLASS}`)}
      onElementChanged={setDraggableElement}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* Slash Component Picker Plugin (`/`)                                        */
/* -------------------------------------------------------------------------- */

class SlashPickerOption extends MenuOption {
  title: string;
  description: string;
  iconEl: React.ReactNode;
  keywords: string[];
  onSelect: (editor: LexicalEditor) => void;

  constructor(
    title: string,
    description: string,
    iconEl: React.ReactNode,
    keywords: string[],
    onSelect: (editor: LexicalEditor) => void,
  ) {
    super(title);
    this.title = title;
    this.description = description;
    this.iconEl = iconEl;
    this.keywords = keywords;
    this.onSelect = onSelect;
  }
}

function getSlashOptions(): SlashPickerOption[] {
  return [
    new SlashPickerOption(
      "Paragraph",
      "Plain body text",
      <PilcrowIcon className="size-4" />,
      ["text", "p"],
      (editor) =>
        editor.update(() => {
          const sel = $getSelection();
          if ($isRangeSelection(sel))
            $setBlocksType(sel, () => $createParagraphNode());
        }),
    ),
    new SlashPickerOption(
      "Heading 1",
      "Large section title",
      <Heading1Icon className="size-4" />,
      ["h1", "title"],
      (editor) =>
        editor.update(() => {
          const sel = $getSelection();
          if ($isRangeSelection(sel))
            $setBlocksType(sel, () => $createHeadingNode("h1"));
        }),
    ),
    new SlashPickerOption(
      "Heading 2",
      "Medium section heading",
      <Heading2Icon className="size-4" />,
      ["h2", "subtitle"],
      (editor) =>
        editor.update(() => {
          const sel = $getSelection();
          if ($isRangeSelection(sel))
            $setBlocksType(sel, () => $createHeadingNode("h2"));
        }),
    ),
    new SlashPickerOption(
      "Heading 3",
      "Small section heading",
      <Heading3Icon className="size-4" />,
      ["h3"],
      (editor) =>
        editor.update(() => {
          const sel = $getSelection();
          if ($isRangeSelection(sel))
            $setBlocksType(sel, () => $createHeadingNode("h3"));
        }),
    ),
    new SlashPickerOption(
      "Bulleted List",
      "Unordered bullet points",
      <ListIcon className="size-4" />,
      ["ul", "list"],
      (editor) => editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined),
    ),
    new SlashPickerOption(
      "Numbered List",
      "Ordered list with numbers",
      <ListOrderedIcon className="size-4" />,
      ["ol", "numbered"],
      (editor) => editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined),
    ),
    new SlashPickerOption(
      "Check List",
      "Interactive task items",
      <CheckSquareIcon className="size-4" />,
      ["todo", "task"],
      (editor) => editor.dispatchCommand(INSERT_CHECK_LIST_COMMAND, undefined),
    ),
    new SlashPickerOption(
      "Quote",
      "Callout blockquote",
      <QuoteIcon className="size-4" />,
      ["blockquote"],
      (editor) =>
        editor.update(() => {
          const sel = $getSelection();
          if ($isRangeSelection(sel))
            $setBlocksType(sel, () => $createQuoteNode());
        }),
    ),
    new SlashPickerOption(
      "Code Block",
      "Monospace code snippet",
      <Code2Icon className="size-4" />,
      ["code", "pre"],
      (editor) =>
        editor.update(() => {
          const sel = $getSelection();
          if ($isRangeSelection(sel))
            $setBlocksType(sel, () => $createCodeNode("typescript"));
        }),
    ),
    new SlashPickerOption(
      "Table (3×3)",
      "Insert structured grid",
      <TableIcon className="size-4" />,
      ["table", "grid"],
      (editor) =>
        editor.dispatchCommand(INSERT_TABLE_COMMAND, {
          rows: "3",
          columns: "3",
          includeHeaders: true,
        }),
    ),
    new SlashPickerOption(
      "Divider",
      "Horizontal rule separator",
      <MinusIcon className="size-4" />,
      ["hr", "rule", "line"],
      (editor) =>
        editor.dispatchCommand(INSERT_HORIZONTAL_RULE_COMMAND, undefined),
    ),
  ];
}

export function ComponentPickerSlashPlugin({
  portalElem,
}: {
  portalElem: HTMLElement | null;
}) {
  const [editor] = useLexicalComposerContext();
  const [queryString, setQueryString] = React.useState<string | null>(null);

  const checkForTriggerMatch = useBasicTypeaheadTriggerMatch("/", {
    minLength: 0,
  });

  const options = React.useMemo(() => {
    const base = getSlashOptions();
    if (!queryString) return base;
    const q = queryString.toLowerCase();
    return base.filter(
      (opt) =>
        opt.title.toLowerCase().includes(q) ||
        opt.keywords.some((k) => k.includes(q)),
    );
  }, [queryString]);

  const onSelectOption = React.useCallback(
    (
      selectedOption: SlashPickerOption,
      nodeToRemove: TextNode | null,
      closeMenu: () => void,
    ) => {
      editor.update(() => {
        nodeToRemove?.remove();
        selectedOption.onSelect(editor);
        closeMenu();
      });
    },
    [editor],
  );

  return (
    <LexicalTypeaheadMenuPlugin<SlashPickerOption>
      onQueryChange={setQueryString}
      onSelectOption={onSelectOption}
      triggerFn={checkForTriggerMatch}
      options={options}
      menuRenderFn={(
        anchorElementRef,
        { selectedIndex, selectOptionAndCleanUp, setHighlightedIndex },
      ) => {
        if (!portalElem || !anchorElementRef.current || options.length === 0) {
          return null;
        }
        const anchorRect = anchorElementRef.current.getBoundingClientRect();
        const portalRect = portalElem.getBoundingClientRect();
        const left = Math.max(
          12,
          Math.min(portalRect.width - 260, anchorRect.left - portalRect.left),
        );
        const menuHeight = 244;
        const spaceBelow = portalRect.bottom - anchorRect.bottom - 38;
        const top =
          spaceBelow >= menuHeight
            ? anchorRect.bottom - portalRect.top + 6
            : Math.max(48, anchorRect.top - portalRect.top - menuHeight - 6);

        return createPortal(
          <div
            data-slot="slash-menu"
            className="absolute z-40 w-60 overflow-hidden rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg"
            style={{ left, top }}
          >
            <div className="px-2 py-1 text-[11px] font-medium text-muted-foreground">
              Insert block
            </div>
            <div className="max-h-52 overflow-y-auto">
              {options.map((option, i) => (
                <button
                  key={option.key}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setHighlightedIndex(i)}
                  onClick={() => selectOptionAndCleanUp(option)}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-xs transition-colors",
                    selectedIndex === i
                      ? "bg-accent text-accent-foreground"
                      : "hover:bg-accent/60",
                  )}
                >
                  <span className="text-muted-foreground">{option.iconEl}</span>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-foreground">
                      {option.title}
                    </div>
                    <div className="truncate text-[11px] text-muted-foreground">
                      {option.description}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>,
          portalElem,
        );
      }}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* @Mention Typeahead Plugin                                                  */
/* -------------------------------------------------------------------------- */

const MENTION_PEOPLE = [
  { name: "Alex Morgan", role: "Design Systems" },
  { name: "Sam Rivera", role: "Core Editor" },
  { name: "Lin Chen", role: "Product Lead" },
  { name: "Maya Patel", role: "Frontend Eng" },
  { name: "Jordan Lee", role: "QA & Docs" },
];

class MentionOption extends MenuOption {
  name: string;
  role: string;

  constructor(name: string, role: string) {
    super(name);
    this.name = name;
    this.role = role;
  }
}

export function MentionTypeaheadPlugin({
  portalElem,
}: {
  portalElem: HTMLElement | null;
}) {
  const [editor] = useLexicalComposerContext();
  const [queryString, setQueryString] = React.useState<string | null>(null);

  const checkForTriggerMatch = useBasicTypeaheadTriggerMatch("@", {
    minLength: 0,
  });

  const options = React.useMemo(() => {
    const q = (queryString ?? "").toLowerCase();
    return MENTION_PEOPLE.filter(
      (p) =>
        p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q),
    ).map((p) => new MentionOption(p.name, p.role));
  }, [queryString]);

  const onSelectOption = React.useCallback(
    (
      selectedOption: MentionOption,
      nodeToReplace: TextNode | null,
      closeMenu: () => void,
    ) => {
      editor.update(() => {
        const mentionNode = $createMentionNode(selectedOption.name);
        if (nodeToReplace) {
          nodeToReplace.replace(mentionNode);
        }
        const space = $createTextNode(" ");
        mentionNode.insertAfter(space);
        space.selectEnd();
        closeMenu();
      });
    },
    [editor],
  );

  return (
    <LexicalTypeaheadMenuPlugin<MentionOption>
      onQueryChange={setQueryString}
      onSelectOption={onSelectOption}
      triggerFn={checkForTriggerMatch}
      options={options}
      menuRenderFn={(
        anchorElementRef,
        { selectedIndex, selectOptionAndCleanUp, setHighlightedIndex },
      ) => {
        if (!portalElem || !anchorElementRef.current || options.length === 0) {
          return null;
        }
        const anchorRect = anchorElementRef.current.getBoundingClientRect();
        const portalRect = portalElem.getBoundingClientRect();
        const left = Math.max(
          12,
          Math.min(portalRect.width - 230, anchorRect.left - portalRect.left),
        );
        const menuHeight = 196;
        const spaceBelow = portalRect.bottom - anchorRect.bottom - 38;
        const top =
          spaceBelow >= menuHeight
            ? anchorRect.bottom - portalRect.top + 6
            : Math.max(48, anchorRect.top - portalRect.top - menuHeight - 6);

        return createPortal(
          <div
            data-slot="mention-menu"
            className="absolute z-40 w-56 overflow-hidden rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg"
            style={{ left, top }}
          >
            <div className="px-2 py-1 text-[11px] font-medium text-muted-foreground">
              Mention teammate
            </div>
            {options.map((opt, i) => (
              <button
                key={opt.key}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setHighlightedIndex(i)}
                onClick={() => selectOptionAndCleanUp(opt)}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-left text-xs transition-colors",
                  selectedIndex === i
                    ? "bg-accent text-accent-foreground"
                    : "hover:bg-accent/60",
                )}
              >
                <span className="font-medium text-foreground">@{opt.name}</span>
                <span className="text-[11px] text-muted-foreground">
                  {opt.role}
                </span>
              </button>
            ))}
          </div>,
          portalElem,
        );
      }}
    />
  );
}
