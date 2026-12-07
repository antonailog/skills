// 自建仿制：参考 https://aicanvas.me/components/peel-corner-reveal，不是原作代码
// 交互：竖版 Free Wi-Fi 卡片右下角带微翘绿折角；悬停折角轻抬提示，点击平滑掀起整片折角露出背面可扫码二维码，再次点击平滑合上。
import { useEffect, useId, useState } from "react";
import { animate, useMotionValue } from "motion/react";
import { QRCodeSVG } from "qrcode.react";

const CARD_W = 264;
const CARD_H = 376;
const CORNER_R = 14;
const WIFI_PAYLOAD = "WIFI:T:WPA;S:AI-Canvas-Guest;P:peeltoscan;;";

interface PeelGeometry {
  /** Fold intersection on bottom edge: (W - a, H) */
  a: number;
  /** Fold intersection on right edge: (W, H - b) */
  b: number;
  /** Bottom fold point P1 */
  p1x: number;
  p1y: number;
  /** Right fold point P2 */
  p2x: number;
  p2y: number;
  /** Reflected bottom-right corner C' */
  cx: number;
  cy: number;
  /** Rotation angle (deg) of the reflected paper underside relative to upright */
  flapAngleDeg: number;
  /** Gradient endpoints perpendicular to the crease for paper-curl shading */
  gradX1: number;
  gradY1: number;
  gradX2: number;
  gradY2: number;
}

function lerp(start: number, end: number, t: number) {
  return start + (end - start) * t;
}

/**
 * Exact 2D rigid-paper reflection of the bottom-right corner (W, H)
 * across the fold line connecting P1=(W-a, H) and P2=(W, H-b).
 */
function computePeelGeometry(progress: number): PeelGeometry {
  const t = Math.max(0, Math.min(1.08, progress));
  // Closed rest corner: small 58x58 green triangle
  // Open peeled corner: dramatic diagonal fold from near bottom-left to near top-right
  const a = lerp(58, 212, t);
  const b = lerp(58, 330, t);

  const p1x = CARD_W - a;
  const p1y = CARD_H;
  const p2x = CARD_W;
  const p2y = CARD_H - b;

  const l2 = a * a + b * b;
  const cx = CARD_W - (2 * a * b * b) / l2;
  const cy = CARD_H - (2 * a * a * b) / l2;

  // Direction of reflected top-left flap edge (C' -> P2) determines QR tilt
  const edgeAngleRad = Math.atan2(p2y - cy, p2x - cx);
  const flapAngleDeg = (edgeAngleRad * 180) / Math.PI;

  // Midpoint on fold line and normal direction toward C' for paper-curl shading
  const mx = (p1x + p2x) / 2;
  const my = (p1y + p2y) / 2;
  // Project C' onto crease to get exact perpendicular from crease to corner tip
  const footX = CARD_W - (a * b * b) / l2;
  const footY = CARD_H - (a * a * b) / l2;

  return {
    a,
    b,
    p1x,
    p1y,
    p2x,
    p2y,
    cx,
    cy,
    flapAngleDeg,
    gradX1: footX,
    gradY1: footY,
    gradX2: cx + (cx - mx) * 0.1,
    gradY2: cy + (cy - my) * 0.1,
  };
}

export default function AicanvasPeelQrDemo() {
  const uid = useId().replace(/:/g, "");
  const [peeled, setPeeled] = useState(false);
  const [hovered, setHovered] = useState(false);

  const progressMv = useMotionValue(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const unsub = progressMv.on("change", (latest) => {
      setProgress(latest);
    });
    return unsub;
  }, [progressMv]);

  useEffect(() => {
    const target = peeled ? 1 : hovered ? 0.16 : 0;
    const controls = animate(progressMv, target, {
      type: "spring",
      stiffness: peeled ? 175 : 240,
      damping: peeled ? 22 : 24,
      mass: 0.95,
    });
    return () => controls.stop();
  }, [peeled, hovered, progressMv]);

  const g = computePeelGeometry(progress);
  const qrOpacity = Math.max(0, Math.min(1, (progress - 0.18) / 0.42));

  // Position QR badge rigidly anchored near C' inside the lifted green flap:
  // Local axes of the flap at C':
  //   u = unit vector along (C' -> P2)  [top edge of peeled triangle]
  //   v = unit vector along (C' -> P1)  [left edge of peeled triangle]
  const uLen = Math.hypot(g.p2x - g.cx, g.p2y - g.cy) || 1;
  const ux = (g.p2x - g.cx) / uLen;
  const uy = (g.p2y - g.cy) / uLen;

  const vLen = Math.hypot(g.p1x - g.cx, g.p1y - g.cy) || 1;
  const vx = (g.p1x - g.cx) / vLen;
  const vy = (g.p1y - g.cy) / vLen;

  // Place QR center at fixed local offsets from C' along u & v so it rides naturally on the flap
  const qrSize = 104;
  const qrLocalU = 68;
  const qrLocalV = 66;
  const qrCenterX = g.cx + ux * qrLocalU + vx * qrLocalV;
  const qrCenterY = g.cy + uy * qrLocalU + vy * qrLocalV;

  // Extended SVG viewBox so the lifted flap tip C' (negative x) & drop shadow never clip
  const PAD_L = 96;
  const PAD_T = 48;
  const PAD_R = 48;
  const PAD_B = 48;
  const VB_W = CARD_W + PAD_L + PAD_R;
  const VB_H = CARD_H + PAD_T + PAD_B;

  const frontCardPath = [
    `M ${CORNER_R} 0`,
    `L ${CARD_W - CORNER_R} 0`,
    `Q ${CARD_W} 0 ${CARD_W} ${CORNER_R}`,
    `L ${g.p2x} ${g.p2y}`,
    `L ${g.p1x} ${g.p1y}`,
    `L ${CORNER_R} ${CARD_H}`,
    `Q 0 ${CARD_H} 0 ${CARD_H - CORNER_R}`,
    `L 0 ${CORNER_R}`,
    `Q 0 0 ${CORNER_R} 0`,
    "Z",
  ].join(" ");

  const flapPolygon = `${g.p1x},${g.p1y} ${g.p2x},${g.p2y} ${g.cx},${g.cy}`;

  return (
    <div className="flex w-full flex-col items-center justify-center rounded-2xl bg-[#272726] px-4 py-7 select-none">
      <div
        role="button"
        tabIndex={0}
        aria-pressed={peeled}
        aria-label={
          peeled
            ? "Close peeled Wi-Fi QR card"
            : "Peel corner to reveal Wi-Fi QR code"
        }
        onClick={() => setPeeled((prev) => !prev)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setPeeled((prev) => !prev);
          }
        }}
        className="relative cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/80 focus-visible:ring-offset-4 focus-visible:ring-offset-[#272726]"
        style={{
          width: CARD_W,
          height: CARD_H,
          transform: "rotate(2.4deg)",
        }}
      >
        {/* Front White Poster Card (clipped cleanly along the fold diagonal) */}
        <div
          className="absolute inset-0 overflow-hidden rounded-[14px] bg-white shadow-[0_24px_60px_rgba(0,0,0,0.48)]"
          style={{
            clipPath: `polygon(0px 0px, ${CARD_W}px 0px, ${g.p2x}px ${g.p2y}px, ${g.p1x}px ${g.p1y}px, 0px ${CARD_H}px)`,
          }}
        >
          {/* Top-left layered emerald Wi-Fi mark */}
          <div className="px-6 pt-7">
            <svg
              width="30"
              height="24"
              viewBox="0 0 30 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3.5 9.5C9.8 3.8 20.2 3.8 26.5 9.5"
                stroke="#119b4d"
                strokeOpacity="0.28"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M7.5 13.5C11.6 9.8 18.4 9.8 22.5 13.5"
                stroke="#119b4d"
                strokeOpacity="0.52"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M11.4 17.3C13.4 15.5 16.6 15.5 18.6 17.3"
                stroke="#119b4d"
                strokeOpacity="0.78"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <circle cx="15" cy="20.6" r="2.2" fill="#0d9448" />
            </svg>
          </div>

          {/* Bold Poster Headline */}
          <div className="px-6 pt-8">
            <div className="text-[56px] leading-[0.98] font-extrabold tracking-[-0.04em] text-[#0c0c0c]">
              <div>Free</div>
              <div>Wi-Fi</div>
            </div>
            <div className="mt-7 h-px w-24 bg-neutral-200/90" />
          </div>

          {/* Bottom-left TAP TO SCAN micro-label */}
          <div className="absolute bottom-6 left-6 text-[10px] font-semibold tracking-[0.18em] text-[#0f984b] uppercase">
            TAP TO SCAN
          </div>
        </div>

        {/* SVG Peel Layer: cast shadow on front card + emerald curled underside flap */}
        <svg
          width={VB_W}
          height={VB_H}
          viewBox={`${-PAD_L} ${-PAD_T} ${VB_W} ${VB_H}`}
          className="pointer-events-none absolute overflow-visible"
          style={{ left: -PAD_L, top: -PAD_T }}
          aria-hidden="true"
        >
          <defs>
            <clipPath id={`${uid}-front-clip`}>
              <path d={frontCardPath} />
            </clipPath>

            <clipPath id={`${uid}-flap-clip`}>
              <polygon points={flapPolygon} />
            </clipPath>

            <filter
              id={`${uid}-flap-shadow`}
              x="-40%"
              y="-40%"
              width="180%"
              height="180%"
            >
              <feDropShadow
                dx={-4 - progress * 8}
                dy={5 + progress * 10}
                stdDeviation={6 + progress * 10}
                floodColor="#000000"
                floodOpacity={0.28 + progress * 0.18}
              />
            </filter>

            <linearGradient
              id={`${uid}-flap-grad`}
              gradientUnits="userSpaceOnUse"
              x1={g.gradX1}
              y1={g.gradY1}
              x2={g.gradX2}
              y2={g.gradY2}
            >
              <stop offset="0%" stopColor="#057035" />
              <stop offset="22%" stopColor="#0a8f45" />
              <stop offset="68%" stopColor="#12a853" />
              <stop offset="100%" stopColor="#19b55c" />
            </linearGradient>
          </defs>

          {/* Soft shadow cast by lifted flap onto the remaining white card */}
          <g clipPath={`url(#${uid}-front-clip)`}>
            <polygon
              points={flapPolygon}
              fill="rgba(0,0,0,0.22)"
              filter={`url(#${uid}-flap-shadow)`}
            />
          </g>

          {/* Green curled underside flap */}
          <polygon
            points={flapPolygon}
            fill={`url(#${uid}-flap-grad)`}
            filter={`url(#${uid}-flap-shadow)`}
          />
        </svg>

        {/* Scannable QR Code clipped strictly to the green underside flap */}
        <div
          className="pointer-events-none absolute"
          style={{
            left: -PAD_L,
            top: -PAD_T,
            width: VB_W,
            height: VB_H,
            clipPath: `polygon(${g.p1x + PAD_L}px ${g.p1y + PAD_T}px, ${g.p2x + PAD_L}px ${g.p2y + PAD_T}px, ${g.cx + PAD_L}px ${g.cy + PAD_T}px)`,
          }}
        >
          <div
            className="absolute flex items-center justify-center rounded-[10px] bg-white p-2 shadow-[0_6px_18px_rgba(0,0,0,0.18)]"
            style={{
              width: qrSize,
              height: qrSize,
              left: qrCenterX + PAD_L - qrSize / 2,
              top: qrCenterY + PAD_T - qrSize / 2,
              transform: `rotate(${g.flapAngleDeg}deg)`,
              opacity: qrOpacity,
            }}
          >
            <QRCodeSVG
              value={WIFI_PAYLOAD}
              size={qrSize - 16}
              level="M"
              bgColor="#ffffff"
              fgColor="#0a0a0a"
            />
          </div>
        </div>
      </div>

      <p className="mt-5 text-[11px] tracking-wide text-neutral-400">
        {peeled
          ? "Scan to join AI-Canvas-Guest · Tap card to fold back"
          : "Hover corner to peek · Tap card to peel open QR"}
      </p>
    </div>
  );
}
