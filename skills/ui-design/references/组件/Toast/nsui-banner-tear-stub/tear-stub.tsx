import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import "./tear-stub.css";

const TEAR_MS = 300;
const TEAR_MS_REDUCED = 160;
const SPRING_STIFFNESS = 230;
const SPRING_DAMPING = 26;
const STUB_HIT_OVERHANG = 6;

function NoticeIcon({
  urgent,
  className,
}: {
  urgent: boolean;
  className?: string;
}) {
  if (urgent) {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M8 1.6 14.6 13a1 1 0 0 1-.87 1.5H2.27a1 1 0 0 1-.87-1.5L8 1.6Z"
          strokeLinejoin="round"
        />
        <path d="M8 6.2v3.1" strokeLinecap="round" />
        <circle cx="8" cy="11.4" r="0.75" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      className={className}
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="6.3" />
      <path d="M8 7.3v3.9" strokeLinecap="round" />
      <circle cx="8" cy="4.9" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Physically integrates a height spring from `from` px to `to` px onto `el.style.height`. */
function springHeight(
  el: HTMLElement,
  from: number,
  to: number,
  onSettle?: () => void
): () => void {
  let current = from;
  let velocity = 0;
  let last: number | null = null;
  let raf = 0;
  let cancelled = false;
  el.style.overflow = "hidden";
  el.style.height = `${from}px`;
  const step = (now: number) => {
    if (cancelled) return;
    if (last == null) last = now;
    const dt = Math.min((now - last) / 1000, 0.032);
    last = now;
    const disp = current - to;
    const accel = -SPRING_STIFFNESS * disp - SPRING_DAMPING * velocity;
    velocity += accel * dt;
    current += velocity * dt;
    if (Math.abs(disp) < 0.4 && Math.abs(velocity) < 0.4) {
      el.style.height = "";
      el.style.overflow = "";
      onSettle?.();
      return;
    }
    el.style.height = `${current}px`;
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return () => {
    cancelled = true;
    cancelAnimationFrame(raf);
  };
}

/** Reduced-motion counterpart: no bounce, one short linear resize. */
function snapHeight(
  el: HTMLElement,
  to: number,
  onSettle?: () => void
): () => void {
  let cancelled = false;
  el.style.overflow = "hidden";
  el.style.height = `${el.getBoundingClientRect().height}px`;
  el.style.transition = "";
  const raf = requestAnimationFrame(() => {
    if (cancelled) return;
    el.style.transition = `height ${TEAR_MS_REDUCED}ms linear`;
    el.style.height = `${to}px`;
  });
  const done = (e: TransitionEvent) => {
    if (e.propertyName !== "height") return;
    finish();
  };
  const finish = () => {
    if (cancelled) return;
    cancelled = true;
    el.style.transition = "";
    el.style.height = "";
    el.style.overflow = "";
    el.removeEventListener("transitionend", done);
    onSettle?.();
  };
  el.addEventListener("transitionend", done);
  return () => {
    cancelled = true;
    cancelAnimationFrame(raf);
    el.removeEventListener("transitionend", done);
  };
}

export interface TearStubProps {
  title: string;
  description?: ReactNode;
  variant?: "info" | "urgent";
  icon?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  dismissLabel?: string;
  className?: string;
}

export function TearStub({
  title,
  description,
  variant = "info",
  icon,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  dismissLabel = "Dismiss",
  className = "",
}: TearStubProps) {
  const isControlled = openProp !== undefined;
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const open = isControlled ? openProp : internalOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange]
  );

  const [panelMounted, setPanelMounted] = useState(open);
  const [torn, setTorn] = useState(!open);

  const containerRef = useRef<HTMLDivElement>(null);
  const stubRef = useRef<HTMLButtonElement>(null);
  const dismissRef = useRef<HTMLButtonElement>(null);
  const prevOpenRef = useRef(open);
  const firstRenderRef = useRef(true);
  const cancelHeightRef = useRef<(() => void) | null>(null);
  const tearTimeoutRef = useRef<number | undefined>(undefined);

  const titleId = useId();
  const hintId = useId();

  useEffect(
    () => () => {
      cancelHeightRef.current?.();
      window.clearTimeout(tearTimeoutRef.current);
    },
    []
  );

  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      prevOpenRef.current = open;
      return;
    }
    if (prevOpenRef.current === open) return;
    prevOpenRef.current = open;

    const container = containerRef.current;
    if (!container) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    cancelHeightRef.current?.();
    window.clearTimeout(tearTimeoutRef.current);

    if (!open) {
      setTorn(true);
      const tearMs = reduced ? TEAR_MS_REDUCED : TEAR_MS;
      tearTimeoutRef.current = window.setTimeout(() => {
        const from = containerRef.current?.getBoundingClientRect().height ?? 0;
        setPanelMounted(false);
        requestAnimationFrame(() => {
          const el = containerRef.current;
          if (!el) return;
          const to = el.scrollHeight;
          const focusStub = () =>
            stubRef.current?.focus({ preventScroll: true });
          cancelHeightRef.current = reduced
            ? snapHeight(el, to, focusStub)
            : springHeight(el, from, to, focusStub);
        });
      }, tearMs);
    } else {
      setPanelMounted(true);
      requestAnimationFrame(() => {
        const el = containerRef.current;
        if (!el) return;
        const from = el.getBoundingClientRect().height;
        const to = el.scrollHeight;
        const focusDismiss = () =>
          dismissRef.current?.focus({ preventScroll: true });
        cancelHeightRef.current = reduced
          ? snapHeight(el, to, focusDismiss)
          : springHeight(el, from, to, focusDismiss);
        requestAnimationFrame(() => setTorn(false));
      });
    }
  }, [open]);

  const urgent = variant === "urgent";
  const iconNode = icon ?? (
    <NoticeIcon
      urgent={urgent}
      className={`h-4 w-4 shrink-0 ${urgent ? "text-foreground" : "text-(--nsui-banner-tear-stub-muted)"}`}
    />
  );

  return (
    <div
      ref={containerRef}
      role={urgent ? "alert" : "status"}
      aria-live={urgent ? "assertive" : "polite"}
      aria-labelledby={panelMounted ? titleId : undefined}
      style={panelMounted ? undefined : { maxWidth: "fit-content" }}
      className={`nsui-banner-tear-stub-root relative inline-flex items-stretch rounded-md border border-border bg-background text-foreground ${className}`}
    >
      <div className="relative w-8 shrink-0 self-stretch">
        {panelMounted ? (
          <div
            aria-hidden="true"
            className="flex h-full w-full items-center justify-center"
          >
            {iconNode}
          </div>
        ) : (
          <button
            ref={stubRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-label={`Reopen: ${title}`}
            data-tearstub-reopen=""
            className="nsui-banner-tear-stub-stub relative flex min-h-11 w-11 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-sm p-1 py-2 outline-none transition-colors hover:bg-foreground/[0.06] focus-visible:ring-2 focus-visible:ring-(--nsui-banner-tear-stub-accent) focus-visible:ring-inset"
            style={{
              marginLeft: -STUB_HIT_OVERHANG,
              marginRight: -STUB_HIT_OVERHANG,
            }}
          >
            {iconNode}
            <span
              aria-hidden="true"
              className="nsui-banner-tear-stub-label select-none font-mono text-[9px] uppercase tracking-widest text-(--nsui-banner-tear-stub-muted)"
            >
              {title}
            </span>
          </button>
        )}
        <span
          aria-hidden="true"
          className="nsui-banner-tear-stub-perf pointer-events-none absolute inset-y-0 right-0 w-px"
        />
      </div>

      {panelMounted && (
        <div
          data-torn={torn ? "" : undefined}
          className="nsui-banner-tear-stub-panel flex flex-1 items-start gap-3 px-4 py-3.5"
        >
          <div className="min-w-0 flex-1">
            <p id={titleId} className="text-sm font-medium leading-snug">
              {title}
            </p>
            {description && (
              <p className="mt-1 text-sm leading-relaxed text-(--nsui-banner-tear-stub-muted)">
                {description}
              </p>
            )}
          </div>
          <button
            ref={dismissRef}
            type="button"
            onClick={() => setOpen(false)}
            aria-describedby={hintId}
            data-tearstub-dismiss=""
            className="shrink-0 cursor-pointer rounded-sm px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wide text-(--nsui-banner-tear-stub-muted) outline-none transition-colors hover:bg-foreground/[0.06] hover:text-foreground focus-visible:ring-2 focus-visible:ring-(--nsui-banner-tear-stub-accent) focus-visible:ring-inset"
          >
            {dismissLabel}
          </button>
          <span id={hintId} className="sr-only">
            A small tab stays after dismissing so you can reopen this notice.
          </span>
        </div>
      )}
    </div>
  );
}
