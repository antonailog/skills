"use client";

import { useMessages } from "../../runtime/localization";
import { english as englishMessages } from "./messages";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { Check, Search } from "lucide-react";
import { useDrag, type DragPoint } from "../../hooks/use-drag";
import { cn } from "../../lib/utils";
import type { PageText, PdfDocument } from "./engine";
import { bounds, findAll, spanRects, type DocumentRect, type TextSpan } from "./text";
import styles from "./document-viewer.module.css";

/** An area being marked, in shares of the page: where the press began and where the hand is. */
type Draft = { x0: number; y0: number; x1: number; y1: number };

export type AnnotationTone = "accent" | "info" | "success" | "warning" | "danger" | "neutral";

export interface DocumentImagePage {
  src: string;
  /** Size at 100 %, in CSS px. */
  width: number;
  height: number;
  alt?: string;
}

/** What the viewer has open: a PDF through the engine, or image pages. */
export type OpenDocument =
  | { kind: "pdf"; pdf: PdfDocument; sizes: { width: number; height: number }[] }
  | { kind: "images"; pages: DocumentImagePage[]; sizes: { width: number; height: number }[] };

/** An annotation as a page draws it: its number in the list and where it sits (found from its quote if need be). */
export interface PageMark {
  id: string;
  /** The pin's text: the annotation's number, or its own mark. */
  number: string;
  kind: "text" | "area";
  tone: AnnotationTone;
  resolved: boolean;
  rects?: DocumentRect[];
  quote?: string;
  label: string;
}

const pct = (v: number) => `${(v * 100).toFixed(3)}%`;
const place = (r: DocumentRect): CSSProperties => ({
  left: pct(r.x),
  top: pct(r.y),
  width: pct(r.width),
  height: pct(r.height),
});

/** Becomes true while `el` is within a screen of the scroller's view. */
function useNear(el: RefObject<HTMLElement | null>, root: RefObject<HTMLElement | null>, margin = "100% 0px") {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const target = el.current;
    if (!target) return;
    const io = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), {
      root: root.current,
      rootMargin: margin,
    });
    io.observe(target);
    return () => io.disconnect();
  }, [el, root, margin]);
  return near;
}

/** Draws a page (or its thumbnail) into a canvas while it is near the view; a new zoom draws a sharp copy in the
 *  background and swaps it in, the old one stretched until then. `forget` clears a page that has gone far away. */
function useDrawn(
  host: RefObject<HTMLDivElement | null>,
  doc: OpenDocument,
  n: number,
  scale: number,
  near: boolean,
  forget: boolean,
) {
  const [drawn, setDrawn] = useState(false);
  const once = useRef(false);
  useEffect(() => {
    // image pages are the browser's to load: once near, an image stays
    if (doc.kind === "images") {
      if (near) setDrawn(true);
      return;
    }
    if (!host.current) return;
    if (!near) {
      if (!forget || !once.current) return;
      const t = window.setTimeout(() => {
        host.current?.replaceChildren();
        once.current = false;
        setDrawn(false);
      }, 1500);
      return () => clearTimeout(t);
    }
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    let job: ReturnType<PdfDocument["render"]> | null = null;
    let live = true;
    // a zoom that is still changing (a held key, a pinch) is drawn once it settles
    const t = window.setTimeout(
      () => {
        job = doc.pdf.render(n, canvas, scale);
        job.done
          .then(() => {
            if (!live || !host.current) return;
            host.current.replaceChildren(canvas);
            once.current = true;
            setDrawn(true);
          })
          .catch(() => {
            /* cancelled, or the document was closed */
          });
      },
      once.current ? 140 : 0,
    );
    return () => {
      live = false;
      clearTimeout(t);
      job?.cancel();
    };
  }, [doc, n, scale, near, forget, host]);
  return drawn;
}

interface PageProps {
  className?: string;
  n: number;
  doc: OpenDocument;
  scale: number;
  root: RefObject<HTMLDivElement | null>;
  hits: TextSpan[];
  /** Index into hits of the current hit, or -1. */
  current: number;
  marks: PageMark[];
  selected: string | null;
  /** The annotation that lights once (its id and a counter, so a second jump to it lights again). */
  flash: { id: string; key: number } | null;
  fresh: ReadonlySet<string>;
  area: boolean;
  total: number;
  onArea: (n: number, rect: DocumentRect) => void;
  onPick: (id: string) => void;
  onResolve: (id: string, rects: DocumentRect[]) => void;
  onCurrentRect: (n: number, rects: DocumentRect[]) => void;
  /** The page's drawn element, or null when it leaves. */
  register: (n: number, el: HTMLDivElement | null) => void;
  children?: ReactNode;
}

export function DocumentPage({
  className,
  n,
  doc,
  scale,
  root,
  hits,
  current,
  marks,
  selected,
  flash,
  fresh,
  area,
  total,
  onArea,
  onPick,
  onResolve,
  onCurrentRect,
  register,
  children,
}: PageProps) {
  const i18n = useMessages("document-viewer", englishMessages);

  const el = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const near = useNear(el, root);
  const drawn = useDrawn(host, doc, n, scale, near, doc.sizes.length > 24);
  const [divs, setDivs] = useState<HTMLElement[] | null>(null);
  const [text, setText] = useState<PageText | null>(null);
  const [hitRects, setHitRects] = useState<DocumentRect[][]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const size = doc.sizes[n - 1];

  useLayoutEffect(() => {
    register(n, el.current);
    return () => register(n, null);
  }, [n, register]);

  // the selectable text: laid out once, it follows the zoom through --total-scale-factor
  useEffect(() => {
    if (!near || doc.kind !== "pdf" || divs || !layer.current) return;
    layer.current.replaceChildren();
    const job = doc.pdf.textLayer(n, layer.current);
    let live = true;
    job.done
      .then((d) => {
        if (!live || !layer.current) return;
        // a cover under the text that spreads over the page while a selection is dragged, so crossing the gaps
        // between lines extends the selection instead of jumping it (the arrangement pdf.js's own viewer uses)
        const end = document.createElement("div");
        end.className = styles.textEnd;
        layer.current.append(end);
        setDivs(d);
      })
      .catch(() => {});
    void doc.pdf.text(n).then((t) => live && setText(t));
    return () => {
      live = false;
      job.cancel();
    };
  }, [near, doc, n, divs]);

  // hits and quotes become rects (fractions of the page) once the text is laid out
  useLayoutEffect(() => {
    const box = el.current?.getBoundingClientRect();
    if (!divs || !text || !box) return setHitRects([]);
    setHitRects(hits.map((h) => spanRects(h, text, divs, box)));
  }, [divs, text, hits]);
  useLayoutEffect(() => {
    const box = el.current?.getBoundingClientRect();
    if (!divs || !text || !box) return;
    for (const m of marks) {
      if (m.rects || !m.quote) continue;
      const span = findAll(text.text, m.quote)[0];
      if (span) onResolve(m.id, spanRects(span, text, divs, box));
    }
  }, [divs, text, marks, onResolve]);
  useEffect(() => {
    const rects = current >= 0 ? hitRects[current] : undefined;
    if (rects?.length) onCurrentRect(n, rects);
  }, [current, hitRects, n, onCurrentRect]);

  const at = (p: DragPoint) => {
    const b = el.current!.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (p.x - b.left) / b.width)),
      y: Math.max(0, Math.min(1, (p.y - b.top) / b.height)),
    };
  };
  const draftRect = draft && {
    x: Math.min(draft.x0, draft.x1),
    y: Math.min(draft.y0, draft.y1),
    width: Math.abs(draft.x1 - draft.x0),
    height: Math.abs(draft.y1 - draft.y0),
  };
  // marking an area on the shared drag: the rectangle follows the hand; Escape or a lost pointer takes it back (the
  // next Escape leaves area mode); the drawn value lives in a ref, so a release reads the last move, not the last render
  const drawing = useRef<Draft | null>(null);
  const draw = (d: Draft | null) => {
    drawing.current = d;
    setDraft(d);
  };
  useDrag(
    el,
    {
      onPress: (p, e) => {
        e.preventDefault();
        const q = at(p);
        draw({ x0: q.x, y0: q.y, x1: q.x, y1: q.y });
      },
      onMove: (p) => {
        const d = drawing.current;
        if (!d) return;
        const q = at(p);
        draw({ ...d, x1: q.x, y1: q.y });
      },
      onEnd: () => {
        const d = drawing.current;
        draw(null);
        if (!d) return;
        const r = {
          x: Math.min(d.x0, d.x1),
          y: Math.min(d.y0, d.y1),
          width: Math.abs(d.x1 - d.x0),
          height: Math.abs(d.y1 - d.y0),
        };
        if (r.width > 0.02 && r.height > 0.01) onArea(n, r);
      },
      onTap: () => draw(null),
      onCancel: () => draw(null),
      onAbandon: () => draw(null),
    },
    { disabled: !area },
  );
  // a click on a mark (through the text above it) picks its annotation
  const onClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (area || (e.target as HTMLElement).closest("button")) return;
    if (!window.getSelection()?.isCollapsed) return;
    const b = el.current!.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width;
    const y = (e.clientY - b.top) / b.height;
    const hit = marks.find((m) =>
      m.rects?.some((r) => x >= r.x && x <= r.x + r.width && y >= r.y - 0.002 && y <= r.y + r.height + 0.002),
    );
    if (hit) onPick(hit.id);
  };

  // pins in the margin, nudged apart when two annotations sit at the same height
  const pinH = 22 / (size.height * scale);
  let floor = -1;
  const pins = marks
    .map((m) => ({ m, y: bounds(m.rects)?.y ?? null }))
    .filter((p): p is { m: PageMark; y: number } => p.y !== null)
    .sort((a, b) => a.y - b.y)
    .map((p) => {
      const y = Math.max(p.y, floor + pinH);
      floor = y;
      return { ...p, y };
    });

  return (
    <div
      ref={el}
      data-slot="document-viewer-page"
      data-page={n}
      data-drawn={drawn ? "" : undefined}
      role="group"
      aria-label={i18n("pageOf", { n: n, total: total })}
      className={cn(styles.page, area && styles.areaMode, className)}
      style={
        {
          width: size.width * scale,
          height: size.height * scale,
          "--total-scale-factor": scale * (96 / 72),
        } as CSSProperties
      }
      onClick={onClick}
    >
      <div aria-hidden className={cn(styles.placeholder, "unmeasured")}>
        <span>{n}</span>
      </div>
      {doc.kind === "pdf" ? (
        <div ref={host} className={styles.canvas} />
      ) : (
        drawn && (
          <img
            className={styles.canvas}
            src={doc.pages[n - 1].src}
            alt={doc.pages[n - 1].alt ?? i18n("page", { n: n })}
            draggable={false}
            onLoad={(e) => e.currentTarget.setAttribute("data-loaded", "")}
          />
        )
      )}
      <div aria-hidden className={styles.marks}>
        {hitRects.map((rects, i) =>
          rects.map((r, j) => (
            <span
              key={`h${i}-${j}`}
              className={styles.hit}
              data-current={i === current ? "" : undefined}
              style={place(r)}
            />
          )),
        )}
        {marks.map((m) =>
          (m.rects ?? []).map((r, j) => (
            <span
              key={`${m.id}-${j}-${flash?.id === m.id ? flash.key : 0}`}
              className={styles.mark}
              data-kind={m.kind}
              data-tone={m.tone}
              data-resolved={m.resolved ? "" : undefined}
              data-selected={selected === m.id ? "" : undefined}
              data-flash={flash?.id === m.id ? "" : undefined}
              data-fresh={fresh.has(m.id) ? "" : undefined}
              style={{ ...place(r), "--i": j } as CSSProperties}
            />
          )),
        )}
        {draftRect && <span className={styles.draft} style={place(draftRect)} />}
      </div>
      {doc.kind === "pdf" && <div ref={layer} data-slot="document-viewer-documentText" className={styles.textLayer} />}
      {pins.map(({ m, y }) => (
        <button
          key={m.id}
          type="button"
          data-slot="document-viewer-pin"
          className={cn(styles.pin, "ix")}
          data-tone={m.tone}
          data-selected={selected === m.id ? "" : undefined}
          data-resolved={m.resolved ? "" : undefined}
          style={{ top: pct(y) }}
          aria-label={m.label}
          aria-pressed={selected === m.id}
          onClick={() => onPick(m.id)}
        >
          {m.resolved ? <Check aria-hidden className="size-3" /> : m.number}
        </button>
      ))}
      {children}
    </div>
  );
}

interface ThumbProps {
  n: number;
  doc: OpenDocument;
  width: number;
  root: RefObject<HTMLDivElement | null>;
  current: boolean;
  hitCount: number;
  markCount: number;
  focusable: boolean;
  onGo: (n: number) => void;
}

/** One page in the rail: drawn small when it scrolls into the rail's view, hatched until then. */
export function Thumb({ n, doc, width, root, current, hitCount, markCount, focusable, onGo }: ThumbProps) {
  const i18n = useMessages("document-viewer", englishMessages);

  const el = useRef<HTMLButtonElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const near = useNear(el, root, "50% 0px");
  const size = doc.sizes[n - 1];
  const scale = width / size.width;
  const drawn = useDrawn(host, doc, n, scale, near, false);
  const parts = [
    i18n("page", { n: n }),
    markCount ? i18n("annotations4", { count: markCount }) : "",
    hitCount ? i18n("hits", { count: hitCount }) : "",
  ];
  return (
    <button
      ref={el}
      type="button"
      data-slot="document-viewer-thumb"
      data-page={n}
      aria-current={current ? "page" : undefined}
      tabIndex={focusable ? 0 : -1}
      aria-label={parts.filter(Boolean).join(", ")}
      className={styles.thumb}
      onClick={() => onGo(n)}
    >
      <span
        className={styles.thumbPaper}
        data-drawn={drawn ? "" : undefined}
        style={{ width, height: size.height * scale }}
      >
        <span aria-hidden className={cn(styles.placeholder, "unmeasured")} />
        {doc.kind === "pdf" ? (
          <div ref={host} className={styles.canvas} />
        ) : (
          drawn && <img className={styles.canvas} src={doc.pages[n - 1].src} alt="" draggable={false} />
        )}
        {(hitCount > 0 || markCount > 0) && (
          <span aria-hidden className={styles.thumbMarks}>
            {hitCount > 0 && (
              <span className={styles.thumbHits}>
                <Search className="size-2.5" />
                {hitCount}
              </span>
            )}
            {markCount > 0 && <span className={styles.thumbNotes}>{markCount}</span>}
          </span>
        )}
      </span>
      <span aria-hidden className={styles.thumbNumber}>
        {n}
      </span>
    </button>
  );
}
