// 原作 Counter.tsx（bencho.dev/r/rolling-counter.json），逻辑和全部数值照搬（含原作内联的 lab/spring）；
// 类名和自定义属性加 bencho- 前缀（.rct → .bencho-rct），原作的长注释删减成要点
import { useEffect, useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";

/* 0..100 into the two numbers a spring actually has, chosen by damping ratio:
     0   → zeta ~0.85, heavy, arrives without a ring
     50  → zeta ~0.41
     100 → zeta ~0.20, lively, two visible rebounds
   Frames, not milliseconds: damping is RAISED to dt. */
const springOf = (tune: number) => ({
  k: 0.08 + (tune / 100) * 0.16,
  d: 0.62 + (tune / 100) * 0.2,
});

const stillness = () =>
  typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const PLACES = 5;
const MAX = 10 ** PLACES - 1;
/* the window a digit is seen through, and the type in it */
const CELL = 46;
/* a step of drag, px */
const PX = 12;
/* the slab's inset round the buttons */
const PAD = 5;
const BTN = CELL;
const H = BTN + PAD * 2;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

type Col = { pos: number; vel: number; target: number; due: number[]; next: number[] };

export function Counter({
  /* how lively a digit lands, 0..100 */
  bounce = 45,
  /* ms between one column moving and the next, 0..120 */
  stagger = 45,
  /* how much a spinning digit smears, 0..100 */
  blur = 50,
  /* the slab's corner, px */
  corner = 16,
  start = 95,
}: {
  bounce?: number;
  stagger?: number;
  blur?: number;
  corner?: number;
  start?: number;
} = {}) {
  const still = stillness();
  const [value, setValue] = useState(start);
  const val = useRef(start);
  const strips = useRef<(HTMLSpanElement | null)[]>([]);
  /* each column COUNTS: its target is the number of whole tens, hundreds… in the
     value, so a carry is a column moving forward one, never rolling back */
  const cols = useRef<Col[]>(
    Array.from({ length: PLACES }, (_, p) => {
      const n = Math.floor(start / 10 ** p);
      return { pos: n, vel: 0, target: n, due: [], next: [] };
    }),
  );
  const raf = useRef(0);
  const knobs = useRef({ bounce, stagger, blur });
  knobs.current = { bounce, stagger, blur };

  const paint = () => {
    cols.current.forEach((c, p) => {
      const el = strips.current[p];
      if (!el) return;
      const m = ((c.pos % 10) + 10) % 10;
      const smear = Math.min(3, Math.abs(c.vel) * 2.4) * (knobs.current.blur / 50);
      el.style.transform = `translateY(${-m * CELL}px)`;
      el.style.filter = smear > 0.15 ? `blur(${smear.toFixed(2)}px)` : "";
    });
  };

  const run = () => {
    if (raf.current) return;
    let prev = 0;
    const tick = (t: number) => {
      const dt = prev ? clamp((t - prev) / 16.67, 0, 2.5) : 1;
      prev = t;
      const { k, d } = springOf(knobs.current.bounce);
      const now = performance.now();
      let busy = false;
      for (const c of cols.current) {
        /* targets that have waited their turn */
        while (c.due.length && c.due[0] <= now) {
          c.due.shift();
          c.target = c.next.shift()!;
        }
        if (c.due.length) busy = true;
        /* a column far from home jumps most of the way in whole turns first */
        const gap = c.target - c.pos;
        if (Math.abs(gap) > 24) c.pos += Math.round((gap - Math.sign(gap) * 24) / 10) * 10;
        c.vel += (c.target - c.pos) * k * dt;
        c.vel *= Math.pow(d, dt);
        c.pos += c.vel * dt;
        if (Math.abs(c.target - c.pos) < 0.004 && Math.abs(c.vel) < 0.004) {
          c.pos = c.target;
          c.vel = 0;
        } else busy = true;
      }
      paint();
      raf.current = busy ? requestAnimationFrame(tick) : 0;
    };
    raf.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    paint();
  }, [blur]);
  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    },
    [],
  );

  /* the one way the number changes; each column a Stagger after the one to its right */
  const bump = (n: number) => {
    const v = clamp(val.current + n, 0, MAX);
    if (v === val.current) return;
    val.current = v;
    setValue(v);
    const now = performance.now();
    cols.current.forEach((c, p) => {
      const to = Math.floor(v / 10 ** p);
      if (still) {
        c.pos = c.target = to;
        c.vel = 0;
        c.due = [];
        c.next = [];
        return;
      }
      c.due.push(now + p * knobs.current.stagger);
      c.next.push(to);
    });
    if (still) paint();
    else run();
  };

  /* holding a button: repeats, faster and in bigger steps the longer you hold */
  const hold = useRef({ t: 0, since: 0 });
  const release = () => {
    clearTimeout(hold.current.t);
    hold.current.t = 0;
  };
  useEffect(() => release, []);
  const press = (dir: 1 | -1) => {
    release();
    bump(dir);
    hold.current.since = performance.now();
    const repeat = () => {
      const held = performance.now() - hold.current.since;
      /* ones, then tens after a second and a half */
      bump(dir * (held > 1500 ? 10 : 1));
      hold.current.t = window.setTimeout(repeat, held > 900 ? 55 : 90);
    };
    hold.current.t = window.setTimeout(repeat, 380);
  };

  /* taking the number itself: a step every PX of drag, up is more; let go while
     moving and it keeps rolling and runs down */
  const drag = useRef<{ y: number; acc: number; v: number; t: number } | null>(null);
  const fling = useRef(0);
  useEffect(() => () => cancelAnimationFrame(fling.current), []);
  const steps = (acc: number) => {
    const n = acc > 0 ? Math.floor(acc / PX) : Math.ceil(acc / PX);
    if (n) bump(n);
    return acc - n * PX;
  };

  const onDown = (e: React.PointerEvent) => {
    cancelAnimationFrame(fling.current);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* a scripted pointer */
    }
    drag.current = { y: e.clientY, acc: 0, v: 0, t: performance.now() };
  };
  const onMove = (e: React.PointerEvent) => {
    const g = drag.current;
    if (!g) return;
    const now = performance.now();
    const dy = g.y - e.clientY;
    g.y = e.clientY;
    const dt = Math.max(1, now - g.t);
    g.t = now;
    g.v = g.v * 0.6 + (dy / dt) * 0.4;
    g.acc = steps(g.acc + dy);
  };
  const onUp = (e: React.PointerEvent) => {
    const g = drag.current;
    drag.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* never captured */
    }
    if (!g || still) return;
    /* a hand that stopped before letting go threw nothing */
    let v = performance.now() - g.t > 90 ? 0 : g.v * 16.67;
    if (Math.abs(v) < 2) return;
    let acc = g.acc;
    const coast = () => {
      acc = steps(acc + v);
      v *= 0.94;
      if (Math.abs(v) > 0.4) fling.current = requestAnimationFrame(coast);
    };
    fling.current = requestAnimationFrame(coast);
  };

  const shown = Math.max(1, String(value).length);
  const r = clamp(corner, 0, H / 2);
  const inner = Math.max(0, r - PAD);

  return (
    <div
      className="bencho-rct"
      style={{ "--bencho-rct-r": `${r}px`, "--bencho-rct-in": `${inner}px`, "--bencho-rct-cell": `${CELL}px` } as React.CSSProperties}
    >
      <button
        type="button"
        className="bencho-rct-btn"
        aria-label="Less"
        onPointerDown={() => press(-1)}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            bump(-1);
          }
        }}
      >
        <Minus size={16} strokeWidth={2.2} />
      </button>

      <div
        className="bencho-rct-num"
        role="spinbutton"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={MAX}
        aria-label="Count. Drag up or down to change it."
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp") {
            e.preventDefault();
            bump(1);
          }
          if (e.key === "ArrowDown") {
            e.preventDefault();
            bump(-1);
          }
        }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        {Array.from({ length: PLACES }, (_, i) => {
          const p = PLACES - 1 - i;
          return (
            <span key={p} className="bencho-rct-pair">
              <span className="bencho-rct-col" data-on={p < shown || undefined}>
                <span
                  className="bencho-rct-strip"
                  ref={(el) => {
                    strips.current[p] = el;
                  }}
                >
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, j) => (
                    <span key={j}>{d}</span>
                  ))}
                </span>
              </span>
              {p === 3 && (
                <span className="bencho-rct-sep" data-on={shown > 3 || undefined}>
                  ,
                </span>
              )}
            </span>
          );
        })}
      </div>

      <button
        type="button"
        className="bencho-rct-btn"
        aria-label="More"
        onPointerDown={() => press(1)}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            bump(1);
          }
        }}
      >
        <Plus size={16} strokeWidth={2.2} />
      </button>
    </div>
  );
}
