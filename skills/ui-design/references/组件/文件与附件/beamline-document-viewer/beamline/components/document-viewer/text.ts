// Text on a page: finding a query or a quote in it, and turning a stretch of it (or a selection) into rects that are
// fractions of the page, so they hold at every zoom.
import type { PageText } from "./engine";

export interface DocumentRect {
  /** Fractions of the page (0–1) from its top left. */
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A stretch of a page's text: [start, end) in PageText.text. */
export interface TextSpan {
  start: number;
  end: number;
}

/** The text with runs of space folded to one and case dropped, and where each folded character came from. */
function fold(text: string) {
  let out = "";
  const from: number[] = [];
  let space = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (/\s/.test(c)) {
      if (space || out === "") continue;
      space = true;
      out += " ";
    } else {
      space = false;
      out += c.toLowerCase();
    }
    from.push(i);
  }
  return { out, from };
}

export const normalize = (q: string) => q.trim().replace(/\s+/g, " ").toLowerCase();

/** Every place `query` occurs in the page's text, case and spacing ignored. */
export function findAll(text: string, query: string): TextSpan[] {
  const q = normalize(query);
  if (!q) return [];
  const { out, from } = fold(text);
  const spans: TextSpan[] = [];
  for (let i = out.indexOf(q); i >= 0; i = out.indexOf(q, i + q.length))
    spans.push({ start: from[i], end: from[i + q.length - 1] + 1 });
  return spans;
}

/** Rects of a span of the page's text, read from the text layer the engine laid out (one span element per item). */
export function spanRects(span: TextSpan, text: PageText, divs: HTMLElement[], page: DOMRect): DocumentRect[] {
  const range = document.createRange();
  const rects: DOMRect[] = [];
  for (let i = 0; i < text.items.length; i++) {
    const from = text.starts[i];
    const to = from + text.items[i].length;
    if (to <= span.start || from >= span.end) continue;
    const node = divs[i]?.firstChild;
    if (!node) continue;
    range.setStart(node, Math.max(span.start, from) - from);
    range.setEnd(node, Math.min(span.end, to) - from);
    rects.push(...range.getClientRects());
  }
  return toFractions(rects, page);
}

/** Client rects → page fractions, one rect per line (pieces on the same line are joined). */
export function toFractions(rects: Iterable<DOMRect>, page: DOMRect): DocumentRect[] {
  const lines: { top: number; bottom: number; left: number; right: number }[] = [];
  for (const r of rects) {
    if (r.width < 0.5 || r.height < 0.5) continue;
    const line = lines.find(
      (l) => Math.abs(l.top - r.top) < r.height * 0.5 && Math.abs(l.bottom - r.bottom) < r.height * 0.5,
    );
    if (line) {
      line.left = Math.min(line.left, r.left);
      line.right = Math.max(line.right, r.right);
      line.top = Math.min(line.top, r.top);
      line.bottom = Math.max(line.bottom, r.bottom);
    } else lines.push({ top: r.top, bottom: r.bottom, left: r.left, right: r.right });
  }
  return lines.map((l) => ({
    x: (l.left - page.left) / page.width,
    y: (l.top - page.top) / page.height,
    width: (l.right - l.left) / page.width,
    height: (l.bottom - l.top) / page.height,
  }));
}

/** The union box of a set of rects, or null. */
export function bounds(rects: DocumentRect[] | undefined): DocumentRect | null {
  if (!rects?.length) return null;
  const x = Math.min(...rects.map((r) => r.x));
  const y = Math.min(...rects.map((r) => r.y));
  const right = Math.max(...rects.map((r) => r.x + r.width));
  const bottom = Math.max(...rects.map((r) => r.y + r.height));
  return { x, y, width: right - x, height: bottom - y };
}
