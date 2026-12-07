// 自建仿制：参考 https://21st.dev/jatin-yadav05/expand-map，不是原作代码
// 布局类迷你应用框（1500x560）：居中舞台展示 3D 鼠标跟随倾斜迷你定位卡，点击在紧凑卡片与圆角街道网格视图之间丝滑展开/收起，含中心青绿发光 Pin、LIVE 呼吸胶囊与等宽坐标读数。

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { MapPin, Maximize2, Minimize2 } from "lucide-react";
import { cn } from "@/lib/utils";
import "./expand-map.css";

interface CityLocation {
  id: string;
  label: string;
  city: string;
  coords: string;
  district: string;
}

const CITIES: CityLocation[] = [
  {
    id: "sf",
    label: "San Francisco",
    city: "San Francisco, CA",
    coords: "37.7749° N, 122.4194° W",
    district: "SoMa District",
  },
  {
    id: "tokyo",
    label: "Tokyo",
    city: "Tokyo, JP",
    coords: "35.6762° N, 139.6503° E",
    district: "Shibuya-ku",
  },
  {
    id: "london",
    label: "London",
    city: "London, UK",
    coords: "51.5074° N, 0.1278° W",
    district: "Shoreditch",
  },
];

export default function TwentyFirstExpandMapDemo() {
  const [cityId, setCityId] = useState("sf");
  const [isExpanded, setIsExpanded] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const spotlightX = useMotionValue(50);
  const spotlightY = useMotionValue(50);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), {
    stiffness: 260,
    damping: 26,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-7, 7]), {
    stiffness: 260,
    damping: 26,
  });

  const glareBg = useMotionTemplate`radial-gradient(240px circle at ${spotlightX}% ${spotlightY}%, rgba(16, 185, 129, 0.10), transparent 70%)`;

  const activeCity = CITIES.find((c) => c.id === cityId) ?? CITIES[0];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    mouseX.set(nx - 0.5);
    mouseY.set(ny - 0.5);
    spotlightX.set(nx * 100);
    spotlightY.set(ny * 100);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div className="relative flex h-[560px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border bg-background select-none">
      {/* Subtle top-bar controls inside mini app frame */}
      <div className="absolute top-4 right-4 left-4 z-20 flex items-center justify-between gap-2">
        <div className="bg-muted/60 inline-flex items-center gap-1 rounded-full border p-1">
          {CITIES.map((city) => (
            <button
              key={city.id}
              type="button"
              onClick={() => setCityId(city.id)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                cityId === city.id
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {city.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded((v) => !v)}
          className="bg-background hover:bg-accent text-foreground inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium shadow-xs transition-colors"
        >
          {isExpanded ? (
            <>
              <Minimize2 className="size-3.5" />
              <span>Collapse</span>
            </>
          ) : (
            <>
              <Maximize2 className="size-3.5" />
              <span>Expand</span>
            </>
          )}
        </button>
      </div>

      {/* Centered Stage matching 21st.dev screenshot */}
      <div className="flex flex-col items-center">
        <p className="text-muted-foreground mb-5 text-[11px] font-semibold tracking-[0.22em] uppercase">
          Current Location
        </p>

        <div style={{ perspective: 1000 }}>
          <motion.div
            ref={cardRef}
            role="button"
            tabIndex={0}
            aria-expanded={isExpanded}
            aria-label={`${activeCity.city} location card, click to ${isExpanded ? "collapse" : "expand"}`}
            onClick={() => setIsExpanded((v) => !v)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setIsExpanded((v) => !v);
              }
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            animate={{
              width: isExpanded ? 364 : 244,
              height: isExpanded ? 276 : 138,
            }}
            transition={{
              type: "spring",
              stiffness: 320,
              damping: 30,
            }}
            style={{
              rotateX,
              rotateY,
              transformStyle: "preserve-3d",
            }}
            className={cn(
              "relative cursor-pointer overflow-hidden rounded-[22px] border border-black/[0.08] bg-[#f7f8f9] shadow-[0_14px_38px_-16px_rgba(0,0,0,0.16)] transition-shadow duration-300 hover:shadow-[0_22px_48px_-16px_rgba(0,0,0,0.22)] dark:border-white/[0.1] dark:bg-[#14171a]",
            )}
          >
            {/* Interactive radial sheen */}
            <motion.div
              className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300"
              style={{
                background: glareBg,
                opacity: isHovered ? 1 : 0,
              }}
            />

            {/* Expanded Vector Street Grid Background */}
            <AnimatePresence initial={false}>
              {isExpanded ? (
                <motion.div
                  key="expanded-map-grid"
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute inset-0"
                >
                  <svg
                    viewBox="0 0 364 276"
                    className="h-full w-full"
                    fill="none"
                    aria-hidden="true"
                  >
                    {/* Secondary fine street grid */}
                    <g
                      className="stroke-neutral-300/80 dark:stroke-neutral-700/70"
                      strokeWidth="1"
                    >
                      <line x1="0" y1="54" x2="364" y2="54" />
                      <line x1="0" y1="142" x2="364" y2="142" />
                      <line x1="0" y1="226" x2="364" y2="226" />
                      <line x1="56" y1="0" x2="56" y2="276" />
                      <line x1="165" y1="0" x2="165" y2="276" />
                      <line x1="200" y1="0" x2="200" y2="276" />
                      <line x1="308" y1="0" x2="308" y2="276" />
                    </g>

                    {/* Primary arterial roads matching screenshot */}
                    <g
                      className="stroke-neutral-400/75 dark:stroke-neutral-600/80"
                      strokeWidth="3.6"
                    >
                      <line x1="0" y1="98" x2="364" y2="98" />
                      <line x1="0" y1="184" x2="364" y2="184" />
                      <line x1="110" y1="0" x2="110" y2="276" />
                      <line x1="255" y1="0" x2="255" y2="276" />
                    </g>

                    {/* Rounded translucent city building blocks matching screenshot layout */}
                    <g className="fill-neutral-300/70 stroke-neutral-400/35 dark:fill-neutral-700/55 dark:stroke-neutral-600/40">
                      {/* Upper-center block */}
                      <rect x="128" y="42" width="44" height="40" rx="8" strokeWidth="1" />
                      {/* Upper-right block behind LIVE pill */}
                      <rect x="274" y="22" width="52" height="28" rx="7" strokeWidth="1" />
                      {/* Right-middle tall block */}
                      <rect x="291" y="57" width="36" height="72" rx="8" strokeWidth="1" />
                      {/* Left-middle large block */}
                      <rect x="38" y="114" width="53" height="54" rx="8" strokeWidth="1" />
                      {/* Left-lower small block */}
                      <rect x="20" y="156" width="28" height="32" rx="6" strokeWidth="1" />
                      {/* Bottom-right wide block */}
                      <rect x="273" y="196" width="64" height="46" rx="8" strokeWidth="1" />
                    </g>
                  </svg>

                  {/* Soft bottom readability scrim */}
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#f7f8f9] via-[#f7f8f9]/85 to-transparent dark:from-[#14171a] dark:via-[#14171a]/85" />

                  {/* Center Glowing Emerald Pin */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                    <div className="twfirst-expand-map-glow absolute top-1/2 left-1/2 size-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-400/35 blur-md" />
                    <motion.div
                      initial={{ scale: 0.6, y: -8, opacity: 0 }}
                      animate={{ scale: 1, y: 0, opacity: 1 }}
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 22,
                        delay: 0.06,
                      }}
                      className="relative drop-shadow-[0_4px_12px_rgba(16,185,129,0.55)]"
                    >
                      <svg
                        width="28"
                        height="34"
                        viewBox="0 0 28 34"
                        fill="none"
                      >
                        <path
                          d="M14 2C7.925 2 3 6.925 3 13C3 20.8 14 31.5 14 31.5C14 31.5 25 20.8 25 13C25 6.925 20.075 2 14 2Z"
                          fill="#22c58b"
                        />
                        <circle cx="14" cy="12.5" r="4.2" fill="#ffffff" />
                      </svg>
                    </motion.div>
                  </div>
                </motion.div>
              ) : (
                /* Collapsed Compact Background Grid Texture */
                <motion.div
                  key="collapsed-map-bg"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="pointer-events-none absolute inset-0 opacity-60"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, rgba(120,125,135,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(120,125,135,0.12) 1px, transparent 1px)",
                    backgroundSize: "24px 24px",
                  }}
                />
              )}
            </AnimatePresence>

            {/* Card Foreground Content */}
            <div className="relative z-20 flex h-full flex-col justify-between p-4">
              {/* Top Row: Compact Pin Icon (when collapsed) + LIVE Glass Badge */}
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  {!isExpanded && (
                    <motion.div
                      initial={{ scale: 0.85, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="flex size-8 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
                    >
                      <MapPin className="size-4" />
                    </motion.div>
                  )}
                </div>

                {/* LIVE Pill */}
                <div className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.06] bg-white/75 px-2.5 py-1 shadow-xs backdrop-blur-md dark:border-white/[0.1] dark:bg-neutral-900/75">
                  <span className="relative flex size-2">
                    <span className="twfirst-expand-map-live-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                  </span>
                  <span className="text-[10px] font-semibold tracking-wider text-neutral-600 dark:text-neutral-300">
                    LIVE
                  </span>
                </div>
              </div>

              {/* Bottom Row: City Name, Monospace Coordinates & Emerald Fade Divider */}
              <div className="space-y-1.5 px-1">
                <div className="flex items-baseline justify-between gap-2">
                  <motion.h3
                    key={activeCity.city}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-foreground text-[15px] font-semibold tracking-tight"
                  >
                    {activeCity.city}
                  </motion.h3>
                  {!isExpanded && (
                    <span className="text-muted-foreground text-[10px] font-medium">
                      Click to expand
                    </span>
                  )}
                </div>

                <motion.p
                  key={activeCity.coords}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-muted-foreground font-mono text-[12px] tracking-tight"
                >
                  {activeCity.coords}
                </motion.p>

                {/* Signature emerald-to-transparent accent rule */}
                <div className="h-[1.5px] w-full rounded-full bg-gradient-to-r from-emerald-400/75 via-emerald-400/30 to-transparent" />
              </div>
            </div>
          </motion.div>
        </div>

        <p className="text-muted-foreground/75 mt-5 text-xs">
          Hover for 3D tilt · Click card to{" "}
          {isExpanded ? "collapse" : "expand street grid"}
        </p>
      </div>
    </div>
  );
}
