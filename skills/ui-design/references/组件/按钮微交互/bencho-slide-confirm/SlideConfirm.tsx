// 原作 SlideConfirm.tsx（bencho.dev/r/slide-confirm.json），逻辑和全部数值照搬；
// framer-motion 改 motion/react，类名加 bencho-sc- 前缀，原作的长注释删减成要点
import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { ArrowRight, Check } from "lucide-react";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const SPAN = 280;
const H = 56;
/* the inset the handle keeps from the track, all four sides */
const PAD = 4;
/* the handle is a circle sized by the HEIGHT; widening the track buys travel */
const GRIP = H - PAD * 2;
const MIN = 220;
const MAX = 380;
const CORNER = H / 2;
const SPEED = 50;
/* hover swell, tiny: the ring round the dot is the whole budget */
const SWELL = 1.03;
/* how long the finished state stands before it resets */
const HOLD = 1500;

export function SlideConfirm({
  corner = CORNER,
  speed = SPEED,
  width = SPAN,
}: {
  corner?: number;
  speed?: number;
  width?: number;
} = {}) {
  const [done, setDone] = useState(false);
  const [held, setHeld] = useState(false);
  const [hot, setHot] = useState(false);
  const track = useRef<HTMLDivElement | null>(null);
  const grip = useRef<{ id: number; grab: number | null; moved: boolean } | null>(null);
  const beat = useRef(0);

  const x = useMotionValue(0);
  /* where the handle planted itself: width = GRIP + (anchor - x), so the right
     edge is stationary by arithmetic during the unfurl */
  const anchor = useMotionValue(0);
  /* the settle dip on the whole track */
  const pulse = useMotionValue(1);
  /* the arrow's own fade, switched by the commit */
  const shown = useMotionValue(1);

  const span = clamp(Math.round(width), MIN, MAX);
  const TRAVEL = span - PAD * 2 - GRIP;

  const r = clamp(corner, 0, CORNER);
  /* concentric: the handle's corner is the track's less the inset */
  const gripR = Math.max(0, r - PAD);
  /* the end IS the commit */
  const mark = TRAVEL;

  /* Speed moves stiffness; damping sits exactly on critical */
  const stiff = 260 + (clamp(speed, 0, 100) / 100) * 640;
  const spring = {
    type: "spring" as const,
    stiffness: stiff,
    damping: 2 * Math.sqrt(stiff * 0.9),
    mass: 0.9,
  };
  /* the RETURN is 0.62 of critical; the overshoot shows as the squash */
  const home = { ...spring, damping: 2 * Math.sqrt(stiff * 0.9) * 0.62 };

  useEffect(
    () => () => {
      window.clearTimeout(beat.current);
      loose.current?.();
    },
    [],
  );

  /* the drag is followed on the window, bound at the press and removed on release,
     so a release anywhere ends it */
  const loose = useRef<(() => void) | null>(null);
  const live = useRef<{
    move: (e: PointerEvent) => void;
    up: (e: PointerEvent) => void;
  }>({ move: () => {}, up: () => {} });

  const watch = () => {
    loose.current?.();
    const onMove = (e: PointerEvent) => live.current.move(e);
    const onUp = (e: PointerEvent) => {
      live.current.up(e);
      loose.current?.();
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    loose.current = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      loose.current = null;
    };
  };

  const seen = useTransform(x, (v) => clamp(v, 0, TRAVEL));
  const wide = useTransform([seen, anchor], ([v, a]: number[]) => GRIP + clamp(a - v, 0, TRAVEL));

  /* the return overshoot becomes a squash against the left wall, area kept */
  const over = useTransform(x, (v) => Math.max(0, -v));
  const squash = useTransform(over, (o) => 1 - Math.min(0.08, o / 110));
  const wash = useTransform(seen, (v) => v + GRIP);
  const say = useTransform(seen, [0, TRAVEL * 0.55], [1, 0]);
  const arrow = useTransform([seen, shown], ([v, on]: number[]) =>
    on * clamp(1 - (v - TRAVEL * 0.55) / (TRAVEL * 0.4), 0, 1),
  );

  const sx = useTransform(squash, (q) => q * (hot && !held && !done ? SWELL : 1));
  const sy = useTransform(squash, (q) => (1 / q) * (hot && !held && !done ? SWELL : 1));

  const local = (clientX: number) => {
    const box = track.current?.getBoundingClientRect();
    if (!box) return 0;
    const k = box.width / span;
    return (clientX - box.left) / (k || 1);
  };

  const finish = () => {
    setDone(true);
    anchor.set(x.get());
    animate(shown, 0, { duration: 0.16 });
    animate(x, 0, spring);
    animate(pulse, [1, 0.974, 1], {
      duration: 0.42,
      times: [0, 0.62, 1],
      ease: [0.33, 0.55, 0.2, 1],
      delay: 0.1,
    });
    beat.current = window.setTimeout(() => {
      setDone(false);
      animate(shown, 1, { duration: 0.22, delay: 0.12 });
      animate(anchor, 0, { type: "spring", stiffness: 380, damping: 34, mass: 0.9 });
    }, HOLD);
  };

  const down = (e: React.PointerEvent) => {
    if (done) return;
    e.stopPropagation();
    /* no offset yet, it is taken at the first move */
    grip.current = { id: e.pointerId, grab: null, moved: false };
    setHeld(true);
    try {
      track.current?.setPointerCapture(e.pointerId);
    } catch {
      /* not live */
    }
    watch();
  };

  const move = (e: PointerEvent | React.PointerEvent) => {
    const g = grip.current;
    if (!g || g.id !== e.pointerId) return;
    const at = local(e.clientX);
    if (g.grab === null) {
      g.grab = at - x.get();
      return;
    }
    const next = clamp(at - g.grab, 0, TRAVEL);
    if (Math.abs(next - x.get()) > 0.5) g.moved = true;
    x.set(next);
  };

  const up = (e: PointerEvent | React.PointerEvent) => {
    const g = grip.current;
    if (!g) return;
    grip.current = null;
    try {
      track.current?.releasePointerCapture?.(e.pointerId);
    } catch {
      /* never captured */
    }
    setHeld(false);
    if (x.get() >= mark) finish();
    else {
      animate(x, 0, home);
    }
  };

  live.current = { move, up };

  return (
    <div className="bencho-sc" style={{ width: span, height: H }}>
      <motion.div
        className="bencho-sc-track"
        ref={track}
        style={{ borderRadius: r, scale: pulse }}
        data-held={held || undefined}
        data-done={done || undefined}
        onPointerDown={down}
      >
        <motion.i className="bencho-sc-wash" aria-hidden="true" style={{ width: wash, borderRadius: gripR }} />

        <motion.span className="bencho-sc-say" style={{ opacity: say }}>
          Slide to confirm
        </motion.span>

        <motion.button
          type="button"
          className="bencho-sc-grip"
          onPointerEnter={() => setHot(true)}
          onPointerLeave={() => setHot(false)}
          style={{
            x: seen,
            scaleX: sx,
            scaleY: sy,
            width: wide,
            borderRadius: gripR,
          }}
          transition={{ type: "spring", stiffness: 380, damping: 34, mass: 0.7 }}
          aria-label={done ? "Confirmed" : "Slide to confirm"}
        >
          <motion.span className="bencho-sc-arrow" style={{ opacity: arrow }} aria-hidden="true">
            <ArrowRight size={20} strokeWidth={2} />
          </motion.span>

          <motion.span
            className="bencho-sc-done"
            aria-hidden="true"
            initial={false}
            animate={{ opacity: done ? 1 : 0, scale: done ? 1 : 0.7 }}
            transition={{ duration: 0.16, ease: [0.33, 0.55, 0.2, 1] }}
          >
            <Check size={20} strokeWidth={2} />
            Confirmed
          </motion.span>
        </motion.button>
      </motion.div>
    </div>
  );
}
