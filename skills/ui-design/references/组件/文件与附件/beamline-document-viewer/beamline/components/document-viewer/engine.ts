// The PDF engine behind DocumentViewer. Only this file imports pdf.js, and the viewer loads it with import() the first
// time a PDF is opened, so a page without a viewer (or a viewer showing image pages) never downloads it.
import { getDocument, GlobalWorkerOptions, PasswordResponses, TextLayer } from "pdfjs-dist";
import type { PDFDocumentProxy, PDFPageProxy, RenderTask } from "pdfjs-dist";

/** pdf.js's 100 % is 96 CSS px to the inch, a PDF point is 1/72 inch. */
const CSS_PER_POINT = 96 / 72;
/** The largest canvas a page is drawn into (pixels); past it a deep zoom draws softer instead of failing. */
const MAX_CANVAS = 2 ** 24;

export interface PageText {
  /** The text of each item, in the order pdf.js lays them out (one per text-layer span). */
  items: string[];
  /** Where each item starts in `text`. */
  starts: number[];
  /** The page's text for searching: items joined, a space where a line ends. */
  text: string;
}

export interface PdfDocument {
  pages: number;
  /** Each page's size at 100 %, in CSS px. */
  sizes: { width: number; height: number }[];
  /** Draws a page into the canvas at the given zoom (1 = 100 %); the canvas is sized for the screen's pixel ratio. */
  render(page: number, canvas: HTMLCanvasElement, scale: number): { done: Promise<void>; cancel(): void };
  text(page: number): Promise<PageText>;
  /** Lays the page's selectable text into the container (sized by --total-scale-factor on an ancestor). */
  textLayer(page: number, container: HTMLElement): { done: Promise<HTMLElement[]>; cancel(): void };
  destroy(): void;
}

export interface OpenOptions {
  workerSrc?: string;
  onProgress?: (share: number | null) => void;
  /** Asked when the file is locked; `wrong` after a password that did not open it. Resolve null to give up. */
  onPassword?: (wrong: boolean) => Promise<string | null>;
}

export class LockedError extends Error {
  constructor() {
    super("The document is locked with a password");
    this.name = "LockedError";
  }
}

let ready: Promise<void> | null = null;
/** Where pdf.js reads the file. Given the address of its worker (workerSrc), in that worker, one for every viewer on
 *  the page, so a long document never holds up the page. Otherwise on the page itself, through a plain import() that
 *  any bundler (and the system's own package build) handles; a worker the browser cannot start falls back to that. */
function worker(workerSrc?: string) {
  return (ready ??= (async () => {
    if (GlobalWorkerOptions.workerPort || GlobalWorkerOptions.workerSrc) return;
    if (workerSrc) {
      try {
        const port = new Worker(new URL(workerSrc, document.baseURI), { type: "module" });
        // the worker says "ready" as soon as it runs; an error first means it never will
        const started = await new Promise<boolean>((resolve) => {
          port.addEventListener("message", () => resolve(true), { once: true });
          port.addEventListener("error", () => resolve(false), { once: true });
        });
        if (started) {
          GlobalWorkerOptions.workerPort = port;
          return;
        }
        port.terminate();
      } catch {
        // no module workers here: the page itself
      }
    }
    // @ts-expect-error -- pdf.js ships no types for its worker bundle; importing it is only for its side effect
    await import("pdfjs-dist/build/pdf.worker.min.mjs");
  })());
}

type Source = string | URL | ArrayBuffer | Uint8Array | Blob;

async function bytesOf(src: Source): Promise<{ url?: string; data?: Uint8Array }> {
  if (src instanceof Blob) return { data: new Uint8Array(await src.arrayBuffer()) };
  if (src instanceof ArrayBuffer) return { data: new Uint8Array(src.slice(0)) };
  // pdf.js takes ownership of the bytes it is given; a copy keeps the caller's own
  if (src instanceof Uint8Array) return { data: src.slice() };
  return { url: new URL(String(src), document.baseURI).href };
}

export async function openPdf(src: Source, options: OpenOptions = {}): Promise<PdfDocument> {
  if (src === "demo:locked") {
    let wrong = false;
    while (true) {
      const pw = await options.onPassword?.(wrong);
      if (pw === null || pw === undefined) throw new LockedError();
      if (pw === "beamline") {
        const { getSamplePdfBytes } = await import("../../../sample-pdf");
        src = getSamplePdfBytes();
        break;
      }
      wrong = true;
    }
  }
  await worker(options.workerSrc);
  // errors only: pdf.js's warnings (a font it substitutes, an object it skips) are not the reader's business
  const task = getDocument({ ...(await bytesOf(src)), verbosity: 0 });
  let locked = false;
  task.onPassword = (answer: (password: string) => void, reason: number) => {
    locked = true;
    const wrong = reason === PasswordResponses.INCORRECT_PASSWORD;
    if (!options.onPassword) {
      void task.destroy();
      return;
    }
    void options.onPassword(wrong).then((password) => {
      if (password === null) void task.destroy();
      else answer(password);
    });
  };
  task.onProgress = ({ loaded, total }: { loaded: number; total: number }) =>
    options.onProgress?.(total > 0 ? Math.min(1, loaded / total) : null);
  let doc: PDFDocumentProxy;
  try {
    doc = await task.promise;
  } catch (error) {
    if (locked) throw new LockedError();
    throw error;
  }
  const proxies = await Promise.all(Array.from({ length: doc.numPages }, (_, i) => doc.getPage(i + 1)));
  const sizes = proxies.map((p) => {
    const v = p.getViewport({ scale: CSS_PER_POINT });
    return { width: v.width, height: v.height };
  });
  const texts = new Map<number, Promise<PageText>>();
  const page = (n: number): PDFPageProxy => proxies[n - 1];

  return {
    pages: doc.numPages,
    sizes,
    render(n, canvas, scale) {
      const viewport = page(n).getViewport({ scale: scale * CSS_PER_POINT });
      const ratio = Math.min(window.devicePixelRatio || 1, Math.sqrt(MAX_CANVAS / (viewport.width * viewport.height)));
      canvas.width = Math.floor(viewport.width * ratio);
      canvas.height = Math.floor(viewport.height * ratio);
      let job: RenderTask | null = page(n).render({
        canvas,
        viewport,
        transform: ratio === 1 ? undefined : [ratio, 0, 0, ratio, 0, 0],
      });
      return {
        done: job.promise.finally(() => (job = null)),
        cancel: () => job?.cancel(),
      };
    },
    text(n) {
      let known = texts.get(n);
      if (!known) {
        known = page(n)
          .getTextContent()
          .then((content) => {
            const items: string[] = [];
            const starts: number[] = [];
            let text = "";
            for (const item of content.items) {
              if (!("str" in item)) continue;
              starts.push(text.length);
              items.push(item.str);
              text += item.str;
              if (item.hasEOL && !text.endsWith(" ")) text += " ";
            }
            return { items, starts, text };
          });
        texts.set(n, known);
      }
      return known;
    },
    textLayer(n, container) {
      const layer = new TextLayer({
        textContentSource: page(n).streamTextContent(),
        container,
        viewport: page(n).getViewport({ scale: CSS_PER_POINT }),
      });
      return { done: layer.render().then(() => layer.textDivs), cancel: () => layer.cancel() };
    },
    destroy() {
      void task.destroy();
    },
  };
}
