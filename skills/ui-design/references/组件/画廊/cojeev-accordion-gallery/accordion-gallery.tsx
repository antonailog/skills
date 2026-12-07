import * as React from "react";
import { cn } from "@/lib/utils";
import "./accordion-gallery.css";

export type AccordionGalleryItem = {
  id: string;
  src: string;
  alt: string;
  title: string;
  description?: string;
  href?: string;
};

export type AccordionGalleryProps = Omit<React.ComponentProps<"div">, "onChange"> & {
  items: readonly AccordionGalleryItem[];
  defaultIndex?: number;
  selectedIndex?: number;
  onSelectionChange?: (index: number) => void;
  orientation?: "horizontal" | "vertical";
  motionEnabled?: boolean;
  onActionClick?: (item: AccordionGalleryItem, event: React.MouseEvent<HTMLAnchorElement>) => void;
};

function subscribePreferences(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", listener);
  document.addEventListener("visibilitychange", listener);
  return () => {
    media.removeEventListener("change", listener);
    document.removeEventListener("visibilitychange", listener);
  };
}

function readPreferences() {
  if (typeof window === "undefined") return true;
  return (
    document.visibilityState === "visible" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function useMotionVisibility(
  ref: React.RefObject<Element | null>,
  motionEnabled: boolean,
) {
  const permitted = React.useSyncExternalStore(
    subscribePreferences,
    readPreferences,
    () => true,
  );
  const [inView, setInView] = React.useState(true);

  React.useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.1 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return { enabled: permitted && motionEnabled, inView };
}

function useGalleryRef<T extends HTMLElement>(
  localRef: React.RefObject<T | null>,
  forwardedRef?: React.Ref<T>,
) {
  return React.useCallback(
    (node: T | null) => {
      localRef.current = node;
      if (typeof forwardedRef === "function") {
        forwardedRef(node);
      } else if (forwardedRef && typeof forwardedRef === "object") {
        (forwardedRef as React.MutableRefObject<T | null>).current = node;
      }
    },
    [localRef, forwardedRef],
  );
}

function clampIndex(index: number, count: number) {
  if (count <= 0) return 0;
  return Math.min(Math.max(0, index), count - 1);
}

function useGallerySelection(
  count: number,
  defaultIndex: number,
  selectedIndex: number | undefined,
  onSelectionChange?: (index: number) => void,
) {
  const [internal, setInternal] = React.useState(() =>
    clampIndex(defaultIndex, count),
  );
  const isControlled = selectedIndex !== undefined;
  const selected = clampIndex(isControlled ? selectedIndex : internal, count);

  const select = React.useCallback(
    (next: number) => {
      const clamped = clampIndex(next, count);
      if (!isControlled) setInternal(clamped);
      onSelectionChange?.(clamped);
    },
    [count, isControlled, onSelectionChange],
  );

  return { selected, select };
}

export function AccordionGallery({
  items,
  defaultIndex = 0,
  selectedIndex,
  onSelectionChange,
  orientation = "horizontal",
  motionEnabled = true,
  onActionClick,
  className,
  ref,
  ...props
}: AccordionGalleryProps) {
  const host = React.useRef<HTMLDivElement>(null);
  const buttons = React.useRef<(HTMLButtonElement | null)[]>([]);
  const id = React.useId();
  const { enabled, inView } = useMotionVisibility(host, motionEnabled);
  const { selected, select } = useGallerySelection(
    items.length,
    defaultIndex,
    selectedIndex,
    onSelectionChange,
  );

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let next = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = (index + 1) % items.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = (index - 1 + items.length) % items.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = items.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    select(next);
    buttons.current[next]?.focus();
  };

  return (
    <div
      {...props}
      ref={useGalleryRef(host, ref)}
      data-slot="accordion-gallery"
      data-motion={enabled && inView ? "on" : "off"}
      data-orientation={orientation}
      className={cn("cojeev-accordion-gallery", className)}
    >
      {items.length === 0 ? (
        <p className="p-4 text-sm text-muted-foreground">No gallery items.</p>
      ) : (
        items.map((item, index) => (
          <section
            key={item.id}
            className="cojeev-accordion-gallery__panel"
            data-selected={selected === index}
          >
            <img
              className="cojeev-accordion-gallery__image"
              src={item.src}
              alt={item.alt}
            />
            <h3 className="cojeev-accordion-gallery__heading">
              <button
                type="button"
                ref={(node) => {
                  buttons.current[index] = node;
                }}
                aria-expanded={selected === index}
                aria-controls={`${id}-${index}`}
                onClick={() => select(index)}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                <span className="cojeev-accordion-gallery__number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="truncate">{item.title}</span>
              </button>
            </h3>
            <div
              id={`${id}-${index}`}
              className="cojeev-accordion-gallery__story"
              hidden={selected !== index}
            >
              {item.description && <p>{item.description}</p>}
              {item.href && (
                <a
                  href={item.href}
                  onClick={(e) => {
                    if (onActionClick) {
                      onActionClick(item, e);
                    }
                  }}
                >
                  Explore {item.title}
                  <span aria-hidden="true"> ↗</span>
                </a>
              )}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
