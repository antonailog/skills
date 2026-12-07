import { useEffect, useRef, useState } from "react";
import "./bencho-press-tilt.css";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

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

export const BUTTERFLY_ART =
  "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20520%20640%22%20width%3D%22520%22%20height%3D%22640%22%20preserveAspectRatio%3D%22xMidYMid%20slice%22%3E%0A%3Cdefs%3E%3ClinearGradient%20id%3D%22s%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22rgb%28231%2C231%2C233%29%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22rgb%28185%2C185%2C187%29%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%0A%3Crect%20width%3D%22520%22%20height%3D%22640%22%20fill%3D%22url%28%23s%29%22%2F%3E%0A%3Ccircle%20cx%3D%22192%22%20cy%3D%22146%22%20r%3D%2247%22%20fill%3D%22rgb%28246%2C246%2C248%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C640%20L0%2C390.5%20L65%2C402.2%20L130%2C375.9%20L195%2C343.8%20L260%2C345.3%20L325%2C378.5%20L390%2C402.8%20L455%2C388.3%20L520%2C352.9%20L520%2C640%20Z%22%20fill%3D%22rgb%28152%2C152%2C154%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C640%20L0%2C461.1%20L65%2C440.4%20L130%2C436.3%20L195%2C452.2%20L260%2C475.1%20L325%2C486.4%20L390%2C476.8%20L455%2C454.2%20L520%2C437.0%20L520%2C640%20Z%22%20fill%3D%22rgb%28122%2C122%2C124%29%22%2F%3E%0A%3Cpath%20d%3D%22M0%2C640%20L0%2C532.5%20L65%2C539.0%20L130%2C562.1%20L195%2C568.2%20L260%2C548.3%20L325%2C531.5%20L390%2C542.2%20L455%2C564.9%20L520%2C566.5%20L520%2C640%20Z%22%20fill%3D%22rgb%2891%2C91%2C93%29%22%2F%3E%0A%3C%2Fsvg%3E";

export const SUNSET_ART = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 640" width="520" height="640" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0.15" y2="1">
        <stop offset="0%" stop-color="#1e293b"/>
        <stop offset="45%" stop-color="#7c2d12"/>
        <stop offset="76%" stop-color="#ea580c"/>
        <stop offset="100%" stop-color="#fde68a"/>
      </linearGradient>
    </defs>
    <rect width="520" height="640" fill="url(#bg)"/>
    <circle cx="310" cy="240" r="68" fill="#fef3c7" opacity="0.92"/>
    <path d="M0,455 Q120,385 260,425 T520,400 L520,640 L0,640 Z" fill="#431407" opacity="0.72"/>
    <path d="M0,515 Q160,465 320,510 T520,485 L520,640 L0,640 Z" fill="#1c1917" opacity="0.9"/>
  </svg>`,
)}`;

const W = 260;
const H = 320;
const DEPTH = 800;
const SINK = 14;
const CORNER = 20;
const TILT = 10;
const SHADE = 60;

export interface TiltProps {
  tilt?: number;
  corner?: number;
  shade?: number;
  image?: string;
  /** Optional simulated pointer position (-1..1) for automated press demonstration */
  simulatedPoint?: { x: number; y: number } | null;
}

export function Tilt({
  tilt = TILT,
  corner = CORNER,
  shade = SHADE,
  image = BUTTERFLY_ART,
  simulatedPoint = null,
}: TiltProps = {}) {
  const skin = useRef<HTMLDivElement | null>(null);
  const [at, setAt] = useState({ x: 0, y: 0 });
  const [on, setOn] = useState(false);
  const still = stillness();

  const active = on || simulatedPoint !== null;
  const targetX = on ? at.x : simulatedPoint ? simulatedPoint.x : 0;
  const targetY = on ? at.y : simulatedPoint ? simulatedPoint.y : 0;

  const sx = useSpring(active ? targetX : 0, 50, still);
  const sy = useSpring(active ? targetY : 0, 50, still);
  const lit = useSpring(active ? 1 : 0, 50, still);

  const max = clamp(tilt, 0, 20);
  const rx = -sy * max;
  const ry = sx * max;

  const px = ((sx + 1) / 2) * 100;
  const py = ((sy + 1) / 2) * 100;

  const dark = (clamp(shade, 0, 100) / 100) * 0.55 * lit;
  const rim = (clamp(shade, 0, 100) / 100) * 0.34 * lit;

  const track = (e: React.PointerEvent) => {
    const el = skin.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setAt({
      x: clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1),
      y: clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1),
    });
    setOn(true);
  };

  return (
    <div
      className="bpt-frame"
      ref={skin}
      style={{ width: W, height: H, perspective: DEPTH }}
      onPointerMove={track}
      onPointerOut={(e) => {
        const el = skin.current;
        const to = e.relatedTarget as Node | null;
        if (!el || !to || !el.contains(to)) setOn(false);
      }}
      onPointerCancel={() => setOn(false)}
    >
      <div
        className="bpt-card"
        style={{
          borderRadius: clamp(corner, 0, 40),
          backgroundImage: `url("${image}")`,
          transform: `translateZ(${-SINK * lit}px) rotateX(${rx}deg) rotateY(${ry}deg)`,
          boxShadow: `0 ${mix(20, 9, lit)}px ${mix(44, 24, lit)}px -8px rgba(15, 23, 42, ${mix(
            0.22,
            0.15,
            lit,
          )})`,
        }}
      >
        <span
          className="bpt-sheen"
          aria-hidden="true"
          style={{
            backgroundImage: `radial-gradient(42% 34% at ${px}% ${py}%, rgba(9, 14, 28, ${dark}) 0%, rgba(9, 14, 28, 0) 100%), radial-gradient(52% 42% at ${
              100 - px
            }% ${100 - py}%, rgba(255, 255, 255, ${rim}) 0%, rgba(255, 255, 255, 0) 100%)`,
          }}
        />
      </div>
    </div>
  );
}
