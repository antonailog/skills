import "./card-swap.css";
import { useEffect, useRef, useState } from "react";

const W = 360;
const H = 350;
const CW = 196;
const CH = 246;
const STEP_X = 34;
const STEP_Y = 26;
const STEP_Z = 70;

function svgUri(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

type Card = { id: string; title: string; src: string };

const CARDS: Card[] = [
  {
    id: "mount",
    title: "Mountain",
    src: svgUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 392 492">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stop-color="#1e3a5f"/>
            <stop offset="45%" stop-color="#64748b"/>
            <stop offset="100%" stop-color="#e2e8f0"/>
          </linearGradient>
        </defs>
        <rect width="392" height="492" fill="url(#sky)"/>
        <circle cx="290" cy="112" r="34" fill="#fef9c3" opacity="0.88"/>
        <path d="M-10 340 L118 165 L220 295 L302 185 L402 335 L402 492 L-10 492 Z" fill="#334155"/>
        <path d="M118 165 L146 205 L120 218 L92 200 Z" fill="#f8fafc" opacity="0.88"/>
        <path d="M302 185 L328 225 L300 232 L276 218 Z" fill="#f8fafc" opacity="0.82"/>
        <path d="M-10 390 Q120 330 235 375 T402 355 L402 492 L-10 492 Z" fill="#0f172a"/>
      </svg>`,
    ),
  },
  {
    id: "bloom",
    title: "Bloom",
    src: svgUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 392 492">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fdf2f8"/>
            <stop offset="52%" stop-color="#fbcfe8"/>
            <stop offset="100%" stop-color="#be185d"/>
          </linearGradient>
        </defs>
        <rect width="392" height="492" fill="url(#bg)"/>
        <g transform="translate(196 226)">
          <ellipse cx="0" cy="-76" rx="44" ry="82" fill="#f472b6" opacity="0.82"/>
          <ellipse cx="72" cy="-22" rx="44" ry="82" transform="rotate(72)" fill="#fb7185" opacity="0.8"/>
          <ellipse cx="44" cy="64" rx="44" ry="82" transform="rotate(144)" fill="#ec4899" opacity="0.78"/>
          <ellipse cx="-44" cy="64" rx="44" ry="82" transform="rotate(216)" fill="#f43f5e" opacity="0.8"/>
          <ellipse cx="-72" cy="-22" rx="44" ry="82" transform="rotate(288)" fill="#f9a8d4" opacity="0.85"/>
          <circle cx="0" cy="0" r="32" fill="#fef08a"/>
        </g>
        <path d="M196 312 Q184 400 206 492" stroke="#15803d" stroke-width="10" fill="none" stroke-linecap="round"/>
      </svg>`,
    ),
  },
  {
    id: "peak",
    title: "Peak",
    src: svgUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 392 492">
        <defs>
          <linearGradient id="pk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fb923c"/>
            <stop offset="48%" stop-color="#f43f5e"/>
            <stop offset="100%" stop-color="#1e1b4b"/>
          </linearGradient>
        </defs>
        <rect width="392" height="492" fill="url(#pk)"/>
        <circle cx="196" cy="180" r="72" fill="#fef3c7" opacity="0.85"/>
        <path d="M-10 385 L196 145 L402 385 L402 492 L-10 492 Z" fill="#312e81"/>
        <path d="M196 145 L252 252 L196 232 L145 256 Z" fill="#fff7ed" opacity="0.78"/>
        <path d="M-10 415 L110 315 L235 420 L345 340 L402 405 L402 492 L-10 492 Z" fill="#0f172a"/>
      </svg>`,
    ),
  },
  {
    id: "wings",
    title: "Wings",
    src: svgUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 392 492">
        <defs>
          <linearGradient id="wg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#064e3b"/>
            <stop offset="55%" stop-color="#0d9488"/>
            <stop offset="100%" stop-color="#0f172a"/>
          </linearGradient>
        </defs>
        <rect width="392" height="492" fill="url(#wg)"/>
        <g transform="translate(196 226)">
          <path d="M-6 -10 C-95 -125 -158 -60 -116 14 C-86 64 -34 38 -6 14 Z" fill="#fb923c" opacity="0.92"/>
          <path d="M6 -10 C95 -125 158 -60 116 14 C86 64 34 38 6 14 Z" fill="#f97316" opacity="0.92"/>
          <path d="M-6 14 C-78 36 -110 105 -54 116 C-24 122 -10 74 -6 28 Z" fill="#fde047" opacity="0.86"/>
          <path d="M6 14 C78 36 110 105 54 116 C24 122 10 74 6 28 Z" fill="#facc15" opacity="0.86"/>
          <rect x="-5" y="-44" width="10" height="96" rx="5" fill="#18181b"/>
        </g>
      </svg>`,
    ),
  },
];

const slot = (k: number) =>
  `translate3d(${k * STEP_X}px, ${-k * STEP_Y}px, ${-k * STEP_Z}px) skewY(6deg)`;

export function CardSwap({
  auto = false,
  every = 3,
}: {
  auto?: boolean;
  every?: number;
} = {}) {
  const [order, setOrder] = useState(CARDS.map((c) => c.id));
  const els = useRef<Record<string, HTMLDivElement | null>>({});
  const st = useRef({
    hover: false,
    drag: null as null | {
      id: string;
      real: boolean;
      pid: number;
      x: number;
      y: number;
      dx: number;
      dy: number;
      t: number;
    },
  });

  const settle = () => {
    for (const el of Object.values(els.current)) {
      if (el) {
        el.style.transition = "";
        el.style.transform = "";
      }
    }
  };

  const swap = () => {
    settle();
    setOrder((o) => [...o.slice(1), o[0]]);
  };

  const bringToFront = (id: string) => {
    settle();
    setOrder((o) => {
      const idx = o.indexOf(id);
      if (idx <= 0) return o;
      return [...o.slice(idx), ...o.slice(0, idx)];
    });
  };

  const unhook = useRef(() => {});
  useEffect(() => () => unhook.current(), []);

  const grab = (
    e: React.PointerEvent<HTMLDivElement>,
    id: string,
    front: boolean,
  ) => {
    if (e.button !== 0) return;
    if (!front) {
      bringToFront(id);
      return;
    }
    const s = st.current;
    if (s.drag && e.nativeEvent.isTrusted && !s.drag.real) {
      unhook.current();
      s.drag = null;
      settle();
    }
    if (s.drag) return;
    const el = e.currentTarget;
    s.drag = {
      id,
      real: e.nativeEvent.isTrusted,
      pid: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      dx: 0,
      dy: 0,
      t: performance.now(),
    };
    el.style.transition = "none";
    const rub = (d: number) => 160 * Math.tanh(d / 160);
    const mine = (ev: PointerEvent) =>
      !!s.drag && ev.pointerId === s.drag.pid && ev.isTrusted === s.drag.real;
    const mv = (ev: PointerEvent) => {
      if (!mine(ev) || !s.drag) return;
      const d = s.drag;
      d.dx = ev.clientX - d.x;
      d.dy = ev.clientY - d.y;
      const x = rub(d.dx);
      const y = rub(d.dy);
      el.style.transform = `${slot(0)} translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(x * 0.05).toFixed(2)}deg)`;
    };
    const up = (ev: PointerEvent) => {
      if (!mine(ev) || !s.drag) return;
      const d = s.drag;
      s.drag = null;
      unhook.current();
      const far = Math.hypot(d.dx, d.dy);
      const quick = far / Math.max(1, performance.now() - d.t) > 0.6;
      if (
        ev.type !== "pointercancel" &&
        (far < 6 || far > 70 || (quick && far > 24))
      ) {
        swap();
        return;
      }
      settle();
    };
    window.addEventListener("pointermove", mv);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    unhook.current = () => {
      window.removeEventListener("pointermove", mv);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      unhook.current = () => {};
    };
  };

  useEffect(() => {
    if (!auto) return;
    const id = window.setInterval(() => {
      if (!st.current.hover && !st.current.drag && !document.hidden) swap();
    }, Math.max(1.5, every) * 1000);
    return () => window.clearInterval(id);
  }, [auto, every, order]);

  return (
    <div
      className="bencho-card-swap"
      style={{ width: W, height: H }}
      onPointerEnter={() => {
        st.current.hover = true;
      }}
      onPointerLeave={() => {
        st.current.hover = false;
      }}
    >
      <div
        className="bencho-card-swap-stage"
        style={{ width: CW, height: CH }}
      >
        {CARDS.map((c) => {
          const k = order.indexOf(c.id);
          const front = k === 0;
          return (
            <div
              key={c.id}
              ref={(el) => {
                els.current[c.id] = el;
              }}
              className="bencho-card-swap-card"
              data-front={front || undefined}
              data-card-id={c.id}
              style={{
                zIndex: CARDS.length - k,
                ["--bencho-card-swap-t" as string]: slot(k),
              }}
              onPointerDown={(e) => grab(e, c.id, front)}
            >
              <img
                className="bencho-card-swap-photo"
                src={c.src}
                alt={c.title}
                draggable={false}
              />
              <div className="bencho-card-swap-tag">{c.title}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
