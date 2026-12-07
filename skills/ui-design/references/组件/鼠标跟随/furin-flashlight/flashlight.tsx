import { useEffect, useRef, type ReactNode } from "react";

export interface FurinFlashlightProps {
  /** 光束半径（px），默认 130 */
  radius?: number;
  /** 手电筒暖光颜色，默认 #FFE2A8 */
  color?: string;
  /** 环境暗度保留可见度（0..0.3），默认 0.05 */
  ambient?: number;
  /** 光晕叠加强度（0..2），默认 1 */
  glow?: number;
  /** 是否开启真实灯泡微闪烁，默认 true */
  flicker?: boolean;
  /** 悬停时是否隐藏系统光标，默认 false */
  hideCursor?: boolean;
  /** 未悬停时是否自动缓慢巡游，默认 true */
  autoplay?: boolean;
  /** 重启开光弹簧动画的计数键 */
  restartKey?: number;
  /** 容器类名 */
  className?: string;
  /** 隐藏内容（同时渲染于暗层与探照揭示层） */
  children: ReactNode;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) return [255, 226, 168];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function FurinFlashlight({
  radius = 130,
  color = "#FFE2A8",
  ambient = 0.05,
  glow = 1,
  flicker = true,
  hideCursor = false,
  autoplay = true,
  restartKey = 0,
  className = "",
  children,
}: FurinFlashlightProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const revealLayerRef = useRef<HTMLDivElement | null>(null);
  const glowLayerRef = useRef<HTMLDivElement | null>(null);
  const warmDotLayerRef = useRef<HTMLDivElement | null>(null);

  const cfgRef = useRef({ radius, color, glow, flicker, autoplay });
  cfgRef.current = { radius, color, glow, flicker, autoplay };

  const stateRef = useRef({
    hovered: false,
    targetX: 0,
    targetY: 0,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    curR: 0,
    vr: 0,
    autoPhase: 0.35,
    initialized: false,
  });

  // Restart 时将光圈清零，重新播放弹簧张开动画
  useEffect(() => {
    const s = stateRef.current;
    s.curR = 0;
    s.vr = 0;
    s.autoPhase = 0.35;
  }, [restartKey]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = reducedQuery.matches;
    const onReducedChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
    };
    reducedQuery.addEventListener("change", onReducedChange);

    const rectInit = el.getBoundingClientRect();
    const s = stateRef.current;
    if (!s.initialized) {
      s.x = rectInit.width * 0.5;
      s.y = rectInit.height * 0.5;
      s.targetX = s.x;
      s.targetY = s.y;
      s.initialized = true;
    }

    const handlePointerEnter = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      s.hovered = true;
      s.targetX = px;
      s.targetY = py;
      // 若之前光束是熄灭的，直接将光源中心放到入场点并触发弹簧开光
      if (s.curR < 8) {
        s.x = px;
        s.y = py;
        s.vx = 0;
        s.vy = 0;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      s.hovered = true;
      s.targetX = e.clientX - rect.left;
      s.targetY = e.clientY - rect.top;
    };

    const handlePointerLeave = () => {
      s.hovered = false;
    };

    el.addEventListener("pointerenter", handlePointerEnter);
    el.addEventListener("pointermove", handlePointerMove);
    el.addEventListener("pointerleave", handlePointerLeave);

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - lastTime) / 1000);
      lastTime = now;

      const { radius: cfgR, color: cfgColor, glow: cfgGlow, flicker: cfgFlicker, autoplay: cfgAuto } = cfgRef.current;
      const w = el.clientWidth || 560;
      const h = el.clientHeight || 340;

      const isLit = s.hovered || (cfgAuto && !reducedMotion);

      if (!s.hovered && cfgAuto && !reducedMotion) {
        s.autoPhase += dt * 0.48;
        // 缓慢优雅的 8 字/利萨如巡游，依次扫过标题与四角档案
        s.targetX = w * (0.5 + 0.34 * Math.sin(s.autoPhase));
        s.targetY = h * (0.5 + 0.28 * Math.sin(s.autoPhase * 1.62 + 0.6));
      }

      // 位置二阶弹簧（跟手而柔和）
      if (reducedMotion) {
        s.x = s.targetX;
        s.y = s.targetY;
      } else {
        const posStiff = s.hovered ? 240 : 48;
        const posDamp = s.hovered ? 26 : 12;
        const ax = (s.targetX - s.x) * posStiff - s.vx * posDamp;
        const ay = (s.targetY - s.y) * posStiff - s.vy * posDamp;
        s.vx += ax * dt;
        s.vy += ay * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
      }

      // 光圈半径弹簧（开灯时有微妙弹性过冲，关灯时迅速柔和收光）
      const targetR = isLit ? cfgR : 0;
      if (reducedMotion) {
        s.curR = targetR;
      } else {
        const rStiff = isLit ? 150 : 210;
        const rDamp = isLit ? 15.5 : 26;
        const ar = (targetR - s.curR) * rStiff - s.vr * rDamp;
        s.vr += ar * dt;
        s.curR = Math.max(0, s.curR + s.vr * dt);
      }

      // 真实灯泡微闪（多频微幅正弦 + 极克制的偶发颤动）
      let flick = 1;
      if (cfgFlicker && !reducedMotion && s.curR > 2) {
        const t = now * 0.001;
        const wave =
          Math.sin(t * 17.3) * 0.014 +
          Math.sin(t * 43.1) * 0.009 +
          Math.sin(t * 5.7) * 0.018;
        const dip = Math.sin(t * 2.9) > 0.96 ? -0.045 : 0;
        flick = Math.max(0.88, Math.min(1.04, 1 + wave + dip));
      }

      const [r, g, b] = hexToRgb(cfgColor);
      const effR = s.curR * (0.985 + (flick - 1) * 0.35);

      const revealEl = revealLayerRef.current;
      const glowEl = glowLayerRef.current;
      const warmDotEl = warmDotLayerRef.current;

      if (effR < 0.8) {
        if (revealEl) {
          revealEl.style.maskImage = "none";
          revealEl.style.webkitMaskImage = "none";
          revealEl.style.opacity = "0";
        }
        if (glowEl) glowEl.style.opacity = "0";
        if (warmDotEl) warmDotEl.style.opacity = "0";
      } else {
        // 柔边高阶衰减遮罩，还原手电筒真实光锥边界
        const mask = `radial-gradient(circle ${effR.toFixed(1)}px at ${s.x.toFixed(1)}px ${s.y.toFixed(1)}px, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 26%, rgba(0,0,0,0.52) 56%, rgba(0,0,0,0.14) 80%, rgba(0,0,0,0) 100%)`;
        if (revealEl) {
          revealEl.style.opacity = String(Math.min(1, flick));
          revealEl.style.maskImage = mask;
          revealEl.style.webkitMaskImage = mask;
        }

        // 双层暖光光晕：中心暖核 + 外围宽柔光晕
        if (glowEl) {
          const gIntensity = Math.max(0, Math.min(2, cfgGlow)) * flick;
          const coreAlpha = Math.min(0.42, 0.24 * gIntensity);
          const midAlpha = Math.min(0.26, 0.13 * gIntensity);
          const outerAlpha = Math.min(0.12, 0.045 * gIntensity);
          glowEl.style.opacity = gIntensity > 0.01 ? "1" : "0";
          glowEl.style.background = `radial-gradient(circle ${(effR * 1.18).toFixed(1)}px at ${s.x.toFixed(1)}px ${s.y.toFixed(1)}px, rgba(${r},${g},${b},${coreAlpha.toFixed(3)}) 0%, rgba(${r},${g},${b},${midAlpha.toFixed(3)}) 34%, rgba(${r},${g},${b},${outerAlpha.toFixed(3)}) 66%, rgba(${r},${g},${b},0) 100%)`;
        }

        // 光圈内被暖光照亮的点阵高光
        if (warmDotEl) {
          const dotMask = `radial-gradient(circle ${(effR * 1.05).toFixed(1)}px at ${s.x.toFixed(1)}px ${s.y.toFixed(1)}px, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.45) 55%, rgba(0,0,0,0) 100%)`;
          warmDotEl.style.opacity = String(Math.min(1, 0.72 * Math.max(0.35, cfgGlow) * flick));
          warmDotEl.style.backgroundImage = `radial-gradient(circle, rgba(${r},${g},${b},0.65) 1px, transparent 1px)`;
          warmDotEl.style.maskImage = dotMask;
          warmDotEl.style.webkitMaskImage = dotMask;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      reducedQuery.removeEventListener("change", onReducedChange);
      el.removeEventListener("pointerenter", handlePointerEnter);
      el.removeEventListener("pointermove", handlePointerMove);
      el.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#060608] select-none ${hideCursor ? "cursor-none" : "cursor-crosshair"} ${className}`}
    >
      {/* 暗底常规点阵（极暗环境底纹） */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(255,255,255,0.16) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
          opacity: Math.max(0.14, ambient * 3),
        }}
      />

      {/* 光圈内的暖色点阵高光层 */}
      <div
        ref={warmDotLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundSize: "18px 18px",
          opacity: 0,
        }}
      />

      {/* 层 A：环境暗影层（常态保留幽微剪影） */}
      <div
        className="relative z-10 h-full w-full"
        style={{ opacity: Math.max(0, Math.min(0.35, ambient)) }}
      >
        {children}
      </div>

      {/* 层 B：探照高亮揭示层（由柔边径向 mask 驱动） */}
      <div
        ref={revealLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        style={{ opacity: 0 }}
      >
        {children}
      </div>

      {/* 层 C：暖光手电筒光晕叠加层 */}
      <div
        ref={glowLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 mix-blend-screen"
        style={{ opacity: 0 }}
      />
    </div>
  );
}
