export type ComposerTokenPart = {
  type: "mention" | "action";
  id: string;
  label: string;
  trigger: string;
  kind?: string;
  data?: string;
  text?: string;
};

export type ComposerPart = { type: "text"; text: string } | ComposerTokenPart;

export type ComposerValue = readonly ComposerPart[];

export type ComposerItemValue = {
  id: string;
  label: string;
  type?: "mention" | "action";
  kind?: string;
  data?: string;
  text?: string;
  disabled?: boolean;
};

export type ComposerTrigger = {
  character: string;
  items: readonly ComposerItemValue[];
  status?: "ready" | "loading" | "error";
  filter?: boolean;
};

export type ComposerQuery = {
  character: string;
  text: string;
  key: string;
};

export type ActiveQuery = ComposerQuery & {
  node: Text;
  start: number;
  end: number;
  spaceAfter: boolean;
};

export type ComposerSelection = {
  anchor: number;
  focus: number;
};

export type ComposerSnapshot = {
  value: ComposerValue;
  selection: ComposerSelection | null;
};

function tokenDisplayText(part: ComposerTokenPart): string {
  return part.text ?? `${part.trigger}${part.label}`;
}

export function getComposerText(value: ComposerValue): string {
  return value
    .map((part) => (part.type === "text" ? part.text : tokenDisplayText(part)))
    .join("");
}

export function equalValue(a: ComposerValue, b: ComposerValue): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    const p1 = a[i];
    const p2 = b[i];
    if (p1.type !== p2.type) return false;
    if (p1.type === "text" && p2.type === "text") {
      if (p1.text !== p2.text) return false;
    } else if (p1.type !== "text" && p2.type !== "text") {
      if (
        p1.id !== p2.id ||
        p1.label !== p2.label ||
        p1.trigger !== p2.trigger ||
        p1.kind !== p2.kind ||
        p1.data !== p2.data ||
        p1.text !== p2.text
      ) {
        return false;
      }
    }
  }
  return true;
}

function createTokenElement(part: ComposerTokenPart): HTMLSpanElement {
  const wrapper = document.createElement("span");
  wrapper.dataset.composerToken = part.type;
  wrapper.dataset.id = part.id;
  wrapper.dataset.label = part.label;
  wrapper.dataset.trigger = part.trigger;
  if (part.kind) wrapper.dataset.kind = part.kind;
  if (part.data !== undefined) wrapper.dataset.data = part.data;
  if (part.text !== undefined) wrapper.dataset.text = part.text;
  wrapper.contentEditable = "false";
  wrapper.className = "inline align-baseline";

  const fallback = document.createElement("span");
  fallback.textContent = tokenDisplayText(part);

  const renderer = document.createElement("span");
  renderer.dataset.slot = "composer-token-renderer";

  wrapper.append(fallback, renderer);
  return wrapper;
}

export function writeValue(
  input: HTMLElement,
  value: ComposerValue,
): void {
  if (input instanceof HTMLTextAreaElement) {
    input.value = getComposerText(value);
    return;
  }
  input.textContent = "";
  for (const part of value) {
    if (part.type === "text") {
      if (!part.text) continue;
      const lines = part.text.split("\n");
      lines.forEach((line, idx) => {
        if (idx > 0) input.append(document.createElement("br"));
        if (line) input.append(document.createTextNode(line));
      });
    } else {
      input.append(createTokenElement(part));
    }
  }
}

export function readValue(
  container: HTMLElement,
  stripTrailingBreak = true,
): ComposerValue {
  if (container instanceof HTMLTextAreaElement) {
    return container.value ? [{ type: "text", text: container.value }] : [];
  }
  const parts: ComposerPart[] = [];
  const pushText = (text: string) => {
    const cleaned = text.replace(/\u200B/g, "");
    if (!cleaned) return;
    const last = parts[parts.length - 1];
    if (last && last.type === "text") {
      last.text += cleaned;
    } else {
      parts.push({ type: "text", text: cleaned });
    }
  };

  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      pushText(node.textContent ?? "");
      return;
    }
    if (!(node instanceof HTMLElement)) return;
    if (node.hasAttribute("data-composer-placeholder")) return;
    if (node.dataset.composerToken) {
      const part: ComposerTokenPart = {
        type: node.dataset.composerToken === "action" ? "action" : "mention",
        id: node.dataset.id ?? "",
        label: node.dataset.label ?? "",
        trigger: node.dataset.trigger ?? "@",
        ...(node.dataset.kind ? { kind: node.dataset.kind } : {}),
        ...(node.dataset.data !== undefined ? { data: node.dataset.data } : {}),
        ...(node.dataset.text !== undefined ? { text: node.dataset.text } : {}),
      };
      parts.push(part);
      return;
    }
    if (node.tagName === "BR") {
      pushText("\n");
      return;
    }
    const isBlock = node.tagName === "DIV" || node.tagName === "P";
    if (isBlock && parts.length > 0) {
      const last = parts[parts.length - 1];
      if (!(last.type === "text" && last.text.endsWith("\n"))) {
        pushText("\n");
      }
    }
    for (const child of Array.from(node.childNodes)) {
      walk(child);
    }
  };

  for (const child of Array.from(container.childNodes)) {
    walk(child);
  }

  if (stripTrailingBreak && parts.length > 0) {
    const last = parts[parts.length - 1];
    if (last.type === "text" && last.text === "\n" && parts.length === 1) {
      parts.pop();
    }
  }
  return parts;
}

function measureOffset(root: HTMLElement, targetNode: Node, targetOffset: number): number {
  let total = 0;
  let found = false;

  const walk = (node: Node) => {
    if (found) return;
    if (node === targetNode) {
      if (node.nodeType === Node.TEXT_NODE) {
        total += Math.min(targetOffset, (node.textContent ?? "").length);
      } else {
        for (let i = 0; i < targetOffset && i < node.childNodes.length; i++) {
          countNode(node.childNodes[i]);
        }
      }
      found = true;
      return;
    }
    if (node.nodeType === Node.TEXT_NODE) {
      total += (node.textContent ?? "").length;
      return;
    }
    if (node instanceof HTMLElement && node.dataset.composerToken) {
      if (node.contains(targetNode)) {
        found = true;
        return;
      }
      total += tokenDisplayText({
        type: node.dataset.composerToken === "action" ? "action" : "mention",
        id: node.dataset.id ?? "",
        label: node.dataset.label ?? "",
        trigger: node.dataset.trigger ?? "@",
        text: node.dataset.text,
      }).length;
      return;
    }
    if (node instanceof HTMLElement && node.tagName === "BR") {
      total += 1;
      return;
    }
    for (const child of Array.from(node.childNodes)) {
      walk(child);
      if (found) return;
    }
  };

  const countNode = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      total += (node.textContent ?? "").length;
    } else if (node instanceof HTMLElement && node.dataset.composerToken) {
      total += tokenDisplayText({
        type: node.dataset.composerToken === "action" ? "action" : "mention",
        id: node.dataset.id ?? "",
        label: node.dataset.label ?? "",
        trigger: node.dataset.trigger ?? "@",
        text: node.dataset.text,
      }).length;
    } else if (node instanceof HTMLElement && node.tagName === "BR") {
      total += 1;
    } else {
      for (const child of Array.from(node.childNodes)) countNode(child);
    }
  };

  walk(root);
  return total;
}

export function readSelection(input: HTMLElement): ComposerSelection | null {
  if (input instanceof HTMLTextAreaElement) {
    return { anchor: input.selectionStart, focus: input.selectionEnd };
  }
  const sel = window.getSelection();
  if (!sel || !sel.rangeCount) return null;
  if (!sel.anchorNode || !sel.focusNode) return null;
  if (!input.contains(sel.anchorNode) || !input.contains(sel.focusNode))
    return null;
  return {
    anchor: measureOffset(input, sel.anchorNode, sel.anchorOffset),
    focus: measureOffset(input, sel.focusNode, sel.focusOffset),
  };
}

function resolvePoint(
  root: HTMLElement,
  offset: number,
): { node: Node; offset: number } {
  let remaining = Math.max(0, offset);
  const children = Array.from(root.childNodes);
  for (let i = 0; i < children.length; i++) {
    const child = children[i];
    if (child.nodeType === Node.TEXT_NODE) {
      const len = (child.textContent ?? "").length;
      if (remaining <= len) {
        return { node: child, offset: remaining };
      }
      remaining -= len;
    } else if (child instanceof HTMLElement && child.dataset.composerToken) {
      const len = tokenDisplayText({
        type: child.dataset.composerToken === "action" ? "action" : "mention",
        id: child.dataset.id ?? "",
        label: child.dataset.label ?? "",
        trigger: child.dataset.trigger ?? "@",
        text: child.dataset.text,
      }).length;
      if (remaining <= 0) return { node: root, offset: i };
      if (remaining <= len) return { node: root, offset: i + 1 };
      remaining -= len;
    } else if (child instanceof HTMLElement && child.tagName === "BR") {
      if (remaining <= 0) return { node: root, offset: i };
      remaining -= 1;
    }
  }
  return { node: root, offset: root.childNodes.length };
}

export function restoreSelection(
  input: HTMLElement,
  selection: ComposerSelection | null,
): void {
  if (!selection) return;
  if (input instanceof HTMLTextAreaElement) {
    input.setSelectionRange(selection.anchor, selection.focus);
    return;
  }
  if (document.activeElement !== input) return;
  const sel = window.getSelection();
  if (!sel) return;
  const start = resolvePoint(input, Math.min(selection.anchor, selection.focus));
  const end = resolvePoint(input, Math.max(selection.anchor, selection.focus));
  const range = document.createRange();
  range.setStart(start.node, start.offset);
  range.setEnd(end.node, end.offset);
  sel.removeAllRanges();
  sel.addRange(range);
}

export function insertPlainText(input: HTMLElement, text: string): void {
  const sel = window.getSelection();
  if (!sel) return;
  let range: Range;
  if (sel.rangeCount && input.contains(sel.anchorNode)) {
    range = sel.getRangeAt(0);
    range.deleteContents();
  } else {
    range = document.createRange();
    range.selectNodeContents(input);
    range.collapse(false);
  }
  const textNode = document.createTextNode(text);
  range.insertNode(textNode);
  range.setStart(textNode, text.length);
  range.collapse(true);
  sel.removeAllRanges();
  sel.addRange(range);
}

export function currentQuery(
  input: HTMLElement,
  triggers: readonly ComposerTrigger[],
): ActiveQuery | null {
  const sel = window.getSelection();
  if (!sel || !sel.rangeCount || !sel.isCollapsed) return null;
  const node = sel.anchorNode;
  if (!node || node.nodeType !== Node.TEXT_NODE || !input.contains(node)) {
    return null;
  }
  if (node.parentElement?.closest("[data-composer-token]")) return null;
  const textNode = node as Text;
  const caret = sel.anchorOffset;
  const before = textNode.data.slice(0, caret);

  let best: ActiveQuery | null = null;
  for (const trigger of triggers) {
    const idx = before.lastIndexOf(trigger.character);
    if (idx === -1) continue;
    const prevChar = idx > 0 ? before[idx - 1] : "";
    if (prevChar && !/\s/.test(prevChar)) continue;
    const queryText = before.slice(idx + trigger.character.length);
    if (queryText.includes("\n")) continue;
    const candidate: ActiveQuery = {
      character: trigger.character,
      text: queryText,
      key: `${trigger.character}:${idx}:${queryText}`,
      node: textNode,
      start: idx,
      end: caret,
      spaceAfter: /\s/.test(queryText),
    };
    if (!best || candidate.start > best.start) {
      best = candidate;
    }
  }
  return best;
}

export function getFilteredItems(
  trigger: ComposerTrigger | undefined,
  query: ActiveQuery | null,
  contains: (item: string, query: string) => boolean,
): readonly ComposerItemValue[] {
  if (!trigger || !query) return [];
  if (trigger.filter === false || !query.text) return trigger.items;
  return trigger.items.filter((item) => contains(item.label, query.text));
}

export function hasVisibleItems(
  trigger: ComposerTrigger | undefined,
  items: readonly ComposerItemValue[],
): boolean {
  if (!trigger) return false;
  if (trigger.status === "loading" || trigger.status === "error") return true;
  return items.length > 0;
}

export function insertItem(
  input: HTMLElement,
  query: ActiveQuery,
  item: ComposerItemValue,
): void {
  const range = document.createRange();
  range.setStart(query.node, query.start);
  range.setEnd(query.node, query.end);
  range.deleteContents();

  const tokenPart: ComposerTokenPart = {
    type: item.type === "action" ? "action" : "mention",
    id: item.id,
    label: item.label,
    trigger: query.character,
    ...(item.kind ? { kind: item.kind } : {}),
    ...(item.data !== undefined ? { data: item.data } : {}),
    ...(item.text !== undefined ? { text: item.text } : {}),
  };

  const tokenEl = createTokenElement(tokenPart);
  const spaceNode = document.createTextNode(" ");
  range.insertNode(spaceNode);
  range.insertNode(tokenEl);

  const nextRange = document.createRange();
  nextRange.setStart(spaceNode, 1);
  nextRange.collapse(true);
  const sel = window.getSelection();
  sel?.removeAllRanges();
  sel?.addRange(nextRange);
  input.normalize();
}
