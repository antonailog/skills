import "./compare.css";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

const W = 270;
const H = 360;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

const svgToDataUrl = (svg: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;

/**
 * Two pixel-aligned views of the same alpine botanical / mountain studio scene:
 * BEFORE: X-ray negative cyan/slate radiographic render (matches bencho's xray vs photo concept)
 * AFTER: Full-color warm daylight render with identical coordinates & silhouettes
 */
export const DEFAULT_BEFORE_IMAGE = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 720" width="540" height="720">
  <defs>
    <linearGradient id="xrSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#07111a"/>
      <stop offset="55%" stop-color="#0d2233"/>
      <stop offset="100%" stop-color="#143247"/>
    </linearGradient>
    <radialGradient id="xrSun" cx="68%" cy="24%" r="28%">
      <stop offset="0%" stop-color="#d8f6ff" stop-opacity="0.95"/>
      <stop offset="45%" stop-color="#5ec4e8" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#0b1f2e" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="xrMtn1" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#6fd8f5" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#091824" stop-opacity="0.95"/>
    </linearGradient>
    <linearGradient id="xrMtn2" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#a8ecff" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#081520" stop-opacity="0.98"/>
    </linearGradient>
    <pattern id="xrGrid" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#62d2f6" stroke-opacity="0.09" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="540" height="720" fill="url(#xrSky)"/>
  <rect width="540" height="720" fill="url(#xrGrid)"/>
  <circle cx="368" cy="172" r="140" fill="url(#xrSun)"/>
  <circle cx="368" cy="172" r="46" fill="none" stroke="#b9f1ff" stroke-width="2" stroke-dasharray="6 4" opacity="0.85"/>
  <circle cx="368" cy="172" r="32" fill="#e2f9ff" opacity="0.9"/>

  <!-- Distant peaks -->
  <path d="M-20 430 L95 270 L195 365 L325 220 L450 350 L560 280 L560 520 L-20 520 Z" fill="url(#xrMtn1)" stroke="#7ce0fc" stroke-width="1.5" stroke-opacity="0.65"/>
  <path d="M95 270 L130 355 M325 220 L358 340 M325 220 L278 335" stroke="#9be9ff" stroke-width="1.2" stroke-opacity="0.45"/>

  <!-- Main foreground ridge -->
  <path d="M-20 515 L145 330 L275 455 L410 345 L560 495 L560 720 L-20 720 Z" fill="url(#xrMtn2)" stroke="#a8efff" stroke-width="1.8" stroke-opacity="0.8"/>

  <!-- Alpine cabin wireframe silhouette -->
  <g transform="translate(185, 430)" stroke="#c7f5ff" fill="none">
    <polygon points="85,0 165,68 5,68" fill="#1b4d68" fill-opacity="0.45" stroke-width="2"/>
    <rect x="24" y="68" width="122" height="92" fill="#103146" fill-opacity="0.6" stroke-width="2"/>
    <rect x="44" y="92" width="32" height="36" fill="#7ce5ff" fill-opacity="0.35" stroke-width="1.5"/>
    <rect x="94" y="92" width="32" height="68" fill="#7ce5ff" fill-opacity="0.25" stroke-width="1.5"/>
    <line x1="85" y1="0" x2="85" y2="160" stroke-dasharray="4 4" stroke-opacity="0.5"/>
    <line x1="24" y1="114" x2="146" y2="114" stroke-dasharray="4 4" stroke-opacity="0.45"/>
  </g>

  <!-- Foreground pines (radiograph) -->
  <g fill="#123a50" fill-opacity="0.7" stroke="#8de6ff" stroke-width="1.4">
    <polygon points="78,460 40,595 116,595"/>
    <polygon points="78,425 48,530 108,530"/>
    <polygon points="455,445 412,595 498,595"/>
    <polygon points="455,405 422,525 488,525"/>
  </g>

  <!-- Lake reflection scanlines -->
  <rect x="0" y="590" width="540" height="130" fill="#06121c" opacity="0.88"/>
  <g stroke="#7ce0fc" stroke-opacity="0.35" stroke-width="1.5">
    <line x1="50" y1="615" x2="490" y2="615"/>
    <line x1="90" y1="638" x2="440" y2="638"/>
    <line x1="130" y1="662" x2="395" y2="662"/>
    <line x1="175" y1="686" x2="355" y2="686"/>
  </g>
</svg>
`);

export const DEFAULT_AFTER_IMAGE = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 720" width="540" height="720">
  <defs>
    <linearGradient id="daySky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#2c4f7c"/>
      <stop offset="48%" stop-color="#e39a76"/>
      <stop offset="100%" stop-color="#f7d39c"/>
    </linearGradient>
    <radialGradient id="daySun" cx="68%" cy="24%" r="32%">
      <stop offset="0%" stop-color="#fff8dc" stop-opacity="1"/>
      <stop offset="40%" stop-color="#ffc378" stop-opacity="0.65"/>
      <stop offset="100%" stop-color="#e39a76" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="dayMtn1" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#6e5a7e"/>
      <stop offset="100%" stop-color="#3e3959"/>
    </linearGradient>
    <linearGradient id="dayMtn2" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#40564b"/>
      <stop offset="100%" stop-color="#21312a"/>
    </linearGradient>
    <linearGradient id="dayLake" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#3a516c"/>
      <stop offset="100%" stop-color="#192536"/>
    </linearGradient>
  </defs>
  <rect width="540" height="720" fill="url(#daySky)"/>
  <circle cx="368" cy="172" r="160" fill="url(#daySun)"/>
  <circle cx="368" cy="172" r="32" fill="#fff9e6"/>

  <!-- Distant peaks with sunlit snow facets -->
  <path d="M-20 430 L95 270 L195 365 L325 220 L450 350 L560 280 L560 520 L-20 520 Z" fill="url(#dayMtn1)"/>
  <polygon points="95,270 130,355 56,340" fill="#f7c8a6" opacity="0.55"/>
  <polygon points="325,220 358,340 278,335" fill="#fde0bc" opacity="0.7"/>

  <!-- Main foreground ridge -->
  <path d="M-20 515 L145 330 L275 455 L410 345 L560 495 L560 720 L-20 720 Z" fill="url(#dayMtn2)"/>

  <!-- Warm timber alpine cabin -->
  <g transform="translate(185, 430)">
    <polygon points="85,0 165,68 5,68" fill="#5e3126"/>
    <polygon points="85,0 165,68 85,68" fill="#462219"/>
    <rect x="24" y="68" width="122" height="92" fill="#8d5a3b"/>
    <rect x="85" y="68" width="61" height="92" fill="#73462c"/>
    <rect x="44" y="92" width="32" height="36" rx="2" fill="#ffd98c"/>
    <rect x="94" y="92" width="32" height="68" rx="2" fill="#4e2c1c"/>
    <circle cx="118" cy="128" r="2.5" fill="#ffd98c"/>
  </g>

  <!-- Lush evergreen pines -->
  <g>
    <polygon points="78,460 40,595 116,595" fill="#1f3b2e"/>
    <polygon points="78,425 48,530 108,530" fill="#2c5340"/>
    <polygon points="455,445 412,595 498,595" fill="#1a3327"/>
    <polygon points="455,405 422,525 488,525" fill="#264a38"/>
  </g>

  <!-- Golden-hour lake reflection -->
  <rect x="0" y="590" width="540" height="130" fill="url(#dayLake)"/>
  <g stroke="#f8c88c" stroke-opacity="0.55" stroke-width="2" stroke-linecap="round">
    <line x1="210" y1="615" x2="430" y2="615"/>
    <line x1="245" y1="638" x2="410" y2="638"/>
    <line x1="270" y1="662" x2="385" y2="662"/>
    <line x1="295" y1="686" x2="360" y2="686"/>
  </g>
</svg>
`);

export interface CompareHandle {
  glideTo: (target: number) => void;
}

export interface CompareProps {
  labels?: boolean;
  corner?: number;
  before?: React.ReactNode;
  after?: React.ReactNode;
  w?: number;
  h?: number;
  tags?: [string, string];
  onPositionChange?: (value: number) => void;
}

export const Compare = forwardRef<CompareHandle, CompareProps>(function Compare(
  {
    labels = true,
    corner = 20,
    before,
    after,
    w = W,
    h = H,
    tags = ["Before", "After"],
    onPositionChange,
  },
  ref,
) {
  const [p, setP] = useState(0.5);
  const [bend, setBend] = useState(0);
  const cur = useRef(0.5);
  const target = useRef<number | null>(null);
  const ends = useRef({ x: 0.5, v: 0 });
  const raf = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ v: number; t: number; last: number } | null>(null);
  const [held, setHeld] = useState(false);
  const onPosRef = useRef(onPositionChange);
  onPosRef.current = onPositionChange;

  const loop = () => {
    if (raf.current) return;
    let prev = performance.now();
    const step = (t: number) => {
      const dt = Math.min(0.033, (t - prev) / 1000);
      prev = t;
      if (target.current !== null) {
        cur.current += (target.current - cur.current) * (1 - Math.pow(0.0004, dt));
        if (Math.abs(target.current - cur.current) < 0.0005) {
          cur.current = target.current;
          target.current = null;
        }
      }
      const e = ends.current;
      e.v += ((cur.current - e.x) * 620 - e.v * 44) * dt;
      e.x += e.v * dt;
      setP(cur.current);
      onPosRef.current?.(cur.current);
      setBend(clamp((cur.current - e.x) * w * 0.5, -9, 9));
      const still =
        target.current === null &&
        Math.abs(cur.current - e.x) < 0.0006 &&
        Math.abs(e.v) < 0.002;
      if (still) {
        e.x = cur.current;
        e.v = 0;
        setBend(0);
        raf.current = 0;
        return;
      }
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  const glide = (to: number) => {
    target.current = clamp(to, 0, 1);
    loop();
  };

  const place = (v: number) => {
    target.current = null;
    cur.current = v;
    setP(v);
    onPosRef.current?.(v);
    loop();
  };

  useImperativeHandle(ref, () => ({ glideTo: glide }), []);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const at = (cx: number) => {
    const r = box.current!.getBoundingClientRect();
    return clamp((cx - r.left) / r.width, 0, 1);
  };

  const r = clamp(corner, 0, 28);
  const x = p * w;
  const top = x - bend;
  const curve = `M ${top.toFixed(2)} 0 Q ${(x + bend).toFixed(2)} ${h / 2} ${top.toFixed(2)} ${h}`;
  const cut = `path("M 0 0 L ${top.toFixed(2)} 0 Q ${(x + bend).toFixed(2)} ${h / 2} ${top.toFixed(2)} ${h} L 0 ${h} Z")`;

  return (
    <div
      ref={box}
      className="bic-cmp"
      data-held={held || undefined}
      role="slider"
      tabIndex={0}
      aria-label="Image compare"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(p * 100)}
      style={{ width: w, height: h, borderRadius: r, "--p": p } as React.CSSProperties}
      onPointerDown={(e) => {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          /* a scripted pointer */
        }
        const v = at(e.clientX);
        drag.current = { v: 0, t: performance.now(), last: v };
        setHeld(true);
        glide(v);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const v = at(e.clientX);
        const now = performance.now();
        d.v = (v - d.last) / Math.max(1, now - d.t);
        d.t = now;
        d.last = v;
        place(v);
      }}
      onPointerUp={(e) => {
        const d = drag.current;
        drag.current = null;
        setHeld(false);
        try {
          e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
          /* never captured */
        }
        if (d && Math.abs(d.v) > 0.0025) {
          glide(d.v > 0 ? 1 : 0);
        }
      }}
      onPointerCancel={() => {
        drag.current = null;
        setHeld(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          glide(clamp((target.current ?? cur.current) - 0.1, 0, 1));
        }
        if (e.key === "ArrowRight") {
          e.preventDefault();
          glide(clamp((target.current ?? cur.current) + 0.1, 0, 1));
        }
      }}
    >
      {after ? (
        <div className="bic-layer">{after}</div>
      ) : (
        <img
          className="bic-img"
          src={DEFAULT_AFTER_IMAGE}
          alt="After"
          draggable={false}
        />
      )}
      <div className="bic-before" style={{ clipPath: cut }}>
        {before ? (
          <div className="bic-layer">{before}</div>
        ) : (
          <img
            className="bic-img"
            src={DEFAULT_BEFORE_IMAGE}
            alt="Before"
            draggable={false}
          />
        )}
      </div>
      {labels && (
        <>
          <span className="bic-tag" data-off={p < 0.3 || undefined}>
            {tags[0]}
          </span>
          <span className="bic-tag bic-right" data-off={p > 0.7 || undefined}>
            {tags[1]}
          </span>
        </>
      )}
      <svg
        className="bic-line"
        width={w}
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        aria-hidden="true"
      >
        <path d={curve} />
      </svg>
      <span className="bic-grip" style={{ left: x }}>
        <span className="bic-knob">
          <svg width="16" height="10" viewBox="0 0 16 10" aria-hidden="true">
            <path
              d="M5 1 1 5l4 4M11 1l4 4-4 4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </span>
    </div>
  );
});
