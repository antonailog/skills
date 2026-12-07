"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import "./hover-card-dwell.css";

const WIND_MS = 350;
const UNWIND_MULT = 2;
const RELEASE_MS = Math.round(WIND_MS / 3);
const RELEASE_EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const FOCUS_DWELL_MS = 300;
const CLOSE_GRACE_MS = 160;

type Phase = "idle" | "winding" | "unwinding" | "releasing";

export interface IntentCoilProps {
  /** Destination for the trigger link. */
  href: string;
  /** Trigger label — the text (or element) the coil winds around. */
  children: ReactNode;
  /** Card body: link preview, profile summary, definition — whatever the hover-card should show. */
  preview: ReactNode;
  /** Accessible name for the popover. Defaults to a name derived from `children` when it's plain text. */
  previewLabel?: string;
  /** Panel alignment relative to trigger for card edge safety. */
  align?: "left" | "right";
  /** extra classes merged onto the rendered root element */
  className?: string;
}

function deriveLabel(children: ReactNode, explicit?: string): string {
  if (explicit) return explicit;
  if (typeof children === "string") return `${children} — preview`;
  return "Preview";
}

export function IntentCoil({
  href,
  children,
  preview,
  previewLabel,
  align = "left",
  className = "",
}: IntentCoilProps) {
  const uid = useId();
  const panelId = `nhcd-panel-${uid.replace(/:/g, "")}`;

  const triggerRef = useRef<HTMLAnchorElement>(null);
  const panelRef = useRef<HTMLSpanElement>(null);
  const arcRef = useRef<SVGCircleElement>(null);

  const [open, setOpen] = useState(false);
  const [reduced, setReduced] = useState(false);

  const st = useRef({
    phase: "idle" as Phase,
    progress: 0,
    raf: 0,
    last: 0,
    hoverTrigger: false,
    hoverCard: false,
    focused: false,
    reducedTimer: undefined as number | undefined,
    focusDwellTimer: undefined as number | undefined,
    closeTimer: undefined as number | undefined,
    releaseTimer: undefined as number | undefined,
  }).current;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const writeArc = useCallback((p: number) => {
    const el = arcRef.current;
    if (el) el.style.strokeDashoffset = String(1 - p);
  }, []);

  const clearSoftTimers = useCallback(() => {
    if (st.reducedTimer !== undefined) {
      window.clearTimeout(st.reducedTimer);
      st.reducedTimer = undefined;
    }
    if (st.focusDwellTimer !== undefined) {
      window.clearTimeout(st.focusDwellTimer);
      st.focusDwellTimer = undefined;
    }
    if (st.closeTimer !== undefined) {
      window.clearTimeout(st.closeTimer);
      st.closeTimer = undefined;
    }
  }, [st]);

  const stopRaf = useCallback(() => {
    if (st.raf) {
      cancelAnimationFrame(st.raf);
      st.raf = 0;
    }
  }, [st]);

  const openInstant = useCallback(() => {
    clearSoftTimers();
    stopRaf();
    if (st.releaseTimer !== undefined) {
      window.clearTimeout(st.releaseTimer);
      st.releaseTimer = undefined;
    }
    st.phase = "idle";
    st.progress = 0;
    const el = arcRef.current;
    if (el) el.style.transition = "none";
    writeArc(0);
    setOpen(true);
  }, [clearSoftTimers, stopRaf, st, writeArc]);

  const scheduleMaybeClose = useCallback(() => {
    if (st.closeTimer !== undefined) window.clearTimeout(st.closeTimer);
    st.closeTimer = window.setTimeout(() => {
      st.closeTimer = undefined;
      if (!st.hoverTrigger && !st.hoverCard && !st.focused) setOpen(false);
    }, CLOSE_GRACE_MS);
  }, [st]);

  const closeNow = useCallback(
    (returnFocus: boolean) => {
      clearSoftTimers();
      setOpen(false);
      if (returnFocus) triggerRef.current?.focus();
    },
    [clearSoftTimers],
  );

  const release = useCallback(() => {
    const el = arcRef.current;
    st.phase = "releasing";
    if (el) {
      el.style.transition = `stroke-dashoffset ${RELEASE_MS}ms ${RELEASE_EASE}`;
      requestAnimationFrame(() => {
        if (arcRef.current) arcRef.current.style.strokeDashoffset = "1";
      });
    }
    if (st.releaseTimer !== undefined) window.clearTimeout(st.releaseTimer);
    st.releaseTimer = window.setTimeout(() => {
      st.releaseTimer = undefined;
      st.phase = "idle";
      st.progress = 0;
      if (arcRef.current) arcRef.current.style.transition = "none";
    }, RELEASE_MS + 40);
  }, [st]);

  const tick = useCallback(
    (now: number) => {
      const dt = st.last ? now - st.last : 0;
      st.last = now;
      if (st.phase === "winding") {
        st.progress = Math.min(1, st.progress + dt / WIND_MS);
        writeArc(st.progress);
        if (st.progress >= 1) {
          st.raf = 0;
          setOpen(true);
          release();
          return;
        }
      } else if (st.phase === "unwinding") {
        st.progress = Math.max(0, st.progress - (dt / WIND_MS) * UNWIND_MULT);
        writeArc(st.progress);
        if (st.progress <= 0) {
          st.phase = "idle";
          st.raf = 0;
          return;
        }
      } else {
        st.raf = 0;
        return;
      }
      st.raf = requestAnimationFrame(tick);
    },
    [st, writeArc, release],
  );

  const startRaf = useCallback(() => {
    if (st.raf) return;
    st.last = 0;
    st.raf = requestAnimationFrame(tick);
  }, [st, tick]);

  const startWind = useCallback(() => {
    if (open) return;
    if (reduced) {
      if (st.reducedTimer === undefined) {
        st.reducedTimer = window.setTimeout(() => {
          st.reducedTimer = undefined;
          setOpen(true);
        }, WIND_MS);
      }
      return;
    }
    const el = arcRef.current;
    if (el) el.style.transition = "none";
    st.phase = "winding";
    startRaf();
  }, [open, reduced, st, startRaf]);

  const abandonWind = useCallback(() => {
    if (st.reducedTimer !== undefined) {
      window.clearTimeout(st.reducedTimer);
      st.reducedTimer = undefined;
    }
    if (st.phase === "winding") {
      st.phase = "unwinding";
      startRaf();
    }
  }, [st, startRaf]);

  useEffect(() => {
    return () => {
      stopRaf();
      clearSoftTimers();
      if (st.releaseTimer !== undefined) window.clearTimeout(st.releaseTimer);
    };
  }, [stopRaf, clearSoftTimers, st]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      closeNow(true);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, closeNow]);

  const label = useMemo(
    () => deriveLabel(children, previewLabel),
    [children, previewLabel],
  );

  return (
    <span className={`relative inline-flex items-center ${className}`}>
      <a
        ref={triggerRef}
        href={href}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        className={[
          "rounded-sm font-medium text-foreground underline decoration-border underline-offset-4 transition-colors duration-150 ease-out",
          "hover:decoration-foreground",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--nhcd-accent)",
        ].join(" ")}
        onPointerEnter={(e: ReactPointerEvent<HTMLAnchorElement>) => {
          if (e.pointerType === "touch") return;
          st.hoverTrigger = true;
          if (st.closeTimer !== undefined) {
            window.clearTimeout(st.closeTimer);
            st.closeTimer = undefined;
          }
          startWind();
        }}
        onPointerLeave={(e: ReactPointerEvent<HTMLAnchorElement>) => {
          if (e.pointerType === "touch") return;
          st.hoverTrigger = false;
          abandonWind();
          if (open) scheduleMaybeClose();
        }}
        onFocus={(_e: ReactFocusEvent<HTMLAnchorElement>) => {
          st.focused = true;
          if (st.closeTimer !== undefined) {
            window.clearTimeout(st.closeTimer);
            st.closeTimer = undefined;
          }
          if (!open && st.focusDwellTimer === undefined) {
            st.focusDwellTimer = window.setTimeout(() => {
              st.focusDwellTimer = undefined;
              openInstant();
            }, FOCUS_DWELL_MS);
          }
        }}
        onBlur={(e: ReactFocusEvent<HTMLAnchorElement>) => {
          st.focused = false;
          if (st.focusDwellTimer !== undefined) {
            window.clearTimeout(st.focusDwellTimer);
            st.focusDwellTimer = undefined;
          }
          const next = e.relatedTarget as Node | null;
          if (next && panelRef.current?.contains(next)) return;
          if (open) scheduleMaybeClose();
        }}
        onKeyDown={(e: ReactKeyboardEvent<HTMLAnchorElement>) => {
          if (e.key === "Enter") {
            e.preventDefault();
            if (st.focusDwellTimer !== undefined) {
              window.clearTimeout(st.focusDwellTimer);
              st.focusDwellTimer = undefined;
            }
            openInstant();
          }
        }}
        onClick={(e) => {
          e.preventDefault();
          if (!open) openInstant();
        }}
      >
        {children}
      </a>
      <svg
        aria-hidden
        width={14}
        height={14}
        viewBox="0 0 14 14"
        className="nhcd-dial ml-1 shrink-0 text-(--nhcd-muted)"
      >
        <circle cx={7} cy={7} r={2} fill="currentColor" />
        <circle
          ref={arcRef}
          cx={7}
          cy={7}
          r={5}
          fill="none"
          stroke="currentColor"
          strokeWidth={1}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1}
          style={{ transformOrigin: "50% 50%", transform: "rotate(-90deg)" }}
        />
      </svg>
      {open && (
        <span
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-label={label}
          onPointerEnter={() => {
            st.hoverCard = true;
            if (st.closeTimer !== undefined) {
              window.clearTimeout(st.closeTimer);
              st.closeTimer = undefined;
            }
          }}
          onPointerLeave={() => {
            st.hoverCard = false;
            scheduleMaybeClose();
          }}
          onBlur={(e: ReactFocusEvent<HTMLSpanElement>) => {
            const next = e.relatedTarget as Node | null;
            if (
              next &&
              (panelRef.current?.contains(next) ||
                triggerRef.current?.contains(next))
            )
              return;
            scheduleMaybeClose();
          }}
          className={`nhcd-card absolute top-full z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-background p-3.5 text-sm text-foreground shadow-sm ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {preview}
        </span>
      )}
    </span>
  );
}
