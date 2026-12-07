"use client";

import "./bencho-tokens.css";
import "./Carousel.css";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

const springOf = (tune: number) => ({
  k: 0.08 + (tune / 100) * 0.16,
  d: 0.62 + (tune / 100) * 0.2,
});

function useSpring(target: number, tune = 50, instant = false) {
  const [at, setAt] = useState(target);
  const cur = useRef(target);
  const vel = useRef(0);
  const raf = useRef(0);

  useEffect(() => {
    if (instant) {
      cur.current = target;
      vel.current = 0;
      setAt(target);
      return;
    }
    const { k, d } = springOf(tune);
    let prev = 0;
    const tick = (t: number) => {
      const dt = prev ? clamp((t - prev) / 16.67, 0, 2.5) : 1;
      prev = t;
      vel.current += (target - cur.current) * k * dt;
      vel.current *= Math.pow(d, dt);
      cur.current += vel.current * dt;
      if (Math.abs(target - cur.current) < 0.02 && Math.abs(vel.current) < 0.02) {
        cur.current = target;
        vel.current = 0;
        setAt(target);
        raf.current = 0;
        return;
      }
      setAt(cur.current);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [target, tune, instant]);

  return at;
}

const stillness = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const rate = (speed: number) => 1.6 - (speed / 100) * 1.2;

const SHOTS: { name: string; src: string }[] = [
  { name: "bird", src: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20800%201200%22%20width%3D%22800%22%20height%3D%221200%22%20preserveAspectRatio%3D%22xMidYMid%20slice%22%3E%0A%3Cdefs%3E%3ClinearGradient%20id%3D%22s%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22rgb%28228%2C228%2C230%29%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22rgb%28193%2C193%2C195%29%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%0A%3Crect%20width%3D%22800%22%20height%3D%221200%22%20fill%3D%22url%28%23s%29%22%2F%3E%0A%3Ccircle%20cx%3D%22243%22%20cy%3D%22309%22%20r%3D%2272%22%20fill%3D%22rgb%28246%2C246%2C248%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C678.1%20L100%2C638.9%20L200%2C715.1%20L300%2C752.7%20L400%2C675.8%20L500%2C639.7%20L600%2C717.4%20L700%2C751.8%20L800%2C673.4%20L800%2C1200%20Z%22%20fill%3D%22rgb%28161%2C161%2C163%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C848.5%20L100%2C816.2%20L200%2C856.9%20L300%2C908.4%20L400%2C892.1%20L500%2C832.8%20L600%2C821.2%20L700%2C874.9%20L800%2C912.0%20L800%2C1200%20Z%22%20fill%3D%22rgb%28124%2C124%2C126%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C1049.7%20L100%2C1068.0%20L200%2C1050.9%20L300%2C1015.2%20L400%2C996.0%20L500%2C1012.3%20L600%2C1048.0%20L700%2C1067.9%20L800%2C1052.5%20L800%2C1200%20Z%22%20fill%3D%22rgb%2880%2C80%2C82%29%22%2F%3E%0A%3C%2Fsvg%3E" },
  { name: "cow", src: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20800%201200%22%20width%3D%22800%22%20height%3D%221200%22%20preserveAspectRatio%3D%22xMidYMid%20slice%22%3E%0A%3Cdefs%3E%3ClinearGradient%20id%3D%22s%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22rgb%28237%2C237%2C239%29%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22rgb%28196%2C196%2C198%29%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%0A%3Crect%20width%3D%22800%22%20height%3D%221200%22%20fill%3D%22url%28%23s%29%22%2F%3E%0A%3Ccircle%20cx%3D%22338%22%20cy%3D%22400%22%20r%3D%2272%22%20fill%3D%22rgb%28246%2C246%2C248%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C636.0%20L100%2C678.1%20L200%2C745.7%20L300%2C742.5%20L400%2C673.1%20L500%2C636.3%20L600%2C684.6%20L700%2C749.1%20L800%2C738.0%20L800%2C1200%20Z%22%20fill%3D%22rgb%28166%2C166%2C168%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C908.0%20L100%2C863.4%20L200%2C819.5%20L300%2C830.1%20L400%2C882.2%20L500%2C912.0%20L600%2C883.0%20L700%2C830.8%20L800%2C819.2%20L800%2C1200%20Z%22%20fill%3D%22rgb%28119%2C119%2C121%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C998.3%20L100%2C1000.7%20L200%2C1025.8%20L300%2C1055.3%20L400%2C1068.0%20L500%2C1054.7%20L600%2C1025.1%20L700%2C1000.4%20L800%2C998.5%20L800%2C1200%20Z%22%20fill%3D%22rgb%2891%2C91%2C93%29%22%2F%3E%0A%3C%2Fsvg%3E" },
  { name: "house", src: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20800%201200%22%20width%3D%22800%22%20height%3D%221200%22%20preserveAspectRatio%3D%22xMidYMid%20slice%22%3E%0A%3Cdefs%3E%3ClinearGradient%20id%3D%22s%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22rgb%28223%2C223%2C225%29%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22rgb%28193%2C193%2C195%29%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%0A%3Crect%20width%3D%22800%22%20height%3D%221200%22%20fill%3D%22url%28%23s%29%22%2F%3E%0A%3Ccircle%20cx%3D%22452%22%20cy%3D%22314%22%20r%3D%2272%22%20fill%3D%22rgb%28246%2C246%2C248%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C753.4%20L100%2C725.1%20L200%2C650.7%20L300%2C648.1%20L400%2C721.3%20L500%2C754.5%20L600%2C695.0%20L700%2C637.1%20L800%2C672.5%20L800%2C1200%20Z%22%20fill%3D%22rgb%28154%2C154%2C156%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C881.3%20L100%2C828.0%20L200%2C821.7%20L300%2C870.6%20L400%2C910.9%20L500%2C889.9%20L600%2C835.1%20L700%2C818.0%20L800%2C861.0%20L800%2C1200%20Z%22%20fill%3D%22rgb%28121%2C121%2C123%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C997.4%20L100%2C1007.9%20L200%2C1045.4%20L300%2C1067.9%20L400%2C1050.3%20L500%2C1012.2%20L600%2C996.3%20L700%2C1020.3%20L800%2C1057.4%20L800%2C1200%20Z%22%20fill%3D%22rgb%2891%2C91%2C93%29%22%2F%3E%0A%3C%2Fsvg%3E" },
  { name: "man", src: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20800%201200%22%20width%3D%22800%22%20height%3D%221200%22%20preserveAspectRatio%3D%22xMidYMid%20slice%22%3E%0A%3Cdefs%3E%3ClinearGradient%20id%3D%22s%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22rgb%28223%2C223%2C225%29%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22rgb%28181%2C181%2C183%29%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%0A%3Crect%20width%3D%22800%22%20height%3D%221200%22%20fill%3D%22url%28%23s%29%22%2F%3E%0A%3Ccircle%20cx%3D%22219%22%20cy%3D%22318%22%20r%3D%2272%22%20fill%3D%22rgb%28246%2C246%2C248%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C734.1%20L100%2C664.9%20L200%2C637.3%20L300%2C688.3%20L400%2C749.6%20L500%2C739.2%20L600%2C671.1%20L700%2C636.2%20L800%2C681.4%20L800%2C1200%20Z%22%20fill%3D%22rgb%28158%2C158%2C160%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C861.3%20L100%2C816.1%20L200%2C856.9%20L300%2C910.5%20L400%2C880.7%20L500%2C821.0%20L600%2C838.4%20L700%2C901.7%20L800%2C897.4%20L800%2C1200%20Z%22%20fill%3D%22rgb%28123%2C123%2C125%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C1065.8%20L100%2C1064.9%20L200%2C1045.3%20L300%2C1018.2%20L400%2C998.9%20L500%2C998.4%20L600%2C1016.9%20L700%2C1044.0%20L800%2C1064.3%20L800%2C1200%20Z%22%20fill%3D%22rgb%2882%2C82%2C84%29%22%2F%3E%0A%3C%2Fsvg%3E" },
  { name: "queue", src: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20800%201200%22%20width%3D%22800%22%20height%3D%221200%22%20preserveAspectRatio%3D%22xMidYMid%20slice%22%3E%0A%3Cdefs%3E%3ClinearGradient%20id%3D%22s%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22rgb%28223%2C223%2C225%29%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22rgb%28174%2C174%2C176%29%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%0A%3Crect%20width%3D%22800%22%20height%3D%221200%22%20fill%3D%22url%28%23s%29%22%2F%3E%0A%3Ccircle%20cx%3D%22301%22%20cy%3D%22405%22%20r%3D%2272%22%20fill%3D%22rgb%28246%2C246%2C248%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C735.3%20L100%2C651.0%20L200%2C655.9%20L300%2C740.3%20L400%2C736.9%20L500%2C652.5%20L600%2C654.3%20L700%2C738.8%20L800%2C738.5%20L800%2C1200%20Z%22%20fill%3D%22rgb%28158%2C158%2C160%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C903.3%20L100%2C846.3%20L200%2C816.5%20L300%2C859.7%20L400%2C909.5%20L500%2C889.4%20L600%2C830.3%20L700%2C823.0%20L800%2C878.7%20L800%2C1200%20Z%22%20fill%3D%22rgb%28119%2C119%2C121%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C1200%20L0%2C1062.6%20L100%2C1037.2%20L200%2C1008.1%20L300%2C996.0%20L400%2C1009.5%20L500%2C1038.9%20L600%2C1063.5%20L700%2C1065.7%20L800%2C1043.9%20L800%2C1200%20Z%22%20fill%3D%22rgb%2884%2C84%2C86%29%22%2F%3E%0A%3C%2Fsvg%3E" },
];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const CARD_W = 206;
const CARD_H = 292;
const STAGE_W = 476;
const STAGE_H = 340;

const ORBIT = 138;
const DEPTH = 100;
const DEPTH_MAX = 150;
const CORNER = 20;
const FLOAT = 15;
const SINK = 50;
const SETTLE = 50;
const LEAN = 38;
const PULL = 140;
const TOSS = 150;
const MOST = 2;
const BASE = 620;

const N = SHOTS.length;
const FRONT = "man";
const OPENS_ON = (() => {
  const i = SHOTS.findIndex((s) => s.name === FRONT);
  return i < 0 ? Math.floor((N - 1) / 2) : i;
})();

const ANGLE = [-4.2, 2.6, -1.4, 3.8, 1.7];
const PERIOD = [4.7, 5.9, 6.7, 5.3, 7.1, 6.1];

type Spot = { x: number; y: number; s: number; z: number };

const spotOf = (i: number, turn: number, orbit: number, depth: number): Spot => {
  const th = (i - turn) * ((Math.PI * 2) / N);
  const f = (Math.cos(th) + 1) / 2;
  return {
    x: Math.sin(th) * orbit,
    y: -(1 - f) * LEAN,
    s: mix(1 - clamp(depth, 0, DEPTH_MAX) / 200, 1, f),
    z: Math.round(f * 100),
  };
};

const write = (el: HTMLElement, sp: Spot, angle: number) => {
  el.style.transform = `translate(-50%, -50%) translate(${sp.x.toFixed(2)}px, ${sp.y.toFixed(2)}px) rotate(${angle}deg) scale(${sp.s.toFixed(4)})`;
  el.style.zIndex = String(sp.z);
};

const out = (t: number) => 1 - (1 - t) ** 4;

export function Carousel({
  orbit = ORBIT,
  depth = DEPTH,
  corner = CORNER,
  float = FLOAT,
  sink = SINK,
  settle = SETTLE,
  spin = 0,
}: {
  orbit?: number;
  depth?: number;
  corner?: number;
  float?: number;
  sink?: number;
  settle?: number;
  spin?: number;
} = {}) {
  const still = stillness();

  const slots = useRef<(HTMLDivElement | null)[]>([]);
  const turn = useRef(OPENS_ON);
  const raf = useRef(0);
  const drag = useRef<{
    x0: number; t0: number; last: number; t: number; vx: number; moved: boolean;
  } | null>(null);
  const [held, setHeld] = useState(false);

  const paint = useCallback(() => {
    slots.current.forEach((el, i) =>
      el && write(el, spotOf(i, turn.current, orbit, depth), ANGLE[i % ANGLE.length]));
  }, [orbit, depth]);

  useLayoutEffect(paint, [paint]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  useEffect(() => {
    if (!spin || still || held) return;
    let id = 0;
    let prev = 0;
    const step = (t: number) => {
      if (prev) turn.current += ((t - prev) / 1000) * (N / spin);
      prev = t;
      paint();
      id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [spin, still, held, paint]);

  const glide = (to: number) => {
    cancelAnimationFrame(raf.current);
    const from = turn.current;
    if (still || from === to) {
      turn.current = to;
      paint();
      return;
    }
    const ms = BASE * rate(clamp(settle, 0, 100));
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / ms);
      turn.current = mix(from, to, out(p));
      paint();
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  const go = (d: number) => glide(Math.round(turn.current) + d);

  const down = (e: React.PointerEvent) => {
    cancelAnimationFrame(raf.current);
    drag.current = {
      x0: e.clientX, t0: turn.current, last: e.clientX,
      t: e.timeStamp, vx: 0, moved: false,
    };
    setHeld(true);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* not a live pointer */ }
  };

  const move = (e: React.PointerEvent) => {
    const g = drag.current;
    if (!g) return;
    const dx = e.clientX - g.x0;
    if (!g.moved && Math.abs(dx) > 3) g.moved = true;

    const dt = Math.max(1, e.timeStamp - g.t);
    g.vx = (g.vx + (e.clientX - g.last) / dt) / 2;
    g.last = e.clientX;
    g.t = e.timeStamp;

    turn.current = g.t0 - dx / PULL;
    paint();
  };

  const up = () => {
    const g = drag.current;
    if (!g) return;
    drag.current = null;
    setHeld(false);
    const carry = clamp((-g.vx * TOSS) / PULL, -MOST, MOST);
    const to = Math.round(turn.current + carry);
    glide(to);
  };

  const key = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    go(d);
  };

  const r = clamp(corner, 0, 40);

  return (
    <div className="bencho-3d-carousel" style={{ width: STAGE_W, height: STAGE_H, maxWidth: "100%" }}>
      <div
        className="bencho-3d-carousel-track"
        data-held={held}
        role="group"
        aria-label="Card carousel"
        aria-roledescription="carousel"
        tabIndex={0}
        onKeyDown={key}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {SHOTS.map((shot, i) => (
          <div
            key={shot.name}
            ref={(el) => { slots.current[i] = el; }}
            className="bencho-3d-carousel-slot"
            style={{ width: CARD_W, height: CARD_H }}
          >
            <div
              className="bencho-3d-carousel-float"
              style={{
                animationName: float <= 0 ? "none" : undefined,
                animationDuration: `${PERIOD[i % PERIOD.length]}s`,
                ["--lift" as string]: `${((clamp(float, 0, 100) / 100) * 16).toFixed(2)}px`,
                ["--sway" as string]: `${((clamp(float, 0, 100) / 100) * 1.4).toFixed(2)}deg`,
              }}
            >
              <Card
                shot={shot.src}
                corner={r}
                sink={sink}
                off={held || still}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Card({
  shot,
  corner,
  sink,
  off,
}: {
  shot: string;
  corner: number;
  sink: number;
  off: boolean;
}) {
  const skin = useRef<HTMLDivElement | null>(null);
  const [pt, setPt] = useState({ x: 0, y: 0 });
  const [on, setOn] = useState(false);
  const still = stillness();

  const live = on && !off;
  const sx = useSpring(live ? pt.x : 0, 50, still);
  const sy = useSpring(live ? pt.y : 0, 50, still);
  const lit = useSpring(live ? 1 : 0, 50, still);

  const deep = clamp(sink, 0, 100) / 100;
  const max = deep * 13;
  const rx = -sy * max;
  const ry = sx * max;

  const px = ((sx + 1) / 2) * 100;
  const py = ((sy + 1) / 2) * 100;
  const dark = deep * 0.5 * lit;
  const rim = deep * 0.16 * lit;

  const track = (e: React.PointerEvent) => {
    const el = skin.current;
    if (!el) return;
    const b = el.getBoundingClientRect();
    setPt({
      x: clamp(((e.clientX - b.left) / b.width) * 2 - 1, -1, 1),
      y: clamp(((e.clientY - b.top) / b.height) * 2 - 1, -1, 1),
    });
    setOn(true);
  };

  return (
    <div
      ref={skin}
      className="bencho-3d-carousel-card"
      onPointerMove={track}
      onPointerOut={(e) => {
        const el = skin.current;
        const to = e.relatedTarget as Node | null;
        if (!el || !to || !el.contains(to)) setOn(false);
      }}
      onPointerCancel={() => setOn(false)}
      style={{
        borderRadius: corner,
        backgroundImage: `url(${shot})`,
        transform: `translateZ(${(-10 * deep * lit).toFixed(2)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`,
        boxShadow: "0 12px 28px -10px rgba(var(--bencho-3d-carousel-shadow-rgb), 0.28)",
      }}
    >
      <span
        className="bencho-3d-carousel-sheen"
        aria-hidden="true"
        style={{
          borderRadius: corner,
          backgroundImage: `radial-gradient(44% 36% at ${px.toFixed(1)}% ${py.toFixed(1)}%, rgba(9, 14, 28, ${dark.toFixed(3)}) 0%, rgba(9, 14, 28, 0) 100%), radial-gradient(54% 44% at ${(100 - px).toFixed(1)}% ${(100 - py).toFixed(1)}%, rgba(255, 255, 255, ${rim.toFixed(3)}) 0%, rgba(255, 255, 255, 0) 100%)`,
        }}
      />
    </div>
  );
}
