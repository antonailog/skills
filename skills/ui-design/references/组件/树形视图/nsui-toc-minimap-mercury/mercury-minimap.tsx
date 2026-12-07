"use client";

import { useEffect, useId, useRef, useState, type RefObject } from "react";

export type MinimapSection = { id: string; label: string };

const RAIL_W = 48;
const CX = RAIL_W / 2;
const PAD = 16;

function tickPositions(n: number, H: number): number[] {
  if (n <= 1) return [H / 2];
  return Array.from(
    { length: n },
    (_, i) => PAD + (i * (H - 2 * PAD)) / (n - 1),
  );
}

function mapTarget(read: number, tops: number[], ticks: number[]): number {
  const n = ticks.length;
  const first = ticks[0] ?? 0;
  const last = ticks[n - 1] ?? first;
  if (n <= 1 || read <= (tops[0] ?? 0)) return first;
  if (read >= (tops[n - 1] ?? 0)) return last;
  let i = 0;
  while (i < n - 2 && read >= (tops[i + 1] ?? Infinity)) i++;
  const a = tops[i] ?? 0;
  const b = tops[i + 1] ?? a + 1;
  const t = (read - a) / Math.max(1, b - a);
  return (ticks[i] ?? 0) + t * ((ticks[i + 1] ?? 0) - (ticks[i] ?? 0));
}

export function MercuryMinimap({
  sections,
  container,
  selector = "section[id]",
  offset = 0.35,
  stiffness = 120,
  damping = 20,
  className = "",
}: {
  sections?: MinimapSection[];
  /** Optional scroll container ref; when set, renders absolute inside the container's wrapper instead of fixed on window. */
  container?: RefObject<HTMLElement | null>;
  selector?: string;
  offset?: number;
  stiffness?: number;
  damping?: number;
  className?: string;
}) {
  const [items, setItems] = useState<MinimapSection[] | null>(null);
  const [H, setH] = useState(0);
  const [reduced, setReduced] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const wrapRef = useRef<HTMLElement | null>(null);
  const colRef = useRef<SVGRectElement | null>(null);
  const blobRef = useRef<SVGCircleElement | null>(null);
  const helperRef = useRef<SVGCircleElement | null>(null);
  const lineRef = useRef<SVGRectElement | null>(null);
  const tickRefs = useRef<(SVGCircleElement | null)[]>([]);
  const gooTickRefs = useRef<(SVGCircleElement | null)[]>([]);
  const dotRefs = useRef<(SVGCircleElement | null)[]>([]);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const hoverCtl = useRef<(i: number) => void>(() => {});

  const rawId = useId();
  const fid = `nsui-mercury-goo-${rawId.replace(/[^a-zA-Z0-9-]/g, "")}`;
  const scoped = !!container;

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const root = container?.current ?? null;
    const discover = () =>
      sections ??
      Array.from(
        (root ?? document).querySelectorAll<HTMLElement>(selector),
      ).map((el) => ({
        id: el.id,
        label: el.dataset.minimapLabel ?? el.id.toUpperCase(),
      }));

    setItems((prev) => {
      const next = discover();
      if (
        prev &&
        prev.length === next.length &&
        prev.every(
          (p, i) => p.id === next[i]?.id && p.label === next[i]?.label,
        )
      ) {
        return prev;
      }
      return next;
    });

    const measure = () => {
      if (root) {
        setH(Math.max(160, Math.round(root.clientHeight * 0.72)));
      } else {
        setH(Math.round(window.innerHeight * 0.6));
      }
    };
    measure();

    let ro: ResizeObserver | null = null;
    if (root && typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(measure);
      ro.observe(root);
    }
    window.addEventListener("resize", measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [sections, selector, container]);

  useEffect(() => {
    if (!items || items.length === 0 || !H || reduced) return;
    const root = container?.current ?? null;
    const scroller: HTMLElement | Window = root ?? window;
    const n = items.length;
    const ticks = tickPositions(n, H);
    const railTop = ticks[0] ?? PAD;
    const els = items.map((s) =>
      root
        ? root.querySelector<HTMLElement>(`#${CSS.escape(s.id)}`)
        : document.getElementById(s.id),
    );
    let tops = items.map(() => 0);
    let vh = root ? root.clientHeight : window.innerHeight;
    const getScroll = () => (root ? root.scrollTop : window.scrollY);
    const measure = () => {
      if (root) {
        vh = root.clientHeight;
        const rootTop = root.getBoundingClientRect().top;
        tops = els.map((el) =>
          el ? el.getBoundingClientRect().top - rootTop + root.scrollTop : 0,
        );
      } else {
        vh = window.innerHeight;
        tops = els.map((el) =>
          el ? el.getBoundingClientRect().top + window.scrollY : 0,
        );
      }
    };
    measure();

    let scroll = getScroll();
    let y = mapTarget(scroll + vh * offset, tops, ticks);
    let v = 0;
    let helperR = 0;
    let hover = -1;
    let active = -2;
    let raf = 0;
    let last = 0;

    const setActive = (idx: number) => {
      if (idx === active) return;
      active = idx;
      labelRefs.current.forEach((el, i) => {
        if (!el) return;
        el.classList.toggle("text-foreground", i === idx);
        el.classList.toggle("nsui-mercury-label-muted", i !== idx);
      });
    };

    const frame = (now: number) => {
      const dt = Math.min(Math.max((now - last) / 1000, 0.001), 1 / 30);
      last = now;
      const target = mapTarget(scroll + vh * offset, tops, ticks);

      v += (stiffness * (target - y) - damping * v) * dt;
      y += v * dt;

      const sY = 1.06 + Math.min(Math.abs(v) * 0.004, 0.74);
      const sX = 1 / Math.sqrt(sY);
      const lead = Math.sign(v) * (sY - 1) * 4;
      blobRef.current?.setAttribute(
        "transform",
        `translate(${CX} ${y + lead}) scale(${sX} ${sY})`,
      );
      colRef.current?.setAttribute("height", `${Math.max(0, y - railTop)}`);

      let reach = 0;
      for (let i = 0; i < n; i++) {
        const inGoo = y >= (ticks[i] ?? 0) - 6;
        if (inGoo) reach = i;
        const goo = gooTickRefs.current[i];
        if (goo) goo.style.visibility = inGoo ? "visible" : "hidden";
        const outline = tickRefs.current[i];
        if (outline) outline.style.opacity = inGoo ? "0" : "1";
      }
      setActive(reach);

      const hTarget = hover >= 0 ? 5 : 0;
      helperR += (hTarget - helperR) * Math.min(1, dt * 16);
      const helper = helperRef.current;
      if (helper) {
        if (hover >= 0) {
          const ty = ticks[hover] ?? railTop;
          const colY = Math.min(Math.max(ty, railTop), y);
          helper.setAttribute("cy", `${colY + 0.6 * (ty - colY)}`);
        }
        helper.setAttribute("r", `${Math.max(0, helperR)}`);
      }

      const settled =
        Math.abs(v) < 2 &&
        Math.abs(target - y) < 0.5 &&
        Math.abs(hTarget - helperR) < 0.05;
      raf = settled ? 0 : requestAnimationFrame(frame);
    };

    const wake = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    const onScroll = () => {
      scroll = getScroll();
      wake();
    };
    const onResize = () => {
      measure();
      scroll = getScroll();
      wake();
    };
    const onMove = (e: PointerEvent) => {
      const svg = svgRef.current;
      if (!svg) return;
      const py = e.clientY - svg.getBoundingClientRect().top;
      let best = -1;
      let bd = 24;
      for (let i = 0; i < n; i++) {
        const d = Math.abs(py - (ticks[i] ?? 0));
        if (d < bd) {
          bd = d;
          best = i;
        }
      }
      if (best !== hover) {
        hover = best;
        wake();
      }
    };
    const onLeave = () => {
      hover = -1;
      wake();
    };
    hoverCtl.current = (i: number) => {
      hover = i;
      wake();
    };

    const wrap = wrapRef.current;
    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    wrap?.addEventListener("pointermove", onMove);
    wrap?.addEventListener("pointerleave", onLeave);
    wake();
    return () => {
      cancelAnimationFrame(raf);
      hoverCtl.current = () => {};
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      wrap?.removeEventListener("pointermove", onMove);
      wrap?.removeEventListener("pointerleave", onLeave);
    };
  }, [items, H, reduced, offset, stiffness, damping, container]);

  useEffect(() => {
    if (!items || items.length === 0 || !H || !reduced) return;
    const root = container?.current ?? null;
    const scroller: HTMLElement | Window = root ?? window;
    const n = items.length;
    const ticks = tickPositions(n, H);
    const railTop = ticks[0] ?? PAD;
    const els = items.map((s) =>
      root
        ? root.querySelector<HTMLElement>(`#${CSS.escape(s.id)}`)
        : document.getElementById(s.id),
    );
    let tops = items.map(() => 0);
    const measure = () => {
      if (root) {
        const rootTop = root.getBoundingClientRect().top;
        tops = els.map((el) =>
          el ? el.getBoundingClientRect().top - rootTop + root.scrollTop : 0,
        );
      } else {
        tops = els.map((el) =>
          el ? el.getBoundingClientRect().top + window.scrollY : 0,
        );
      }
    };
    measure();

    const apply = () => {
      const scroll = root ? root.scrollTop : window.scrollY;
      const vh = root ? root.clientHeight : window.innerHeight;
      const t = mapTarget(scroll + vh * offset, tops, ticks);
      lineRef.current?.setAttribute("height", `${Math.max(0, t - railTop)}`);
      let reach = 0;
      for (let i = 0; i < n; i++) {
        const on = t >= (ticks[i] ?? 0) - 6;
        if (on) reach = i;
        const dot = dotRefs.current[i];
        if (dot) {
          dot.setAttribute("fill", on ? "var(--foreground)" : "none");
          dot.setAttribute(
            "stroke",
            on ? "var(--foreground)" : "var(--nsui-mercury-muted)",
          );
        }
      }
      labelRefs.current.forEach((el, i) => {
        if (!el) return;
        el.classList.toggle("text-foreground", i === reach);
        el.classList.toggle("nsui-mercury-label-muted", i !== reach);
      });
    };
    const onResize = () => {
      measure();
      apply();
    };
    apply();
    scroller.addEventListener("scroll", apply, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      scroller.removeEventListener("scroll", apply);
      window.removeEventListener("resize", onResize);
    };
  }, [items, H, reduced, offset, container]);

  if (!items || items.length === 0 || !H) return null;

  const ticks = tickPositions(items.length, H);
  const railTop = ticks[0] ?? PAD;

  const jumpTo = (id: string) => {
    const root = container?.current ?? null;
    if (root) {
      const el = root.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
      if (!el) return;
      const top =
        el.getBoundingClientRect().top -
        root.getBoundingClientRect().top +
        root.scrollTop -
        16;
      root.scrollTo({
        top: Math.max(0, top),
        behavior: reduced ? "auto" : "smooth",
      });
    } else {
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    }
  };

  return (
    <nav
      ref={wrapRef}
      aria-label="Section minimap"
      className={`group ${scoped ? "absolute right-3 top-1/2 z-20" : "fixed right-4 top-1/2 z-40"} -translate-y-1/2 ${className}`}
    >
      {items.map((s, i) => (
        <button
          key={s.id}
          type="button"
          aria-label={`Jump to ${s.label}`}
          onClick={() => jumpTo(s.id)}
          onFocus={() => hoverCtl.current(i)}
          onBlur={() => hoverCtl.current(-1)}
          className="nsui-mercury-btn absolute right-0 flex h-8 -translate-y-1/2 cursor-pointer items-center"
          style={{ top: ticks[i] ?? 0, paddingRight: RAIL_W }}
        >
          <span
            ref={(el) => {
              labelRefs.current[i] = el;
            }}
            className="nsui-mercury-label-muted -translate-x-2 whitespace-nowrap rounded bg-background/85 px-1.5 py-0.5 font-mono text-xs opacity-0 backdrop-blur-xs transition-[transform,opacity] duration-150 ease-out group-focus-within:translate-x-0 group-focus-within:opacity-100 group-hover:translate-x-0 group-hover:opacity-100 motion-reduce:transition-none"
          >
            {s.label}
          </span>
        </button>
      ))}

      {reduced ? (
        <svg
          width={RAIL_W}
          height={H}
          viewBox={`0 0 ${RAIL_W} ${H}`}
          aria-hidden
          className="block"
        >
          <rect
            ref={lineRef}
            x={CX - 1}
            y={railTop}
            width={2}
            height={0}
            fill="var(--foreground)"
          />
          {items.map((s, i) => (
            <circle
              key={s.id}
              ref={(el) => {
                dotRefs.current[i] = el;
              }}
              cx={CX}
              cy={ticks[i] ?? 0}
              r={4}
              fill="none"
              stroke="var(--nsui-mercury-muted)"
              strokeWidth={1.5}
            />
          ))}
        </svg>
      ) : (
        <svg
          ref={svgRef}
          width={RAIL_W}
          height={H}
          viewBox={`0 0 ${RAIL_W} ${H}`}
          aria-hidden
          className="block overflow-visible"
        >
          <defs>
            <filter
              id={fid}
              x="-100%"
              y="-20%"
              width="300%"
              height="140%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur
                in="SourceGraphic"
                stdDeviation="4"
                result="blur"
              />
              <feColorMatrix
                in="blur"
                type="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9"
              />
            </filter>
          </defs>
          {items.map((s, i) => (
            <circle
              key={s.id}
              ref={(el) => {
                tickRefs.current[i] = el;
              }}
              cx={CX}
              cy={ticks[i] ?? 0}
              r={4}
              fill="none"
              stroke="var(--nsui-mercury-muted)"
              strokeWidth={1.5}
              style={{ transition: "opacity 150ms ease-out" }}
            />
          ))}
          <g filter={`url(#${fid})`} fill="var(--foreground)">
            <rect
              ref={colRef}
              x={CX - 4}
              y={railTop}
              width={8}
              height={0}
              rx={4}
            />
            {items.map((s, i) => (
              <circle
                key={s.id}
                ref={(el) => {
                  gooTickRefs.current[i] = el;
                }}
                cx={CX}
                cy={ticks[i] ?? 0}
                r={6}
                style={{ visibility: "hidden" }}
              />
            ))}
            <circle ref={helperRef} cx={CX} cy={railTop} r={0} />
            <circle
              ref={blobRef}
              r={7}
              transform={`translate(${CX} ${railTop})`}
            />
          </g>
        </svg>
      )}
    </nav>
  );
}
