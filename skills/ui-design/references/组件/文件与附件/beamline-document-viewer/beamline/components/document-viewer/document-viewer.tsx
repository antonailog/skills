"use client";

import { createFormatters, FALLBACK_LOCALE } from "../../runtime/messages";
import { createTranslator } from "../../runtime/messages";
import { type Translator } from "../../runtime/messages";
import { useMessages } from "../../runtime/localization";
import { english as englishMessages } from "./messages";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  FileText,
  FileWarning,
  Highlighter,
  Lock,
  MessageSquarePlus,
  MessageSquareText,
  Minus,
  PanelLeft,
  Plus,
  Search,
  SquareDashed,
  Trash2,
  X,
  FilePlus2,
} from "lucide-react";
import { Spinner } from "../spinner/spinner";
import { Avatar } from "../avatar/avatar";
import { BottomSheet } from "../bottom-sheet/bottom-sheet";
import { Button } from "../button/button";
import { DropdownMenu, type MenuItem } from "../dropdown-menu/dropdown-menu";
import { EmptyState } from "../empty-state/empty-state";
import { PasswordField } from "../password-field/password-field";
import { Progress } from "../progress/progress";
import { SearchField } from "../search-field/search-field";
import { SlotText } from "../slot-text/slot-text";
import { Textarea } from "../textarea/textarea";
import { Tooltip } from "../tooltip/tooltip";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { useWidthAs } from "../../hooks/use-content-width";
import { useFlip } from "../../hooks/use-flip";
import { glideProps, useIndicator } from "../../hooks/use-indicator";
import { useMotionTokens } from "../../hooks/use-motion-tokens";
import { cn } from "../../lib/utils";
import { useControllable } from "../../hooks/use-controllable";
import { localId } from "../../lib/id";
import type { PageText, PdfDocument } from "./engine";
import {
  DocumentPage,
  Thumb,
  type AnnotationTone,
  type DocumentImagePage,
  type OpenDocument,
  type PageMark,
} from "./parts";
import { bounds, findAll, normalize, toFractions, type DocumentRect, type TextSpan } from "./text";
import styles from "./document-viewer.module.css";

export type { AnnotationTone, DocumentImagePage, DocumentRect };

export type DocumentZoom = "fit-width" | "fit-page" | number;
export type DocumentSource = string | URL | ArrayBuffer | Uint8Array | Blob;

export interface DocumentAnnotation {
  id: string;
  /** From 1. */
  page: number;
  kind: "text" | "area";
  /** Where it sits, as fractions of the page from its top left. A text annotation may give only its quote. */
  rects?: DocumentRect[];
  /** The text it marks; found on its page when there are no rects. */
  quote?: string;
  comment?: string;
  author?: { name: string; src?: string };
  /** A time, or how it reads ("2h ago"). */
  createdAt?: Date | number | string;
  /** Default accent. */
  tone?: AnnotationTone;
  /** Settled: drawn quieter, its pin shows a check. */
  resolved?: boolean;
  /** A short mark for its pin instead of a number (a change's Δ); it is left out of the numbering. */
  pin?: string;
}

export interface DocumentAnnotationEvent {
  type: "create" | "comment" | "delete";
  id: string;
  /** For create: Highlight, or Comment (a comment is asked for next). */
  intent?: "highlight" | "comment";
}

export type DocumentViewerClassNames = Partial<
  Record<"root" | "toolbar" | "rail" | "pages" | "page" | "panel", string>
>;

export interface DocumentViewerProps {
  /** The PDF: an address, its bytes or a Blob. */
  src?: DocumentSource | null;
  /** Image pages instead of a PDF. */
  pages?: DocumentImagePage[];
  /** The document's name. */
  title?: string;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  zoom?: DocumentZoom;
  defaultZoom?: DocumentZoom;
  onZoomChange?: (zoom: DocumentZoom) => void;
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  annotations?: DocumentAnnotation[];
  defaultAnnotations?: DocumentAnnotation[];
  onAnnotationsChange?: (annotations: DocumentAnnotation[], event: DocumentAnnotationEvent) => void;
  selectedAnnotation?: string | null;
  defaultSelectedAnnotation?: string | null;
  onSelectedAnnotationChange?: (id: string | null) => void;
  /** Offer Highlight, Comment and Mark area. Default true. */
  annotate?: boolean;
  /** Who new annotations belong to. Default { name: "You" }. */
  author?: { name: string; src?: string };
  thumbnails?: boolean;
  defaultThumbnails?: boolean;
  onThumbnailsChange?: (shown: boolean) => void;
  panel?: boolean;
  defaultPanel?: boolean;
  onPanelChange?: (shown: boolean) => void;
  /** false leaves the built-in annotations list out. Default true. */
  annotationsPanel?: boolean;
  /** Your controls at the toolbar's end. */
  actions?: ReactNode;
  /**
   * Saves the markup as a new file; the original never changes. The app draws a marked copy of the document with these
   * annotations and attaches it, saying each phase through `phase` ("rendering", then "attaching"), and resolves with
   * the attached file's name, or rejects with an Error that says why (the toolbar then offers Try again). With it the
   * toolbar offers Save marked copy whenever the markup differs from what was opened or last saved.
   */
  onCommit?: (
    annotations: DocumentAnnotation[],
    phase: (phase: "rendering" | "attaching") => void,
  ) => Promise<{ name: string }>;
  /** Whether there is markup not saved as a copy yet: ask before closing while it is true (the page's own unload is
   *  guarded already). */
  onUnsavedChange?: (unsaved: boolean) => void;
  /** Default 640; "fill" takes its container's height. */
  height?: number | "fill";
  /** Skeleton pages while your app is fetching the file. */
  loading?: boolean;
  /** Default "No document to show". */
  emptyLabel?: string;
  /** Where your app serves pdf.js's worker. */
  workerSrc?: string;
  onLoad?: (info: { pages: number }) => void;
  onError?: (error: Error) => void;
  "aria-label"?: string;
  className?: string;
  classNames?: DocumentViewerClassNames;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

const STEPS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];
const clampScale = (s: number) => Math.min(4, Math.max(0.25, s));
const percent = (s: number, locale = FALLBACK_LOCALE) =>
  createFormatters(locale).number(s, { style: "percent", maximumFractionDigits: 0 });
function when(
  t: DocumentAnnotation["createdAt"],
  i18n: Translator<typeof englishMessages> = createTranslator("document-viewer", englishMessages),
) {
  if (t === undefined) return "";
  if (typeof t === "string") return t;
  const d = new Date(t);
  return Date.now() - d.getTime() < 60_000
    ? i18n("justNow")
    : i18n.date(d, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}
/** What went wrong, in words a reader can act on. */
function reason(
  error: unknown,
  i18n: Translator<typeof englishMessages> = createTranslator("document-viewer", englishMessages),
) {
  const name = (error as Error)?.name ?? "";
  const message = (error as Error)?.message ?? "";
  if (name === "InvalidPDFException") return i18n("theFileIsNotAPDFOr");
  const status = /\b(\d{3})\b/.exec(message)?.[1];
  if (name === "ResponseException" || name === "MissingPDFException")
    return status ? i18n("theFileCouldNotBeFetched", { status: status }) : i18n("theFileCouldNotBeFetched2");
  return message || i18n("somethingWentWrongWhileOpeningIt");
}

/**
 * A PDF or a paged document, read and marked up in place. Pages are drawn only as they come into view (hatched until
 * then) and sharpened in the background after a zoom; the search marks every hit across the document and steps
 * through them; selected text or a dragged area becomes an annotation with a comment, listed beside the pages and
 * numbered in their margin. pdf.js is fetched the first time a PDF is opened.
 */
export function DocumentViewer({
  src,
  pages: imagePages,
  title,
  page: pageProp,
  defaultPage = 1,
  onPageChange,
  zoom: zoomProp,
  defaultZoom = "fit-width",
  onZoomChange,
  query: queryProp,
  defaultQuery = "",
  onQueryChange,
  annotations: annotationsProp,
  defaultAnnotations = [],
  onAnnotationsChange,
  selectedAnnotation: selectedProp,
  defaultSelectedAnnotation = null,
  onSelectedAnnotationChange,
  annotate = true,
  author: authorProp,
  thumbnails: thumbnailsProp,
  defaultThumbnails,
  onThumbnailsChange,
  panel: panelProp,
  defaultPanel,
  onPanelChange,
  annotationsPanel = true,
  actions,
  onCommit,
  onUnsavedChange,
  height = 640,
  loading,
  emptyLabel: emptyLabelProp,
  workerSrc,
  onLoad,
  onError,
  "aria-label": ariaLabel,
  className,
  classNames,
  style,
  ref,
}: DocumentViewerProps) {
  const i18n = useMessages("document-viewer", englishMessages);
  const author = authorProp ?? { name: i18n("you") };
  const emptyLabel = emptyLabelProp === undefined ? i18n("emptyLabel") : emptyLabelProp;

  const root = useRef<HTMLDivElement>(null);
  const attach = useComposedRef(root, ref);
  const scroller = useRef<HTMLDivElement>(null);
  const uid = useId();
  const motion = useMotionTokens(root);
  // compact: a phone or a narrow pane (sheets, a folded toolbar); roomy: the annotations panel fits beside the pages
  const room = useWidthAs(root, (w) => (w < 420 ? 0 : w < 860 ? 1 : 2), 2);
  const compact = room === 0;

  // ── state ──
  const [page, setPage] = useControllable(pageProp, defaultPage, onPageChange);
  const [zoom, setZoom] = useControllable<DocumentZoom>(zoomProp, defaultZoom, onZoomChange);
  const [query, setQuery] = useControllable(queryProp, defaultQuery, onQueryChange);
  // a change also says what happened to which note, so that event is reported beside the list
  const [list, setList] = useControllable(annotationsProp, defaultAnnotations);
  const [selected, setSelected] = useControllable<string | null>(
    selectedProp,
    defaultSelectedAnnotation,
    onSelectedAnnotationChange,
  );
  const [thumbnailsValue, setRail] = useControllable<boolean | undefined, boolean>(
    thumbnailsProp,
    defaultThumbnails,
    onThumbnailsChange,
  );
  const rail = thumbnailsValue ?? room > 0;
  const [panelValue, setPanel] = useControllable<boolean | undefined, boolean>(panelProp, defaultPanel, onPanelChange);
  const panel = annotationsPanel && (panelValue ?? (room === 2 && list.length > 0));
  const [doc, setDoc] = useState<OpenDocument | null>(null);
  const [status, setStatus] = useState<"empty" | "loading" | "ready" | "error" | "locked">("loading");
  const [progress, setProgress] = useState<number | null>(null);
  const [failure, setFailure] = useState<string>("");
  const [locked, setLocked] = useState<{ wrong: boolean } | null>(null);
  const [password, setPassword] = useState("");
  const [attempt, setAttempt] = useState(0);
  const answer = useRef<((password: string | null) => void) | null>(null);
  const [roomBox, setRoomBox] = useState<{ w: number; h: number; pad: number } | null>(null);
  const [texts, setTexts] = useState<(PageText | null)[] | null>(null);
  const [hitIndex, setHitIndex] = useState(0);
  const [area, setArea] = useState(false);
  const [sel, setSel] = useState<{ page: number; rects: DocumentRect[]; quote: string } | null>(null);
  const [resolvedRects, setResolvedRects] = useState<Record<string, DocumentRect[]>>({});
  const [flash, setFlash] = useState<{ id: string; key: number } | null>(null);
  const [fresh, setFresh] = useState<ReadonlySet<string>>(new Set());
  const [editing, setEditing] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const pageEls = useRef(new Map<number, HTMLDivElement>());
  const anchor = useRef<{ page: number; fy: number; fx: number; oy: number; ox: number } | null>(null);
  const jumping = useRef(false);
  const fromScroll = useRef(page);
  const pending = useRef<"hit" | string | null>(null);
  const currentRects = useRef<{ page: number; rects: DocumentRect[] } | null>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const pinch = useRef<{ d0: number; cx: number; cy: number; k: number } | null>(null);
  const label = ariaLabel ?? title ?? i18n("document");
  const total = doc?.sizes.length ?? 0;

  const setAnnotations = (next: DocumentAnnotation[], event: DocumentAnnotationEvent) => {
    setList(next);
    onAnnotationsChange?.(next, event);
  };

  // ── saving the markup as a copy ──
  // the markup as it was opened or last saved; anything else is unsaved
  const sig = (l: DocumentAnnotation[]) =>
    JSON.stringify(l.map((a) => [a.id, a.page, a.rects, a.quote, a.comment, a.tone]));
  const [savedSig, setSavedSig] = useState(() => sig(list));
  type Commit =
    | { state: "idle" }
    | { state: "rendering" | "attaching" }
    | { state: "failed"; reason: string }
    | { state: "attached"; name: string };
  const [commit, setCommit] = useState<Commit>({ state: "idle" });
  const unsaved = !!onCommit && sig(list) !== savedSig;
  const busy = commit.state === "rendering" || commit.state === "attaching";
  const unsavedRef = useRef(onUnsavedChange);
  unsavedRef.current = onUnsavedChange;
  useEffect(() => unsavedRef.current?.(unsaved), [unsaved]);
  // leaving the page with unsaved markup asks first (the browser's own prompt)
  useEffect(() => {
    if (!unsaved) return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    /* disabled beforeunload in candidate gallery */ void ask;
    return () => void ask;
  }, [unsaved]);
  const save = () => {
    if (!onCommit || busy) return;
    const marks = list;
    setCommit({ state: "rendering" });
    onCommit(marks, (phase) => setCommit({ state: phase })).then(
      ({ name }) => {
        setSavedSig(sig(marks));
        setCommit({ state: "attached", name });
      },
      (error: unknown) =>
        setCommit({ state: "failed", reason: error instanceof Error ? error.message : String(error ?? "") }),
    );
  };
  const commitWords =
    commit.state === "rendering"
      ? i18n("drawingCopy")
      : commit.state === "attaching"
        ? i18n("attachingCopy")
        : commit.state === "failed"
          ? commit.reason
            ? i18n("attachFailed", { reason: commit.reason })
            : i18n("attachFailedNoReason")
          : commit.state === "attached" && !unsaved
            ? i18n("attachedCopy", { name: commit.name })
            : "";
  // drawn in the toolbar, read when it renders (after the document's state below)
  // in the toolbar's end; on a phone a slim strip of its own under the toolbar, only while there is something to say
  const commitBar = (strip = false) =>
    onCommit &&
    (unsaved || commit.state !== "idle") && (
      <div
        data-slot="document-viewer-commit"
        data-state={unsaved && !busy && commit.state !== "failed" ? "unsaved" : commit.state}
        className={cn(styles.commit, strip && styles.commitStrip)}
      >
        <span role="status" className={cn(styles.commitWords, commit.state === "failed" && styles.commitFailed)}>
          {busy && <Spinner size="sm" label={commitWords} />}
          {commit.state === "attached" && !unsaved && <Check aria-hidden className={styles.commitDone} />}
          {commitWords && <span className={styles.commitText}>{commitWords}</span>}
        </span>
        {commit.state === "failed" ? (
          <Button size="sm" variant="secondary" onClick={save}>
            {i18n("tryAgain")}
          </Button>
        ) : (
          unsaved &&
          !busy && (
            <Button size="sm" variant="secondary" onClick={save} disabled={!ready}>
              <FilePlus2 aria-hidden />
              {i18n("saveMarkedCopy")}
            </Button>
          )
        )}
      </div>
    );

  // ── opening the document ──
  useEffect(() => {
    if (imagePages?.length) {
      setDoc({
        kind: "images",
        pages: imagePages,
        sizes: imagePages.map((p) => ({ width: p.width, height: p.height })),
      });
      setStatus("ready");
      return;
    }
    setDoc(null);
    setTexts(null);
    setResolvedRects({});
    if (!src) {
      setStatus("empty");
      return;
    }
    let live = true;
    let opened: PdfDocument | null = null;
    setStatus("loading");
    setProgress(null);
    setLocked(null);
    import("./engine")
      .then(({ openPdf, LockedError }) =>
        openPdf(src, {
          workerSrc,
          onProgress: (share) => live && setProgress(share),
          onPassword: (wrong) =>
            new Promise<string | null>((resolve) => {
              if (!live) return resolve(null);
              answer.current = resolve;
              setLocked({ wrong });
              setStatus("locked");
            }),
        }).catch((error) => {
          if (error instanceof LockedError) throw Object.assign(new Error("locked"), { locked: true });
          throw error;
        }),
      )
      .then((pdf) => {
        if (!live) return pdf.destroy();
        opened = pdf;
        answer.current = null;
        setLocked(null);
        setPassword("");
        setDoc({ kind: "pdf", pdf, sizes: pdf.sizes });
        setStatus("ready");
        onLoad?.({ pages: pdf.pages });
      })
      .catch((error: Error & { locked?: boolean }) => {
        if (!live) return;
        if (error.locked) return;
        setFailure(reason(error, i18n));
        setStatus("error");
        onError?.(error);
      });
    return () => {
      live = false;
      answer.current?.(null);
      answer.current = null;
      opened?.destroy();
    };
  }, [src, imagePages, attempt, workerSrc, i18n]); // eslint-disable-line react-hooks/exhaustive-deps -- callbacks are read when they fire

  // ── room and zoom ──
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const measure = () => {
      const stack = el.firstElementChild as HTMLElement | null;
      const css = stack && getComputedStyle(stack);
      // the room the stack's own margins take (the pins' margin on both sides, or one on a phone)
      const pad = css ? (parseFloat(css.paddingInlineStart) || 0) + (parseFloat(css.paddingInlineEnd) || 0) : 0;
      setRoomBox((b) =>
        b && b.w === el.clientWidth && b.h === el.clientHeight && b.pad === pad
          ? b
          : { w: el.clientWidth, h: el.clientHeight, pad },
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [status]);
  const scale = useMemo(() => {
    if (typeof zoom === "number") return clampScale(zoom);
    if (!doc || !roomBox) return 1;
    const widest = Math.max(...doc.sizes.map((s) => s.width));
    const fitW = (roomBox.w - roomBox.pad) / widest;
    if (zoom === "fit-width") return clampScale(Math.min(fitW, 2));
    const s = doc.sizes[Math.min(doc.sizes.length, Math.max(1, page)) - 1];
    return clampScale(Math.min(fitW, (roomBox.h - 32) / s.height));
  }, [zoom, doc, roomBox, page]);

  /** Remembers where the reader is (a page and a point in it), so a zoom keeps them there. */
  const keepPlace = (ox = 0, oy = 0) => {
    const el = scroller.current;
    const p = pageEls.current.get(page);
    if (!el || !p) return;
    anchor.current = {
      page,
      fy: (el.scrollTop + oy - p.offsetTop) / p.offsetHeight,
      fx: (el.scrollLeft + ox - p.offsetLeft) / p.offsetWidth,
      oy,
      ox,
    };
  };
  useLayoutEffect(() => {
    const a = anchor.current;
    const el = scroller.current;
    const p = a && pageEls.current.get(a.page);
    if (!a || !el || !p) return;
    el.scrollTop = p.offsetTop + a.fy * p.offsetHeight - a.oy;
    if (el.scrollWidth > el.clientWidth) el.scrollLeft = p.offsetLeft + a.fx * p.offsetWidth - a.ox;
    anchor.current = null;
  }, [scale]);
  const zoomTo = (z: DocumentZoom, ox?: number, oy?: number) => {
    keepPlace(ox, oy);
    setZoom(typeof z === "number" ? clampScale(z) : z);
  };
  const zoomStep = (dir: 1 | -1) => {
    const next = dir > 0 ? STEPS.find((s) => s > scale + 0.001) : [...STEPS].reverse().find((s) => s < scale - 0.001);
    if (next) zoomTo(next);
  };
  // ⌘/Ctrl + wheel (and a trackpad pinch) zooms around the pointer
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const b = el.getBoundingClientRect();
      keepPlace(e.clientX - b.left, e.clientY - b.top);
      setZoom(clampScale(Math.round(scale * Math.exp(-e.deltaY * 0.01) * 100) / 100));
    };
    // two fingers on a touch screen: the pages scale with the pinch at once (a transform), and the zoom is set,
    // around the pinch's centre, when the fingers lift
    const stack = () => el.firstElementChild as HTMLElement | null;
    const spread = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 2) return;
      const b = el.getBoundingClientRect();
      pinch.current = {
        d0: spread(e.touches),
        cx: (e.touches[0].clientX + e.touches[1].clientX) / 2 - b.left,
        cy: (e.touches[0].clientY + e.touches[1].clientY) / 2 - b.top,
        k: 1,
      };
      const s = stack();
      if (s) s.style.transformOrigin = `${el.scrollLeft + pinch.current.cx}px ${el.scrollTop + pinch.current.cy}px`;
    };
    const onTouchMove = (e: TouchEvent) => {
      const p = pinch.current;
      if (!p || e.touches.length !== 2) return;
      e.preventDefault();
      p.k = clampScale(scale * (spread(e.touches) / p.d0)) / scale;
      const s = stack();
      if (s) s.style.transform = `scale(${p.k})`;
    };
    const onTouchEnd = () => {
      if (!pinch.current) return;
      const { k, cx, cy } = pinch.current;
      pinch.current = null;
      const s = stack();
      if (s) s.style.transform = "";
      if (Math.abs(k - 1) < 0.02) return;
      keepPlace(cx, cy);
      setZoom(clampScale(Math.round(scale * k * 100) / 100));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd);
    el.addEventListener("touchcancel", onTouchEnd);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
    };
  });

  // ── pages and scrolling ──
  const register = useCallback((n: number, el: HTMLDivElement | null) => {
    if (el) pageEls.current.set(n, el);
    else pageEls.current.delete(n);
  }, []);
  const glide = (top: number, left?: number) => {
    const el = scroller.current;
    if (!el) return;
    jumping.current = true;
    const done = () => {
      jumping.current = false;
      onScroll();
    };
    if (motion.reduced) {
      el.scrollTo({ top, left });
      done();
      return;
    }
    el.addEventListener("scrollend", done, { once: true });
    window.setTimeout(() => jumping.current && done(), 900);
    el.scrollTo({ top, left, behavior: "smooth" });
  };
  const goTo = (n: number) => {
    if (!total) return;
    const k = Math.min(total, Math.max(1, n));
    const p = pageEls.current.get(k);
    if (!p) return;
    fromScroll.current = k;
    setPage(k);
    glide(p.offsetTop - 12);
  };
  /** Glides so a rect of a page sits in the middle of the view. */
  const reveal = (n: number, r: DocumentRect | null) => {
    const el = scroller.current;
    const p = pageEls.current.get(n);
    if (!el || !p) return;
    if (!r) return goTo(n);
    const top = p.offsetTop + (r.y + r.height / 2) * p.offsetHeight - el.clientHeight / 2;
    const left =
      el.scrollWidth > el.clientWidth
        ? p.offsetLeft + (r.x + r.width / 2) * p.offsetWidth - el.clientWidth / 2
        : undefined;
    if (page !== n) {
      fromScroll.current = n;
      setPage(n);
    }
    glide(Math.max(0, top), left);
  };
  const onScroll = () => {
    const el = scroller.current;
    if (!el || jumping.current || !total) return;
    const line = el.scrollTop + el.clientHeight * 0.4;
    let n = 1;
    for (let k = 1; k <= total; k++) {
      const p = pageEls.current.get(k);
      if (p && p.offsetTop <= line) n = k;
    }
    if (n !== page) {
      fromScroll.current = n;
      setPage(n);
    }
  };
  // a page set from outside scrolls there
  useEffect(() => {
    if (status !== "ready" || page === fromScroll.current) return;
    goTo(page);
  }, [page, status]); // eslint-disable-line react-hooks/exhaustive-deps -- only when the page itself changes
  // the first page asked for is where the document opens
  useLayoutEffect(() => {
    if (status !== "ready" || !roomBox) return;
    const p = pageEls.current.get(page);
    if (p && page > 1 && scroller.current) scroller.current.scrollTop = p.offsetTop - 12;
  }, [status, doc, !!roomBox]); // eslint-disable-line react-hooks/exhaustive-deps -- once per document

  // ── search ──
  const q = normalize(query);
  useEffect(() => {
    if (!q || doc?.kind !== "pdf" || texts) return;
    let live = true;
    const pdf = doc.pdf;
    void Promise.all(Array.from({ length: pdf.pages }, (_, i) => pdf.text(i + 1).catch(() => null))).then(
      (t) => live && setTexts(t),
    );
    return () => {
      live = false;
    };
  }, [q, doc, texts]);
  const hits = useMemo(() => {
    const out: { page: number; span: TextSpan }[] = [];
    if (!q || !texts) return out;
    texts.forEach((t, i) => t && findAll(t.text, q).forEach((span) => out.push({ page: i + 1, span })));
    return out;
  }, [q, texts]);
  const hitsByPage = useMemo(() => {
    const m = new Map<number, TextSpan[]>();
    for (const h of hits) m.set(h.page, [...(m.get(h.page) ?? []), h.span]);
    return m;
  }, [hits]);
  const current = hits.length ? hits[Math.min(hitIndex, hits.length - 1)] : null;
  const toHit = (index: number) => {
    const h = hits[index];
    if (!h) return;
    setHitIndex(index);
    pending.current = "hit";
    currentRects.current = null;
    const p = pageEls.current.get(h.page);
    // a hit on a page already laid out reports its place at once; otherwise go to its page and wait for it
    if (p && page !== h.page) goTo(h.page);
  };
  const step = (dir: 1 | -1) =>
    hits.length && toHit((Math.min(hitIndex, hits.length - 1) + dir + hits.length) % hits.length);
  // a new search starts at the first hit from the page being read
  useEffect(() => {
    if (!hits.length) return;
    const first = hits.findIndex((h) => h.page >= page);
    toHit(first < 0 ? 0 : first);
  }, [q, texts]); // eslint-disable-line react-hooks/exhaustive-deps -- only when the search or the text changes
  const onCurrentRect = useCallback(
    (n: number, rects: DocumentRect[]) => {
      currentRects.current = { page: n, rects };
      if (pending.current === "hit") {
        pending.current = null;
        reveal(n, bounds(rects));
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reveal reads the latest layout through refs
    [page, total],
  );

  // ── annotations ──
  const ordered = useMemo(() => {
    const y = (a: DocumentAnnotation) => bounds(a.rects ?? resolvedRects[a.id])?.y ?? 0;
    return [...list].sort((a, b) => a.page - b.page || y(a) - y(b));
  }, [list, resolvedRects]);
  // numbered in reading order; an annotation with a mark of its own (a change) keeps it and takes no number
  const number = useMemo(() => {
    let n = 0;
    return new Map(ordered.map((a) => [a.id, a.pin ?? String(++n)]));
  }, [ordered]);
  const marksByPage = useMemo(() => {
    const m = new Map<number, PageMark[]>();
    for (const a of ordered) {
      const n = number.get(a.id)!;
      const words = a.comment ? `: ${a.comment}` : a.quote ? `: “${a.quote}”` : "";
      m.set(a.page, [
        ...(m.get(a.page) ?? []),
        {
          id: a.id,
          number: n,
          kind: a.kind,
          tone: a.tone ?? "accent",
          resolved: !!a.resolved,
          rects: a.rects ?? resolvedRects[a.id],
          quote: a.quote,
          label: `${a.pin ? i18n("mark") : i18n("annotation")} ${n}${a.resolved ? i18n("resolved2") : ""}${words}`,
        },
      ]);
    }
    return m;
  }, [ordered, number, resolvedRects, i18n]);
  const onResolve = useCallback((id: string, rects: DocumentRect[]) => {
    setResolvedRects((r) => (r[id] ? r : { ...r, [id]: rects }));
  }, []);
  const lightUp = (id: string) => setFlash((f) => ({ id, key: (f?.key ?? 0) + 1 }));
  /** Selects an annotation; from the list (or from outside) it also jumps there and lights it. */
  const pick = (id: string | null, jump: boolean) => {
    if (id !== selected) setSelected(id);
    if (!id) return;
    if (jump) {
      const a = list.find((x) => x.id === id);
      if (!a) return;
      const rects = a.rects ?? resolvedRects[a.id];
      if (rects) reveal(a.page, bounds(rects));
      else {
        pending.current = id;
        goTo(a.page);
      }
    }
    lightUp(id);
  };
  // an annotation found from its quote after a jump to its page: finish the jump
  useEffect(() => {
    const id = pending.current;
    if (!id || id === "hit" || !resolvedRects[id]) return;
    pending.current = null;
    const a = list.find((x) => x.id === id);
    if (a) reveal(a.page, bounds(resolvedRects[id]));
  }, [resolvedRects]); // eslint-disable-line react-hooks/exhaustive-deps -- when a quote is found
  // selected from outside (your own list): jump to it
  const lastSelected = useRef(selected);
  useEffect(() => {
    if (selected === lastSelected.current) return;
    lastSelected.current = selected;
    if (selected && selectedProp !== undefined && status === "ready") pick(selected, true);
  }, [selected, status]); // eslint-disable-line react-hooks/exhaustive-deps -- only when the selection changes
  const select = (id: string | null, jump: boolean) => {
    lastSelected.current = id;
    pick(id, jump);
  };
  useEffect(() => {
    if (!fresh.size) return;
    const t = window.setTimeout(() => setFresh(new Set()), 900);
    return () => clearTimeout(t);
  }, [fresh]);

  const create = (a: Omit<DocumentAnnotation, "id" | "author" | "createdAt">, intent: "highlight" | "comment") => {
    const id = localId(`annotation-${uid.replace(/:/g, "")}`);
    const made: DocumentAnnotation = { ...a, id, author, createdAt: Date.now() };
    setAnnotations([...list, made], { type: "create", id, intent });
    setFresh(new Set([id]));
    lastSelected.current = id;
    setSelected(id);
    if (intent === "comment") {
      setEditing(id);
      if (annotationsPanel) setPanel(true);
    }
    window.getSelection()?.removeAllRanges();
    setSel(null);
  };
  const comment = (id: string, text: string) => {
    setAnnotations(
      list.map((a) => (a.id === id ? { ...a, comment: text } : a)),
      { type: "comment", id },
    );
    setEditing(null);
  };
  const remove = (id: string) => {
    setAnnotations(
      list.filter((a) => a.id !== id),
      { type: "delete", id },
    );
    if (selected === id) setSelected(null);
    if (editing === id) setEditing(null);
  };
  const onArea = (n: number, rect: DocumentRect) => {
    setArea(false);
    create({ page: n, kind: "area", rects: [rect] }, "comment");
  };
  const markHit = () => {
    if (!current || !texts || currentRects.current?.page !== current.page) return;
    const t = texts[current.page - 1];
    create(
      {
        page: current.page,
        kind: "text",
        rects: currentRects.current.rects,
        quote: t?.text.slice(current.span.start, current.span.end).trim(),
      },
      "highlight",
    );
  };

  // selected text in one page becomes an offer: Highlight or Comment
  const readSelection = () => {
    if (!annotate || area) return;
    const s = window.getSelection();
    if (!s || s.isCollapsed || !s.rangeCount) return setSel(null);
    const range = s.getRangeAt(0);
    const layerOf = (node: Node | null) =>
      (node instanceof Element ? node : node?.parentElement)?.closest<HTMLElement>(`.${styles.textLayer}`) ?? null;
    const layer = layerOf(range.startContainer);
    if (!layer || layer !== layerOf(range.endContainer) || !scroller.current?.contains(layer)) return setSel(null);
    const pageEl = layer.closest<HTMLElement>("[data-page]")!;
    const quote = s.toString().replace(/\s+/g, " ").trim();
    if (!quote) return setSel(null);
    setSel({
      page: Number(pageEl.dataset.page),
      rects: toFractions(range.getClientRects(), pageEl.getBoundingClientRect()),
      quote,
    });
  };
  useEffect(() => {
    if (!sel) return;
    const off = () => {
      if (window.getSelection()?.isCollapsed) setSel(null);
    };
    document.addEventListener("selectionchange", off);
    return () => document.removeEventListener("selectionchange", off);
  }, [sel]);

  // ── keyboard ──
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget && !(e.target as HTMLElement).closest(`.${styles.textLayer}`)) return;
    const keys: Record<string, () => void> = {
      ArrowRight: () => goTo(page + 1),
      ArrowLeft: () => goTo(page - 1),
      PageDown: () => goTo(page + 1),
      PageUp: () => goTo(page - 1),
      Home: () => goTo(1),
      End: () => goTo(total),
      "+": () => zoomStep(1),
      "=": () => zoomStep(1),
      "-": () => zoomStep(-1),
      "0": () => zoomTo("fit-width"),
      "9": () => zoomTo("fit-page"),
      Escape: () => {
        setArea(false);
        setSel(null);
        window.getSelection()?.removeAllRanges();
      },
    };
    const run = !e.metaKey && !e.ctrlKey && !e.altKey ? keys[e.key] : undefined;
    if (run && status === "ready") {
      e.preventDefault();
      run();
    }
  };
  const onRootKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "f" && doc?.kind === "pdf") {
      e.preventDefault();
      setSearchOpen(true);
      requestAnimationFrame(() => searchInput.current?.focus());
    }
    if (e.key === "Escape" && area) setArea(false);
  };

  // ── thumbnails rail ──
  const railScroll = useRef<HTMLDivElement>(null);
  const [plateHost, plate] = useIndicator<HTMLDivElement>("[aria-current=page]", `${page}-${rail}-${total}`);
  // the current page's thumbnail stays in the rail's view
  useEffect(() => {
    const t = railScroll.current?.querySelector<HTMLElement>(`[data-page="${page}"]`);
    t?.scrollIntoView({ block: "nearest" });
  }, [page, rail]);
  const onRailKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const d = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const k = Math.min(total, Math.max(1, page + d));
    goTo(k);
    railScroll.current?.querySelector<HTMLElement>(`[data-page="${k}"]`)?.focus();
  };
  const markCounts = useMemo(() => {
    const m = new Map<number, number>();
    for (const a of list) m.set(a.page, (m.get(a.page) ?? 0) + 1);
    return m;
  }, [list]);
  const thumbWidth = compact ? 112 : 96;
  const thumbs = doc && (
    <div ref={plateHost} className={styles.thumbs} onKeyDown={onRailKey} role="group" aria-label={i18n("pages")}>
      {plate && <span aria-hidden className={cn(styles.plate, "glide glide-2d")} {...glideProps(plate)} />}
      {doc.sizes.map((_, i) => (
        <Thumb
          key={i}
          n={i + 1}
          doc={doc}
          width={thumbWidth}
          root={railScroll}
          current={page === i + 1}
          hitCount={hitsByPage.get(i + 1)?.length ?? 0}
          markCount={markCounts.get(i + 1) ?? 0}
          focusable={page === i + 1}
          onGo={(n) => {
            goTo(n);
            if (compact) setRail(false);
          }}
        />
      ))}
    </div>
  );

  // ── the annotations list ──
  const listEl = useRef<HTMLOListElement>(null);
  useFlip(listEl);
  useEffect(() => {
    if (!selected || !panel) return;
    listEl.current
      ?.querySelector<HTMLElement>(`[data-annotation="${CSS.escape(selected)}"]`)
      ?.scrollIntoView({ block: "nearest", behavior: motion.reduced ? "auto" : "smooth" });
  }, [selected, panel]); // eslint-disable-line react-hooks/exhaustive-deps -- when the selection or the panel changes
  const onListKey = (e: KeyboardEvent<HTMLOListElement>) => {
    const items = [
      ...(listEl.current?.querySelectorAll<HTMLElement>("[data-slot=document-viewer-annotation-go]") ?? []),
    ];
    const at = items.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    const d = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (d) {
      e.preventDefault();
      items[Math.min(items.length - 1, Math.max(0, at + d))]?.focus();
    }
    if (e.key === "Delete" || e.key === "Backspace") {
      const a = ordered[at];
      if (a && a.author?.name === author.name) {
        e.preventDefault();
        remove(a.id);
        requestAnimationFrame(() => items[Math.max(0, at - 1)]?.focus());
      }
    }
  };
  const annotationList = (
    <div className={styles.panelBody}>
      {ordered.length === 0 ? (
        <EmptyState
          size="sm"
          icon={<Highlighter aria-hidden />}
          title={i18n("noAnnotationsYet")}
          description={annotate ? i18n("selectTextToHighlightItOrMark") : undefined}
        />
      ) : (
        <ol ref={listEl} className={styles.list} onKeyDown={onListKey} aria-label={i18n("annotations")}>
          {ordered.map((a) => {
            const n = number.get(a.id)!;
            const own = a.author?.name === author.name;
            const isEditing = editing === a.id;
            return (
              <li
                key={a.id}
                data-flip={a.id}
                data-annotation={a.id}
                data-slot="document-viewer-annotation"
                data-selected={selected === a.id ? "" : undefined}
                data-tone={a.tone ?? "accent"}
                data-resolved={a.resolved ? "" : undefined}
                className={cn(styles.item, "reveal-host")}
              >
                <button
                  type="button"
                  data-slot="document-viewer-annotation-go"
                  className={styles.itemGo}
                  aria-current={selected === a.id ? "true" : undefined}
                  onClick={() => {
                    select(a.id, true);
                    if (compact) setPanel(false);
                  }}
                >
                  <span className={styles.itemHead}>
                    <span aria-hidden className={styles.itemPin}>
                      {n}
                    </span>
                    {a.kind === "area" ? (
                      <SquareDashed aria-hidden className="size-3.5" />
                    ) : (
                      <Highlighter aria-hidden className="size-3.5" />
                    )}
                    <span className={styles.itemKind}>
                      {a.kind === "area" ? i18n("area") : i18n("highlight")} {i18n("page2", { page: a.page })}
                    </span>
                    {a.resolved && <span className={styles.itemResolved}>{i18n("resolved")}</span>}
                  </span>
                  {a.quote && <q className={styles.quote}>{a.quote}</q>}
                  {a.comment && !isEditing && <span className={styles.comment}>{a.comment}</span>}
                  <span className={styles.itemFoot}>
                    {a.author && <Avatar name={a.author.name} src={a.author.src} size="xs" />}
                    <span>{a.author?.name}</span>
                    {a.createdAt !== undefined && <span className={styles.itemTime}>{when(a.createdAt, i18n)}</span>}
                  </span>
                </button>
                {isEditing ? (
                  <CommentEditor
                    initial={a.comment ?? ""}
                    onSave={(text) => comment(a.id, text)}
                    onCancel={() => setEditing(null)}
                  />
                ) : (
                  (own || (!a.comment && annotate)) && (
                    <span className={cn(styles.itemTools, "reveal")}>
                      {annotate && own && (
                        <Button variant="ghost" size="sm" onClick={() => setEditing(a.id)}>
                          {a.comment ? i18n("edit") : i18n("addAComment")}
                        </Button>
                      )}
                      {own && (
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={i18n("deleteAnnotation", { n: n })}
                          onClick={() => remove(a.id)}
                        >
                          <Trash2 aria-hidden />
                        </Button>
                      )}
                    </span>
                  )
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );

  // ── the toolbar ──
  const zoomItems: MenuItem[] = [
    {
      heading: i18n("fit"),
      label: i18n("fitWidth"),
      type: "radio",
      checked: zoom === "fit-width",
      shortcut: "0",
      onSelect: () => zoomTo("fit-width"),
    },
    {
      label: i18n("fitPage"),
      type: "radio",
      checked: zoom === "fit-page",
      shortcut: "9",
      onSelect: () => zoomTo("fit-page"),
    },
    ...[0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4].map((s, i): MenuItem => ({
      heading: i === 0 ? i18n("zoom2") : undefined,
      separatorBefore: i === 0,
      label: percent(s, i18n.locale),
      type: "radio",
      checked: zoom === s,
      onSelect: () => zoomTo(s),
    })),
  ];
  const ready = status === "ready" && !loading && !!doc;
  const canSearch = ready && doc.kind === "pdf";
  const searchBox = canSearch && (
    <div className={styles.search} data-open={searchOpen ? "" : undefined}>
      <SearchField
        ref={searchInput}
        label={i18n("search", { label: label })}
        size="sm"
        shortcut={compact ? undefined : "/"}
        placeholder={i18n("search2")}
        value={query}
        onValueChange={(v) => {
          setQuery(v);
          setHitIndex(0);
        }}
        loading={!!q && !texts}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            step(e.shiftKey ? -1 : 1);
          }
          if (e.key === "Escape" && !query && compact) setSearchOpen(false);
        }}
      />
      {q && texts && (
        <span className={styles.hits} aria-live="polite" data-slot="document-viewer-hits">
          {hits.length
            ? i18n("of", { value: Math.min(hitIndex, hits.length - 1) + 1, length: hits.length })
            : i18n("noHits")}
        </span>
      )}
      {hits.length > 0 && (
        <span className={styles.stepper}>
          <Button variant="ghost" size="sm" aria-label={i18n("previousHit")} onClick={() => step(-1)}>
            <ChevronUp aria-hidden />
          </Button>
          <Button variant="ghost" size="sm" aria-label={i18n("nextHit")} onClick={() => step(1)}>
            <ChevronDown aria-hidden />
          </Button>
          {annotate && (
            <Tooltip content={i18n("highlightThisHit")}>
              <Button variant="ghost" size="sm" aria-label={i18n("highlightThisHit")} onClick={markHit}>
                <Highlighter aria-hidden />
              </Button>
            </Tooltip>
          )}
        </span>
      )}
      {compact && (
        <Button
          variant="ghost"
          size="sm"
          aria-label={i18n("closeSearch")}
          onClick={() => {
            setQuery("");
            setSearchOpen(false);
          }}
        >
          <X aria-hidden />
        </Button>
      )}
    </div>
  );

  const toolbar = (
    <div data-slot="document-viewer-toolbar" className={cn(styles.toolbar, classNames?.toolbar)}>
      {compact && searchOpen ? (
        searchBox
      ) : (
        <>
          {compact ? (
            // a phone: the page number is the way to the pages (a sheet of thumbnails)
            <Button
              variant="ghost"
              size="sm"
              disabled={!ready}
              aria-label={i18n("pagesPageOf", { page: page, total: total })}
              aria-haspopup="dialog"
              className={styles.pageButton}
              onClick={() => setRail(true)}
            >
              <PanelLeft aria-hidden />
              <span className={styles.pageCount}>
                {total ? page : "–"}
                <span className={styles.pageOf}>/ {total || "–"}</span>
              </span>
            </Button>
          ) : (
            <>
              <Tooltip content={rail ? i18n("hidePages") : i18n("showPages")}>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={i18n("pages")}
                  aria-pressed={rail}
                  disabled={!ready}
                  onClick={() => {
                    const next = !rail;
                    setRail(next);
                    if (next && room < 2) setPanel(false);
                  }}
                >
                  <PanelLeft aria-hidden />
                </Button>
              </Tooltip>
              <div className={styles.pager}>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={i18n("previousPage")}
                  disabled={!ready || page <= 1}
                  onClick={() => goTo(page - 1)}
                >
                  <ChevronLeft aria-hidden />
                </Button>
                <PageField page={page} total={total} disabled={!ready} onGo={goTo} />
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={i18n("nextPage")}
                  disabled={!ready || page >= total}
                  onClick={() => goTo(page + 1)}
                >
                  <ChevronRight aria-hidden />
                </Button>
              </div>
            </>
          )}
          <div className={styles.zoom}>
            {!compact && (
              <Button
                variant="ghost"
                size="sm"
                aria-label={i18n("zoomOut")}
                disabled={!ready || scale <= 0.25}
                onClick={() => zoomStep(-1)}
              >
                <Minus aria-hidden />
              </Button>
            )}
            <DropdownMenu
              label={i18n("zoom", { value: percent(scale, i18n.locale) })}
              items={zoomItems}
              trigger={
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={!ready}
                  aria-label={ready ? i18n("zoom", { value: percent(scale, i18n.locale) }) : i18n("zoom2")}
                  iconOnly={false}
                  className={styles.zoomTrigger}
                >
                  {ready ? <SlotText value={Math.round(scale * 100)} format={(v) => `${v} %`} /> : <span>–</span>}
                  <ChevronDown aria-hidden className="size-3.5 opacity-70" />
                </Button>
              }
            />
            {!compact && (
              <Button
                variant="ghost"
                size="sm"
                aria-label={i18n("zoomIn")}
                disabled={!ready || scale >= 4}
                onClick={() => zoomStep(1)}
              >
                <Plus aria-hidden />
              </Button>
            )}
          </div>
          {compact
            ? canSearch && (
                <Button variant="ghost" size="sm" aria-label={i18n("search2")} onClick={() => setSearchOpen(true)}>
                  <Search aria-hidden />
                </Button>
              )
            : searchBox}
          <div className={styles.end}>
            {annotate && (
              <Tooltip content={area ? i18n("stopMarkingEsc") : i18n("markAnArea")}>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={i18n("markAnArea")}
                  aria-pressed={area}
                  disabled={!ready}
                  className={styles.toggle}
                  onClick={() => {
                    setArea(!area);
                    setSel(null);
                  }}
                >
                  <SquareDashed aria-hidden />
                </Button>
              </Tooltip>
            )}
            {annotationsPanel && (annotate || list.length > 0) && (
              <Tooltip content={panel ? i18n("hideAnnotations") : i18n("showAnnotations")}>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={i18n("annotations2", { length: list.length })}
                  aria-pressed={panel}
                  iconOnly={list.length === 0}
                  disabled={!ready}
                  className={styles.toggle}
                  onClick={() => {
                    const next = !panel;
                    setPanel(next);
                    if (next && room < 2) setRail(false);
                  }}
                >
                  <MessageSquareText aria-hidden />
                  {list.length > 0 && <SlotText value={list.length} className={styles.count} />}
                </Button>
              </Tooltip>
            )}
            {!compact && commitBar()}
            {actions}
          </div>
        </>
      )}
    </div>
  );

  // ── states over the pages ──
  let over: ReactNode = null;
  if (loading || status === "loading")
    over = (
      <div className={styles.skeleton} aria-busy data-slot="document-viewer-loading">
        <span className="sr-only">{i18n("opening", { label: label })}</span>
        {progress !== null && (
          <Progress
            value={Math.round(progress * 100)}
            size="sm"
            label={i18n("opening2")}
            showValue
            className={styles.progress}
          />
        )}
        {[0, 1, 2].map((i) => (
          <span key={i} aria-hidden className={cn(styles.skeletonPage, "sheen")} />
        ))}
      </div>
    );
  else if (status === "empty")
    over = <EmptyState icon={<FileText aria-hidden />} title={emptyLabel} className={styles.state} />;
  else if (status === "error")
    over = (
      <EmptyState
        icon={<FileWarning aria-hidden />}
        title={i18n("couldNotOpen", { value: title ?? i18n("theDocument") })}
        description={failure}
        action={
          <Button variant="secondary" onClick={() => setAttempt((a) => a + 1)}>
            {i18n("tryAgain")}
          </Button>
        }
        className={styles.state}
      />
    );
  else if (status === "locked" && locked)
    over = (
      <form
        className={cn(styles.locked, "m-surface")}
        data-slot="document-viewer-locked"
        onSubmit={(e) => {
          e.preventDefault();
          if (!password) return;
          const send = answer.current;
          answer.current = null;
          setStatus("loading");
          send?.(password);
        }}
      >
        <span aria-hidden className={styles.lockIcon}>
          <Lock className="size-5" />
        </span>
        <h3 className={styles.lockTitle}>
          {title ? i18n("isLocked", { title: title }) : i18n("thisDocumentIsLocked")}
        </h3>
        <p className={styles.lockText}>{i18n("enterItsPasswordToOpenIt")}</p>
        <PasswordField
          label={i18n("password")}
          value={password}
          onChange={(e) => setPassword(e.currentTarget.value)}
          autoComplete="off"
          error={locked.wrong ? i18n("thatPasswordDidNotOpenIt") : undefined}
        />
        <Button type="submit" variant="primary" disabled={!password}>
          {i18n("open")}
        </Button>
      </form>
    );

  const fill = height === "fill";
  const railBody = (
    <div ref={railScroll} className={styles.railScroll}>
      {thumbs}
    </div>
  );
  return (
    <div
      ref={attach}
      data-slot="document-viewer"
      data-compact={compact ? "" : undefined}
      data-area={area ? "" : undefined}
      aria-label={label}
      role="region"
      aria-busy={status === "loading" || loading || undefined}
      className={cn(styles.root, "m-surface", fill && styles.fill, classNames?.root, className)}
      style={{ ...style, ...(fill ? null : { "--_height": `${height}px` }) } as CSSProperties}
      onKeyDown={onRootKeyDown}
    >
      {toolbar}
      {compact && commitBar(true)}
      <div className={styles.body}>
        {ready && rail && !compact && (
          <aside
            data-slot="document-viewer-rail"
            className={cn(styles.rail, classNames?.rail)}
            aria-label={i18n("pages")}
          >
            {railBody}
          </aside>
        )}
        <div className={styles.frame}>
          <div
            ref={scroller}
            data-slot="document-viewer-pages"
            className={cn(styles.pages, classNames?.pages)}
            tabIndex={0}
            role="document"
            aria-label={i18n("pageOf2", { label: label, page: page, value: total || "…" })}
            onScroll={onScroll}
            onKeyDown={onKeyDown}
            onPointerDown={(e) => {
              const layer = (e.target as HTMLElement).closest(`.${styles.textLayer}`);
              if (!layer || area) return;
              layer.setAttribute("data-selecting", "");
              const done = () => {
                layer.removeAttribute("data-selecting");
                readSelection();
              };
              document.addEventListener("pointerup", done, { once: true });
            }}
            onKeyUp={(e) => e.shiftKey && readSelection()}
          >
            <div className={styles.stack}>
              {over ??
                (doc &&
                  doc.sizes.map((_, i) => {
                    const n = i + 1;
                    const pageHits = hitsByPage.get(n) ?? [];
                    return (
                      <DocumentPage
                        key={n}
                        className={classNames?.page}
                        n={n}
                        doc={doc}
                        scale={scale}
                        root={scroller}
                        hits={pageHits}
                        current={current && current.page === n ? pageHits.indexOf(current.span) : -1}
                        marks={marksByPage.get(n) ?? EMPTY}
                        selected={selected}
                        flash={flash}
                        fresh={fresh}
                        area={area}
                        total={total}
                        onArea={onArea}
                        onPick={(id) => select(id, false)}
                        onResolve={onResolve}
                        onCurrentRect={onCurrentRect}
                        register={register}
                      >
                        {sel?.page === n && (
                          <SelectionBar
                            rect={bounds(sel.rects)!}
                            onHighlight={() =>
                              create({ page: n, kind: "text", rects: sel.rects, quote: sel.quote }, "highlight")
                            }
                            onComment={() =>
                              create({ page: n, kind: "text", rects: sel.rects, quote: sel.quote }, "comment")
                            }
                          />
                        )}
                      </DocumentPage>
                    );
                  }))}
            </div>
          </div>
          {area && ready && (
            <p className={cn(styles.areaHint, "m-overlay")} role="status">
              {i18n("dragAcrossAPageToMarkAn")}
            </p>
          )}
        </div>
        {ready && panel && !compact && (
          <aside
            data-slot="document-viewer-panel"
            className={cn(styles.panel, classNames?.panel)}
            aria-label={i18n("annotations")}
          >
            <div className={styles.panelHead}>
              <span className={styles.panelTitle}>{i18n("annotations")}</span>
              <span className={styles.panelCount}>{list.length}</span>
            </div>
            {annotationList}
          </aside>
        )}
      </div>
      {compact && ready && (
        <>
          <BottomSheet title={i18n("pages")} open={rail} onOpenChange={setRail} detents={[0.5, 0.92]}>
            {railBody}
          </BottomSheet>
          {annotationsPanel && (
            <BottomSheet
              title={i18n("annotations3", { length: list.length })}
              open={panel}
              onOpenChange={setPanel}
              detents={[0.55, 0.92]}
            >
              {annotationList}
            </BottomSheet>
          )}
        </>
      )}
    </div>
  );
}

const EMPTY: PageMark[] = [];

/** The page number field: type a page and press Enter. */
function PageField({
  page,
  total,
  disabled,
  onGo,
}: {
  page: number;
  total: number;
  disabled: boolean;
  onGo: (n: number) => void;
}) {
  const i18n = useMessages("document-viewer", englishMessages);

  const [draft, setDraft] = useState<string | null>(null);
  return (
    <label className={styles.pageField}>
      <span className="sr-only">{i18n("page3")}</span>
      <input
        className={cn(styles.pageInput, "m-field")}
        inputMode="numeric"
        disabled={disabled}
        value={draft ?? (total ? String(page) : "–")}
        size={Math.max(2, String(total).length)}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => setDraft(e.currentTarget.value.replace(/\D/g, ""))}
        onBlur={() => setDraft(null)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && draft) {
            onGo(Number(draft));
            setDraft(null);
          }
          if (e.key === "Escape") setDraft(null);
        }}
      />
      <span className={styles.pageTotal}>
        {i18n("of2")} {total || "–"}
      </span>
    </label>
  );
}

/** Over selected text: Highlight it, or highlight it and write a comment. Pressing keeps the selection. */
function SelectionBar({
  rect,
  onHighlight,
  onComment,
}: {
  rect: DocumentRect;
  onHighlight: () => void;
  onComment: () => void;
}) {
  const i18n = useMessages("document-viewer", englishMessages);

  return (
    <div
      data-slot="document-viewer-selection-bar"
      className={cn(styles.selectionBar, "m-overlay")}
      style={{ left: `${(rect.x + rect.width / 2) * 100}%`, top: `${rect.y * 100}%` } as CSSProperties}
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onPointerUp={(e) => e.stopPropagation()}
    >
      <Button variant="ghost" size="sm" onClick={onHighlight}>
        <Highlighter aria-hidden />
        {i18n("highlight")}
      </Button>
      <Button variant="ghost" size="sm" onClick={onComment}>
        <MessageSquarePlus aria-hidden />
        {i18n("comment")}
      </Button>
    </div>
  );
}

/** A comment being written: ⌘Enter saves, Escape cancels. */
function CommentEditor({
  initial,
  onSave,
  onCancel,
}: {
  initial: string;
  onSave: (text: string) => void;
  onCancel: () => void;
}) {
  const i18n = useMessages("document-viewer", englishMessages);

  const [text, setText] = useState(initial);
  return (
    <div className={styles.editor} data-slot="document-viewer-editor">
      <Textarea
        label={i18n("comment")}
        hideLabel
        autoGrow
        rows={2}
        maxRows={6}
        autoFocus
        placeholder={i18n("writeAComment")}
        value={text}
        onChange={(e) => setText(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && text.trim()) {
            e.preventDefault();
            onSave(text.trim());
          }
          if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            onCancel();
          }
        }}
      />
      <span className={styles.editorActions}>
        <Button variant="ghost" size="sm" onClick={onCancel}>
          {i18n("cancel")}
        </Button>
        <Button variant="primary" size="sm" disabled={!text.trim()} onClick={() => onSave(text.trim())}>
          {i18n("save")}
        </Button>
      </span>
    </div>
  );
}

export default DocumentViewer;
