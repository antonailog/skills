// 自建仿制：参考 https://motion.dev/examples/react-gallery-ring，不是原作代码
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface RingItem {
  id: string;
  name: string;
  flavor: string;
  bg: string;
  renderPop: () => React.ReactNode;
}

const STICK = (
  <g>
    <rect x="44.5" y="76" width="11" height="36" rx="5.5" fill="#e6c49a" />
    <rect x="45.5" y="76" width="4" height="35" rx="2" fill="#f3d8b4" opacity="0.6" />
    <rect x="44.5" y="76" width="11" height="7" fill="#c79f72" opacity="0.55" />
  </g>
);

const RING_ITEMS: RingItem[] = [
  {
    id: "bolt-mango",
    name: "Volt Mango",
    flavor: "Alphonso mango · yuzu zest",
    bg: "#b193e6",
    renderPop: () => (
      <svg viewBox="0 0 100 132" className="h-full w-full" aria-hidden="true">
        <g filter="drop-shadow(0 5px 5px rgba(0,0,0,0.22))">
          {STICK}
          <path
            d="M 42 14 L 65 14 C 68 14 69 17 67 20 L 56 43 L 69 43 C 73 43 74 47 71 50 L 42 94 C 39 98 34 95 36 90 L 45 62 L 32 62 C 28 62 27 58 29 54 L 38 18 C 39 15 40 14 42 14 Z"
            fill="#f7b71d"
          />
          <path
            d="M 44 19 L 60 19 L 50 43 L 63 43 L 41 82 L 49 58 L 35 58 Z"
            fill="#ffd648"
            opacity="0.72"
          />
        </g>
      </svg>
    ),
  },
  {
    id: "berry-cream",
    name: "Berry Stripe",
    flavor: "Wild strawberry · sweet cream",
    bg: "#f77b6f",
    renderPop: () => (
      <svg viewBox="0 0 100 132" className="h-full w-full" aria-hidden="true">
        <defs>
          <clipPath id="mgr-clip-berry">
            <rect x="27" y="15" width="46" height="76" rx="18" />
          </clipPath>
        </defs>
        <g filter="drop-shadow(0 5px 5px rgba(0,0,0,0.22))">
          {STICK}
          <g clipPath="url(#mgr-clip-berry)">
            <rect x="27" y="15" width="46" height="76" fill="#d94442" />
            <rect x="27" y="42" width="46" height="19" fill="#f7ebd9" />
            <rect x="37" y="15" width="6" height="76" fill="#ffffff" opacity="0.2" />
            <rect x="57" y="15" width="6" height="76" fill="#7c181a" opacity="0.16" />
          </g>
          <rect x="31" y="21" width="7" height="58" rx="3.5" fill="#ffffff" opacity="0.22" />
        </g>
      </svg>
    ),
  },
  {
    id: "citrus-sun",
    name: "Blood Orange",
    flavor: "Pressed tangerine · honeycomb",
    bg: "#8fd0f5",
    renderPop: () => (
      <svg viewBox="0 0 100 132" className="h-full w-full" aria-hidden="true">
        <defs>
          <clipPath id="mgr-clip-citrus">
            <rect x="27" y="16" width="46" height="74" rx="16" />
          </clipPath>
        </defs>
        <g filter="drop-shadow(0 5px 5px rgba(0,0,0,0.22))">
          {STICK}
          <g clipPath="url(#mgr-clip-citrus)">
            <rect x="27" y="16" width="46" height="74" fill="#ff9e1b" />
            <circle cx="52" cy="36" r="16" fill="#ffd25a" opacity="0.78" />
            <circle cx="52" cy="36" r="12" fill="#ff8400" opacity="0.65" />
            <circle cx="42" cy="68" r="18" fill="#ffc43b" opacity="0.68" />
            <line x1="52" y1="22" x2="52" y2="50" stroke="#fff3c4" strokeWidth="1.5" opacity="0.6" />
            <line x1="38" y1="36" x2="66" y2="36" stroke="#fff3c4" strokeWidth="1.5" opacity="0.6" />
          </g>
          <rect x="31" y="22" width="6" height="56" rx="3" fill="#ffffff" opacity="0.3" />
        </g>
      </svg>
    ),
  },
  {
    id: "watermelon",
    name: "Melon Wedge",
    flavor: "Chilled watermelon · kiwi rind",
    bg: "#ffbe98",
    renderPop: () => (
      <svg viewBox="0 0 100 132" className="h-full w-full" aria-hidden="true">
        <g filter="drop-shadow(0 5px 5px rgba(0,0,0,0.22))">
          {STICK}
          <path d="M 50 14 L 80 83 Q 50 93 20 83 Z" fill="#e53c38" />
          <path d="M 22 79 Q 50 88 78 79 L 80 84 Q 50 94 20 84 Z" fill="#eef4df" />
          <path d="M 20 83 Q 50 93 80 83 L 81 88 Q 50 98 19 88 Z" fill="#4f9946" />
          <ellipse cx="44" cy="48" rx="2.1" ry="3.4" fill="#2c1717" transform="rotate(-14 44 48)" />
          <ellipse cx="56" cy="52" rx="2.1" ry="3.4" fill="#2c1717" transform="rotate(14 56 52)" />
          <ellipse cx="50" cy="66" rx="2.1" ry="3.4" fill="#2c1717" />
          <ellipse cx="38" cy="68" rx="2" ry="3.2" fill="#2c1717" transform="rotate(-18 38 68)" />
          <ellipse cx="62" cy="69" rx="2" ry="3.2" fill="#2c1717" transform="rotate(18 62 69)" />
        </g>
      </svg>
    ),
  },
  {
    id: "blue-twist",
    name: "Blue Swirl",
    flavor: "Blueberry frost · vanilla bean",
    bg: "#ffdf6b",
    renderPop: () => (
      <svg viewBox="0 0 100 132" className="h-full w-full" aria-hidden="true">
        <defs>
          <clipPath id="mgr-clip-twist">
            <rect x="35" y="15" width="30" height="74" rx="15" />
          </clipPath>
        </defs>
        <g filter="drop-shadow(0 5px 5px rgba(0,0,0,0.22))">
          {STICK}
          <g clipPath="url(#mgr-clip-twist)">
            <rect x="35" y="15" width="30" height="74" fill="#1f64d6" />
            <path d="M 25 22 L 75 34 L 75 44 L 25 32 Z" fill="#a8d8ff" />
            <path d="M 25 46 L 75 58 L 75 68 L 25 56 Z" fill="#a8d8ff" />
            <path d="M 25 70 L 75 82 L 75 92 L 25 80 Z" fill="#a8d8ff" />
          </g>
          <rect x="39" y="20" width="5" height="60" rx="2.5" fill="#ffffff" opacity="0.28" />
        </g>
      </svg>
    ),
  },
  {
    id: "lime-ice",
    name: "Mojito Lime",
    flavor: "Key lime wheels · crushed mint",
    bg: "#bfa6e2",
    renderPop: () => (
      <svg viewBox="0 0 100 132" className="h-full w-full" aria-hidden="true">
        <defs>
          <clipPath id="mgr-clip-lime">
            <rect x="27" y="16" width="46" height="74" rx="16" />
          </clipPath>
        </defs>
        <g filter="drop-shadow(0 5px 5px rgba(0,0,0,0.22))">
          {STICK}
          <g clipPath="url(#mgr-clip-lime)">
            <rect x="27" y="16" width="46" height="74" fill="#9bc949" />
            <circle cx="44" cy="36" r="14" fill="#c8e777" stroke="#6d9c2a" strokeWidth="2.5" />
            <circle cx="58" cy="64" r="15" fill="#c8e777" stroke="#6d9c2a" strokeWidth="2.5" />
            <circle cx="40" cy="76" r="11" fill="#b7de63" opacity="0.8" />
          </g>
          <rect x="31" y="22" width="6" height="58" rx="3" fill="#ffffff" opacity="0.25" />
        </g>
      </svg>
    ),
  },
  {
    id: "twin-cherry",
    name: "Twin Cherry",
    flavor: "Sour cherry · dark hibiscus",
    bg: "#c7ebd8",
    renderPop: () => (
      <svg viewBox="0 0 100 132" className="h-full w-full" aria-hidden="true">
        <g filter="drop-shadow(0 5px 5px rgba(0,0,0,0.22))">
          <rect x="35" y="76" width="9" height="35" rx="4.5" fill="#e6c49a" />
          <rect x="56" y="76" width="9" height="35" rx="4.5" fill="#e6c49a" />
          <rect x="25" y="16" width="24" height="72" rx="10" fill="#c72125" />
          <rect x="51" y="16" width="24" height="72" rx="10" fill="#b81b1f" />
          <rect x="46" y="24" width="8" height="60" fill="#9a1317" />
          <rect x="29" y="22" width="5" height="56" rx="2.5" fill="#ff7376" opacity="0.34" />
          <rect x="55" y="22" width="5" height="56" rx="2.5" fill="#ff7376" opacity="0.28" />
        </g>
      </svg>
    ),
  },
  {
    id: "mango-wave",
    name: "Golden Ripple",
    flavor: "Passionfruit · honey mango",
    bg: "#d88f86",
    renderPop: () => (
      <svg viewBox="0 0 100 132" className="h-full w-full" aria-hidden="true">
        <g filter="drop-shadow(0 5px 5px rgba(0,0,0,0.22))">
          {STICK}
          <path
            d="M 30 22 Q 24 32 30 42 Q 36 52 30 62 Q 24 72 30 82 Q 33 88 50 88 Q 67 88 70 82 Q 76 72 70 62 Q 64 52 70 42 Q 76 32 70 22 Q 66 15 50 15 Q 34 15 30 22 Z"
            fill="#f5ac1f"
          />
          <path
            d="M 38 22 Q 34 32 38 42 Q 42 52 38 62 Q 34 72 38 82"
            stroke="#ffe17d"
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
            opacity="0.65"
          />
        </g>
      </svg>
    ),
  },
  {
    id: "berry-swirl",
    name: "Raspberry Swirl",
    flavor: "Crushed raspberry · Greek yogurt",
    bg: "#32c5e6",
    renderPop: () => (
      <svg viewBox="0 0 100 132" className="h-full w-full" aria-hidden="true">
        <defs>
          <clipPath id="mgr-clip-marble">
            <rect x="27" y="16" width="46" height="74" rx="18" />
          </clipPath>
        </defs>
        <g filter="drop-shadow(0 5px 5px rgba(0,0,0,0.22))">
          {STICK}
          <g clipPath="url(#mgr-clip-marble)">
            <rect x="27" y="16" width="46" height="74" fill="#f9eff2" />
            <path d="M 22 28 Q 52 18 78 38 Q 54 48 22 44 Z" fill="#c92550" opacity="0.88" />
            <path d="M 24 56 Q 55 46 80 62 Q 52 76 24 68 Z" fill="#a6193e" opacity="0.82" />
            <circle cx="42" cy="80" r="9" fill="#d4355d" opacity="0.72" />
          </g>
          <rect x="31" y="22" width="6" height="58" rx="3" fill="#ffffff" opacity="0.45" />
        </g>
      </svg>
    ),
  },
  {
    id: "grape-trio",
    name: "Concord Trio",
    flavor: "Concord grape · blackcurrant",
    bg: "#ffb57a",
    renderPop: () => (
      <svg viewBox="0 0 100 132" className="h-full w-full" aria-hidden="true">
        <g filter="drop-shadow(0 5px 5px rgba(0,0,0,0.22))">
          {STICK}
          <circle cx="50" cy="29" r="15.5" fill="#702350" />
          <circle cx="50" cy="52" r="16" fill="#7d295a" />
          <circle cx="50" cy="75" r="15.5" fill="#681f49" />
          <circle cx="44" cy="24" r="4.5" fill="#b46392" opacity="0.55" />
          <circle cx="44" cy="47" r="4.5" fill="#b46392" opacity="0.55" />
          <circle cx="44" cy="70" r="4.5" fill="#b46392" opacity="0.55" />
        </g>
      </svg>
    ),
  },
  {
    id: "peach-carve",
    name: "Apricot Groove",
    flavor: "Roasted apricot · cardamom",
    bg: "#9db5f8",
    renderPop: () => (
      <svg viewBox="0 0 100 132" className="h-full w-full" aria-hidden="true">
        <g filter="drop-shadow(0 5px 5px rgba(0,0,0,0.22))">
          {STICK}
          <rect x="27" y="16" width="46" height="74" rx="20" fill="#f08a24" />
          <rect x="36" y="28" width="9" height="46" rx="4.5" fill="#ffd180" opacity="0.72" />
          <rect x="55" y="28" width="9" height="46" rx="4.5" fill="#c9640c" opacity="0.55" />
          <rect x="31" y="22" width="5" height="58" rx="2.5" fill="#ffffff" opacity="0.28" />
        </g>
      </svg>
    ),
  },
  {
    id: "kiwi-fresh",
    name: "Kiwi Press",
    flavor: "Green kiwi · white tea",
    bg: "#f7a6b6",
    renderPop: () => (
      <svg viewBox="0 0 100 132" className="h-full w-full" aria-hidden="true">
        <defs>
          <clipPath id="mgr-clip-kiwi">
            <rect x="27" y="16" width="46" height="74" rx="16" />
          </clipPath>
        </defs>
        <g filter="drop-shadow(0 5px 5px rgba(0,0,0,0.22))">
          {STICK}
          <g clipPath="url(#mgr-clip-kiwi)">
            <rect x="27" y="16" width="46" height="74" fill="#9bc244" />
            <ellipse cx="50" cy="52" rx="17" ry="20" fill="#b7d85e" />
            <ellipse cx="50" cy="52" rx="7" ry="9" fill="#e8f3be" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <circle
                  key={deg}
                  cx={50 + Math.cos(rad) * 11.5}
                  cy={52 + Math.sin(rad) * 13.5}
                  r="1.6"
                  fill="#232c11"
                />
              );
            })}
          </g>
          <rect x="31" y="22" width="6" height="56" rx="3" fill="#ffffff" opacity="0.26" />
        </g>
      </svg>
    ),
  },
];

const STEP_DEG = 360 / RING_ITEMS.length;

function normalizeDeltaDeg(delta: number) {
  let d = delta;
  while (d > 180) d -= 360;
  while (d < -180) d += 360;
  return d;
}

export default function MotionGalleryRingDemo() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ w: 560, h: 430 });
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [autoSpin, setAutoSpin] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const rawAngle = useMotionValue(0);
  const smoothAngle = useSpring(rawAngle, {
    stiffness: 170,
    damping: 26,
    mass: 0.9,
  });

  const dragRef = useRef<{
    active: boolean;
    captured: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    lastPointerAngle: number;
    lastX: number;
    totalMoved: number;
    velocityDeg: number;
    lastTime: number;
  }>({
    active: false,
    captured: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastPointerAngle: 0,
    lastX: 0,
    totalMoved: 0,
    velocityDeg: 0,
    lastTime: 0,
  });

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) {
        setStageSize({ w: width, h: height });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Optional slow auto-spin
  useEffect(() => {
    if (!autoSpin || selectedIndex !== null || isDragging) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 60);
      last = now;
      rawAngle.set(rawAngle.get() + dt * 0.018);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoSpin, selectedIndex, isDragging, rawAngle]);

  const minDim = Math.min(stageSize.w, stageSize.h);
  const cardW = Math.round(Math.max(54, Math.min(72, minDim * 0.165)));
  const cardH = Math.round(cardW * 1.44);
  const radius = Math.round(Math.max(106, Math.min(144, minDim * 0.335)));

  const rotateBySteps = useCallback(
    (steps: number) => {
      const current = rawAngle.get();
      const snapped = Math.round(current / STEP_DEG) * STEP_DEG;
      rawAngle.set(snapped + steps * STEP_DEG);
    },
    [rawAngle],
  );

  const bringIndexToTop = useCallback(
    (idx: number) => {
      const current = rawAngle.get();
      const targetMod = (-idx * STEP_DEG) % 360;
      const currentMod = current % 360;
      const delta = normalizeDeltaDeg(targetMod - currentMod);
      rawAngle.set(current + delta);
    },
    [rawAngle],
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (selectedIndex !== null) return;
    const target = e.target as HTMLElement;
    if (target.closest("[data-ring-control]")) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const angle = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
    dragRef.current = {
      active: true,
      captured: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastPointerAngle: angle,
      lastX: e.clientX,
      totalMoved: 0,
      velocityDeg: 0,
      lastTime: performance.now(),
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;

    if (!dragRef.current.captured) {
      const dist = Math.hypot(e.clientX - dragRef.current.startX, e.clientY - dragRef.current.startY);
      if (dist < 5) return;
      dragRef.current.captured = true;
      setIsDragging(true);
      e.currentTarget.setPointerCapture(dragRef.current.pointerId);
    }

    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const distFromCenter = Math.hypot(e.clientX - cx, e.clientY - cy);
    const now = performance.now();
    const dt = Math.max(1, now - dragRef.current.lastTime);

    let deltaDeg = 0;
    if (distFromCenter > 32) {
      const nextAngle = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
      deltaDeg = normalizeDeltaDeg(nextAngle - dragRef.current.lastPointerAngle);
      dragRef.current.lastPointerAngle = nextAngle;
    } else {
      deltaDeg = (e.clientX - dragRef.current.lastX) * 0.45;
    }

    dragRef.current.lastX = e.clientX;
    dragRef.current.totalMoved += Math.abs(deltaDeg);
    dragRef.current.velocityDeg = (deltaDeg / dt) * 16;
    dragRef.current.lastTime = now;
    rawAngle.set(rawAngle.get() + deltaDeg);
  };

  const handlePointerUp = () => {
    if (!dragRef.current.active) return;
    const wasCaptured = dragRef.current.captured;
    dragRef.current.active = false;
    dragRef.current.captured = false;
    setIsDragging(false);

    if (wasCaptured && dragRef.current.totalMoved > 2) {
      const inertia = Math.max(-90, Math.min(90, dragRef.current.velocityDeg * 7.5));
      const projected = rawAngle.get() + inertia;
      const snapped = Math.round(projected / STEP_DEG) * STEP_DEG;
      rawAngle.set(snapped);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (selectedIndex !== null) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 1) return;
    rawAngle.set(rawAngle.get() - delta * 0.14);
  };

  const handleCardClick = (idx: number) => {
    if (dragRef.current.totalMoved > 5) return;
    bringIndexToTop(idx);
    setSelectedIndex(idx);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && selectedIndex !== null) {
      e.preventDefault();
      setSelectedIndex(null);
      return;
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      if (selectedIndex !== null) {
        const next = (selectedIndex + 1) % RING_ITEMS.length;
        setSelectedIndex(next);
        bringIndexToTop(next);
      } else {
        rotateBySteps(-1);
      }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      if (selectedIndex !== null) {
        const prev = (selectedIndex - 1 + RING_ITEMS.length) % RING_ITEMS.length;
        setSelectedIndex(prev);
        bringIndexToTop(prev);
      } else {
        rotateBySteps(1);
      }
    }
  };

  const ringRotationTransform = useTransform(smoothAngle, (v) => `rotate(${v}deg)`);
  const selectedItem = selectedIndex !== null ? RING_ITEMS[selectedIndex] : null;

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div
        ref={stageRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="环形放射画廊"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        className={cn(
          "relative flex h-[430px] w-full items-center justify-center overflow-hidden rounded-2xl bg-[#0a0c0c] select-none outline-none",
          "ring-1 ring-white/10 focus-visible:ring-2 focus-visible:ring-white/60",
          isDragging ? "cursor-grabbing" : "cursor-grab",
        )}
      >
        {/* Subtle ambient radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.035) 0%, rgba(10,12,12,0) 64%)",
          }}
        />

        {/* Rotating Ring Container */}
        <motion.div
          style={{ transform: ringRotationTransform }}
          animate={{
            scale: selectedIndex !== null ? 0.92 : 1,
            opacity: selectedIndex !== null ? 0.28 : 1,
          }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative size-0"
        >
          {RING_ITEMS.map((item, idx) => {
            const deg = idx * STEP_DEG;
            return (
              <div
                key={item.id}
                style={{
                  position: "absolute",
                  left: -cardW / 2,
                  top: -cardH / 2,
                  width: cardW,
                  height: cardH,
                  transform: `rotate(${deg}deg) translateY(${-radius}px)`,
                }}
              >
                <motion.button
                  type="button"
                  onClick={() => handleCardClick(idx)}
                  whileHover={{ y: -8, scale: 1.06 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 380, damping: 24 }}
                  aria-label={`查看 ${item.name}`}
                  style={{ backgroundColor: item.bg }}
                  className={cn(
                    "group relative block h-full w-full cursor-pointer overflow-hidden rounded-[6px] p-1",
                    "shadow-[0_10px_24px_rgba(0,0,0,0.48)] ring-1 ring-white/18 ring-inset",
                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
                  )}
                >
                  {item.renderPop()}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/18 via-transparent to-black/14 opacity-80 transition-opacity group-hover:opacity-100"
                  />
                </motion.button>
              </div>
            );
          })}
        </motion.div>

        {/* Focused Card Lightbox Overlay (inside stage) */}
        <AnimatePresence>
          {selectedItem && selectedIndex !== null && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setSelectedIndex(null)}
              className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/55 backdrop-blur-xs"
            >
              <motion.div
                key={selectedItem.id}
                initial={{ opacity: 0, scale: 0.72, rotate: -6 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.8, rotate: 4 }}
                transition={{ type: "spring", stiffness: 320, damping: 26 }}
                onClick={(e) => e.stopPropagation()}
                className="flex flex-col items-center gap-3.5"
              >
                <div
                  style={{ backgroundColor: selectedItem.bg }}
                  className="relative h-[228px] w-[160px] overflow-hidden rounded-xl p-2 shadow-[0_24px_56px_rgba(0,0,0,0.65)] ring-1 ring-white/25 ring-inset"
                >
                  {selectedItem.renderPop()}
                  <button
                    type="button"
                    data-ring-control
                    onClick={() => setSelectedIndex(null)}
                    aria-label="关闭聚焦"
                    className="absolute top-2 right-2 inline-flex size-6 cursor-pointer items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm transition-colors hover:bg-black/55"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>

                <div className="flex flex-col items-center text-center">
                  <span className="text-sm font-semibold tracking-tight text-white">
                    {selectedItem.name}
                  </span>
                  <span className="mt-0.5 text-xs text-neutral-300">{selectedItem.flavor}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-ring-control
                    onClick={() => {
                      const prev = (selectedIndex - 1 + RING_ITEMS.length) % RING_ITEMS.length;
                      setSelectedIndex(prev);
                      bringIndexToTop(prev);
                    }}
                    aria-label="上一张"
                    className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white ring-1 ring-white/15 transition-colors hover:bg-white/22"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                  <span className="min-w-10 text-center text-[11px] font-medium text-neutral-300 tabular-nums">
                    {selectedIndex + 1} / {RING_ITEMS.length}
                  </span>
                  <button
                    type="button"
                    data-ring-control
                    onClick={() => {
                      const next = (selectedIndex + 1) % RING_ITEMS.length;
                      setSelectedIndex(next);
                      bringIndexToTop(next);
                    }}
                    aria-label="下一张"
                    className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white ring-1 ring-white/15 transition-colors hover:bg-white/22"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Subtle Floating Ring Controls */}
        <div
          data-ring-control
          className="absolute right-3 bottom-3 z-20 flex items-center gap-1 rounded-full bg-white/8 p-1 ring-1 ring-white/12 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => rotateBySteps(1)}
            aria-label="逆时针旋转"
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-neutral-200 transition-colors hover:bg-white/14"
          >
            <ChevronLeft className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setAutoSpin((s) => !s)}
            aria-label={autoSpin ? "停止自动旋转" : "开启自动旋转"}
            className={cn(
              "inline-flex size-7 cursor-pointer items-center justify-center rounded-full transition-colors",
              autoSpin
                ? "bg-white text-neutral-950"
                : "text-neutral-200 hover:bg-white/14",
            )}
          >
            {autoSpin ? <Pause className="size-3" /> : <Play className="size-3 fill-current" />}
          </button>
          <button
            type="button"
            onClick={() => rotateBySteps(-1)}
            aria-label="顺时针旋转"
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-neutral-200 transition-colors hover:bg-white/14"
          >
            <ChevronRight className="size-3.5" />
          </button>
        </div>
      </div>

      <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
        拖拽或滚轮旋转圆环 · 点击任意卡片居中放大查看
      </p>
    </div>
  );
}
