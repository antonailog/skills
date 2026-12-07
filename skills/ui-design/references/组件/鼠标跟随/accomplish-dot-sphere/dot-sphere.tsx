import { useEffect, useRef } from "react";

export interface AccomplishDotSphereProps {
  /** 球面斐波那契点阵数量，默认 3300 */
  dotCount?: number;
  /** 光标排斥场半径（px），默认 96 */
  repelRadius?: number;
  /** 光标排斥推力强度（px），默认 38 */
  repelStrength?: number;
  /** 是否显示薄荷绿经纬线球，默认 true */
  showMeridians?: boolean;
  /** 外部容器类名 */
  className?: string;
}

interface SpherePoint {
  /** 单位球初始 3D 坐标 */
  bx: number;
  by: number;
  bz: number;
  /** 当前 2D 排斥位移（带弹簧阻尼） */
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  /** 轻微的个体尺寸差异 */
  sizeBias: number;
  /** 轻微的色相倾向（少量点偏青灰） */
  mintTint: number;
}

function buildFibonacciSphere(count: number): SpherePoint[] {
  const pts: SpherePoint[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const baseY = 1 - (i / (count - 1)) * 2;
    const h = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    const frac = h - Math.floor(h);
    const h2 = Math.sin(i * 93.989 + 67.345) * 24634.6345;
    const frac2 = h2 - Math.floor(h2);
    const h3 = Math.sin(i * 45.164 + 19.832) * 19473.2193;
    const frac3 = h3 - Math.floor(h3);

    // 极轻微的有机微扰，避免强排斥时出现规则网格摩尔纹，更贴合原站自然颗粒感
    const y = Math.max(-1, Math.min(1, baseY + (frac3 - 0.5) * 0.018));
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i + (frac - 0.5) * 0.032;
    const bx = Math.cos(theta) * r;
    const bz = Math.sin(theta) * r;
    pts.push({
      bx,
      by: y,
      bz,
      ox: 0,
      oy: 0,
      vx: 0,
      vy: 0,
      sizeBias: 0.68 + frac * 0.52,
      mintTint: frac2 > 0.84 ? 1 : 0,
    });
  }
  return pts;
}

/** 将单位球上的点绕 Y 轴与 X 轴旋转 */
function rotatePoint(
  x: number,
  y: number,
  z: number,
  rotY: number,
  rotX: number,
  rotZ: number,
): [number, number, number] {
  // 先绕 Y 轴（自转）
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const x1 = x * cosY + z * sinY;
  const z1 = -x * sinY + z * cosY;

  // 再绕 X 轴（俯仰）
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const y2 = y * cosX - z1 * sinX;
  const z2 = y * sinX + z1 * cosX;

  // 最后绕 Z 轴（倾角）
  const cosZ = Math.cos(rotZ);
  const sinZ = Math.sin(rotZ);
  const x3 = x1 * cosZ - y2 * sinZ;
  const y3 = x1 * sinZ + y2 * cosZ;

  return [x3, y3, z2];
}

export function AccomplishDotSphere({
  dotCount = 3300,
  repelRadius = 96,
  repelStrength = 38,
  showMeridians = true,
  className = "",
}: AccomplishDotSphereProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({ repelRadius, repelStrength, showMeridians });
  propsRef.current = { repelRadius, repelStrength, showMeridians };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    const points = buildFibonacciSphere(dotCount);
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = reducedQuery.matches;

    const onReducedChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
    };
    reducedQuery.addEventListener("change", onReducedChange);

    let width = parent.clientWidth || 560;
    let height = parent.clientHeight || 380;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = parent.clientWidth || 560;
      height = parent.clientHeight || 380;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(parent);

    // 仅监听容器自身 pointer 事件，不挂 window
    const pointer = {
      active: false,
      x: width * 0.5,
      y: height * 0.5,
      nx: 0, // -1..1
      ny: 0, // -1..1
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = parent.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      pointer.active = true;
      pointer.x = x;
      pointer.y = y;
      pointer.nx = Math.max(-1, Math.min(1, (x / Math.max(1, rect.width)) * 2 - 1));
      pointer.ny = Math.max(-1, Math.min(1, (y / Math.max(1, rect.height)) * 2 - 1));
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.nx = 0;
      pointer.ny = 0;
    };

    parent.addEventListener("pointermove", handlePointerMove);
    parent.addEventListener("pointerleave", handlePointerLeave);

    // 经纬线球参数（12 条大圆经线 + 3 条稀疏纬线，营造 accomplish.ai 的顶部极点汇聚弧线）
    const meridianCount = 12;
    const meridianSteps = 72;
    const latAngles = [-0.45, 0.05, 0.55];

    let rafId = 0;
    let lastTime = performance.now();
    let spinAngle = 0.45;
    let smoothTiltX = 0;
    let smoothTiltY = 0;
    let smoothShiftX = 0;
    let smoothShiftY = 0;
    let cursorPresence = 0;

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const { repelRadius: rRad, repelStrength: rStr, showMeridians: drawLines } = propsRef.current;

      if (!reducedMotion) {
        spinAngle += dt * 0.085;
      }

      // 视差倾斜平滑追踪
      const targetTiltY = pointer.active && !reducedMotion ? pointer.nx * 0.24 : 0;
      const targetTiltX = pointer.active && !reducedMotion ? -pointer.ny * 0.2 : 0;
      const targetShiftX = pointer.active && !reducedMotion ? pointer.nx * 14 : 0;
      const targetShiftY = pointer.active && !reducedMotion ? pointer.ny * 10 : 0;
      const ease = 1 - Math.exp(-dt * 5.5);
      smoothTiltX += (targetTiltX - smoothTiltX) * ease;
      smoothTiltY += (targetTiltY - smoothTiltY) * ease;
      smoothShiftX += (targetShiftX - smoothShiftX) * ease;
      smoothShiftY += (targetShiftY - smoothShiftY) * ease;
      cursorPresence += ((pointer.active && !reducedMotion ? 1 : 0) - cursorPresence) * (1 - Math.exp(-dt * 7));

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // 点阵球球心：参考 accomplish.ai 首页左中偏下构图，顶部留出透气白边、上方和右侧完整露出弧线
      const dotRadius = Math.min(width * 0.39, height * 0.56);
      const dotCx = width * 0.28 + smoothShiftX * 0.6;
      const dotCy = height * 0.64 + smoothShiftY * 0.6;

      // 极淡的薄荷球体内部环境光晕，贴合原站浅米白画布上的微绿球影
      const ambientGrad = ctx.createRadialGradient(
        dotCx,
        dotCy,
        dotRadius * 0.1,
        dotCx,
        dotCy,
        dotRadius * 1.08,
      );
      ambientGrad.addColorStop(0, "rgba(182, 240, 206, 0.11)");
      ambientGrad.addColorStop(0.75, "rgba(182, 240, 206, 0.06)");
      ambientGrad.addColorStop(1, "rgba(182, 240, 206, 0)");
      ctx.fillStyle = ambientGrad;
      ctx.beginPath();
      ctx.arc(dotCx, dotCy, dotRadius * 1.08, 0, Math.PI * 2);
      ctx.fill();

      // 1. 薄荷绿经纬线球（比点阵球大一圈，北极点落在画布顶部偏中处放射垂落，与点阵球形成视差层差）
      if (drawLines) {
        const wireRadius = dotRadius * 1.48;
        const wireCx = width * 0.32 + smoothShiftX * 1.25;
        const wireCy = height * 0.74 + smoothShiftY * 1.25;
        const wireRotY = spinAngle * 0.65 + smoothTiltY * 1.35;
        const wireRotX = 0.54 + smoothTiltX * 1.15;
        const wireRotZ = -0.26;
        const fov = wireRadius * 3.8;

        ctx.lineWidth = 0.9;

        // 经线（从顶部极点汇聚散开）
        for (let m = 0; m < meridianCount; m++) {
          const lon = (m / meridianCount) * Math.PI * 2;
          const cosLon = Math.cos(lon);
          const sinLon = Math.sin(lon);

          ctx.beginPath();
          let started = false;
          let avgZ = 0;

          for (let s = 0; s <= meridianSteps; s++) {
            const lat = -Math.PI / 2 + (s / meridianSteps) * Math.PI;
            const cosLat = Math.cos(lat);
            const sinLat = Math.sin(lat);

            const ux = cosLat * cosLon;
            const uy = sinLat;
            const uz = cosLat * sinLon;

            const [rx, ry, rz] = rotatePoint(ux, uy, uz, wireRotY, wireRotX, wireRotZ);
            avgZ += rz;
            const scale = fov / (fov - rz * wireRadius * 0.55);
            const sx = wireCx + rx * wireRadius * scale;
            const sy = wireCy - ry * wireRadius * scale;

            if (!started) {
              ctx.moveTo(sx, sy);
              started = true;
            } else {
              ctx.lineTo(sx, sy);
            }
          }
          const depthFactor = Math.max(0, Math.min(1, avgZ / (meridianSteps + 1) + 0.5));
          const alpha = 0.14 + depthFactor * 0.22;
          ctx.strokeStyle = `rgba(92, 206, 146, ${alpha.toFixed(3)})`;
          ctx.stroke();
        }

        // 稀疏纬线环
        for (const lat of latAngles) {
          const cosLat = Math.cos(lat);
          const sinLat = Math.sin(lat);
          ctx.beginPath();
          for (let s = 0; s <= meridianSteps; s++) {
            const lon = (s / meridianSteps) * Math.PI * 2;
            const ux = cosLat * Math.cos(lon);
            const uy = sinLat;
            const uz = cosLat * Math.sin(lon);
            const [rx, ry, rz] = rotatePoint(ux, uy, uz, wireRotY, wireRotX, wireRotZ);
            const scale = fov / (fov - rz * wireRadius * 0.55);
            const sx = wireCx + rx * wireRadius * scale;
            const sy = wireCy - ry * wireRadius * scale;
            if (s === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.strokeStyle = "rgba(92, 206, 146, 0.17)";
          ctx.stroke();
        }
      }

      // 2. 斐波那契 3D 点阵球 + 光标圆形排斥场 (dotRepel)
      const dotRotY = spinAngle + smoothTiltY;
      const dotRotX = 0.16 + smoothTiltX;
      const dotRotZ = -0.14;
      const dotFov = dotRadius * 4.2;

      const repelR2 = rRad * rRad;
      const springK = 115;
      const damping = Math.exp(-dt * 11);

      for (let i = 0; i < points.length; i++) {
        const pt = points[i];
        const [rx, ry, rz] = rotatePoint(pt.bx, pt.by, pt.bz, dotRotY, dotRotX, dotRotZ);
        const persp = dotFov / (dotFov - rz * dotRadius * 0.5);
        const baseX = dotCx + rx * dotRadius * persp;
        const baseY = dotCy - ry * dotRadius * persp;

        // 计算光标排斥目标位移
        let targetOx = 0;
        let targetOy = 0;
        let repelRatio = 0;

        if (cursorPresence > 0.005) {
          const dx = baseX - pointer.x;
          const dy = baseY - pointer.y;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < repelR2 && dist2 > 0.001) {
            const dist = Math.sqrt(dist2);
            const norm = 1 - dist / rRad;
            // 平滑余弦衰减：中心排空干净，边缘柔和聚拢
            const falloff = norm * norm * (3 - 2 * norm);
            const push = falloff * rStr * cursorPresence;
            targetOx = (dx / dist) * push;
            targetOy = (dy / dist) * push;
            repelRatio = falloff * cursorPresence;
          }
        }

        // 二阶弹簧更新偏移
        if (!reducedMotion) {
          const ax = (targetOx - pt.ox) * springK;
          const ay = (targetOy - pt.oy) * springK;
          pt.vx = (pt.vx + ax * dt) * damping;
          pt.vy = (pt.vy + ay * dt) * damping;
          pt.ox += pt.vx * dt;
          pt.oy += pt.vy * dt;
        } else {
          pt.ox = 0;
          pt.oy = 0;
        }

        const px = baseX + pt.ox;
        const py = baseY + pt.oy;

        // 视口裁剪
        if (px < -4 || px > width + 4 || py < -4 || py > height + 4) continue;

        // 深度决定透明度与点半径（球体正面清晰、背面通透、切线边缘自然加密成轮廓）
        const depth = (rz + 1) * 0.5; // 0..1
        const alpha = 0.14 + depth * 0.52 + repelRatio * 0.18;
        const size = (0.62 + depth * 0.62) * pt.sizeBias;

        if (repelRatio > 0.12 || pt.mintTint) {
          ctx.fillStyle = `rgba(68, 134, 102, ${Math.min(0.85, alpha).toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(54, 62, 68, ${Math.min(0.78, alpha).toFixed(3)})`;
        }

        ctx.beginPath();
        ctx.arc(px, py, size, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    // 无论是否 reducedMotion 都至少绘制一帧
    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      reducedQuery.removeEventListener("change", onReducedChange);
      parent.removeEventListener("pointermove", handlePointerMove);
      parent.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [dotCount]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
