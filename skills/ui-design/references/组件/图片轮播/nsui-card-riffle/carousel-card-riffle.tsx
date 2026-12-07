"use client";

import { useEffect, useRef, useState } from "react";

// ---------------------------------------------------------------------------
// RiffleEdge — a card-stack navigator whose pagination indicator IS the scrub
// control. Adapted from nikolas-sapa/ns-ui (MIT).
// ---------------------------------------------------------------------------

const NATURAL_PITCH = 3; // px: 1px line + 2px gap, the "natural" edge rhythm
const MIN_PITCH = 1.5;
const STRIPE_PAD = 16; // px hit-area padding above/below the drawn lines
const KICK_MS = 220;
const KICK_OUT_MS = 130;
const KICK_OUT_EASE = "cubic-bezier(0.25, 0.46, 0.45, 0.94)";
const CROSSFADE_MS = 120;
const BLUR_TRANSITION_MS = 140;
const MAX_BLUR = 5;
const FAST_VELOCITY = 14; // idx/s — at or above this, blur-through instead of a kick
const VELOCITY_FOR_MAX_BLUR = 46; // idx/s mapped to MAX_BLUR
const KICK_ROTATE_DEG = 7;
const KICK_TRANSLATE_X = 15;
const SETTLE_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const PERSPECTIVE_PX = 720;
const BACK1_REST_REM = 0.375;
const BACK2_REST_REM = 0.75;
const BACK1_SHIFT_PX = 9;
const BACK2_SHIFT_PX = 5;
const BACK1_ROTATE_DEG = 3;
const BACK2_ROTATE_DEG = 2;
const BACK_STAGGER_MS = 90;
const WHEEL_STEP_PX = 36;
const WHEEL_COOLDOWN_MS = 360;

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

function jitterFor(i: number) {
  const s = Math.sin(i * 12.9898) * 43758.5453;
  const frac = s - Math.floor(s);
  return (frac - 0.5) * 4; // -2..2px
}

export interface RiffleEdgeItem {
  /** stable id, also the React key */
  id: string;
  /** small mono eyebrow above the title (category, step kind, sender…) */
  eyebrow?: string;
  title: string;
  description?: string;
}

export interface RiffleEdgeProps {
  /** the cards, in order */
  items: RiffleEdgeItem[];
  /** controlled current index; omit for uncontrolled */
  index?: number;
  /** uncontrolled initial index. Default 0. */
  defaultIndex?: number;
  /** called with the new index after a swipe/click/keyboard change */
  onIndexChange?: (index: number) => void;
  /** extra classes merged onto the rendered root element */
  className?: string;
  /** accessible name for the enclosing group */
  "aria-label"?: string;
}

export function RiffleEdge({
  items,
  index,
  defaultIndex = 0,
  onIndexChange,
  className = "",
  "aria-label": ariaLabel = "Card stack",
}: RiffleEdgeProps) {
  const count = Math.max(1, items.length);
  const clampIndex = (v: number) => clamp(Math.round(v), 0, count - 1);

  const isControlled = index !== undefined;
  const [internal, setInternal] = useState(() => clampIndex(defaultIndex));
  const current = isControlled ? clampIndex(index as number) : internal;

  const posRef = useRef(current);
  useEffect(() => {
    posRef.current = current;
  }, [current]);

  const [cardHeight, setCardHeight] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const stripeRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const back1Ref = useRef<HTMLDivElement>(null);
  const back2Ref = useRef<HTMLDivElement>(null);
  const liveRef = useRef<HTMLSpanElement>(null);

  const dragRef = useRef<{
    pointerId: number;
    lastRaw: number;
    lastT: number;
    vel: number;
    lastDir: number;
  } | null>(null);
  const wheelRef = useRef({ accum: 0, lastT: 0 });
  const settleTimerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
    },
    [],
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    setCardHeight(el.getBoundingClientRect().height);
    const ro = new ResizeObserver((entries) => {
      const h = entries[0]?.contentRect.height;
      if (h) setCardHeight(h);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (liveRef.current) {
      liveRef.current.textContent = `Card ${current + 1} of ${count}`;
    }
  }, [current, count]);

  const commit = (v: number) => {
    if (!isControlled) setInternal(v);
    posRef.current = v;
    onIndexChange?.(v);
  };

  const kick = (dir: number, targetIndex: number) => {
    const card = cardRef.current;
    if (!card) return;
    if (reducedMotion) {
      card.style.transition = "none";
      card.style.opacity = "0.4";
      requestAnimationFrame(() => {
        card.style.transition = `opacity ${CROSSFADE_MS}ms ease-out`;
        card.style.opacity = "1";
      });
      return;
    }
    const j = jitterFor(targetIndex);
    const j1 = jitterFor(targetIndex + 1) * 0.5;
    const j2 = jitterFor(targetIndex + 2) * 0.3;
    const back1 = back1Ref.current;
    const back2 = back2Ref.current;
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
    }

    card.style.transition = `transform ${KICK_OUT_MS}ms ${KICK_OUT_EASE}`;
    card.style.transform = `perspective(${PERSPECTIVE_PX}px) rotateY(${dir * KICK_ROTATE_DEG}deg) translateX(${(-dir * KICK_TRANSLATE_X).toFixed(2)}px) translateY(${j.toFixed(2)}px)`;
    if (back1) {
      back1.style.transition = `transform ${KICK_OUT_MS}ms ${KICK_OUT_EASE}`;
      back1.style.transform = `translate(calc(${BACK1_REST_REM}rem + ${(dir * BACK1_SHIFT_PX).toFixed(2)}px), calc(${BACK1_REST_REM}rem + ${j1.toFixed(2)}px)) rotate(${(dir * BACK1_ROTATE_DEG).toFixed(2)}deg)`;
    }
    if (back2) {
      back2.style.transition = `transform ${KICK_OUT_MS}ms ${KICK_OUT_EASE}`;
      back2.style.transform = `translate(calc(${BACK2_REST_REM}rem + ${(dir * BACK2_SHIFT_PX).toFixed(2)}px), calc(${BACK2_REST_REM}rem + ${j2.toFixed(2)}px)) rotate(${(dir * BACK2_ROTATE_DEG).toFixed(2)}deg)`;
    }

    settleTimerRef.current = window.setTimeout(() => {
      settleTimerRef.current = null;
      card.style.transition = `transform ${KICK_MS}ms ${SETTLE_EASE}`;
      card.style.transform = `perspective(${PERSPECTIVE_PX}px) rotateY(0deg) translateX(0px) translateY(0px)`;
      if (back1) {
        back1.style.transition = `transform ${KICK_MS + BACK_STAGGER_MS}ms ${SETTLE_EASE}`;
        back1.style.transform = `translate(${BACK1_REST_REM}rem, ${BACK1_REST_REM}rem) rotate(0deg)`;
      }
      if (back2) {
        back2.style.transition = `transform ${KICK_MS + BACK_STAGGER_MS * 2}ms ${SETTLE_EASE}`;
        back2.style.transform = `translate(${BACK2_REST_REM}rem, ${BACK2_REST_REM}rem) rotate(0deg)`;
      }
    }, KICK_OUT_MS);
  };

  const setBlur = (velAbs: number) => {
    const card = cardRef.current;
    if (!card || reducedMotion) return;
    const t = clamp(
      (velAbs - FAST_VELOCITY) / (VELOCITY_FOR_MAX_BLUR - FAST_VELOCITY),
      0,
      1,
    );
    const px = t * MAX_BLUR;
    card.style.transition = `filter ${BLUR_TRANSITION_MS}ms ease-out`;
    card.style.filter = px > 0.05 ? `blur(${px.toFixed(2)}px)` : "none";
  };

  const applyRaw = (raw: number, velAbs: number) => {
    const rounded = clampIndex(raw);
    if (rounded !== posRef.current) {
      const dir = Math.sign(rounded - posRef.current) || 1;
      commit(rounded);
      if (reducedMotion || velAbs < FAST_VELOCITY) kick(dir, rounded);
    }
    setBlur(velAbs);
  };

  const pitch =
    cardHeight > 0
      ? clamp(cardHeight / count, MIN_PITCH, NATURAL_PITCH)
      : NATURAL_PITCH;
  const runHeight = count > 1 ? (count - 1) * pitch + 2 : 2;
  const travel =
    cardHeight > 0
      ? Math.max(runHeight, cardHeight - STRIPE_PAD * 2)
      : runHeight;

  const rawFromClientY = (clientY: number) => {
    const stripe = stripeRef.current;
    if (!stripe) return posRef.current;
    const rect = stripe.getBoundingClientRect();
    const frac = clamp(
      (clientY - rect.top - STRIPE_PAD) / Math.max(1, travel),
      0,
      1,
    );
    return frac * (count - 1);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const stripe = stripeRef.current;
    if (!stripe) return;
    e.preventDefault();
    try {
      stripe.setPointerCapture(e.pointerId);
    } catch {
      /* capture unsupported */
    }
    stripe.focus({ preventScroll: true });
    const raw = rawFromClientY(e.clientY);
    dragRef.current = {
      pointerId: e.pointerId,
      lastRaw: raw,
      lastT: performance.now(),
      vel: 0,
      lastDir: 1,
    };
    applyRaw(raw, 0);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;
    const raw = rawFromClientY(e.clientY);
    const now = performance.now();
    const dt = Math.max(4, now - drag.lastT) / 1000;
    const instVel = (raw - drag.lastRaw) / dt;
    drag.vel = drag.vel * 0.5 + instVel * 0.5;
    if (instVel !== 0) drag.lastDir = Math.sign(instVel);
    drag.lastRaw = raw;
    drag.lastT = now;
    applyRaw(raw, Math.abs(drag.vel));
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;
    try {
      stripeRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
    const wasFast = Math.abs(drag.vel) >= FAST_VELOCITY;
    const finalRounded = clampIndex(drag.lastRaw);
    const lastDir = drag.lastDir || 1;
    dragRef.current = null;
    setBlur(0);
    if (finalRounded !== posRef.current) {
      commit(finalRounded);
      kick(lastDir, finalRounded);
    } else if (wasFast && !reducedMotion) {
      kick(lastDir, finalRounded);
    }
  };

  const onPointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setBlur(0);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const cur = posRef.current;
    let next: number | null = null;
    switch (e.key) {
      case "ArrowRight":
      case "PageDown":
        next = cur + 1;
        break;
      case "ArrowLeft":
      case "PageUp":
        next = cur - 1;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = count - 1;
        break;
      default:
        return;
    }
    e.preventDefault();
    const clamped = clampIndex(next);
    if (clamped !== cur) {
      const dir = Math.sign(clamped - cur) || 1;
      commit(clamped);
      kick(dir, clamped);
    }
  };

  useEffect(() => {
    const stripe = stripeRef.current;
    if (!stripe) return;
    const handler = (e: WheelEvent) => {
      e.preventDefault();
      const w = wheelRef.current;
      w.accum += e.deltaY;
      const now = performance.now();
      if (now - w.lastT < WHEEL_COOLDOWN_MS) return;
      if (Math.abs(w.accum) < WHEEL_STEP_PX) return;
      const dir = Math.sign(w.accum);
      w.accum = 0;
      w.lastT = now;
      const cur = posRef.current;
      const clamped = clampIndex(cur + dir);
      if (clamped !== cur) {
        commit(clamped);
        kick(dir, clamped);
      }
    };
    stripe.addEventListener("wheel", handler, { passive: false });
    return () => stripe.removeEventListener("wheel", handler);
  });

  const item = items[current] ?? items[0];

  return (
    <div className={`w-full ${className}`} role="group" aria-label={ariaLabel}>
      <div className="flex items-center gap-3">
        <div
          className="relative min-h-[200px] flex-1"
          style={{ perspective: `${PERSPECTIVE_PX}px` }}
        >
          <div
            ref={back1Ref}
            aria-hidden
            className="absolute inset-0 rounded-md border border-border bg-card opacity-60"
            style={{
              transform: `translate(${BACK1_REST_REM}rem, ${BACK1_REST_REM}rem)`,
              willChange: "transform",
            }}
          />
          <div
            ref={back2Ref}
            aria-hidden
            className="absolute inset-0 rounded-md border border-border bg-card opacity-35"
            style={{
              transform: `translate(${BACK2_REST_REM}rem, ${BACK2_REST_REM}rem)`,
              willChange: "transform",
            }}
          />
          {item ? (
            <div
              ref={cardRef}
              className="relative flex min-h-[200px] flex-col gap-2 rounded-md border border-border bg-card p-5 transition-colors duration-200 hover:border-foreground/35"
              style={{ willChange: "transform, filter" }}
            >
              {item.eyebrow && (
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  {item.eyebrow}
                </p>
              )}
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                {item.title}
              </h3>
              {item.description && (
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              )}
              <p
                aria-hidden
                className="mt-auto font-mono text-[10px] tracking-wide text-muted-foreground"
              >
                {String(current + 1).padStart(2, "0")} /{" "}
                {String(count).padStart(2, "0")}
              </p>
            </div>
          ) : (
            <div className="relative flex min-h-[200px] items-center justify-center rounded-md border border-border bg-card p-5 text-sm text-muted-foreground">
              No cards
            </div>
          )}
        </div>

        <div
          ref={stripeRef}
          role="slider"
          tabIndex={0}
          aria-label="Scrub cards"
          aria-orientation="vertical"
          aria-valuemin={0}
          aria-valuemax={count - 1}
          aria-valuenow={current}
          aria-valuetext={`Card ${current + 1} of ${count}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={onPointerCancel}
          onKeyDown={onKeyDown}
          style={{ height: travel + STRIPE_PAD * 2 }}
          className="group relative flex w-8 shrink-0 cursor-row-resize touch-none select-none flex-col items-center justify-center rounded-sm outline-none transition-colors duration-200 hover:bg-border/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <div className="relative" style={{ height: runHeight, width: 14 }}>
            {items.map((it, i) => {
              const active = i === current;
              return (
                <div
                  key={it.id}
                  aria-hidden
                  data-active={active ? "true" : "false"}
                  className={
                    active
                      ? "absolute left-0 w-full rounded-full bg-foreground transition-colors duration-200"
                      : "absolute left-0 w-full rounded-full bg-border transition-colors duration-200 group-hover:bg-muted-foreground"
                  }
                  style={{ top: i * pitch, height: active ? 2 : 1 }}
                />
              );
            })}
          </div>
        </div>
      </div>
      <span ref={liveRef} aria-live="polite" className="sr-only" />
    </div>
  );
}
