"use client";

import {
  Children,
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export type UncontrolledProps = {
  children: ReactNode;
  classDialog?: string;
  zoomMargin?: number;
  zoomImg?: {
    src?: string;
    alt?: string;
  };
  /** Optional container ref so the zoom dialog stays scoped inside a demo card instead of fixed viewport */
  portalContainerRef?: React.RefObject<HTMLElement | null>;
};

export type ControlledProps = {
  isZoomed?: boolean;
  onZoomChange?: (shouldZoom: boolean) => void;
};

type ZoomProps = UncontrolledProps & ControlledProps;

type RectBox = {
  top: number;
  left: number;
  width: number;
  height: number;
};

function findImgProps(node: ReactNode): { src?: string; alt?: string } {
  let found: { src?: string; alt?: string } = {};
  Children.forEach(node, (child) => {
    if (found.src || !isValidElement(child)) return;
    const el = child as ReactElement<{ src?: string; alt?: string; children?: ReactNode }>;
    if (el.type === "img" && el.props.src) {
      found = { src: el.props.src, alt: el.props.alt };
    } else if (el.props?.children) {
      found = findImgProps(el.props.children);
    }
  });
  return found;
}

/**
 * Lightweight local approximation of `react-medium-image-zoom` (not installed in package.json).
 * Preserves Kibo UI's exact `data-rmiz-*` DOM hooks, FLIP origin-to-center zoom animation,
 * backdrop blur transition, scroll-to-unzoom, and Esc/click-to-unzoom, scoped to the demo card.
 */
export default function Zoom({
  children,
  classDialog,
  zoomMargin = 24,
  zoomImg,
  isZoomed: controlledZoomed,
  onZoomChange,
  portalContainerRef,
}: ZoomProps) {
  const isControlled = controlledZoomed !== undefined;
  const [internalZoomed, setInternalZoomed] = useState(false);
  const zoomed = isControlled ? !!controlledZoomed : internalZoomed;

  const [mounted, setMounted] = useState(false);
  const [stage, setStage] = useState<"opening" | "open" | "closing">("opening");
  const [originRect, setOriginRect] = useState<RectBox | null>(null);
  const [targetRect, setTargetRect] = useState<RectBox | null>(null);

  const triggerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const setZoomed = useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalZoomed(next);
      onZoomChange?.(next);
    },
    [isControlled, onZoomChange],
  );

  const measureGeometry = useCallback(() => {
    const triggerEl = triggerRef.current;
    const scopeEl = portalContainerRef?.current;
    if (!triggerEl) return null;

    const imgEl = triggerEl.querySelector("img") ?? triggerEl;
    const imgRect = imgEl.getBoundingClientRect();
    const scopeRect = scopeEl
      ? scopeEl.getBoundingClientRect()
      : { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight };

    const relTop = imgRect.top - scopeRect.top;
    const relLeft = imgRect.left - scopeRect.left;
    const origin: RectBox = {
      top: relTop,
      left: relLeft,
      width: Math.max(imgRect.width, 1),
      height: Math.max(imgRect.height, 1),
    };

    const availW = Math.max(scopeRect.width - zoomMargin * 2, 120);
    const availH = Math.max(scopeRect.height - zoomMargin * 2, 120);
    const aspect = origin.width / origin.height;
    let w = availW;
    let h = w / aspect;
    if (h > availH) {
      h = availH;
      w = h * aspect;
    }

    const target: RectBox = {
      top: (scopeRect.height - h) / 2,
      left: (scopeRect.width - w) / 2,
      width: w,
      height: h,
    };

    return { origin, target };
  }, [portalContainerRef, zoomMargin]);

  useLayoutEffect(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    if (zoomed) {
      const geo = measureGeometry();
      if (geo) {
        setOriginRect(geo.origin);
        setTargetRect(geo.target);
      }
      setMounted(true);
      setStage("opening");
      const raf1 = requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setStage("open");
        });
      });
      return () => cancelAnimationFrame(raf1);
    } else if (mounted) {
      const geo = measureGeometry();
      if (geo) {
        setOriginRect(geo.origin);
      }
      setStage("closing");
      closeTimerRef.current = window.setTimeout(() => {
        setMounted(false);
        closeTimerRef.current = null;
      }, 280);
    }
  }, [zoomed, measureGeometry, mounted]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  // Medium-style scroll-to-unzoom & Escape key while zoomed
  useEffect(() => {
    if (!zoomed) return;
    const scopeEl = portalContainerRef?.current;
    const scrollHost = scopeEl?.querySelector<HTMLElement>("[data-kibo-scroll-host]");

    const handleUnzoom = () => setZoomed(false);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setZoomed(false);
      }
    };
    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > 12 || Math.abs(e.deltaX) > 12) {
        setZoomed(false);
      }
    };

    window.addEventListener("keydown", handleKey);
    scrollHost?.addEventListener("scroll", handleUnzoom, { passive: true });
    scopeEl?.addEventListener("wheel", handleWheel, { passive: true });
    return () => {
      window.removeEventListener("keydown", handleKey);
      scrollHost?.removeEventListener("scroll", handleUnzoom);
      scopeEl?.removeEventListener("wheel", handleWheel);
    };
  }, [zoomed, setZoomed, portalContainerRef]);

  const fallbackImg = findImgProps(children);
  const resolvedSrc = zoomImg?.src ?? fallbackImg.src;
  const resolvedAlt = zoomImg?.alt ?? fallbackImg.alt ?? "";

  const isExpanded = stage === "open";
  const box = isExpanded ? targetRect : originRect;
  const imgStyle: CSSProperties = box
    ? {
        top: box.top,
        left: box.left,
        width: box.width,
        height: box.height,
        transition:
          "top 280ms cubic-bezier(0.2, 0, 0.2, 1), left 280ms cubic-bezier(0.2, 0, 0.2, 1), width 280ms cubic-bezier(0.2, 0, 0.2, 1), height 280ms cubic-bezier(0.2, 0, 0.2, 1), border-radius 280ms ease",
        borderRadius: isExpanded ? 10 : 8,
      }
    : {};

  const childWithClick = isValidElement(children)
    ? cloneElement(children as ReactElement<{ onClick?: (e: React.MouseEvent) => void }>, {
        onClick: (e: React.MouseEvent) => {
          const orig = (children as ReactElement<{ onClick?: (ev: React.MouseEvent) => void }>).props.onClick;
          orig?.(e);
          setZoomed(true);
        },
      })
    : children;

  return (
    <>
      <div
        ref={triggerRef}
        data-rmiz=""
        className="relative"
      >
        <div
          data-rmiz-content="found"
          style={{ visibility: mounted && isExpanded ? "hidden" : "visible" }}
        >
          {childWithClick}
        </div>
        <button
          type="button"
          data-rmiz-btn-zoom=""
          aria-label="放大图片"
          onClick={() => setZoomed(true)}
        >
          +
        </button>
      </div>

      {mounted && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={resolvedAlt || "已放大图片"}
          data-rmiz-modal=""
          data-kibo-open="true"
          className={cn(
            "absolute inset-0 z-40 m-0 size-full overflow-hidden border-0 bg-transparent p-0",
            classDialog,
          )}
        >
          <div
            data-rmiz-modal-overlay={isExpanded ? "visible" : "hidden"}
            className="duration-300"
            onClick={() => setZoomed(false)}
          />
          <div
            data-rmiz-modal-content=""
            className="pointer-events-none"
          >
            {resolvedSrc && (
              <img
                data-rmiz-modal-img=""
                src={resolvedSrc}
                alt={resolvedAlt}
                draggable={false}
                onClick={() => setZoomed(false)}
                className="pointer-events-auto object-cover shadow-2xl"
                style={imgStyle}
              />
            )}
            <button
              type="button"
              data-rmiz-btn-unzoom=""
              aria-label="缩小关闭"
              onClick={() => setZoomed(false)}
              className={cn(
                "pointer-events-auto flex items-center justify-center transition-opacity duration-200",
                isExpanded ? "opacity-100" : "opacity-0",
              )}
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
