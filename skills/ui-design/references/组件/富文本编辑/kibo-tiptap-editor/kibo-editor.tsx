// 移植自 shadcnblocks/kibo editor (MIT)
// 保留完整组合式原语，适配 @/ui/*、容器内相对定位表格菜单与非自动聚焦策略。

import type { Editor, Range } from "@tiptap/core";
import { mergeAttributes, Node } from "@tiptap/core";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import {
  Table,
  TableCell,
  TableHeader,
  TableRow,
} from "@tiptap/extension-table";
import { TextStyleKit } from "@tiptap/extension-text-style";
import Typography from "@tiptap/extension-typography";
import { CharacterCount, Placeholder } from "@tiptap/extensions";
import type { DOMOutputSpec, Node as ProseMirrorNode } from "@tiptap/pm/model";
import { PluginKey } from "@tiptap/pm/state";
import {
  ReactRenderer,
  EditorProvider as TiptapEditorProvider,
  type EditorProviderProps as TiptapEditorProviderProps,
  useCurrentEditor,
} from "@tiptap/react";
import {
  BubbleMenu,
  type BubbleMenuProps,
  FloatingMenu,
  type FloatingMenuProps,
} from "@tiptap/react/menus";
import StarterKit from "@tiptap/starter-kit";
import Suggestion, { type SuggestionOptions } from "@tiptap/suggestion";
import Fuse from "fuse.js";
import { common, createLowlight } from "lowlight";
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  BoldIcon,
  BoltIcon,
  CheckIcon,
  CheckSquareIcon,
  ChevronDownIcon,
  CodeIcon,
  ColumnsIcon,
  EllipsisIcon,
  EllipsisVerticalIcon,
  ExternalLinkIcon,
  Heading1Icon,
  Heading2Icon,
  Heading3Icon,
  ItalicIcon,
  ListIcon,
  ListOrderedIcon,
  type LucideIcon,
  type LucideProps,
  RemoveFormattingIcon,
  RowsIcon,
  StrikethroughIcon,
  SubscriptIcon,
  SuperscriptIcon,
  TableCellsMergeIcon,
  TableColumnsSplitIcon,
  TableIcon,
  TextIcon,
  TextQuoteIcon,
  TrashIcon,
  UnderlineIcon,
} from "lucide-react";
import type { FormEventHandler, HTMLAttributes, ReactNode } from "react";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import tippy, { type Instance as TippyInstance } from "tippy.js";

import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import {
  Command,
  CommandEmpty,
  CommandItem,
  CommandList,
} from "@/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/ui/popover";
import { Separator } from "@/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/ui/tooltip";

export type { Editor, JSONContent } from "@tiptap/react";

const KiboScrollContainerContext =
  createContext<React.RefObject<HTMLDivElement | null> | null>(null);

type SlashNodeAttrs = {
  id: string | null;
  label?: string | null;
};

type SlashOptions<
  SlashOptionSuggestionItem = unknown,
  Attrs = SlashNodeAttrs,
> = {
  HTMLAttributes: Record<string, unknown>;
  renderText: (props: {
    options: SlashOptions<SlashOptionSuggestionItem, Attrs>;
    node: ProseMirrorNode;
  }) => string;
  renderHTML: (props: {
    options: SlashOptions<SlashOptionSuggestionItem, Attrs>;
    node: ProseMirrorNode;
  }) => DOMOutputSpec;
  deleteTriggerWithBackspace: boolean;
  suggestion: Omit<
    SuggestionOptions<SlashOptionSuggestionItem, Attrs>,
    "editor"
  >;
};

const SlashPluginKey = new PluginKey("kibo-slash");

export type SuggestionItem = {
  title: string;
  description: string;
  icon: LucideIcon;
  searchTerms: string[];
  command: (props: { editor: Editor; range: Range }) => void;
};

export const defaultSlashSuggestions: SuggestionOptions<SuggestionItem>["items"] =
  () => [
    {
      title: "Text",
      description: "Just start typing with plain text.",
      searchTerms: ["p", "paragraph"],
      icon: TextIcon,
      command: ({ editor, range }) => {
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .toggleNode("paragraph", "paragraph")
          .run();
      },
    },
    {
      title: "To-do List",
      description: "Track tasks with a to-do list.",
      searchTerms: ["todo", "task", "list", "check", "checkbox"],
      icon: CheckSquareIcon,
      command: ({ editor, range }) => {
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .toggleList("taskList", "taskItem")
          .run();
      },
    },
    {
      title: "Heading 1",
      description: "Big section heading.",
      searchTerms: ["title", "big", "large", "h1"],
      icon: Heading1Icon,
      command: ({ editor, range }) => {
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .setNode("heading", { level: 1 })
          .run();
      },
    },
    {
      title: "Heading 2",
      description: "Medium section heading.",
      searchTerms: ["subtitle", "medium", "h2"],
      icon: Heading2Icon,
      command: ({ editor, range }) => {
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .setNode("heading", { level: 2 })
          .run();
      },
    },
    {
      title: "Heading 3",
      description: "Small section heading.",
      searchTerms: ["subtitle", "small", "h3"],
      icon: Heading3Icon,
      command: ({ editor, range }) => {
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .setNode("heading", { level: 3 })
          .run();
      },
    },
    {
      title: "Bullet List",
      description: "Create a simple bullet list.",
      searchTerms: ["unordered", "point"],
      icon: ListIcon,
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).toggleBulletList().run();
      },
    },
    {
      title: "Numbered List",
      description: "Create a list with numbering.",
      searchTerms: ["ordered"],
      icon: ListOrderedIcon,
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).toggleOrderedList().run();
      },
    },
    {
      title: "Quote",
      description: "Capture a quote.",
      searchTerms: ["blockquote"],
      icon: TextQuoteIcon,
      command: ({ editor, range }) =>
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .toggleNode("paragraph", "paragraph")
          .toggleBlockquote()
          .run(),
    },
    {
      title: "Code",
      description: "Capture a code snippet.",
      searchTerms: ["codeblock"],
      icon: CodeIcon,
      command: ({ editor, range }) =>
        editor.chain().focus().deleteRange(range).toggleCodeBlock().run(),
    },
    {
      title: "Table",
      description: "Add a table view to organize data.",
      searchTerms: ["table"],
      icon: TableIcon,
      command: ({ editor, range }) =>
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
          .run(),
    },
  ];

const Slash = Node.create<SlashOptions>({
  name: "slash",
  priority: 101,
  addOptions() {
    return {
      HTMLAttributes: {},
      renderText({ options, node }) {
        return `${options.suggestion.char}${node.attrs.label ?? node.attrs.id}`;
      },
      deleteTriggerWithBackspace: false,
      renderHTML({ options, node }) {
        return [
          "span",
          mergeAttributes(this.HTMLAttributes, options.HTMLAttributes),
          `${options.suggestion.char}${node.attrs.label ?? node.attrs.id}`,
        ];
      },
      suggestion: {
        char: "/",
        pluginKey: SlashPluginKey,
        command: ({ editor, range, props }) => {
          const nodeAfter = editor.view.state.selection.$to.nodeAfter;
          const overrideSpace = nodeAfter?.text?.startsWith(" ");
          if (overrideSpace) {
            range.to += 1;
          }
          editor
            .chain()
            .focus()
            .insertContentAt(range, [
              { type: this.name, attrs: props },
              { type: "text", text: " " },
            ])
            .run();
          editor.view.dom.ownerDocument.defaultView
            ?.getSelection()
            ?.collapseToEnd();
        },
        allow: ({ state, range }) => {
          const $from = state.doc.resolve(range.from);
          const type = state.schema.nodes[this.name];
          return !!$from.parent.type.contentMatch.matchType(type);
        },
      },
    };
  },
  group: "inline",
  inline: true,
  selectable: false,
  atom: true,
  addAttributes() {
    return {
      id: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-id"),
        renderHTML: (attributes) =>
          attributes.id ? { "data-id": attributes.id } : {},
      },
      label: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-label"),
        renderHTML: (attributes) =>
          attributes.label ? { "data-label": attributes.label } : {},
      },
    };
  },
  parseHTML() {
    return [{ tag: `span[data-type="${this.name}"]` }];
  },
  renderHTML({ node, HTMLAttributes }) {
    const mergedOptions = { ...this.options };
    mergedOptions.HTMLAttributes = mergeAttributes(
      { "data-type": this.name },
      this.options.HTMLAttributes,
      HTMLAttributes,
    );
    const html = this.options.renderHTML({ options: mergedOptions, node });
    if (typeof html === "string") {
      return [
        "span",
        mergeAttributes(
          { "data-type": this.name },
          this.options.HTMLAttributes,
          HTMLAttributes,
        ),
        html,
      ];
    }
    return html;
  },
  renderText({ node }) {
    return this.options.renderText({ options: this.options, node });
  },
  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        ...this.options.suggestion,
      }),
    ];
  },
});

const lowlight = createLowlight(common);

type EditorSlashMenuProps = {
  items: SuggestionItem[];
  command: (item: SuggestionItem) => void;
  editor: Editor;
  range: Range;
};

const EditorSlashMenu = ({ items, editor, range }: EditorSlashMenuProps) => (
  <Command
    className="w-72 rounded-md border bg-popover shadow-md"
    id="kibo-slash-command"
    onKeyDown={(e) => {
      e.stopPropagation();
    }}
  >
    <CommandEmpty className="flex w-full items-center justify-center p-4 text-muted-foreground text-sm">
      <p>No results</p>
    </CommandEmpty>
    <CommandList className="max-h-72">
      {items.map((item) => (
        <CommandItem
          className="flex cursor-pointer items-center gap-3 pr-3"
          key={item.title}
          onSelect={() => item.command({ editor, range })}
        >
          <div className="flex size-8 shrink-0 items-center justify-center rounded border bg-secondary">
            <item.icon className="text-muted-foreground" size={15} />
          </div>
          <div className="flex flex-col">
            <span className="font-medium text-sm">{item.title}</span>
            <span className="text-muted-foreground text-xs">
              {item.description}
            </span>
          </div>
        </CommandItem>
      ))}
    </CommandList>
  </Command>
);

const handleCommandNavigation = (event: KeyboardEvent) => {
  if (["ArrowUp", "ArrowDown", "Enter"].includes(event.key)) {
    const slashCommand = document.querySelector("#kibo-slash-command");
    if (slashCommand) {
      event.preventDefault();
      slashCommand.dispatchEvent(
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
};

export type EditorProviderProps = TiptapEditorProviderProps & {
  className?: string;
  limit?: number;
  placeholder?: string;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
};

export const EditorProvider = ({
  className,
  extensions,
  limit,
  placeholder,
  scrollContainerRef,
  ...props
}: EditorProviderProps) => {
  const defaultExtensions = [
    StarterKit.configure({
      codeBlock: false,
      bulletList: {
        HTMLAttributes: { class: cn("list-outside list-disc pl-5") },
      },
      orderedList: {
        HTMLAttributes: { class: cn("list-outside list-decimal pl-5") },
      },
      listItem: {
        HTMLAttributes: { class: cn("leading-normal") },
      },
      blockquote: {
        HTMLAttributes: { class: cn("border-l-2 pl-3") },
      },
      code: {
        HTMLAttributes: {
          class: cn("rounded-md bg-muted px-1.5 py-0.5 font-medium font-mono text-[0.85em]"),
          spellcheck: "false",
        },
      },
      horizontalRule: {
        HTMLAttributes: {
          class: cn("mt-4 mb-6 border-muted-foreground/40 border-t"),
        },
      },
      dropcursor: {
        color: "var(--border)",
        width: 4,
      },
    }),
    Typography,
    Placeholder.configure({
      placeholder,
      emptyEditorClass:
        "before:text-muted-foreground before:content-[attr(data-placeholder)] before:float-left before:h-0 before:pointer-events-none",
    }),
    CharacterCount.configure({ limit }),
    CodeBlockLowlight.configure({
      lowlight,
      HTMLAttributes: {
        class: cn(
          "rounded-md border p-4 text-sm",
          "bg-muted/50 text-foreground",
          "[&_.hljs-doctag]:text-[#d73a49] [&_.hljs-keyword]:text-[#d73a49] [&_.hljs-type]:text-[#d73a49]",
          "[&_.hljs-title]:text-[#6f42c1] [&_.hljs-title.function_]:text-[#6f42c1]",
          "[&_.hljs-attr]:text-[#005cc5] [&_.hljs-literal]:text-[#005cc5] [&_.hljs-number]:text-[#005cc5] [&_.hljs-variable]:text-[#005cc5]",
          "[&_.hljs-string]:text-[#032f62] dark:[&_.hljs-string]:text-[#79c0ff]",
          "[&_.hljs-built_in]:text-[#e36209]",
          "[&_.hljs-comment]:text-[#6a737d]",
          "[&_.hljs-name]:text-[#22863a] [&_.hljs-selector-tag]:text-[#22863a]",
        ),
      },
    }),
    Superscript,
    Subscript,
    Slash.configure({
      suggestion: {
        items: async ({ editor, query, signal }) => {
          const items = await defaultSlashSuggestions({ editor, query, signal });
          if (!query) return items;
          const slashFuse = new Fuse(items, {
            keys: ["title", "description", "searchTerms"],
            threshold: 0.3,
            minMatchCharLength: 1,
          });
          return slashFuse.search(query).map((r) => r.item);
        },
        char: "/",
        render: () => {
          let component: ReactRenderer<EditorSlashMenuProps>;
          let popup: TippyInstance;

          return {
            onStart: (onStartProps) => {
              component = new ReactRenderer(EditorSlashMenu, {
                props: onStartProps,
                editor: onStartProps.editor,
              });
              const host =
                onStartProps.editor.view.dom.closest(".kibo-editor-shell") ??
                document.body;
              popup = tippy(document.body, {
                getReferenceClientRect: () =>
                  onStartProps.clientRect?.() || new DOMRect(),
                appendTo: () => host,
                content: component.element,
                showOnCreate: true,
                interactive: true,
                trigger: "manual",
                placement: "bottom-start",
              });
            },
            onUpdate(onUpdateProps) {
              component.updateProps(onUpdateProps);
              popup.setProps({
                getReferenceClientRect: () =>
                  onUpdateProps.clientRect?.() || new DOMRect(),
              });
            },
            onKeyDown(onKeyDownProps) {
              if (onKeyDownProps.event.key === "Escape") {
                popup.hide();
                component.destroy();
                return true;
              }
              return handleCommandNavigation(onKeyDownProps.event);
            },
            onExit() {
              popup?.destroy();
              component?.destroy();
            },
          };
        },
      },
    }),
    Table.configure({
      HTMLAttributes: {
        class: cn(
          "relative m-0 mx-auto my-4 w-full table-fixed border-collapse overflow-hidden text-sm",
        ),
      },
      allowTableNodeSelection: true,
    }),
    TableRow.configure({
      HTMLAttributes: {
        class: cn("relative box-border min-w-[1em] border p-2 text-start align-top"),
      },
    }),
    TableCell.configure({
      HTMLAttributes: {
        class: cn("relative box-border min-w-[1em] border p-2 text-start align-top"),
      },
    }),
    TableHeader.configure({
      HTMLAttributes: {
        class: cn(
          "relative box-border min-w-[1em] border bg-secondary p-2 text-start align-top font-semibold text-muted-foreground",
        ),
      },
    }),
    TaskList.configure({
      HTMLAttributes: { class: "pl-0" },
    }),
    TaskItem.configure({
      HTMLAttributes: { class: "flex items-start gap-2" },
    }),
  ];

  return (
    <KiboScrollContainerContext.Provider value={scrollContainerRef ?? null}>
      <div className={cn(className, "[&_.ProseMirror-focused]:outline-none")}>
        <TiptapEditorProvider
          autofocus={false}
          editorProps={{
            handleKeyDown: (_view, event) => {
              return handleCommandNavigation(event);
            },
          }}
          extensions={[
            ...defaultExtensions,
            TextStyleKit,
            ...(extensions ?? []),
          ]}
          immediatelyRender={false}
          {...props}
        />
      </div>
    </KiboScrollContainerContext.Provider>
  );
};

export type EditorFloatingMenuProps = Omit<FloatingMenuProps, "editor">;

export const EditorFloatingMenu = ({
  className,
  ...props
}: EditorFloatingMenuProps) => {
  const { editor } = useCurrentEditor();
  if (!editor) return null;
  return (
    <FloatingMenu
      className={cn(
        "z-30 flex items-center gap-0.5 rounded-lg border bg-popover p-0.5 shadow-md",
        className,
      )}
      editor={editor}
      {...props}
    />
  );
};

export type EditorBubbleMenuProps = Omit<BubbleMenuProps, "editor">;

export const EditorBubbleMenu = ({
  className,
  children,
  ...props
}: EditorBubbleMenuProps) => {
  const { editor } = useCurrentEditor();
  if (!editor) return null;
  return (
    <BubbleMenu
      className={cn(
        "z-30 flex items-center rounded-xl border bg-background p-0.5 shadow-lg",
        "[&>*:first-child]:rounded-l-[9px]",
        "[&>*:last-child]:rounded-r-[9px]",
        className,
      )}
      editor={editor}
      {...props}
    >
      {children && Array.isArray(children)
        ? children.reduce((acc: ReactNode[], child, index) => {
            if (index === 0) return [child];
            acc.push(
              <Separator key={`sep-${index}`} orientation="vertical" className="mx-0.5 h-5" />,
            );
            acc.push(child);
            return acc;
          }, [])
        : children}
    </BubbleMenu>
  );
};

type EditorButtonProps = {
  name: string;
  isActive: () => boolean;
  command: () => void;
  icon: LucideIcon | ((props: LucideProps) => ReactNode);
  hideName?: boolean;
};

const BubbleMenuButton = ({
  name,
  isActive,
  command,
  icon: Icon,
  hideName,
}: EditorButtonProps) => (
  <Button
    type="button"
    className={cn(
      "flex h-7 gap-2 px-2 text-xs",
      hideName ? "" : "w-full justify-start",
      isActive() && hideName ? "bg-accent text-accent-foreground" : "",
    )}
    onClick={() => command()}
    size="sm"
    variant="ghost"
    title={name}
  >
    <Icon className="shrink-0 text-muted-foreground" size={14} />
    {!hideName && <span className="flex-1 text-left">{name}</span>}
    {!hideName && isActive() ? (
      <CheckIcon className="shrink-0 text-muted-foreground" size={12} />
    ) : null}
  </Button>
);

export const EditorClearFormatting = ({
  hideName = true,
}: Pick<EditorButtonProps, "hideName">) => {
  const { editor } = useCurrentEditor();
  if (!editor) return null;
  return (
    <BubbleMenuButton
      command={() => editor.chain().focus().clearNodes().unsetAllMarks().run()}
      hideName={hideName}
      icon={RemoveFormattingIcon}
      isActive={() => false}
      name="Clear Formatting"
    />
  );
};

export const EditorNodeText = ({ hideName = false }: Pick<EditorButtonProps, "hideName">) => {
  const { editor } = useCurrentEditor();
  if (!editor) return null;
  return (
    <BubbleMenuButton
      command={() => editor.chain().focus().toggleNode("paragraph", "paragraph").run()}
      hideName={hideName}
      icon={TextIcon}
      isActive={() =>
        editor.isActive("paragraph") &&
        !editor.isActive("bulletList") &&
        !editor.isActive("orderedList")
      }
      name="Text"
    />
  );
};

export const EditorNodeHeading1 = ({ hideName = false }: Pick<EditorButtonProps, "hideName">) => {
  const { editor } = useCurrentEditor();
  if (!editor) return null;
  return (
    <BubbleMenuButton
      command={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
      hideName={hideName}
      icon={Heading1Icon}
      isActive={() => editor.isActive("heading", { level: 1 })}
      name="Heading 1"
    />
  );
};

export const EditorNodeHeading2 = ({ hideName = false }: Pick<EditorButtonProps, "hideName">) => {
  const { editor } = useCurrentEditor();
  if (!editor) return null;
  return (
    <BubbleMenuButton
      command={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
      hideName={hideName}
      icon={Heading2Icon}
      isActive={() => editor.isActive("heading", { level: 2 })}
      name="Heading 2"
    />
  );
};

export const EditorNodeHeading3 = ({ hideName = false }: Pick<EditorButtonProps, "hideName">) => {
  const { editor } = useCurrentEditor();
  if (!editor) return null;
  return (
    <BubbleMenuButton
      command={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
      hideName={hideName}
      icon={Heading3Icon}
      isActive={() => editor.isActive("heading", { level: 3 })}
      name="Heading 3"
    />
  );
};

export const EditorNodeBulletList = ({ hideName = false }: Pick<EditorButtonProps, "hideName">) => {
  const { editor } = useCurrentEditor();
  if (!editor) return null;
  return (
    <BubbleMenuButton
      command={() => editor.chain().focus().toggleBulletList().run()}
      hideName={hideName}
      icon={ListIcon}
      isActive={() => editor.isActive("bulletList")}
      name="Bullet List"
    />
  );
};

export const EditorNodeOrderedList = ({ hideName = false }: Pick<EditorButtonProps, "hideName">) => {
  const { editor } = useCurrentEditor();
  if (!editor) return null;
  return (
    <BubbleMenuButton
      command={() => editor.chain().focus().toggleOrderedList().run()}
      hideName={hideName}
      icon={ListOrderedIcon}
      isActive={() => editor.isActive("orderedList")}
      name="Numbered List"
    />
  );
};

export const EditorNodeTaskList = ({ hideName = false }: Pick<EditorButtonProps, "hideName">) => {
  const { editor } = useCurrentEditor();
  if (!editor) return null;
  return (
    <BubbleMenuButton
      command={() => editor.chain().focus().toggleList("taskList", "taskItem").run()}
      hideName={hideName}
      icon={CheckSquareIcon}
      isActive={() => editor.isActive("taskItem")}
      name="To-do List"
    />
  );
};

export const EditorNodeQuote = ({ hideName = false }: Pick<EditorButtonProps, "hideName">) => {
  const { editor } = useCurrentEditor();
  if (!editor) return null;
  return (
    <BubbleMenuButton
      command={() =>
        editor.chain().focus().toggleNode("paragraph", "paragraph").toggleBlockquote().run()
      }
      hideName={hideName}
      icon={TextQuoteIcon}
      isActive={() => editor.isActive("blockquote")}
      name="Quote"
    />
  );
};

export const EditorNodeCode = ({ hideName = false }: Pick<EditorButtonProps, "hideName">) => {
  const { editor } = useCurrentEditor();
  if (!editor) return null;
  return (
    <BubbleMenuButton
      command={() => editor.chain().focus().toggleCodeBlock().run()}
      hideName={hideName}
      icon={CodeIcon}
      isActive={() => editor.isActive("codeBlock")}
      name="Code"
    />
  );
};

export const EditorNodeTable = ({ hideName = false }: Pick<EditorButtonProps, "hideName">) => {
  const { editor } = useCurrentEditor();
  if (!editor) return null;
  return (
    <BubbleMenuButton
      command={() =>
        editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
      }
      hideName={hideName}
      icon={TableIcon}
      isActive={() => editor.isActive("table")}
      name="Table"
    />
  );
};

export type EditorSelectorProps = HTMLAttributes<HTMLDivElement> & {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: string;
};

export const EditorSelector = ({
  open,
  onOpenChange,
  title,
  className,
  children,
  ...props
}: EditorSelectorProps) => {
  const { editor } = useCurrentEditor();
  if (!editor) return null;
  return (
    <Popover modal={false} onOpenChange={onOpenChange} open={open}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          className="h-7 gap-1.5 rounded-none border-none px-2"
          size="sm"
          variant="ghost"
        >
          <span className="whitespace-nowrap text-xs">{title}</span>
          <ChevronDownIcon size={12} />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className={cn("w-48 p-1", className)}
        sideOffset={5}
        {...props}
      >
        {children}
      </PopoverContent>
    </Popover>
  );
};

export const EditorFormatBold = ({ hideName = false }: Pick<EditorButtonProps, "hideName">) => {
  const { editor } = useCurrentEditor();
  if (!editor) return null;
  return (
    <BubbleMenuButton
      command={() => editor.chain().focus().toggleBold().run()}
      hideName={hideName}
      icon={BoldIcon}
      isActive={() => editor.isActive("bold")}
      name="Bold"
    />
  );
};

export const EditorFormatItalic = ({ hideName = false }: Pick<EditorButtonProps, "hideName">) => {
  const { editor } = useCurrentEditor();
  if (!editor) return null;
  return (
    <BubbleMenuButton
      command={() => editor.chain().focus().toggleItalic().run()}
      hideName={hideName}
      icon={ItalicIcon}
      isActive={() => editor.isActive("italic")}
      name="Italic"
    />
  );
};

export const EditorFormatStrike = ({ hideName = false }: Pick<EditorButtonProps, "hideName">) => {
  const { editor } = useCurrentEditor();
  if (!editor) return null;
  return (
    <BubbleMenuButton
      command={() => editor.chain().focus().toggleStrike().run()}
      hideName={hideName}
      icon={StrikethroughIcon}
      isActive={() => editor.isActive("strike")}
      name="Strikethrough"
    />
  );
};

export const EditorFormatCode = ({ hideName = false }: Pick<EditorButtonProps, "hideName">) => {
  const { editor } = useCurrentEditor();
  if (!editor) return null;
  return (
    <BubbleMenuButton
      command={() => editor.chain().focus().toggleCode().run()}
      hideName={hideName}
      icon={CodeIcon}
      isActive={() => editor.isActive("code")}
      name="Code"
    />
  );
};

export const EditorFormatSubscript = ({ hideName = false }: Pick<EditorButtonProps, "hideName">) => {
  const { editor } = useCurrentEditor();
  if (!editor) return null;
  return (
    <BubbleMenuButton
      command={() => editor.chain().focus().toggleSubscript().run()}
      hideName={hideName}
      icon={SubscriptIcon}
      isActive={() => editor.isActive("subscript")}
      name="Subscript"
    />
  );
};

export const EditorFormatSuperscript = ({ hideName = false }: Pick<EditorButtonProps, "hideName">) => {
  const { editor } = useCurrentEditor();
  if (!editor) return null;
  return (
    <BubbleMenuButton
      command={() => editor.chain().focus().toggleSuperscript().run()}
      hideName={hideName}
      icon={SuperscriptIcon}
      isActive={() => editor.isActive("superscript")}
      name="Superscript"
    />
  );
};

export const EditorFormatUnderline = ({ hideName = false }: Pick<EditorButtonProps, "hideName">) => {
  const { editor } = useCurrentEditor();
  if (!editor) return null;
  return (
    <BubbleMenuButton
      command={() => editor.chain().focus().toggleUnderline().run()}
      hideName={hideName}
      icon={UnderlineIcon}
      isActive={() => editor.isActive("underline")}
      name="Underline"
    />
  );
};

export type EditorLinkSelectorProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export const EditorLinkSelector = ({
  open,
  onOpenChange,
}: EditorLinkSelectorProps) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = open ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;

  const [url, setUrl] = useState<string>("");
  const inputReference = useRef<HTMLInputElement>(null);
  const { editor } = useCurrentEditor();

  const getUrlFromString = (text: string): string | null => {
    try {
      new URL(text);
      return text;
    } catch {
      try {
        if (text.includes(".") && !text.includes(" ")) {
          return new URL(`https://${text}`).toString();
        }
        return null;
      } catch {
        return null;
      }
    }
  };

  useEffect(() => {
    if (isOpen && editor) {
      const current = (editor.getAttributes("link") as { href?: string }).href ?? "";
      setUrl(current);
      requestAnimationFrame(() => inputReference.current?.focus());
    }
  }, [isOpen, editor]);

  if (!editor) return null;

  const handleSubmit: FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    const href = getUrlFromString(url);
    if (href) {
      editor.chain().focus().setLink({ href }).run();
      setOpen(false);
    }
  };

  return (
    <Popover modal={false} onOpenChange={setOpen} open={isOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          className="h-7 gap-1.5 rounded-none border-none px-2"
          size="sm"
          variant="ghost"
        >
          <ExternalLinkIcon size={12} />
          <span
            className={cn("text-xs underline decoration-muted-foreground underline-offset-4", {
              "text-primary": editor.isActive("link"),
            })}
          >
            Link
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-60 p-0" sideOffset={8}>
        <form className="flex p-1" onSubmit={handleSubmit}>
          <input
            aria-label="Link URL"
            className="flex-1 bg-background p-1 text-xs outline-none"
            onChange={(event) => setUrl(event.target.value)}
            placeholder="Paste a link..."
            ref={inputReference}
            type="text"
            value={url}
          />
          {editor.getAttributes("link").href ? (
            <Button
              className="flex h-7 w-7 items-center rounded-sm p-1 text-destructive"
              onClick={() => {
                editor.chain().focus().unsetLink().run();
                setOpen(false);
              }}
              size="icon"
              type="button"
              variant="outline"
            >
              <TrashIcon size={12} />
            </Button>
          ) : (
            <Button className="h-7 w-7" size="icon" variant="secondary" type="submit">
              <CheckIcon size={12} />
            </Button>
          )}
        </form>
      </PopoverContent>
    </Popover>
  );
};

/* ---------------- Table Menus (相对滚动容器定位) ---------------- */

function useRelativeTableRect(
  editor: Editor | null,
  selector: "table" | "td, th" | "tr",
) {
  const containerRef = useContext(KiboScrollContainerContext);
  const [pos, setPos] = useState<{ top: number; left: number; visible: boolean }>({
    top: 0,
    left: 0,
    visible: false,
  });

  useEffect(() => {
    if (!editor) return;

    const update = () => {
      if (!editor.isActive("table")) {
        setPos((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;
      const range = selection.getRangeAt(0);
      let node: globalThis.Node | null = range.startContainer;
      if (node && !(node instanceof HTMLElement)) {
        node = node.parentElement;
      }
      const target = (node as HTMLElement | null)?.closest(selector);
      const container = containerRef?.current;
      if (!target || !container) return;

      const rect = target.getBoundingClientRect();
      const cRect = container.getBoundingClientRect();
      const relTop = rect.top - cRect.top + container.scrollTop;
      const relLeft = rect.left - cRect.left + container.scrollLeft;

      if (selector === "table") {
        setPos({
          top: relTop + rect.height + 6,
          left: relLeft + rect.width / 2,
          visible: true,
        });
      } else if (selector === "td, th") {
        setPos({
          top: relTop,
          left: relLeft + rect.width / 2,
          visible: true,
        });
      } else {
        setPos({
          top: relTop + rect.height / 2,
          left: relLeft,
          visible: true,
        });
      }
    };

    editor.on("selectionUpdate", update);
    editor.on("transaction", update);
    return () => {
      editor.off("selectionUpdate", update);
      editor.off("transaction", update);
    };
  }, [editor, selector, containerRef]);

  return pos;
}

export const EditorTableMenu = ({ children }: { children: ReactNode }) => {
  const { editor } = useCurrentEditor();
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    if (!editor) return;
    const sync = () => setIsActive(editor.isActive("table"));
    sync();
    editor.on("selectionUpdate", sync);
    editor.on("transaction", sync);
    return () => {
      editor.off("selectionUpdate", sync);
      editor.off("transaction", sync);
    };
  }, [editor]);

  if (!editor) return null;
  return <div className={cn({ hidden: !isActive })}>{children}</div>;
};

export const EditorTableGlobalMenu = ({ children }: { children: ReactNode }) => {
  const { editor } = useCurrentEditor();
  const pos = useRelativeTableRect(editor, "table");

  return (
    <div
      className={cn(
        "absolute z-20 flex -translate-x-1/2 items-center rounded-full border bg-background px-1 py-0.5 shadow-lg",
        { hidden: !pos.visible },
      )}
      style={{ top: pos.top, left: pos.left }}
    >
      {children}
    </div>
  );
};

export const EditorTableColumnMenu = ({ children }: { children: ReactNode }) => {
  const { editor } = useCurrentEditor();
  const pos = useRelativeTableRect(editor, "td, th");

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          className={cn(
            "absolute z-20 flex h-4 w-7 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-md border bg-background p-0 shadow-md",
            { hidden: !pos.visible },
          )}
          size="icon"
          style={{ top: pos.top, left: pos.left }}
          variant="ghost"
        >
          <EllipsisIcon className="text-muted-foreground" size={14} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>{children}</DropdownMenuContent>
    </DropdownMenu>
  );
};

export const EditorTableRowMenu = ({ children }: { children: ReactNode }) => {
  const { editor } = useCurrentEditor();
  const pos = useRelativeTableRect(editor, "tr");

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          className={cn(
            "absolute z-20 flex h-7 w-4 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-md border bg-background p-0 shadow-md",
            { hidden: !pos.visible },
          )}
          size="icon"
          style={{ top: pos.top, left: pos.left }}
          variant="ghost"
        >
          <EllipsisVerticalIcon className="text-muted-foreground" size={12} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>{children}</DropdownMenuContent>
    </DropdownMenu>
  );
};

export const EditorTableColumnBefore = () => {
  const { editor } = useCurrentEditor();
  const handleClick = useCallback(() => editor?.chain().focus().addColumnBefore().run(), [editor]);
  if (!editor) return null;
  return (
    <DropdownMenuItem className="flex items-center gap-2" onClick={handleClick}>
      <ArrowLeftIcon className="text-muted-foreground" size={14} />
      <span>Add column before</span>
    </DropdownMenuItem>
  );
};

export const EditorTableColumnAfter = () => {
  const { editor } = useCurrentEditor();
  const handleClick = useCallback(() => editor?.chain().focus().addColumnAfter().run(), [editor]);
  if (!editor) return null;
  return (
    <DropdownMenuItem className="flex items-center gap-2" onClick={handleClick}>
      <ArrowRightIcon className="text-muted-foreground" size={14} />
      <span>Add column after</span>
    </DropdownMenuItem>
  );
};

export const EditorTableRowBefore = () => {
  const { editor } = useCurrentEditor();
  const handleClick = useCallback(() => editor?.chain().focus().addRowBefore().run(), [editor]);
  if (!editor) return null;
  return (
    <DropdownMenuItem className="flex items-center gap-2" onClick={handleClick}>
      <ArrowUpIcon className="text-muted-foreground" size={14} />
      <span>Add row before</span>
    </DropdownMenuItem>
  );
};

export const EditorTableRowAfter = () => {
  const { editor } = useCurrentEditor();
  const handleClick = useCallback(() => editor?.chain().focus().addRowAfter().run(), [editor]);
  if (!editor) return null;
  return (
    <DropdownMenuItem className="flex items-center gap-2" onClick={handleClick}>
      <ArrowDownIcon className="text-muted-foreground" size={14} />
      <span>Add row after</span>
    </DropdownMenuItem>
  );
};

export const EditorTableColumnDelete = () => {
  const { editor } = useCurrentEditor();
  const handleClick = useCallback(() => editor?.chain().focus().deleteColumn().run(), [editor]);
  if (!editor) return null;
  return (
    <DropdownMenuItem className="flex items-center gap-2" onClick={handleClick}>
      <TrashIcon className="text-destructive" size={14} />
      <span>Delete column</span>
    </DropdownMenuItem>
  );
};

export const EditorTableRowDelete = () => {
  const { editor } = useCurrentEditor();
  const handleClick = useCallback(() => editor?.chain().focus().deleteRow().run(), [editor]);
  if (!editor) return null;
  return (
    <DropdownMenuItem className="flex items-center gap-2" onClick={handleClick}>
      <TrashIcon className="text-destructive" size={14} />
      <span>Delete row</span>
    </DropdownMenuItem>
  );
};

export const EditorTableHeaderColumnToggle = () => {
  const { editor } = useCurrentEditor();
  const handleClick = useCallback(() => editor?.chain().focus().toggleHeaderColumn().run(), [editor]);
  if (!editor) return null;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button type="button" className="h-7 w-7 rounded-full" onClick={handleClick} size="icon" variant="ghost">
          <ColumnsIcon className="text-muted-foreground" size={14} />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Toggle header column</TooltipContent>
    </Tooltip>
  );
};

export const EditorTableHeaderRowToggle = () => {
  const { editor } = useCurrentEditor();
  const handleClick = useCallback(() => editor?.chain().focus().toggleHeaderRow().run(), [editor]);
  if (!editor) return null;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button type="button" className="h-7 w-7 rounded-full" onClick={handleClick} size="icon" variant="ghost">
          <RowsIcon className="text-muted-foreground" size={14} />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Toggle header row</TooltipContent>
    </Tooltip>
  );
};

export const EditorTableDelete = () => {
  const { editor } = useCurrentEditor();
  const handleClick = useCallback(() => editor?.chain().focus().deleteTable().run(), [editor]);
  if (!editor) return null;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button type="button" className="h-7 w-7 rounded-full" onClick={handleClick} size="icon" variant="ghost">
          <TrashIcon className="text-destructive" size={14} />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Delete table</TooltipContent>
    </Tooltip>
  );
};

export const EditorTableMergeCells = () => {
  const { editor } = useCurrentEditor();
  const handleClick = useCallback(() => editor?.chain().focus().mergeCells().run(), [editor]);
  if (!editor) return null;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button type="button" className="h-7 w-7 rounded-full" onClick={handleClick} size="icon" variant="ghost">
          <TableCellsMergeIcon className="text-muted-foreground" size={14} />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Merge cells</TooltipContent>
    </Tooltip>
  );
};

export const EditorTableSplitCell = () => {
  const { editor } = useCurrentEditor();
  const handleClick = useCallback(() => editor?.chain().focus().splitCell().run(), [editor]);
  if (!editor) return null;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button type="button" className="h-7 w-7 rounded-full" onClick={handleClick} size="icon" variant="ghost">
          <TableColumnsSplitIcon className="text-muted-foreground" size={14} />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Split cell</TooltipContent>
    </Tooltip>
  );
};

export const EditorTableFix = () => {
  const { editor } = useCurrentEditor();
  const handleClick = useCallback(() => editor?.chain().focus().fixTables().run(), [editor]);
  if (!editor) return null;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button type="button" className="h-7 w-7 rounded-full" onClick={handleClick} size="icon" variant="ghost">
          <BoltIcon className="text-muted-foreground" size={14} />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Fix table</TooltipContent>
    </Tooltip>
  );
};

export const EditorCharacterCount = {
  Characters({ children, className }: { children?: ReactNode; className?: string }) {
    const { editor } = useCurrentEditor();
    if (!editor) return null;
    return (
      <div
        className={cn(
          "rounded-md border bg-background px-2.5 py-1 text-muted-foreground text-xs shadow-xs tabular-nums",
          className,
        )}
      >
        {children}
        {editor.storage.characterCount.characters()}
      </div>
    );
  },
  Words({ children, className }: { children?: ReactNode; className?: string }) {
    const { editor } = useCurrentEditor();
    if (!editor) return null;
    return (
      <div
        className={cn(
          "rounded-md border bg-background px-2.5 py-1 text-muted-foreground text-xs shadow-xs tabular-nums",
          className,
        )}
      >
        {children}
        {editor.storage.characterCount.words()}
      </div>
    );
  },
};
