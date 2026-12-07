"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import "./tour.css";

type TourProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  children: React.ReactNode;
};

type TourCtx = {
  open: boolean;
  setOpen: (next: boolean) => void;
  at: number;
  go: (n: number) => void;
  titleId: string;
  descriptionId: string;
};

const Place = React.createContext<TourCtx | null>(null);

function Tour({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  value,
  defaultValue = 1,
  onValueChange,
  children,
}: TourProps) {
  const [ownOpen, setOwnOpen] = React.useState(defaultOpen);
  const [ownAt, setOwnAt] = React.useState(defaultValue);
  const baseId = React.useId();

  const open = openProp ?? ownOpen;
  const at = value ?? ownAt;

  const go = React.useCallback(
    (n: number) => {
      if (value === undefined) setOwnAt(n);
      onValueChange?.(n);
    },
    [value, onValueChange],
  );

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setOwnOpen(next);
      if (!next && value === undefined) setOwnAt(defaultValue);
      onOpenChange?.(next);
    },
    [openProp, value, defaultValue, onOpenChange],
  );

  const ctx = React.useMemo<TourCtx>(
    () => ({
      open,
      setOpen,
      at,
      go,
      titleId: `${baseId}-title`,
      descriptionId: `${baseId}-desc`,
    }),
    [open, setOpen, at, go, baseId],
  );

  return <Place.Provider value={ctx}>{children}</Place.Provider>;
}

type TourStepProps = {
  target?: string | React.RefObject<Element | null>;
  title: React.ReactNode;
  children?: React.ReactNode;
};

function TourStep(props: TourStepProps): React.ReactNode {
  void props;
  return null;
}

type TourContentProps = Omit<React.ComponentProps<"div">, "children"> & {
  children: React.ReactNode;
  labels?: { back?: string; next?: string; done?: string; end?: string };
};

const two = (n: number) => String(n).padStart(2, "0");
const clamp = (v: number, lo: number, hi: number) =>
  Math.min(Math.max(v, lo), Math.max(lo, hi));

function TourContent({
  className,
  children,
  labels,
  onKeyDown,
  ...props
}: TourContentProps) {
  const place = React.useContext(Place);
  if (!place) throw new Error("TourContent must sit inside <Tour>.");
  const { open, setOpen, at: rawAt, go, titleId, descriptionId } = place;

  const steps = React.Children.toArray(children)
    .filter(React.isValidElement<TourStepProps>)
    .map((kid) => kid.props);
  const n = steps.length;
  const at = clamp(rawAt, 1, Math.max(1, n));
  const step = steps[at - 1];
  const { back = "Back", next = "Next", done = "Done", end = "End" } =
    labels ?? {};
  const countId = `${titleId}-count`;
  const layerRef = React.useRef<HTMLDivElement>(null);
  const callout = React.useRef<HTMLDivElement>(null);
  const lead = React.useRef<SVGSVGElement>(null);
  const target = step?.target;

  const move = (to: number) => {
    if (to > n) return setOpen(false);
    if (to < 1 || to === at) return;
    go(to);
  };

  React.useEffect(() => {
    const box = callout.current;
    const svg = lead.current;
    const d = layerRef.current;
    if (!open || !box || !svg || !d) return;

    const scopeRoot = d.parentElement ?? document;
    const el =
      typeof target === "string"
        ? scopeRoot.querySelector(target)
        : (target?.current ?? null);
    const line = svg.querySelector("line");
    const dot = svg.querySelector("circle");
    const margin = 16;

    const lay = () => {
      const space = getComputedStyle(d)
        .getPropertyValue("--onlytype-leader-tour-space-7")
        .trim();
      const gap =
        parseFloat(space) *
          (space.endsWith("rem")
            ? parseFloat(getComputedStyle(document.documentElement).fontSize)
            : 1) || 44;
      const dr = d.getBoundingClientRect();
      const vw = d.clientWidth;
      const vh = d.clientHeight;
      const cw = box.offsetWidth;
      const ch = box.offsetHeight;
      const inset = parseFloat(getComputedStyle(box).fontSize) * 1.4;
      let x = (vw - cw) / 2;
      let y = (vh - ch) / 2;

      if (el && line && dot) {
        const raw = el.getBoundingClientRect();
        const r = {
          left: raw.left - dr.left,
          top: raw.top - dr.top,
          right: raw.right - dr.left,
          bottom: raw.bottom - dr.top,
          width: raw.width,
          height: raw.height,
        };
        const down =
          vh - r.bottom >= ch + gap + margin || vh - r.bottom >= r.top;
        const px = clamp(r.left + r.width / 2, margin, vw - margin);
        const py = down ? r.bottom : r.top;
        const right = px < vw / 2;
        const ax = right ? px + gap * 1.4 : px - gap * 1.4;
        x = clamp(
          right ? ax - inset : ax + inset - cw,
          margin,
          vw - margin - cw,
        );
        y = clamp(
          down ? r.bottom + gap : r.top - gap - ch,
          margin,
          vh - margin - ch,
        );
        const tx = clamp(ax, x + inset, x + cw - inset);
        const ty = down ? y : y + ch;
        line.setAttribute("x1", String(px));
        line.setAttribute("y1", String(py));
        line.setAttribute("x2", String(tx));
        line.setAttribute("y2", String(ty));
        dot.setAttribute("cx", String(px));
        dot.setAttribute("cy", String(py));
        box.style.setProperty(
          "--onlytype-leader-tour-tip",
          `${tx - x}px ${down ? 0 : ch}px`,
        );
      }
      box.style.left = `${Math.round(x)}px`;
      box.style.top = `${Math.round(y)}px`;
      box.setAttribute("data-laid", "");
    };

    lay();
    let frame = 0;
    const soon = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(lay);
    };
    window.addEventListener("resize", soon);
    const sized = new ResizeObserver(soon);
    sized.observe(box);
    sized.observe(d);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", soon);
      sized.disconnect();
    };
  }, [open, at, target]);

  if (!open) return null;

  const described = `${countId} ${titleId} ${descriptionId}`;

  return (
    <div
      ref={layerRef}
      data-slot="tour-content"
      className={cn("onlytype-leader-tour-layer", className)}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented) return;
        if (e.key === "Escape") {
          e.preventDefault();
          setOpen(false);
          return;
        }
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
        const on = (e.key === "ArrowRight") !== rtl;
        if (on ? at < n : at > 1) move(on ? at + 1 : at - 1);
      }}
      {...props}
    >
      <svg
        key={`lead-${at}`}
        ref={lead}
        className="onlytype-leader-tour-lead"
        aria-hidden="true"
        data-alone={step?.target ? undefined : ""}
      >
        <line className="onlytype-leader-tour-line" pathLength={1} />
        <circle className="onlytype-leader-tour-dot" r={3.5} />
      </svg>
      <div
        key={`callout-${at}`}
        ref={callout}
        data-slot="tour-callout"
        className="onlytype-leader-tour-callout"
      >
        <div className="onlytype-leader-tour-head">
          <h2 id={titleId} className="onlytype-leader-tour-title">
            {step?.title}
          </h2>
          <span id={countId} className="onlytype-leader-tour-count">
            <span aria-hidden="true">
              {two(at)}/{two(n)}
            </span>
            <span className="sr-only">
              Step {at} of {n}
            </span>
          </span>
        </div>
        <p id={descriptionId} className="onlytype-leader-tour-text">
          {step?.children}
        </p>
        <div className="onlytype-leader-tour-actions">
          <button
            type="button"
            className="onlytype-leader-tour-end"
            onClick={() => setOpen(false)}
          >
            {end}
          </button>
          {at > 1 && (
            <button
              type="button"
              data-go="back"
              aria-describedby={described}
              onClick={() => move(at - 1)}
            >
              {back}
            </button>
          )}
          <button
            type="button"
            data-go="next"
            data-last={at === n ? "" : undefined}
            aria-describedby={described}
            onClick={() => move(at + 1)}
          >
            {at === n ? done : next}
          </button>
        </div>
      </div>
    </div>
  );
}

export { Tour, TourContent, TourStep, type TourProps, type TourStepProps, type TourContentProps };
