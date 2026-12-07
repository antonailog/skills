"use client";

import { renderMermaidSVG } from "beautiful-mermaid";
import { Maximize2, Minus, Plus, RotateCcw, X } from "lucide-react";
import {
  type FC,
  type ReactNode,
  memo,
  type ComponentProps,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

export type MermaidDiagramProps = {
  code: string;
  className?: string;
  /** Renders a skeleton instead of the diagram while `true`. */
  streaming?: boolean;
  /** Portal target for the zoom lightbox (keeps overlay inside the demo frame). */
  portalContainer?: HTMLElement | null;
  /** Controlled lightbox open state (optional). */
  lightboxOpen?: boolean;
  onLightboxOpenChange?: (open: boolean) => void;
};

const MIN_SCALE = 0.5;
const MAX_SCALE = 4;

const DANGLING_LINK = /(?:--|==|-\.|~~)[-.=~]*[>ox]?\s*(?:\|[^|]*\|)?$/;

const isIncompleteDiagram = (code: string, svg: string) => {
  if (/^<svg\b[^>]*\swidth="0"/.test(svg)) return true;
  const lines = code
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("%%"));
  return (
    /^(?:graph|flowchart)\b/i.test(lines[0] ?? "") &&
    lines.slice(1).some((line) => DANGLING_LINK.test(line))
  );
};

const CSS_IMPORT =
  /@import\s*(?:url\(\s*(?:"[^"]*"|'[^']*'|[^)]*)\s*\)|"[^"]*"|'[^']*')[^;]*(?:;|$)/g;

const SVG_STYLE = /<style\b[^>]*>([\s\S]*?)<\/style>/;

const splitSvgStyles = (svg: string) => {
  let css = "";
  let markup = svg;
  for (
    let match = SVG_STYLE.exec(markup);
    match;
    match = SVG_STYLE.exec(markup)
  ) {
    css += match[1];
    markup =
      markup.slice(0, match.index) +
      markup.slice(match.index + match[0].length);
  }
  return {
    markup: markup.replace(
      /(<[^>]*?)\sstyle="([^"]*)"/g,
      '$1 data-aui-style="$2"',
    ),
    css: css.replace(CSS_IMPORT, "").trim(),
  };
};

type StyleRoot = Document | ShadowRoot;
type AdoptedSheet = { sheet: CSSStyleSheet; count: number };

const adoptedStyles = new WeakMap<StyleRoot, Map<string, AdoptedSheet>>();

const SCOPE = "[data-aui-mermaid-svg]";

const adoptStyles = (root: StyleRoot, css: string) => {
  const sheets = adoptedStyles.get(root) ?? new Map<string, AdoptedSheet>();
  adoptedStyles.set(root, sheets);
  let entry = sheets.get(css);
  if (!entry) {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    for (const rule of sheet.cssRules) {
      if (rule instanceof CSSStyleRule) {
        rule.selectorText = `:where(${SCOPE}) :is(${rule.selectorText})`;
      }
    }
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
    entry = { sheet, count: 0 };
    sheets.set(css, entry);
  }
  entry.count++;
  const adopted = entry;
  return () => {
    if (--adopted.count > 0) return;
    root.adoptedStyleSheets = root.adoptedStyleSheets.filter(
      (s) => s !== adopted.sheet,
    );
    sheets.delete(css);
  };
};

const subscribeNothing = () => () => {};

const supportsAdoptedStyles = () =>
  typeof CSSStyleSheet === "function" &&
  "replaceSync" in CSSStyleSheet.prototype &&
  "adoptedStyleSheets" in document;

type MermaidSvgProps = Omit<
  ComponentProps<"div">,
  "dangerouslySetInnerHTML"
> & {
  svg: string;
};

function MermaidSvg({ svg, ...props }: MermaidSvgProps) {
  const ref = useRef<HTMLDivElement>(null);
  const constructable = useSyncExternalStore(
    subscribeNothing,
    supportsAdoptedStyles,
    () => false,
  );
  const { markup, css } = useMemo(() => splitSvgStyles(svg), [svg]);

  useLayoutEffect(() => {
    const container = ref.current;
    if (!constructable || !container) return;
    for (const el of container.querySelectorAll<SVGElement>(
      "[data-aui-style]",
    )) {
      for (const declaration of (el.dataset["auiStyle"] ?? "").split(";")) {
        const colon = declaration.indexOf(":");
        if (colon <= 0) continue;
        el.style.setProperty(
          declaration.slice(0, colon).trim(),
          declaration.slice(colon + 1).trim(),
        );
      }
    }
    if (!css) return;
    const root = container.getRootNode();
    const styleRoot =
      root instanceof ShadowRoot ? root : container.ownerDocument;
    if (!("adoptedStyleSheets" in styleRoot)) return;
    return adoptStyles(styleRoot, css);
  }, [constructable, markup, css]);

  return (
    <div
      ref={ref}
      {...props}
      data-aui-mermaid-svg=""
      dangerouslySetInnerHTML={{ __html: constructable ? markup : svg }}
    />
  );
}

type MermaidZoomProps = {
  svg: string;
  children: ReactNode;
  portalContainer?: HTMLElement | null;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

function MermaidZoom({
  svg,
  children,
  portalContainer,
  open: openProp,
  onOpenChange,
}: MermaidZoomProps) {
  const [innerOpen, setInnerOpen] = useState(false);
  const isOpen = openProp !== undefined ? openProp : innerOpen;
  const setIsOpen = useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInnerOpen(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );

  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);
  const transformRef = useRef(transform);
  transformRef.current = transform;

  const zoomSvg = useMemo(
    () =>
      svg
        .replace(/id="([^"]+)"/g, 'id="$1-zoom"')
        .replace(/url\(#([^)]+)\)/g, "url(#$1-zoom)")
        .replace(/(href|xlink:href)="#([^"]+)"/g, '$1="#$2-zoom"'),
    [svg],
  );

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setTransform({ x: 0, y: 0, scale: 1 });
    triggerRef.current?.focus();
  }, [setIsOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
        return;
      }
      if (e.key !== "Tab") return;
      const focusables = overlayRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      const first = focusables?.[0];
      const last = focusables?.[focusables.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleClose]);

  const zoomBy = useCallback((factor: number, cx?: number, cy?: number) => {
    setTransform((t) => {
      const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, t.scale * factor));
      const ratio = scale / t.scale;
      if (cx === undefined || cy === undefined) {
        const viewport = viewportRef.current;
        cx = (viewport?.clientWidth ?? 0) / 2;
        cy = (viewport?.clientHeight ?? 0) / 2;
      }
      return {
        scale,
        x: cx - (cx - t.x) * ratio,
        y: cy - (cy - t.y) * ratio,
      };
    });
  }, []);

  const onWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();
      const viewport = viewportRef.current;
      if (!viewport) return;
      const rect = viewport.getBoundingClientRect();
      zoomBy(
        Math.exp(-e.deltaY * 0.0015),
        e.clientX - rect.left,
        e.clientY - rect.top,
      );
    },
    [zoomBy],
  );

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const t = transformRef.current;
    drag.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: t.x,
      originY: t.y,
    };
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    setTransform((t) => ({
      ...t,
      x: d.originX + e.clientX - d.startX,
      y: d.originY + e.clientY - d.startY,
    }));
  }, []);

  const onPointerUp = useCallback(() => {
    drag.current = null;
  }, []);

  const overlay = isOpen ? (
    <div
      ref={overlayRef}
      data-slot="mermaid-zoom-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Diagram"
      className={cn(
        "aui-mermaid-zoom-overlay fade-in animate-in inset-0 z-40 bg-background/95 backdrop-blur-xs duration-200",
        portalContainer ? "absolute" : "absolute",
      )}
    >
      <div
        ref={viewportRef}
        className="aui-mermaid-zoom-viewport h-full w-full cursor-grab touch-none overflow-hidden active:cursor-grabbing"
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <MermaidSvg
          data-slot="mermaid-zoom-content"
          className="aui-mermaid-zoom-content flex h-full w-full items-center justify-center p-6 [&_svg]:max-h-[440px] [&_svg]:max-w-[90%]"
          style={{
            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
            transformOrigin: "0 0",
          }}
          svg={zoomSvg}
        />
      </div>
      <div
        data-slot="mermaid-zoom-toolbar"
        className="aui-mermaid-zoom-toolbar absolute top-3 right-3 flex items-center gap-1 rounded-lg border border-border bg-background p-1 shadow-sm"
      >
        <span className="px-2 font-mono text-[11px] text-muted-foreground tabular-nums">
          {Math.round(transform.scale * 100)}%
        </span>
        <button
          type="button"
          aria-label="Zoom in"
          onClick={() => zoomBy(1.25)}
          className="cursor-pointer rounded-sm p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Plus className="size-4" />
        </button>
        <button
          type="button"
          aria-label="Zoom out"
          onClick={() => zoomBy(0.8)}
          className="cursor-pointer rounded-sm p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Minus className="size-4" />
        </button>
        <button
          type="button"
          aria-label="Reset zoom"
          onClick={() => setTransform({ x: 0, y: 0, scale: 1 })}
          className="cursor-pointer rounded-sm p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <RotateCcw className="size-4" />
        </button>
        <button
          ref={closeRef}
          type="button"
          aria-label="Close"
          onClick={handleClose}
          className="cursor-pointer rounded-sm p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  ) : null;

  return (
    <div
      data-slot="mermaid-zoom-wrap"
      className="aui-mermaid-zoom-wrap group/mermaid relative"
    >
      {children}
      <button
        ref={triggerRef}
        type="button"
        data-slot="mermaid-zoom-trigger"
        aria-label="Expand diagram"
        onClick={() => setIsOpen(true)}
        className="aui-mermaid-zoom-trigger absolute top-2 right-2 cursor-pointer rounded-md border border-border bg-background p-1.5 text-muted-foreground opacity-0 transition group-hover/mermaid:opacity-100 hover:border-muted-foreground/70 hover:text-foreground focus-visible:opacity-100"
      >
        <Maximize2 className="size-3.5" />
      </button>
      {overlay && (portalContainer ? createPortal(overlay, portalContainer) : overlay)}
    </div>
  );
}

const MermaidDiagramImpl: FC<MermaidDiagramProps> = ({
  code,
  className,
  streaming = false,
  portalContainer,
  lightboxOpen,
  onLightboxOpenChange,
}) => {
  const result = useMemo(() => {
    if (streaming) return null;
    try {
      const svg = renderMermaidSVG(code, {
        bg: "var(--background)",
        fg: "var(--foreground)",
        muted: "var(--muted-foreground)",
        border: "var(--border)",
        accent: "var(--foreground)",
        transparent: true,
      });
      if (isIncompleteDiagram(code, svg)) {
        throw new Error("Incomplete mermaid diagram");
      }
      return { svg, error: null };
    } catch (err) {
      return {
        svg: null,
        error: err instanceof Error ? err : new Error(String(err)),
      };
    }
  }, [streaming, code]);

  if (!result) {
    return (
      <div
        data-slot="mermaid-skeleton"
        aria-label="Rendering diagram"
        className={cn(
          "aui-mermaid-skeleton flex h-44 animate-pulse items-center justify-center gap-3 rounded-lg bg-muted p-4",
          className,
        )}
      >
        <div className="h-8 w-20 rounded-md bg-muted-foreground/20" />
        <div className="h-px w-10 bg-muted-foreground/20" />
        <div className="h-8 w-20 rounded-md bg-muted-foreground/20" />
        <div className="h-px w-10 bg-muted-foreground/20" />
        <div className="h-8 w-20 rounded-md bg-muted-foreground/20" />
      </div>
    );
  }

  if (result.error) {
    return (
      <div
        data-slot="mermaid-fallback"
        className={cn(
          "aui-mermaid-fallback rounded-lg bg-muted/75",
          className,
        )}
      >
        <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed">
          {code.trim()}
        </pre>
        <p className="border-t border-border px-4 py-1.5 text-xs text-muted-foreground">
          diagram could not be rendered
        </p>
      </div>
    );
  }

  return (
    <MermaidZoom
      svg={result.svg}
      portalContainer={portalContainer}
      open={lightboxOpen}
      onOpenChange={onLightboxOpenChange}
    >
      <MermaidSvg
        data-slot="mermaid-diagram"
        className={cn(
          "aui-mermaid-diagram overflow-x-auto rounded-lg bg-muted/40 p-4 [&_svg]:mx-auto [&_svg]:h-auto [&_svg]:max-h-[340px] [&_svg]:max-w-full",
          className,
        )}
        svg={result.svg}
      />
    </MermaidZoom>
  );
};

const MermaidDiagram = memo(
  MermaidDiagramImpl,
) as unknown as FC<MermaidDiagramProps> & {
  Zoom: typeof MermaidZoom;
};

MermaidDiagram.displayName = "MermaidDiagram";
MermaidDiagram.Zoom = MermaidZoom;

export { MermaidDiagram, MermaidZoom };
