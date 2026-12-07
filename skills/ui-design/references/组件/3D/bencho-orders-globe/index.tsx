// 自建仿制：参考 https://bencho.dev/blocks/orders-globe，不是原作代码
// 使用 Canvas 2D 球面点阵投影 + 真实地理轮廓栅格 + 实时订单脉冲与城市像素进度条 + Bencho 风格参数滑块

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

type FillMode = "dark" | "light";
type ColourMode = "colour" | "mono";

interface CityDef {
  id: string;
  name: string;
  lat: number;
  lon: number;
  color: string;
  featured?: boolean;
  initialCount: number;
}

const CITIES: CityDef[] = [
  { id: "london", name: "London", lat: 51.5, lon: -0.1, color: "#4f7cff", featured: true, initialCount: 18 },
  { id: "toronto", name: "Toronto", lat: 43.7, lon: -79.4, color: "#9b6dff", featured: true, initialCount: 15 },
  { id: "new-york", name: "New York", lat: 40.7, lon: -74.0, color: "#ef6497", featured: true, initialCount: 13 },
  { id: "san-francisco", name: "San Francisco", lat: 37.8, lon: -122.4, color: "#e5e5ea", initialCount: 9 },
  { id: "paris", name: "Paris", lat: 48.9, lon: 2.3, color: "#e5e5ea", initialCount: 8 },
  { id: "berlin", name: "Berlin", lat: 52.5, lon: 13.4, color: "#e5e5ea", initialCount: 7 },
  { id: "sao-paulo", name: "São Paulo", lat: -23.5, lon: -46.6, color: "#e5e5ea", initialCount: 7 },
  { id: "tokyo", name: "Tokyo", lat: 35.7, lon: 139.7, color: "#e5e5ea", initialCount: 11 },
  { id: "singapore", name: "Singapore", lat: 1.35, lon: 103.8, color: "#e5e5ea", initialCount: 8 },
  { id: "sydney", name: "Sydney", lat: -33.9, lon: 151.2, color: "#e5e5ea", initialCount: 6 },
  { id: "lagos", name: "Lagos", lat: 6.5, lon: 3.4, color: "#e5e5ea", initialCount: 5 },
  { id: "mumbai", name: "Mumbai", lat: 19.1, lon: 72.9, color: "#e5e5ea", initialCount: 6 },
  { id: "stockholm", name: "Stockholm", lat: 59.3, lon: 18.1, color: "#e5e5ea", initialCount: 6 },
];

// 简化世界陆地多边形（[lon, lat][]），用于在初始化时精确判断球面点阵是否落在陆地上
const LAND_POLYGONS: [number, number][][] = [
  // North America
  [
    [-168, 66], [-162, 70], [-140, 70], [-125, 71], [-105, 69], [-92, 63], [-82, 63], [-78, 53],
    [-66, 60], [-55, 52], [-60, 45], [-70, 42], [-75, 35], [-81, 25], [-83, 30], [-90, 29],
    [-97, 26], [-96, 19], [-88, 21], [-83, 10], [-78, 8], [-85, 11], [-93, 15], [-105, 20],
    [-112, 24], [-117, 32], [-124, 40], [-125, 49], [-136, 58], [-152, 60], [-162, 55], [-166, 60],
  ],
  // Greenland
  [
    [-52, 60], [-42, 60], [-32, 68], [-18, 76], [-22, 82], [-45, 83], [-62, 78], [-58, 70], [-54, 64],
  ],
  // South America
  [
    [-79, 9], [-72, 12], [-61, 10], [-50, 1], [-35, -6], [-38, -14], [-42, -23], [-52, -33],
    [-64, -42], [-68, -54], [-73, -53], [-74, -40], [-71, -18], [-81, -5], [-79, 2],
  ],
  // Europe
  [
    [-9, 37], [-9, 43], [-2, 44], [-5, 48], [2, 51], [8, 54], [10, 58], [5, 61], [15, 69],
    [28, 71], [42, 67], [40, 55], [38, 46], [28, 41], [23, 37], [16, 40], [12, 44], [5, 43], [-5, 36],
  ],
  // UK & Ireland
  [
    [-6, 50], [2, 51], [1, 55], [-3, 58], [-6, 57], [-8, 52],
  ],
  // Africa
  [
    [-17, 15], [-13, 28], [-6, 36], [10, 37], [25, 32], [33, 31], [43, 12], [51, 11],
    [41, -2], [40, -15], [33, -26], [20, -35], [15, -26], [12, -12], [9, 4], [-4, 5], [-16, 11],
  ],
  // Madagascar
  [
    [44, -25], [47, -25], [50, -13], [47, -14], [44, -20],
  ],
  // Asia (mainland + Middle East + India + SE Asia)
  [
    [28, 41], [40, 42], [42, 67], [68, 72], [105, 75], [140, 72], [175, 66], [165, 58],
    [155, 51], [140, 53], [135, 44], [128, 35], [122, 39], [121, 31], [116, 22], [109, 12],
    [103, 1], [99, 14], [91, 22], [80, 8], [72, 20], [66, 25], [56, 26], [59, 22], [44, 13],
    [35, 29], [36, 37],
  ],
  // Japan
  [
    [130, 31], [136, 34], [141, 38], [145, 44], [141, 45], [136, 38], [131, 34],
  ],
  // Indonesia / Borneo / Sumatra
  [
    [96, 5], [106, -6], [116, -8], [119, 1], [114, 4], [104, 1],
  ],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [142, -11], [153, -27], [150, -37], [138, -35],
    [129, -32], [115, -34], [113, -26],
  ],
  // New Zealand
  [
    [167, -46], [173, -41], [178, -37], [174, -35], [171, -43],
  ],
];

function pointInPolygon(lon: number, lat: number, poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect = yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function isLand(lat: number, lon: number): boolean {
  for (let i = 0; i < LAND_POLYGONS.length; i++) {
    if (pointInPolygon(lon, lat, LAND_POLYGONS[i])) return true;
  }
  return false;
}

interface GlobeDot {
  x: number;
  y: number;
  z: number;
  land: boolean;
}

interface OrderPulse {
  id: number;
  cityId: string;
  x: number;
  y: number;
  z: number;
  color: string;
  featured: boolean;
  bornAt: number;
  duration: number;
}

function latLonToVec3(latDeg: number, lonDeg: number): [number, number, number] {
  const lat = (latDeg * Math.PI) / 180;
  const lon = (lonDeg * Math.PI) / 180;
  const cosLat = Math.cos(lat);
  return [cosLat * Math.sin(lon), Math.sin(lat), cosLat * Math.cos(lon)];
}

// 预生成规则纬圈点阵，还原 Bencho Orders Globe 的整齐经纬圆点质感
function buildGlobeDots(): GlobeDot[] {
  const dots: GlobeDot[] = [];
  const latSteps = 44;
  for (let i = 1; i < latSteps; i++) {
    const latDeg = -84 + (168 * i) / latSteps;
    const cosLat = Math.cos((latDeg * Math.PI) / 180);
    const lonSteps = Math.max(8, Math.round(92 * cosLat));
    for (let j = 0; j < lonSteps; j++) {
      const lonDeg = -180 + (360 * j) / lonSteps;
      const [x, y, z] = latLonToVec3(latDeg, lonDeg);
      dots.push({ x, y, z, land: isLand(latDeg, lonDeg) });
    }
  }
  return dots;
}

const GLOBE_DOTS = buildGlobeDots();

// Bencho 风格填充条滑块
function BenchoSlider({
  label,
  value,
  min,
  max,
  suffix = "",
  isDark,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  suffix?: string;
  isDark: boolean;
  onChange: (v: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = useCallback(
    (clientX: number) => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const next = Math.round(min + ratio * (max - min));
      onChange(next);
    },
    [min, max, onChange],
  );

  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      onPointerDown={(e) => {
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (draggingRef.current) updateFromClientX(e.clientX);
      }}
      onPointerUp={(e) => {
        draggingRef.current = false;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowUp") {
          e.preventDefault();
          onChange(Math.min(max, value + 5));
        } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
          e.preventDefault();
          onChange(Math.max(min, value - 5));
        }
      }}
      className={cn(
        "relative flex h-9 w-full cursor-ew-resize items-center justify-between overflow-hidden rounded-lg border px-3 text-[12px] select-none transition-colors",
        isDark
          ? "border-white/[0.08] bg-[#161618] text-neutral-300"
          : "border-black/[0.08] bg-[#f1f1f3] text-neutral-600",
      )}
    >
      {/* 填充层 */}
      <div
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 transition-[width] duration-75",
          isDark ? "bg-white/[0.09]" : "bg-black/[0.07]",
        )}
        style={{ width: `${Math.max(pct, 4)}%` }}
      >
        {/* 右边缘细竖指示条 */}
        <span
          className={cn(
            "absolute top-1/2 right-1.5 h-3.5 w-[2px] -translate-y-1/2 rounded-full",
            isDark ? "bg-white/40" : "bg-black/25",
          )}
        />
      </div>
      <span className="relative z-10 font-medium">{label}</span>
      <span
        className={cn(
          "relative z-10 font-medium tabular-nums",
          isDark ? "text-neutral-200" : "text-neutral-800",
        )}
      >
        {value}
        {suffix}
      </span>
    </div>
  );
}

// 城市像素矩阵进度条（3 行 × 18 列）
function CityPixelBar({
  ratio,
  color,
  isDark,
  mono,
  highlighted,
}: {
  ratio: number;
  color: string;
  isDark: boolean;
  mono: boolean;
  highlighted: boolean;
}) {
  const cols = 18;
  const rows = 3;
  const filledCols = Math.max(1, Math.min(cols, Math.round(ratio * cols)));
  const activeColor = mono ? (isDark ? "#e4e4e7" : "#27272a") : color;
  const inactiveColor = isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.1)";

  return (
    <div
      className={cn(
        "grid gap-[2px] transition-opacity duration-200",
        highlighted ? "opacity-100" : "opacity-90",
      )}
      style={{ gridTemplateColumns: `repeat(${cols}, 3px)` }}
    >
      {Array.from({ length: rows * cols }).map((_, idx) => {
        const col = idx % cols;
        const filled = col < filledCols;
        return (
          <span
            key={idx}
            className="block size-[3px] rounded-[0.75px] transition-colors duration-300"
            style={{
              backgroundColor: filled ? activeColor : inactiveColor,
              opacity: filled ? (highlighted ? 1 : 0.92) : 1,
            }}
          />
        );
      })}
    </div>
  );
}

export default function BenchoOrdersGlobeDemo() {
  const [fill, setFill] = useState<FillMode>("dark");
  const [colour, setColour] = useState<ColourMode>("colour");
  const [rate, setRate] = useState(40);
  const [speed, setSpeed] = useState(30);
  const [volume, setVolume] = useState(100);
  const [playing, setPlaying] = useState(true);
  const [hoveredCity, setHoveredCity] = useState<string | null>(null);
  const [totalOrders, setTotalOrders] = useState(119);
  const [cityCounts, setCityCounts] = useState<Record<string, number>>(() => ({
    london: 18,
    toronto: 15,
    "new-york": 13,
  }));

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pulsesRef = useRef<OrderPulse[]>([]);
  const pulseSeqRef = useRef(1);
  // 初始朝向大西洋（北美东岸 + 西欧，对齐参考图）
  const rotRef = useRef({ yaw: 0.72, pitch: 0.34, vx: 0, vy: 0 });
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 });
  const audioCtxRef = useRef<AudioContext | null>(null);
  const userInteractedRef = useRef(false);

  const stateRef = useRef({ fill, colour, speed, playing, hoveredCity });
  stateRef.current = { fill, colour, speed, playing, hoveredCity };

  const playBlip = useCallback((featured: boolean, vol: number) => {
    if (!userInteractedRef.current || vol <= 0) return;
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AC();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;
      osc.type = "sine";
      osc.frequency.setValueAtTime(featured ? 740 : 540, now);
      osc.frequency.exponentialRampToValueAtTime(featured ? 980 : 680, now + 0.055);
      const peak = (vol / 100) * 0.035;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    } catch {
      // 忽略浏览器音频策略限制
    }
  }, []);

  const spawnOrder = useCallback(
    (forceCity?: CityDef) => {
      // 加权抽样：让三大核心城市出现更频繁，其余全球城市穿插闪烁
      let city = forceCity;
      if (!city) {
        const r = Math.random();
        if (r < 0.22) city = CITIES[0]; // London
        else if (r < 0.4) city = CITIES[1]; // Toronto
        else if (r < 0.56) city = CITIES[2]; // New York
        else city = CITIES[3 + Math.floor(Math.random() * (CITIES.length - 3))];
      }
      const jitterLat = city.lat + (Math.random() - 0.5) * 2.2;
      const jitterLon = city.lon + (Math.random() - 0.5) * 2.6;
      const [x, y, z] = latLonToVec3(jitterLat, jitterLon);
      pulsesRef.current.push({
        id: pulseSeqRef.current++,
        cityId: city.id,
        x,
        y,
        z,
        color: city.color,
        featured: !!city.featured,
        bornAt: performance.now(),
        duration: city.featured ? 2600 : 1900,
      });
      if (pulsesRef.current.length > 26) {
        pulsesRef.current.shift();
      }
      setTotalOrders((n) => n + 1);
      if (city.featured) {
        setCityCounts((prev) => ({
          ...prev,
          [city!.id]: (prev[city!.id] ?? city!.initialCount) + 1,
        }));
      }
      playBlip(!!city.featured, volume);
    },
    [playBlip, volume],
  );

  // 初始化时预先放入几个活跃脉冲点，让首帧就像截图一样生动
  useEffect(() => {
    const now = performance.now();
    const seeds: [CityDef, number][] = [
      [CITIES[0], -200],
      [CITIES[1], -500],
      [CITIES[2], -350],
      [CITIES[6], -700],
      [CITIES[4], -400],
    ];
    pulsesRef.current = seeds.map(([city, offset]) => {
      const [x, y, z] = latLonToVec3(city.lat, city.lon);
      return {
        id: pulseSeqRef.current++,
        cityId: city.id,
        x,
        y,
        z,
        color: city.color,
        featured: !!city.featured,
        bornAt: now + offset,
        duration: 2800,
      };
    });
  }, []);

  // 实时订单生成定时器（随 rate 和 playing 动态调整频率）
  useEffect(() => {
    if (!playing || rate <= 0) return;
    const intervalMs = Math.max(220, Math.round(2100 - rate * 18.5));
    const timer = window.setInterval(() => {
      spawnOrder();
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [playing, rate, spawnOrder]);

  // 主 Canvas 2D 球面点阵渲染循环
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const { fill: curFill, colour: curColour, speed: curSpeed, playing: isPlaying, hoveredCity: curHover } =
        stateRef.current;
      const isDark = curFill === "dark";
      const isMono = curColour === "mono";

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssSize = 216;
      if (canvas.width !== cssSize * dpr || canvas.height !== cssSize * dpr) {
        canvas.width = cssSize * dpr;
        canvas.height = cssSize * dpr;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssSize, cssSize);

      // 更新旋转角：自动旋转 + 拖拽惯性
      if (!dragRef.current.active) {
        if (isPlaying) {
          rotRef.current.yaw += (curSpeed / 100) * 0.42 * dt;
        }
        rotRef.current.yaw += rotRef.current.vx;
        rotRef.current.pitch = Math.max(
          -0.85,
          Math.min(0.85, rotRef.current.pitch + rotRef.current.vy),
        );
        rotRef.current.vx *= 0.92;
        rotRef.current.vy *= 0.92;
      }

      const cx = cssSize / 2;
      const cy = cssSize / 2;
      const radius = cssSize * 0.435;
      const cosY = Math.cos(rotRef.current.yaw);
      const sinY = Math.sin(rotRef.current.yaw);
      const cosP = Math.cos(rotRef.current.pitch);
      const sinP = Math.sin(rotRef.current.pitch);

      // 球体柔和底层轮廓阴影
      const bgGrad = ctx.createRadialGradient(
        cx - radius * 0.18,
        cy - radius * 0.22,
        radius * 0.1,
        cx,
        cy,
        radius * 1.04,
      );
      if (isDark) {
        bgGrad.addColorStop(0, "rgba(255,255,255,0.035)");
        bgGrad.addColorStop(0.75, "rgba(255,255,255,0.012)");
        bgGrad.addColorStop(1, "rgba(0,0,0,0)");
      } else {
        bgGrad.addColorStop(0, "rgba(0,0,0,0.01)");
        bgGrad.addColorStop(0.78, "rgba(0,0,0,0.03)");
        bgGrad.addColorStop(1, "rgba(0,0,0,0)");
      }
      ctx.fillStyle = bgGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.02, 0, Math.PI * 2);
      ctx.fill();

      // 投影并绘制球面经纬点阵
      for (let i = 0; i < GLOBE_DOTS.length; i++) {
        const d = GLOBE_DOTS[i];
        // Y 轴旋转（经度）
        const x1 = d.x * cosY + d.z * sinY;
        const z1 = -d.x * sinY + d.z * cosY;
        // X 轴俯仰（纬度倾角）
        const y2 = d.y * cosP - z1 * sinP;
        const z2 = d.y * sinP + z1 * cosP;

        if (z2 < -0.08) continue; // 背面剔除

        const depth = Math.max(0, Math.min(1, (z2 + 0.08) / 1.08));
        const px = cx + x1 * radius;
        const py = cy - y2 * radius;

        if (d.land) {
          const alpha = 0.18 + Math.pow(depth, 0.72) * 0.74;
          const r = 0.85 + depth * 0.52;
          ctx.fillStyle = isDark
            ? `rgba(232,232,238,${alpha.toFixed(3)})`
            : `rgba(24,24,28,${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const alpha = 0.04 + depth * 0.1;
          const r = 0.58 + depth * 0.22;
          ctx.fillStyle = isDark
            ? `rgba(255,255,255,${alpha.toFixed(3)})`
            : `rgba(0,0,0,${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 常驻核心城市定位微点（悬停列表项时高亮对应城市）
      for (let i = 0; i < 3; i++) {
        const city = CITIES[i];
        const [vx, vy, vz] = latLonToVec3(city.lat, city.lon);
        const x1 = vx * cosY + vz * sinY;
        const z1 = -vx * sinY + vz * cosY;
        const y2 = vy * cosP - z1 * sinP;
        const z2 = vy * sinP + z1 * cosP;
        if (z2 <= 0.05) continue;

        const px = cx + x1 * radius;
        const py = cy - y2 * radius;
        const isHovered = curHover === city.id;
        const dotColor = isMono ? (isDark ? "#ffffff" : "#18181b") : city.color;

        if (isHovered) {
          ctx.strokeStyle = dotColor;
          ctx.globalAlpha = 0.65;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(px, py, 8, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        ctx.fillStyle = dotColor;
        ctx.beginPath();
        ctx.arc(px, py, isHovered ? 4.3 : 3.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // 实时订单脉冲点
      const activePulses: OrderPulse[] = [];
      for (let i = 0; i < pulsesRef.current.length; i++) {
        const p = pulsesRef.current[i];
        const age = now - p.bornAt;
        if (age >= p.duration) continue;
        activePulses.push(p);

        const t = Math.max(0, age / p.duration);
        const x1 = p.x * cosY + p.z * sinY;
        const z1 = -p.x * sinY + p.z * cosY;
        const y2 = p.y * cosP - z1 * sinP;
        const z2 = p.y * sinP + z1 * cosP;
        if (z2 <= 0.02) continue;

        const px = cx + x1 * radius;
        const py = cy - y2 * radius;
        const fadeIn = Math.min(1, t / 0.12);
        const fadeOut = 1 - Math.pow(t, 1.8);
        const opacity = fadeIn * fadeOut * Math.min(1, z2 * 1.4);

        const baseColor = isMono
          ? isDark
            ? "#f4f4f5"
            : "#18181b"
          : p.featured
            ? p.color
            : isDark
              ? "#ffffff"
              : "#18181b";

        // 扩散脉冲环
        const ringRadius = (p.featured ? 3.5 : 2.2) + t * (p.featured ? 11 : 7.5);
        ctx.save();
        ctx.globalAlpha = opacity * 0.55;
        ctx.strokeStyle = baseColor;
        ctx.lineWidth = p.featured ? 1.4 : 1;
        ctx.beginPath();
        ctx.arc(px, py, ringRadius, 0, Math.PI * 2);
        ctx.stroke();

        // 柔和辉光 + 实心核心
        ctx.globalAlpha = opacity * 0.28;
        ctx.fillStyle = baseColor;
        ctx.beginPath();
        ctx.arc(px, py, p.featured ? 6.5 : 4.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = Math.min(1, opacity * 1.15);
        ctx.fillStyle = baseColor;
        ctx.beginPath();
        ctx.arc(px, py, p.featured ? 3.4 : 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      pulsesRef.current = activePulses;

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const isDark = fill === "dark";
  const isMono = colour === "mono";

  const featuredRows = useMemo(() => {
    const items = CITIES.slice(0, 3).map((c) => ({
      ...c,
      count: cityCounts[c.id] ?? c.initialCount,
    }));
    const maxCount = Math.max(18, ...items.map((x) => x.count));
    return items.map((x) => ({ ...x, ratio: x.count / maxCount }));
  }, [cityCounts]);

  const deltaPercent = useMemo(() => {
    const pct = 3.1 + ((totalOrders - 119) / 119) * 14;
    return `+${pct.toFixed(1)}%`;
  }, [totalOrders]);

  const handleReset = () => {
    setTotalOrders(119);
    setCityCounts({ london: 18, toronto: 15, "new-york": 13 });
    rotRef.current = { yaw: 0.72, pitch: 0.34, vx: 0, vy: 0 };
  };

  return (
    <div
      onPointerDown={() => {
        userInteractedRef.current = true;
        if (audioCtxRef.current?.state === "suspended") {
          audioCtxRef.current.resume().catch(() => {});
        }
      }}
      className={cn(
        "w-full rounded-2xl border p-4 transition-colors duration-300",
        isDark
          ? "border-neutral-800 bg-[#111113] text-neutral-100"
          : "border-neutral-200 bg-[#f3f3f5] text-neutral-900",
      )}
    >
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-stretch sm:justify-between">
        {/* 左侧主卡片：Orders Globe Card */}
        <div
          className={cn(
            "flex w-full max-w-[310px] shrink-0 flex-col rounded-[20px] border p-5 transition-colors duration-300",
            isDark
              ? "border-white/[0.06] bg-[#1d1d20] shadow-[0_18px_40px_-20px_rgba(0,0,0,0.75)]"
              : "border-black/[0.06] bg-white shadow-[0_14px_34px_-18px_rgba(0,0,0,0.14)]",
          )}
        >
          {/* 卡片顶栏 */}
          <div className="flex items-center justify-between">
            <span
              className={cn(
                "text-[15px] font-medium tracking-[-0.01em]",
                isDark ? "text-neutral-100" : "text-neutral-900",
              )}
            >
              Orders
            </span>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                isDark ? "bg-white/[0.08] text-neutral-400" : "bg-neutral-100 text-neutral-500",
              )}
            >
              Today
            </span>
          </div>

          {/* 3D 点阵地球画布（支持指针拖拽旋转） */}
          <div className="relative my-2 flex items-center justify-center">
            <canvas
              ref={canvasRef}
              width={216}
              height={216}
              aria-label="Interactive 3D dotted orders globe"
              onPointerDown={(e) => {
                dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!dragRef.current.active) return;
                const dx = e.clientX - dragRef.current.lastX;
                const dy = e.clientY - dragRef.current.lastY;
                dragRef.current.lastX = e.clientX;
                dragRef.current.lastY = e.clientY;
                rotRef.current.yaw += dx * 0.0085;
                rotRef.current.pitch = Math.max(
                  -0.85,
                  Math.min(0.85, rotRef.current.pitch + dy * 0.007),
                );
                rotRef.current.vx = dx * 0.0035;
                rotRef.current.vy = dy * 0.0025;
              }}
              onPointerUp={(e) => {
                dragRef.current.active = false;
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
              }}
              className="size-[216px] cursor-grab touch-none active:cursor-grabbing"
            />
          </div>

          {/* 总订单数与涨跌幅 */}
          <div className="mt-1 flex items-baseline gap-2">
            <span
              className={cn(
                "text-[28px] leading-none font-semibold tracking-[-0.03em] tabular-nums",
                isDark ? "text-white" : "text-neutral-950",
              )}
            >
              {totalOrders}
            </span>
            <span className="text-[12px] font-medium text-emerald-500 tabular-nums">{deltaPercent}</span>
            <span className={cn("text-[12px]", isDark ? "text-neutral-500" : "text-neutral-400")}>
              vs yesterday
            </span>
          </div>

          {/* 城市像素进度条列表 */}
          <div className="mt-3.5 space-y-2.5">
            {featuredRows.map((city) => (
              <div
                key={city.id}
                onMouseEnter={() => setHoveredCity(city.id)}
                onMouseLeave={() => setHoveredCity(null)}
                onClick={() => spawnOrder(city)}
                title={`点击模拟 ${city.name} 新订单`}
                className="group flex cursor-pointer items-center justify-between gap-3 text-[12px]"
              >
                <span
                  className={cn(
                    "w-[64px] shrink-0 truncate transition-colors",
                    isDark
                      ? "text-neutral-400 group-hover:text-neutral-100"
                      : "text-neutral-500 group-hover:text-neutral-900",
                  )}
                >
                  {city.name}
                </span>
                <CityPixelBar
                  ratio={city.ratio}
                  color={city.color}
                  isDark={isDark}
                  mono={isMono}
                  highlighted={hoveredCity === city.id}
                />
                <span
                  className={cn(
                    "w-7 shrink-0 text-right font-medium tabular-nums",
                    isDark ? "text-neutral-200" : "text-neutral-800",
                  )}
                >
                  {city.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 右侧参数控制面板（还原 Bencho 参数抽屉） */}
        <div className="flex w-full min-w-0 flex-1 flex-col justify-between gap-3 py-1">
          <div className="space-y-2">
            <div className="flex items-center justify-between pb-1">
              <span
                className={cn(
                  "text-[13px] font-semibold tracking-[-0.01em]",
                  isDark ? "text-neutral-100" : "text-neutral-900",
                )}
              >
                Orders globe
              </span>
              <span className={cn("text-[11px]", isDark ? "text-neutral-500" : "text-neutral-400")}>
                拖拽可旋转
              </span>
            </div>

            {/* Fill 切换 */}
            <div
              className={cn(
                "flex h-9 items-center justify-between rounded-lg border px-3 text-[12px]",
                isDark
                  ? "border-white/[0.08] bg-[#161618] text-neutral-300"
                  : "border-black/[0.08] bg-[#f1f1f3] text-neutral-600",
              )}
            >
              <span className="font-medium">Fill</span>
              <button
                type="button"
                onClick={() => setFill((f) => (f === "dark" ? "light" : "dark"))}
                className={cn(
                  "cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors",
                  isDark
                    ? "bg-white/[0.08] text-neutral-100 hover:bg-white/[0.14]"
                    : "bg-black/[0.06] text-neutral-900 hover:bg-black/[0.11]",
                )}
              >
                {fill === "dark" ? "Dark" : "Light"}
              </button>
            </div>

            {/* Colour 切换 */}
            <div
              className={cn(
                "flex h-9 items-center justify-between rounded-lg border px-3 text-[12px]",
                isDark
                  ? "border-white/[0.08] bg-[#161618] text-neutral-300"
                  : "border-black/[0.08] bg-[#f1f1f3] text-neutral-600",
              )}
            >
              <span className="font-medium">Colour</span>
              <button
                type="button"
                onClick={() => setColour((c) => (c === "colour" ? "mono" : "colour"))}
                className={cn(
                  "cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors",
                  isDark
                    ? "bg-white/[0.08] text-neutral-100 hover:bg-white/[0.14]"
                    : "bg-black/[0.06] text-neutral-900 hover:bg-black/[0.11]",
                )}
              >
                {colour === "colour" ? "Colour" : "Mono"}
              </button>
            </div>

            <BenchoSlider label="Rate" value={rate} min={0} max={100} isDark={isDark} onChange={setRate} />
            <BenchoSlider label="Speed" value={speed} min={0} max={100} isDark={isDark} onChange={setSpeed} />
            <BenchoSlider
              label="Volume"
              value={volume}
              min={0}
              max={100}
              suffix="%"
              isDark={isDark}
              onChange={setVolume}
            />
          </div>

          {/* 底部控制行：暂停/播放 + 重置 + 触发一笔测试订单 */}
          <div className="flex items-center gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "暂停实时订单" : "继续实时订单"}
              className={cn(
                "inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border text-[12px] font-medium transition-colors",
                isDark
                  ? "border-white/[0.08] bg-[#1d1d20] text-neutral-200 hover:bg-white/[0.08]"
                  : "border-black/[0.08] bg-white text-neutral-800 hover:bg-neutral-100",
              )}
            >
              {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
              {playing ? "Pause" : "Play"}
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="重置统计与视角"
              title="重置统计与视角"
              className={cn(
                "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-colors",
                isDark
                  ? "border-white/[0.08] bg-[#1d1d20] text-neutral-400 hover:text-neutral-100"
                  : "border-black/[0.08] bg-white text-neutral-500 hover:text-neutral-900",
              )}
            >
              <RotateCcw className="size-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
