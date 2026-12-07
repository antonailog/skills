import type { EditorThemeClasses } from "lexical";
import {
  $applyNodeReplacement,
  type DOMConversionMap,
  type DOMConversionOutput,
  type DOMExportOutput,
  type EditorConfig,
  type LexicalNode,
  type NodeKey,
  type SerializedTextNode,
  type Spread,
  TextNode,
} from "lexical";

export const editorTheme: EditorThemeClasses = {
  root: "relative outline-none",
  ltr: "text-left",
  rtl: "text-right",
  paragraph: "relative m-0 mb-2 leading-7 last:mb-0",
  heading: {
    h1: "relative mt-5 mb-3 scroll-m-20 text-3xl font-extrabold tracking-tight text-balance first:mt-0 last:mb-0",
    h2: "relative mt-5 mb-2.5 scroll-m-20 border-b pb-1.5 text-2xl font-semibold tracking-tight first:mt-0 last:mb-0",
    h3: "relative mt-4 mb-2 scroll-m-20 text-xl font-semibold tracking-tight first:mt-0 last:mb-0",
    h4: "relative mt-3 mb-1.5 scroll-m-20 text-lg font-semibold tracking-tight first:mt-0 last:mb-0",
    h5: "relative mt-3 mb-1.5 scroll-m-20 text-base font-semibold tracking-tight first:mt-0 last:mb-0",
    h6: "relative mt-3 mb-1.5 scroll-m-20 text-sm font-semibold tracking-tight first:mt-0 last:mb-0",
  },
  quote:
    "relative my-3 border-s-2 border-border ps-4 text-muted-foreground italic first:mt-0 last:mb-0",
  list: {
    checklist: "!ps-1",
    listitem: "relative my-0.5",
    listitemChecked:
      "relative list-none ps-6 text-muted-foreground line-through outline-none before:absolute before:start-0 before:top-1.5 before:size-4 before:cursor-pointer before:rounded-[4px] before:border before:border-primary before:bg-primary before:shadow-xs after:absolute after:start-[5px] after:top-[8px] after:h-[9px] after:w-[5px] after:rotate-45 after:cursor-pointer after:border-r-2 after:border-b-2 after:border-primary-foreground",
    listitemUnchecked:
      "relative list-none ps-6 outline-none before:absolute before:start-0 before:top-1.5 before:size-4 before:cursor-pointer before:rounded-[4px] before:border before:border-input before:shadow-xs dark:before:bg-input/30",
    nested: {
      listitem: "list-none before:hidden after:hidden",
    },
    ol: "m-0 mb-2 ps-6 list-decimal last:mb-0",
    ul: "m-0 mb-2 ps-6 list-disc last:mb-0",
  },
  indent: "sel-indent",
  link: "cursor-pointer text-primary underline underline-offset-2 hover:text-primary/80",
  text: {
    bold: "font-bold",
    italic: "italic",
    underline: "underline",
    strikethrough: "line-through",
    underlineStrikethrough: "[text-decoration-line:underline_line-through]",
    code: "rounded bg-muted px-1.5 py-0.5 font-mono text-[0.875em]",
    subscript: "align-sub text-xs",
    superscript: "align-super text-xs",
    highlight: "rounded bg-yellow-200/75 px-0.5 dark:bg-yellow-500/30",
  },
  code: "sel-code relative my-3 block overflow-x-auto rounded-lg border bg-muted/40 px-4 py-3 font-mono text-[13px] leading-relaxed [tab-size:2] [white-space:pre]",
  tableScrollableWrapper:
    "sel-table-scrollable-wrapper relative my-3 w-full overflow-x-auto",
  table: "w-full table-fixed border-collapse text-sm",
  tableRow: "border-b transition-colors hover:bg-muted/40",
  tableCell:
    "relative border border-border px-3 py-2 text-start align-middle outline-none",
  tableCellHeader: "bg-muted/60 text-start font-medium",
  tableCellSelected: "sel-table-cell-selected",
  tableSelected: "sel-table-selected",
  tableSelection: "sel-table-selection",
};

export type SerializedMentionNode = Spread<
  {
    mentionName: string;
  },
  SerializedTextNode
>;

function $convertMentionElement(
  domNode: HTMLElement,
): DOMConversionOutput | null {
  const textContent = domNode.textContent;
  if (textContent !== null) {
    const node = $createMentionNode(textContent.replace(/^@/, ""));
    return { node };
  }
  return null;
}

export class MentionNode extends TextNode {
  __mention: string;

  static getType(): string {
    return "mention";
  }

  static clone(node: MentionNode): MentionNode {
    return new MentionNode(node.__mention, node.__text, node.__key);
  }

  static importJSON(serializedNode: SerializedMentionNode): MentionNode {
    const node = $createMentionNode(serializedNode.mentionName);
    node.setTextContent(serializedNode.text);
    node.setFormat(serializedNode.format);
    node.setDetail(serializedNode.detail);
    node.setMode(serializedNode.mode);
    node.setStyle(serializedNode.style);
    return node;
  }

  constructor(mentionName: string, text?: string, key?: NodeKey) {
    super(text ?? `@${mentionName}`, key);
    this.__mention = mentionName;
  }

  exportJSON(): SerializedMentionNode {
    return {
      ...super.exportJSON(),
      mentionName: this.__mention,
      type: "mention",
      version: 1,
    };
  }

  createDOM(config: EditorConfig): HTMLElement {
    const dom = super.createDOM(config);
    dom.className = "sel-mention";
    dom.dataset.lexicalMention = "true";
    return dom;
  }

  exportDOM(): DOMExportOutput {
    const element = document.createElement("span");
    element.setAttribute("data-lexical-mention", "true");
    element.textContent = this.__text;
    return { element };
  }

  static importDOM(): DOMConversionMap | null {
    return {
      span: (domNode: HTMLElement) => {
        if (!domNode.hasAttribute("data-lexical-mention")) {
          return null;
        }
        return {
          conversion: $convertMentionElement,
          priority: 1,
        };
      },
    };
  }

  isTextEntity(): true {
    return true;
  }

  canInsertTextBefore(): boolean {
    return false;
  }

  canInsertTextAfter(): boolean {
    return false;
  }
}

export function $createMentionNode(mentionName: string): MentionNode {
  const mentionNode = new MentionNode(mentionName);
  mentionNode.setMode("segmented").toggleDirectionless();
  return $applyNodeReplacement(mentionNode);
}

export function $isMentionNode(
  node: LexicalNode | null | undefined,
): node is MentionNode {
  return node instanceof MentionNode;
}
