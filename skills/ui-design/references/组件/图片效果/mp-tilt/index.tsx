// 来源：https://motion-primitives.com/docs/tilt (ibelick/motion-primitives) | 许可证：MIT
// 移植改动：完整保留原作 92 行弹簧 3D 倾斜原语（含 isRevese、rotationFactor、springOptions 与 perspective(1000px) 变换）；补充正向倾斜、反向压陷与内嵌径向光泽层三种官方用法切换及倾角实时调节。

import { useState, type MouseEvent } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Tilt } from "./tilt";

type VariantKey = "default" | "reverse" | "spotlight";

const VARIANTS: readonly { key: VariantKey; label: string }[] = [
  { key: "default", label: "正向倾斜" },
  { key: "reverse", label: "反向压陷" },
  { key: "spotlight", label: "光泽叠加" },
];

const svgToDataUrl = (svg: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;

const POSTER_ART = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420" width="640" height="420">
  <defs>
    <linearGradient id="mpBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b132b"/>
      <stop offset="50%" stop-color="#1c2541"/>
      <stop offset="100%" stop-color="#3a506b"/>
    </linearGradient>
    <radialGradient id="mpOrb" cx="62%" cy="38%" r="42%">
      <stop offset="0%" stop-color="#6fffe9" stop-opacity="0.9"/>
      <stop offset="45%" stop-color="#5bc0be" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#0b132b" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="mpArc" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#e0fbfc"/>
      <stop offset="100%" stop-color="#5bc0be" stop-opacity="0.2"/>
    </linearGradient>
  </defs>
  <rect width="640" height="420" fill="url(#mpBg)"/>
  <circle cx="395" cy="165" r="190" fill="url(#mpOrb)"/>
  <circle cx="395" cy="165" r="88" fill="none" stroke="url(#mpArc)" stroke-width="2"/>
  <circle cx="395" cy="165" r="56" fill="#0b132b" stroke="#6fffe9" stroke-width="1.5" stroke-opacity="0.7"/>
  <!-- Stylized horizon monoliths -->
  <path d="M0 325 L110 250 L195 298 L315 215 L455 310 L560 258 L640 302 L640 420 L0 420 Z" fill="#0d1629"/>
  <path d="M0 365 L160 300 L300 352 L480 288 L640 355 L640 420 L0 420 Z" fill="#070c18"/>
  <g stroke="#6fffe9" stroke-opacity="0.24" stroke-width="1">
    <line x1="32" y1="36" x2="148" y2="36"/>
    <line x1="32" y1="48" x2="96" y2="48"/>
  </g>
</svg>
`);

export default function MotionPrimitivesTiltDemo() {
  const [variant, setVariant] = useState<VariantKey>("default");
  const [rotationFactor, setRotationFactor] = useState(12);
  const [spot, setSpot] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const isReverse = variant === "reverse" || variant === "spotlight";
  const springOptions =
    variant === "default"
      ? { stiffness: 260, damping: 20 }
      : { stiffness: 26.7, damping: 4.1, mass: 0.2 };

  const handleSpotMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpot({ x, y, active: true });
  };

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <label className="flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
          <span>倾角</span>
          <input
            type="range"
            min={4}
            max={24}
            value={rotationFactor}
            onChange={(e) => setRotationFactor(Number(e.target.value))}
            className="w-24 accent-neutral-900 dark:accent-white"
          />
          <span className="w-7 font-mono text-neutral-900 dark:text-neutral-100">
            {rotationFactor}°
          </span>
        </label>
      </div>

      <div className="flex w-full items-center justify-center py-4">
        <Tilt
          key={variant}
          rotationFactor={rotationFactor}
          isRevese={isReverse}
          springOptions={springOptions}
          className="w-full max-w-[300px]"
        >
          <div
            onMouseMove={variant === "spotlight" ? handleSpotMove : undefined}
            onMouseLeave={
              variant === "spotlight"
                ? () => setSpot((s) => ({ ...s, active: false }))
                : undefined
            }
            style={{ borderRadius: "12px" }}
            className="relative flex flex-col overflow-hidden border border-zinc-950/10 bg-white shadow-sm dark:border-zinc-50/10 dark:bg-zinc-900"
          >
            {variant === "spotlight" && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
                style={{
                  opacity: spot.active ? 1 : 0,
                  background: `radial-gradient(220px circle at ${spot.x}% ${spot.y}%, rgba(255,255,255,0.34), rgba(111,255,233,0.12) 45%, transparent 72%)`,
                }}
              />
            )}
            <img
              src={POSTER_ART}
              alt="Ghost in the Shell inspired horizon"
              className="h-48 w-full object-cover"
              draggable={false}
            />
            <div className="p-3.5">
              <h3 className="font-mono text-sm leading-snug font-medium text-zinc-950 dark:text-zinc-50">
                Ghost in the Shell
              </h3>
              <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
                Kenji Kawai · {variant === "default" ? "Standard Tilt" : variant === "reverse" ? "Reverse Spring" : "Tilt + Spotlight"}
              </p>
            </div>
          </div>
        </Tilt>
      </div>
    </div>
  );
}
