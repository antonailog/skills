"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent as ReactFocusEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

export type BellowsCrumbItem = {
  id: string;
  label: string;
  /** Renders an <a>. Omit and the segment renders a <button>. */
  href?: string;
};

export interface BellowsCrumbProps {
  /** Ordered root → current. The last item is the current page. */
  items: BellowsCrumbItem[];
  /** called when a non-current crumb is activated */
  onNavigate?: (item: BellowsCrumbItem, index: number) => void;
  /** Width a pleated segment rests at. Default 20. */
  pleat?: number;
  /** accessible name for the breadcrumb nav */
  ariaLabel?: string;
  /** extra classes merged onto the rendered root element */
  className?: string;
}

const SEP_WIDTH = 26;
const TRANSITION = "flex-basis 420ms cubic-bezier(0.34, 1.56, 0.64, 1)";

function computeWidths(
  natural: number[],
  available: number,
  expandedIndex: number,
  pleat: number,
): number[] {
  const n = natural.length;
  if (n === 0) return [];
  const safeAvail = Math.max(available, pleat * n);
  if (n === 1) return [safeAvail];
  const floorTotal = pleat * (n - 1);
  const maxExpanded = Math.max(pleat, safeAvail - floorTotal);
  const expandedWidth = Math.min(natural[expandedIndex] ?? pleat, maxExpanded);
  const remaining = safeAvail - expandedWidth;
  const extra = remaining - floorTotal;
  const othersSum =
    natural.reduce((sum, w, i) => (i === expandedIndex ? sum : sum + w), 0) ||
    1;
  return natural.map((w, i) =>
    i === expandedIndex ? expandedWidth : pleat + extra * (w / othersSum),
  );
}

export function BellowsCrumb({
  items,
  onNavigate,
  pleat = 20,
  ariaLabel = "Breadcrumb",
  className = "",
}: BellowsCrumbProps) {
  const navRef = useRef<HTMLElement>(null);
  const ghostRef = useRef<(HTMLLIElement | null)[]>([]);

  const [natural, setNatural] = useState<number[]>(() => items.map(() => 0));
  const [available, setAvailable] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const [reduced, setReduced] = useState(false);

  const lastIndex = items.length - 1;
  const expandedIndex = hovered ?? focused ?? lastIndex;

  const signature = items.map((i) => `${i.id}${i.label}`).join("\0");

  const measure = useCallback(() => {
    const nav = navRef.current;
    if (!nav) return;
    const n = items.length;
    const widths = ghostRef.current
      .slice(0, n)
      .map((el) => el?.getBoundingClientRect().width ?? 0);
    if (widths.length < n || widths.some((w) => w === 0)) return;

    const avail = nav.clientWidth - SEP_WIDTH * Math.max(0, n - 1);
    setAvailable((prev) => (prev === avail ? prev : avail));
    setNatural((prev) => {
      if (
        prev.length === widths.length &&
        prev.every((v, i) => Math.abs(v - widths[i]) < 0.5)
      ) {
        return prev;
      }
      return widths;
    });
  }, [items.length]);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    measure();
    const ro = new ResizeObserver(() => measure());
    ro.observe(nav);

    let live = true;
    if (document.fonts) {
      document.fonts.ready.then(() => {
        if (live) measure();
      });
    }

    return () => {
      live = false;
      ro.disconnect();
    };
  }, [measure, signature]);

  const widths = computeWidths(natural, available, expandedIndex, pleat);

  const expand = (index: number) => () => setHovered(index);
  const unexpand = () => setHovered(null);

  const isBellowsPart = (el: EventTarget | null) =>
    !!(el as Element | null)?.closest?.("[data-bellows-seg], [data-bellows-sep]");

  const onLeaveSeg = (e: ReactPointerEvent<HTMLElement>) => {
    if (isBellowsPart(e.relatedTarget)) return;
    unexpand();
  };
  const onLeaveSep = (e: ReactPointerEvent<HTMLElement>) => {
    if (isBellowsPart(e.relatedTarget)) return;
    unexpand();
  };

  const onFocusSeg = (index: number) => () => setFocused(index);
  const onBlurSeg = (e: ReactFocusEvent<HTMLElement>) => {
    const related = e.relatedTarget as HTMLElement | null;
    if (related?.hasAttribute("data-bellows-seg")) return;
    setFocused(null);
  };

  const navigate = (item: BellowsCrumbItem, index: number) => {
    onNavigate?.(item, index);
  };

  return (
    <nav
      ref={navRef}
      aria-label={ariaLabel}
      className={`relative w-full min-w-0 ${className}`}
    >
      <ol className="flex min-w-0 flex-nowrap items-center overflow-hidden">
        {items
          .map((item, index) => {
            const isExpanded = index === expandedIndex;
            const isCurrent = index === lastIndex;
            const width = widths[index] ?? pleat;
            const isCompressed = !isExpanded && width < (natural[index] ?? Infinity) - 1;

            const controlClass = [
              "block w-full cursor-pointer whitespace-nowrap rounded-sm px-2 py-1 text-start text-sm",
              "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--nsui-bf-accent)",
              isCurrent
                ? "font-medium text-foreground"
                : "text-(--nsui-bf-muted) transition-colors duration-150 hover:text-foreground",
            ].join(" ");

            const labelStyle: CSSProperties = isExpanded
              ? {}
              : {
                  overflow: "hidden",
                  maskImage:
                    "linear-gradient(to right, black 60%, transparent 100%)",
                  WebkitMaskImage:
                    "linear-gradient(to right, black 60%, transparent 100%)",
                };

            const common = {
              "data-bellows-seg": index,
              "data-state": isExpanded ? "expanded" : "pleated",
              className: controlClass,
              style: labelStyle,
              onPointerEnter: expand(index),
              onPointerLeave: onLeaveSeg,
              onFocus: onFocusSeg(index),
              onBlur: onBlurSeg,
              onClick: () => navigate(item, index),
              ...(isCurrent ? { "aria-current": "page" as const } : {}),
            };

            return (
              <li
                key={item.id}
                className="relative flex min-w-0 shrink-0 grow-0 items-center overflow-hidden"
                style={{
                  flexBasis: width,
                  transition: reduced ? "none" : TRANSITION,
                }}
              >
                {item.href ? (
                  <a href={item.href} {...common}>
                    {item.label}
                  </a>
                ) : (
                  <button type="button" {...common}>
                    {item.label}
                  </button>
                )}

                {!isExpanded && isCompressed && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 inset-y-1.5 opacity-60"
                  >
                    {[0.25, 0.5, 0.75].map((frac) => (
                      <span
                        key={frac}
                        className="absolute top-0 h-full w-px bg-border"
                        style={{ left: `${frac * 100}%` }}
                      />
                    ))}
                  </span>
                )}
              </li>
            );
          })
          .reduce<ReactNode[]>((acc, seg, i) => {
            acc.push(seg);
            if (i < items.length - 1) {
              acc.push(
                <li
                  key={`sep-${items[i].id}`}
                  aria-hidden="true"
                  data-bellows-sep=""
                  className="flex shrink-0 grow-0 items-center justify-center"
                  style={{ flexBasis: SEP_WIDTH }}
                  onPointerLeave={onLeaveSep}
                >
                  <Chevron
                    className="text-(--nsui-bf-muted)"
                    angle={expandedIndex > i ? 15 : -15}
                  />
                </li>,
              );
            }
            return acc;
          }, [])}
      </ol>

      <ol
        aria-hidden="true"
        className="pointer-events-none invisible absolute top-0 left-0 flex flex-nowrap items-center whitespace-nowrap"
      >
        {items.map((item, index) => (
          <li
            key={item.id}
            ref={(el) => {
              ghostRef.current[index] = el;
            }}
            className="rounded-sm px-2 py-1 text-sm font-medium whitespace-nowrap"
          >
            {item.label}
          </li>
        ))}
      </ol>
    </nav>
  );
}

function Chevron({
  angle,
  className = "",
}: {
  angle: number;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      width="12"
      height="12"
      className={className}
      style={{
        transform: `rotate(${angle}deg)`,
        transition: "transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1)",
      }}
    >
      <path
        d="M4.5 2.5 8 6l-3.5 3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
