// 原作 Toggle.tsx（bencho.dev/r/liq-toggle.json），逻辑和全部数值照搬；
// framer-motion 改 motion/react，类名加 bencho-lq- 前缀，原作的长注释删减成要点。
// 原作文件头说要在页面上挂 #liq-goo 滤镜，但正文写明已不再用（单个水滴靠 transform 拉伸），样式表里也没引用，所以不挂
import { useEffect, useMemo, useRef, useState } from "react";
import { animate, motion, useMotionValue, useSpring, useTransform, useVelocity } from "motion/react";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const TRACK = 92;
/* the droplet: 36 in a 46 track, five pixels of track all the way round */
const THUMB = 36;
const PAD = (46 - THUMB) / 2;

/* the two ends of the thumb's travel, and the line between */
const SHUT_X = PAD;
const OPEN_X = TRACK - THUMB - PAD;
const MID_X = (SHUT_X + OPEN_X) / 2;

export function Toggle({
  /* how much the droplet lengthens into its own travel, 0..100 */
  stretch = 36,
  /* how fast it crosses, 0..100 */
  speed = 50,
}: {
  stretch?: number;
  speed?: number;
} = {}) {
  const [on, setOn] = useState(false);
  const [held, setHeld] = useState(false);
  const [hot, setHot] = useState(false);
  const rail = useRef<HTMLButtonElement | null>(null);
  const grip = useRef<{ id: number; grab: number | null; moved: boolean } | null>(null);

  /* one position, written by a finger or a spring */
  const x = useMotionValue<number>(SHUT_X);

  /* one body: it lengthens along its travel and thins across it, area kept */
  const vel = useVelocity(x);
  const eased = useSpring(vel, { stiffness: 380, damping: 34, mass: 0.6 });
  const lengthen = (v: number) => 1 + Math.min(0.4, Math.abs(v) / 600) * (clamp(stretch, 0, 100) / 100);

  /* the hover swell goes in the SAME transform, about the droplet's own centre */
  const swell = useSpring(hot ? 1.035 : 1, {
    stiffness: 380,
    damping: 34,
    mass: 0.6,
  });
  const wide = useTransform([eased, swell], ([v, s]: number[]) => lengthen(v) * s);
  const tall = useTransform([eased, swell], ([v, s]: number[]) => s / lengthen(v));

  /* how the thumb lands: Speed is the stiffness, damping is a constant */
  const settle = useMemo(
    () => ({
      type: "spring" as const,
      stiffness: 170 - (50 - speed) * 1.1,
      damping: 21.5,
      mass: 0.9,
    }),
    [speed],
  );

  /* rest is wherever `on` says, applied only when nothing holds the thumb */
  useEffect(() => {
    if (held) return;
    const run = animate(x, on ? OPEN_X : SHUT_X, settle);
    return () => run.stop();
  }, [on, held, x, settle]);

  const local = (clientX: number) => {
    const el = rail.current;
    if (!el) return 0;
    const b = el.getBoundingClientRect();
    const k = b.width / (el.offsetWidth || b.width) || 1;
    return (clientX - b.left) / k;
  };

  const down = (e: React.PointerEvent) => {
    /* no offset yet, it is taken at the first move — no press can make it jump */
    grip.current = { id: e.pointerId, grab: null, moved: false };
    setHeld(true);
    try {
      rail.current?.setPointerCapture(e.pointerId);
    } catch {
      /* not live */
    }
  };

  const move = (e: React.PointerEvent) => {
    const g = grip.current;
    if (!g || g.id !== e.pointerId) return;
    const at = local(e.clientX);
    if (g.grab === null) g.grab = at - x.get();
    const next = clamp(at - g.grab, SHUT_X, OPEN_X);
    if (Math.abs(next - x.get()) > 0.4) g.moved = true;
    x.set(next);
    /* it flips as it passes the middle rather than on release */
    const past = next > MID_X;
    if (past !== on) {
      setOn(past);
    }
  };

  const up = (e: React.PointerEvent) => {
    const g = grip.current;
    if (!g) return;
    grip.current = null;
    try {
      rail.current?.releasePointerCapture?.(e.pointerId);
    } catch {
      /* never captured */
    }
    /* a press that never travelled is a CLICK, and a click toggles */
    if (!g.moved) {
      setOn((v) => !v);
    }
    setHeld(false);
  };

  return (
    <div className="bencho-lq-well" style={{ "--bencho-lq-thumb": `${THUMB}px` } as React.CSSProperties}>
      <button
        ref={rail}
        className="bencho-lq-sw"
        data-on={on}
        role="switch"
        aria-checked={on}
        aria-label="Liquid toggle"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onPointerEnter={() => setHot(true)}
        onPointerLeave={() => setHot(false)}
        onKeyDown={(e) => {
          if (e.key !== " " && e.key !== "Enter") return;
          e.preventDefault();
          setOn((v) => !v);
        }}
      >
        <span className="bencho-lq-sw-blobs" aria-hidden="true">
          <motion.span className="bencho-lq-thumb" style={{ x, scaleX: wide, scaleY: tall }} />
        </span>
      </button>
    </div>
  );
}
