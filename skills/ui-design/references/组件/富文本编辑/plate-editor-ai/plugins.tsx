// 移植自 udecode/plate editor-ai (MIT)
// 基于已安装的 platejs 53.5.2 (Slate) 声明基础块、行内标记、@Mention 原子节点、表格、评论与修订建议标记，以及悬停块拖拽包装器。

import { GripVertical, Lightbulb } from "lucide-react";
import type { TElement, TText, Value } from "platejs";
import {
  createPlatePlugin,
  PlateElement,
  type PlateElementProps,
  PlateLeaf,
  type PlateLeafProps,
  useEditorRef,
} from "platejs/react";
import { createContext, useContext } from "react";

import { cn } from "@/lib/utils";

/* ---------------- Ghost Text & Drag Context ---------------- */

export interface PlateDemoContextValue {
  ghostBlockId: string | null;
  ghostText: string;
  onAcceptGhost: () => void;
  onDragStartBlock: (index: number) => void;
  onDropBlock: (targetIndex: number) => void;
  activeDiscussionId: string | null;
  onSelectDiscussion: (id: string) => void;
}

export const PlateDemoContext = createContext<PlateDemoContextValue>({
  ghostBlockId: null,
  ghostText: "",
  onAcceptGhost: () => {},
  onDragStartBlock: () => {},
  onDropBlock: () => {},
  activeDiscussionId: null,
  onSelectDiscussion: () => {},
});

function DraggableBlockWrapper({
  element,
  children,
  className,
}: {
  element: TElement;
  children: React.ReactNode;
  className?: string;
}) {
  const editor = useEditorRef();
  const ctx = useContext(PlateDemoContext);

  const path = editor.api.findPath(element);
  const isTopLevel = path && path.length === 1;
  const blockIndex = isTopLevel ? path[0] : -1;
  const showGhost =
    isTopLevel &&
    Boolean(ctx.ghostText) &&
    ctx.ghostBlockId === (element.id as string | undefined);

  return (
    <div
      className={cn("group/block relative", className)}
      onDragOver={(e) => {
        if (isTopLevel) e.preventDefault();
      }}
      onDrop={(e) => {
        if (!isTopLevel) return;
        e.preventDefault();
        ctx.onDropBlock(blockIndex);
      }}
    >
      {isTopLevel && (
        <div
          contentEditable={false}
          draggable
          onDragStart={(e) => {
            e.dataTransfer.effectAllowed = "move";
            ctx.onDragStartBlock(blockIndex);
          }}
          title="拖拽排序块"
          className="absolute -left-7 top-1 flex h-5 w-5 cursor-grab items-center justify-center rounded text-muted-foreground/60 opacity-0 transition-opacity hover:bg-accent hover:text-foreground group-hover/block:opacity-100 active:cursor-grabbing"
        >
          <GripVertical className="size-3.5" />
        </div>
      )}
      {children}
      {showGhost && (
        <span
          contentEditable={false}
          onClick={ctx.onAcceptGhost}
          title="按 Tab 或点击采纳幽灵续写"
          className="ml-1 inline cursor-pointer select-none text-muted-foreground/65 italic"
        >
          {ctx.ghostText}
          <kbd className="ml-1.5 inline-flex items-center rounded border bg-muted px-1 py-0.2 font-mono text-[10px] not-italic text-muted-foreground">
            Tab
          </kbd>
        </span>
      )}
    </div>
  );
}

/* ---------------- Element Renderers ---------------- */

function ParagraphEl(props: PlateElementProps) {
  const el = props.element as TElement & {
    listStyleType?: string;
    checked?: boolean;
  };
  const editor = useEditorRef();

  if (el.listStyleType === "todo") {
    return (
      <DraggableBlockWrapper element={props.element}>
        <PlateElement {...props} className="my-1 flex items-start gap-2 text-[15px] leading-7">
          <span contentEditable={false} className="mt-1.5 select-none">
            <input
              type="checkbox"
              checked={Boolean(el.checked)}
              onChange={() => {
                const path = editor.api.findPath(props.element);
                if (path) {
                  editor.tf.setNodes({ checked: !el.checked } as Partial<TElement>, {
                    at: path,
                  });
                }
              }}
              className="size-3.5 cursor-pointer accent-primary"
            />
          </span>
          <span className={cn(el.checked && "text-muted-foreground line-through")}>
            {props.children}
          </span>
        </PlateElement>
      </DraggableBlockWrapper>
    );
  }

  if (el.listStyleType === "disc") {
    return (
      <DraggableBlockWrapper element={props.element}>
        <PlateElement
          {...props}
          className="my-1 flex items-start gap-2 pl-3 text-[15px] leading-7"
        >
          <span contentEditable={false} className="mt-0.5 select-none text-muted-foreground">
            •
          </span>
          <span className="flex-1">{props.children}</span>
        </PlateElement>
      </DraggableBlockWrapper>
    );
  }

  return (
    <DraggableBlockWrapper element={props.element}>
      <PlateElement {...props} as="p" className="my-1.5 text-[15px] leading-7">
        {props.children}
      </PlateElement>
    </DraggableBlockWrapper>
  );
}

function Heading1El(props: PlateElementProps) {
  return (
    <DraggableBlockWrapper element={props.element}>
      <PlateElement
        {...props}
        as="h1"
        className="mb-2 mt-4 text-3xl font-bold tracking-tight"
      >
        {props.children}
      </PlateElement>
    </DraggableBlockWrapper>
  );
}

function Heading2El(props: PlateElementProps) {
  return (
    <DraggableBlockWrapper element={props.element}>
      <PlateElement
        {...props}
        as="h2"
        className="mb-1.5 mt-5 text-xl font-semibold tracking-tight"
      >
        {props.children}
      </PlateElement>
    </DraggableBlockWrapper>
  );
}

function Heading3El(props: PlateElementProps) {
  return (
    <DraggableBlockWrapper element={props.element}>
      <PlateElement {...props} as="h3" className="mb-1 mt-4 text-lg font-semibold">
        {props.children}
      </PlateElement>
    </DraggableBlockWrapper>
  );
}

function BlockquoteEl(props: PlateElementProps) {
  return (
    <DraggableBlockWrapper element={props.element}>
      <PlateElement
        {...props}
        as="blockquote"
        className="my-2 border-l-2 border-primary/50 pl-4 italic text-muted-foreground"
      >
        {props.children}
      </PlateElement>
    </DraggableBlockWrapper>
  );
}

function CodeBlockEl(props: PlateElementProps) {
  return (
    <DraggableBlockWrapper element={props.element}>
      <PlateElement
        {...props}
        as="pre"
        className="my-2.5 overflow-x-auto rounded-lg border bg-muted/65 px-4 py-3 font-mono text-[13px] leading-relaxed"
      >
        <code>{props.children}</code>
      </PlateElement>
    </DraggableBlockWrapper>
  );
}

function CalloutEl(props: PlateElementProps) {
  return (
    <DraggableBlockWrapper element={props.element}>
      <PlateElement
        {...props}
        className="my-2.5 flex items-start gap-2.5 rounded-lg border bg-amber-50/70 px-3.5 py-2.5 text-sm dark:bg-amber-950/30"
      >
        <span contentEditable={false} className="mt-0.5 shrink-0 select-none">
          <Lightbulb className="size-4 text-amber-600 dark:text-amber-400" />
        </span>
        <div className="flex-1">{props.children}</div>
      </PlateElement>
    </DraggableBlockWrapper>
  );
}

function TableEl(props: PlateElementProps) {
  return (
    <DraggableBlockWrapper element={props.element}>
      <PlateElement {...props} as="table">
        <tbody>{props.children}</tbody>
      </PlateElement>
    </DraggableBlockWrapper>
  );
}

function TableRowEl(props: PlateElementProps) {
  return (
    <PlateElement {...props} as="tr">
      {props.children}
    </PlateElement>
  );
}

function TableHeaderEl(props: PlateElementProps) {
  return (
    <PlateElement {...props} as="th">
      {props.children}
    </PlateElement>
  );
}

function TableCellEl(props: PlateElementProps) {
  return (
    <PlateElement {...props} as="td">
      {props.children}
    </PlateElement>
  );
}

function MentionEl(props: PlateElementProps) {
  const el = props.element as TElement & { value?: string };
  return (
    <PlateElement
      {...props}
      as="span"
      attributes={{
        ...props.attributes,
        contentEditable: false,
      }}
      className="mx-0.5 inline-flex items-center rounded-md bg-muted px-1.5 py-0.5 align-baseline text-sm font-medium text-foreground ring-1 ring-border/70"
    >
      @{el.value || "User"}
      {props.children}
    </PlateElement>
  );
}

/* ---------------- Leaf Renderers ---------------- */

function BoldLeaf(props: PlateLeafProps) {
  return (
    <PlateLeaf {...props} as="strong" className="font-semibold">
      {props.children}
    </PlateLeaf>
  );
}

function ItalicLeaf(props: PlateLeafProps) {
  return (
    <PlateLeaf {...props} as="em" className="italic">
      {props.children}
    </PlateLeaf>
  );
}

function UnderlineLeaf(props: PlateLeafProps) {
  return (
    <PlateLeaf {...props} as="u" className="underline underline-offset-2">
      {props.children}
    </PlateLeaf>
  );
}

function StrikeLeaf(props: PlateLeafProps) {
  return (
    <PlateLeaf {...props} as="s" className="line-through">
      {props.children}
    </PlateLeaf>
  );
}

function CodeLeaf(props: PlateLeafProps) {
  return (
    <PlateLeaf
      {...props}
      as="code"
      className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em]"
    >
      {props.children}
    </PlateLeaf>
  );
}

function KbdLeaf(props: PlateLeafProps) {
  return (
    <PlateLeaf
      {...props}
      as="kbd"
      className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-xs shadow-2xs"
    >
      {props.children}
    </PlateLeaf>
  );
}

function HighlightLeaf(props: PlateLeafProps) {
  return (
    <PlateLeaf
      {...props}
      as="mark"
      className="rounded bg-yellow-200/80 px-0.5 dark:bg-yellow-500/35"
    >
      {props.children}
    </PlateLeaf>
  );
}

function CommentLeaf(props: PlateLeafProps) {
  const ctx = useContext(PlateDemoContext);
  const leaf = props.leaf as TText & { commentId?: string };
  const isActive = leaf.commentId && ctx.activeDiscussionId === leaf.commentId;
  return (
    <PlateLeaf
      {...props}
      as="span"
      attributes={{
        ...props.attributes,
        onClick: () => {
          if (leaf.commentId) ctx.onSelectDiscussion(leaf.commentId);
        },
      }}
      className={cn(
        "cursor-pointer border-b-2 border-amber-400/80 bg-amber-200/35 transition-colors hover:bg-amber-200/60 dark:bg-amber-500/20",
        isActive && "bg-amber-300/60 dark:bg-amber-500/35",
      )}
    >
      {props.children}
    </PlateLeaf>
  );
}

function SuggestionInsertLeaf(props: PlateLeafProps) {
  const ctx = useContext(PlateDemoContext);
  const leaf = props.leaf as TText & { suggestionId?: string };
  const isActive =
    leaf.suggestionId && ctx.activeDiscussionId === leaf.suggestionId;
  return (
    <PlateLeaf
      {...props}
      as="span"
      attributes={{
        ...props.attributes,
        onClick: () => {
          if (leaf.suggestionId) ctx.onSelectDiscussion(leaf.suggestionId);
        },
      }}
      className={cn(
        "cursor-pointer border-b-2 border-emerald-500 bg-emerald-100/80 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
        isActive && "ring-1 ring-emerald-500",
      )}
    >
      {props.children}
    </PlateLeaf>
  );
}

function SuggestionRemoveLeaf(props: PlateLeafProps) {
  const ctx = useContext(PlateDemoContext);
  const leaf = props.leaf as TText & { suggestionId?: string };
  const isActive =
    leaf.suggestionId && ctx.activeDiscussionId === leaf.suggestionId;
  return (
    <PlateLeaf
      {...props}
      as="span"
      attributes={{
        ...props.attributes,
        onClick: () => {
          if (leaf.suggestionId) ctx.onSelectDiscussion(leaf.suggestionId);
        },
      }}
      className={cn(
        "cursor-pointer bg-rose-100/85 text-rose-700 line-through decoration-rose-500 dark:bg-rose-950/60 dark:text-rose-300",
        isActive && "ring-1 ring-rose-500",
      )}
    >
      {props.children}
    </PlateLeaf>
  );
}

/* ---------------- Plugin Definitions ---------------- */

export const ParagraphPlugin = createPlatePlugin({
  key: "p",
  node: { isElement: true, type: "p", component: ParagraphEl },
});

export const H1Plugin = createPlatePlugin({
  key: "h1",
  node: { isElement: true, type: "h1", component: Heading1El },
});

export const H2Plugin = createPlatePlugin({
  key: "h2",
  node: { isElement: true, type: "h2", component: Heading2El },
});

export const H3Plugin = createPlatePlugin({
  key: "h3",
  node: { isElement: true, type: "h3", component: Heading3El },
});

export const BlockquotePlugin = createPlatePlugin({
  key: "blockquote",
  node: { isElement: true, type: "blockquote", component: BlockquoteEl },
});

export const CodeBlockPlugin = createPlatePlugin({
  key: "code_block",
  node: { isElement: true, type: "code_block", component: CodeBlockEl },
});

export const CalloutPlugin = createPlatePlugin({
  key: "callout",
  node: { isElement: true, type: "callout", component: CalloutEl },
});

export const TablePlugin = createPlatePlugin({
  key: "table",
  node: { isElement: true, type: "table", component: TableEl },
});

export const TableRowPlugin = createPlatePlugin({
  key: "tr",
  node: { isElement: true, type: "tr", component: TableRowEl },
});

export const TableHeaderPlugin = createPlatePlugin({
  key: "th",
  node: { isElement: true, type: "th", component: TableHeaderEl },
});

export const TableCellPlugin = createPlatePlugin({
  key: "td",
  node: { isElement: true, type: "td", component: TableCellEl },
});

export const MentionPlugin = createPlatePlugin({
  key: "mention",
  node: {
    isElement: true,
    isInline: true,
    isVoid: true,
    type: "mention",
    component: MentionEl,
  },
});

export const BoldPlugin = createPlatePlugin({
  key: "bold",
  node: { isLeaf: true, component: BoldLeaf },
});
export const ItalicPlugin = createPlatePlugin({
  key: "italic",
  node: { isLeaf: true, component: ItalicLeaf },
});
export const UnderlinePlugin = createPlatePlugin({
  key: "underline",
  node: { isLeaf: true, component: UnderlineLeaf },
});
export const StrikePlugin = createPlatePlugin({
  key: "strikethrough",
  node: { isLeaf: true, component: StrikeLeaf },
});
export const CodePlugin = createPlatePlugin({
  key: "code",
  node: { isLeaf: true, component: CodeLeaf },
});
export const KbdPlugin = createPlatePlugin({
  key: "kbd",
  node: { isLeaf: true, component: KbdLeaf },
});
export const HighlightPlugin = createPlatePlugin({
  key: "highlight",
  node: { isLeaf: true, component: HighlightLeaf },
});
export const CommentPlugin = createPlatePlugin({
  key: "comment",
  node: { isLeaf: true, component: CommentLeaf },
});
export const SuggestionInsertPlugin = createPlatePlugin({
  key: "suggestionInsert",
  node: { isLeaf: true, component: SuggestionInsertLeaf },
});
export const SuggestionRemovePlugin = createPlatePlugin({
  key: "suggestionRemove",
  node: { isLeaf: true, component: SuggestionRemoveLeaf },
});

export const PLATE_DEMO_PLUGINS = [
  ParagraphPlugin,
  H1Plugin,
  H2Plugin,
  H3Plugin,
  BlockquotePlugin,
  CodeBlockPlugin,
  CalloutPlugin,
  TablePlugin,
  TableRowPlugin,
  TableHeaderPlugin,
  TableCellPlugin,
  MentionPlugin,
  BoldPlugin,
  ItalicPlugin,
  UnderlinePlugin,
  StrikePlugin,
  CodePlugin,
  KbdPlugin,
  HighlightPlugin,
  CommentPlugin,
  SuggestionInsertPlugin,
  SuggestionRemovePlugin,
];

/* ---------------- Markdown Serializer ---------------- */

function serializeLeaves(nodes: unknown[]): string {
  return nodes
    .map((n) => {
      const node = n as Record<string, unknown>;
      if (node.type === "mention") {
        return `@${node.value || "User"}`;
      }
      if (typeof node.text === "string") {
        let t = node.text;
        if (!t) return "";
        if (node.code) t = `\`${t}\``;
        if (node.bold) t = `**${t}**`;
        if (node.italic) t = `*${t}*`;
        if (node.strikethrough || node.suggestionRemove) t = `~~${t}~~`;
        return t;
      }
      if (Array.isArray(node.children)) {
        return serializeLeaves(node.children);
      }
      return "";
    })
    .join("");
}

export function plateValueToMarkdown(value: Value): string {
  return value
    .map((block) => {
      const b = block as TElement & { listStyleType?: string; checked?: boolean };
      const text = serializeLeaves(b.children);
      switch (b.type) {
        case "h1":
          return `# ${text}`;
        case "h2":
          return `## ${text}`;
        case "h3":
          return `### ${text}`;
        case "blockquote":
          return `> ${text}`;
        case "code_block":
          return `\`\`\`ts\n${text}\n\`\`\``;
        case "callout":
          return `> 💡 ${text}`;
        case "table": {
          const rows = (b.children as TElement[]).map((tr) =>
            `| ${(tr.children as TElement[]).map((cell) => serializeLeaves(cell.children)).join(" | ")} |`,
          );
          if (rows.length > 1) {
            const cols = ((b.children[0] as TElement).children as TElement[]).length;
            rows.splice(1, 0, `| ${Array(cols).fill("---").join(" | ")} |`);
          }
          return rows.join("\n");
        }
        default:
          if (b.listStyleType === "disc") return `- ${text}`;
          if (b.listStyleType === "todo") return `- [${b.checked ? "x" : " "}] ${text}`;
          return text;
      }
    })
    .join("\n\n");
}
