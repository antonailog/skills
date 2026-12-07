// 自建仿制：参考 https://uibrik.com/components/siri-orb，不是原作代码
// 纯自写 WebGL 片段着色器（含 Canvas 2D 降级），渲染上半球墨黑、下半球玻璃折射、
// 中部 6 色扭转光谱螺旋光丝与球缘彩虹色散效果。

import { useEffect, useRef } from "react";

export type SiriOrbMode = "idle" | "listening" | "thinking" | "speaking";

export interface SiriOrbProps {
  size?: number;
  mode?: SiriOrbMode;
  colors?: readonly [string, string, string, string, string, string];
  speed?: number;
  twist?: number;
  dispersion?: number;
  glassOpacity?: number;
  className?: string;
}

const DEFAULT_COLORS: readonly [string, string, string, string, string, string] = [
  "#ff2a1f",
  "#ff8020",
  "#fff8eb",
  "#40e6cc",
  "#3373ff",
  "#9e61ff",
];

function hexToRgb01(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0");
  const num = parseInt(full, 16);
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;
varying vec2 v_uv;

uniform float u_time;
uniform float u_energy;
uniform float u_twist;
uniform float u_dispersion;
uniform float u_glassOpacity;
uniform float u_converge;
uniform vec3 u_c0;
uniform vec3 u_c1;
uniform vec3 u_c2;
uniform vec3 u_c3;
uniform vec3 u_c4;
uniform vec3 u_c5;

vec3 palette6(float t) {
  float x = fract(t) * 6.0;
  float i = floor(x);
  float f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  if (i < 1.0) return mix(u_c0, u_c1, f);
  if (i < 2.0) return mix(u_c1, u_c2, f);
  if (i < 3.0) return mix(u_c2, u_c3, f);
  if (i < 4.0) return mix(u_c3, u_c4, f);
  if (i < 5.0) return mix(u_c4, u_c5, f);
  return mix(u_c5, u_c0, f);
}

void main() {
  vec2 p = v_uv * 2.0 - 1.0;
  float r = length(p);

  // 抗锯齿圆形遮罩
  float sphereMask = 1.0 - smoothstep(0.965, 1.0, r);
  if (sphereMask <= 0.001) {
    gl_FragColor = vec4(0.0);
    return;
  }

  float z = sqrt(max(0.0, 1.0 - r * r));
  float fresnel = pow(1.0 - z, 2.35);

  // 球面透镜折射：靠近赤道左右边缘有放大拉伸感
  float lensFactor = 1.0 - 0.30 * z;
  vec2 rp = p * (0.84 + 0.36 * lensFactor);

  // 上半球深邃墨黑、下半球通透冷灰玻璃基底
  float topMask = smoothstep(-0.04, 0.26, p.y);
  vec3 topColor = vec3(0.012, 0.012, 0.016);
  vec3 glassBase = mix(vec3(0.24, 0.28, 0.34), vec3(0.19, 0.23, 0.29), smoothstep(-0.95, 0.08, p.y));
  vec3 baseCol = mix(glassBase, topColor, topMask);
  float baseAlpha = mix(u_glassOpacity, 0.985, topMask);

  // 赤道优雅平滑 S 形光丝：上青白 / 中暖橙 / 下粉红层次重叠
  float t = u_time;
  float ampBase = (0.022 + 0.048 * u_energy) * (1.0 - 0.35 * u_converge);
  float freq = 1.05 + u_twist * 0.55;

  // 球缘处微微汇聚或发散
  float edgeSpread = pow(abs(p.x), 2.2);
  float thickness = (0.056 + 0.032 * u_energy) * (1.0 - 0.2 * u_converge);

  // 中心平滑扭转主曲线
  float spine = sin(rp.x * freq * 2.1 - t * 1.45) * ampBase
              + cos(rp.x * freq * 1.3 + t * 0.95) * (ampBase * 0.55);
  // 中央微膨、左右收束到赤道
  float centerBelly = 1.0 - 0.58 * edgeSpread;
  float yMid = spine;
  float yTop = spine + (0.068 + 0.028 * u_energy) * centerBelly + sin(rp.x * 2.4 + t * 1.1) * 0.014;
  float yBot = spine - (0.064 + 0.028 * u_energy) * centerBelly - cos(rp.x * 2.1 - t * 1.05) * 0.014;

  float dMid = abs(p.y - yMid);
  float dTop = abs(p.y - yTop);
  float dBot = abs(p.y - yBot);

  // 思考态向中心收缩
  float radialFocus = mix(1.0, exp(-r * r * 0.9), u_converge);

  float bMid = exp(-pow(dMid / (thickness * (0.72 + 0.28 * centerBelly)), 2.0));
  float bTop = exp(-pow(dTop / (thickness * (0.86 + 0.35 * centerBelly)), 2.0));
  float bBot = exp(-pow(dBot / (thickness * (0.88 + 0.35 * centerBelly)), 2.0));

  vec3 cWarm = mix(u_c1, u_c2, 0.38 + 0.32 * sin(rp.x * 1.8 - t * 0.9));
  vec3 cCool = mix(u_c2, u_c3, 0.45 + 0.35 * cos(rp.x * 1.6 + t * 1.1));
  vec3 cRose = mix(u_c0, u_c5, 0.36 + 0.36 * sin(rp.x * 1.9 - t * 0.85 + 1.1));

  vec3 ribbonCol = vec3(0.0);
  ribbonCol += cWarm * bMid * 1.15;
  ribbonCol += cCool * bTop * 0.92;
  ribbonCol += cRose * bBot * 0.92;
  // 细锐暖白核心高光
  float coreLine = exp(-pow(dMid / (thickness * 0.28), 2.0));
  ribbonCol += vec3(1.0, 0.97, 0.91) * coreLine * (0.58 + 0.3 * u_energy);
  ribbonCol *= radialFocus;

  // 左右赤道边缘强烈的棱镜彩虹色散弧（上紫红、中耀白、下电蓝/青绿）
  float equatorBand = exp(-pow((p.y - yMid * 0.4) / (0.34 + 0.1 * u_energy), 2.0));
  float rimZone = smoothstep(0.68, 0.975, r) * equatorBand;
  float dispShift = 0.052 * u_dispersion;

  float dispPurple = exp(-pow((p.y - (yMid + dispShift * 1.55)) / 0.19, 2.0));
  float dispBlue = exp(-pow((p.y - (yMid - dispShift * 1.15)) / 0.18, 2.0));
  float dispCyan = exp(-pow((p.y - (yMid - dispShift * 1.85)) / 0.22, 2.0));
  float dispWhite = smoothstep(0.84, 0.975, r) * exp(-pow((p.y - yMid) / 0.11, 2.0));

  vec3 prismCol = vec3(0.0);
  prismCol += mix(u_c5, u_c0, 0.32) * dispPurple * 1.15;
  prismCol += u_c4 * dispBlue * 1.1;
  prismCol += u_c3 * dispCyan * 0.88;
  prismCol += vec3(1.0, 0.99, 0.98) * dispWhite * 1.35;

  vec3 dispersionGlow = prismCol * rimZone * (0.55 + 0.35 * u_dispersion * 0.48 + 0.35 * u_energy);

  // 球体顶部和底部的玻璃镜面边缘光（Shine & Edge）
  float bottomRim = smoothstep(0.76, 0.985, r) * smoothstep(0.15, -0.75, p.y);
  float topArc = smoothstep(0.86, 0.975, r) * smoothstep(0.15, 0.95, p.y) * 0.35;
  float outerGlassRing = smoothstep(0.915, 0.985, r) * (0.42 + 0.35 * smoothstep(0.2, -0.8, p.y));

  vec3 glassHighlight = vec3(0.84, 0.88, 0.94) * (bottomRim * 0.62 + outerGlassRing * 0.58 + topArc * 0.45);
  // 下半球柔和内部折射泛光
  float lowerGlow = smoothstep(0.05, -0.85, p.y) * (1.0 - r * 0.65) * 0.14;
  vec3 tintRefract = mix(u_c3, u_c4, 0.5) * lowerGlow * (0.4 + u_energy * 0.6);

  // 合成颜色与透明度
  vec3 finalRgb = baseCol + ribbonCol + dispersionGlow + glassHighlight + tintRefract;

  // 柔和色调映射防止过曝发白失去色彩层次
  finalRgb = finalRgb / (1.0 + finalRgb * 0.28);
  // 边缘极细玻璃暗描边收敛轮廓
  float edgeCrisp = smoothstep(0.955, 0.995, r);
  finalRgb = mix(finalRgb, finalRgb * 0.72 + vec3(0.25, 0.28, 0.34), edgeCrisp * 0.35);

  float glowAlpha = clamp(length(ribbonCol + dispersionGlow) * 0.85, 0.0, 1.0);
  float rimAlpha = clamp(fresnel * 0.65 + outerGlassRing * 0.75, 0.0, 1.0);
  float outAlpha = clamp(max(baseAlpha, max(glowAlpha, rimAlpha)), 0.0, 1.0) * sphereMask;

  gl_FragColor = vec4(finalRgb * outAlpha, outAlpha);
}
`;

export function SiriOrbCanvas({
  size = 220,
  mode = "idle",
  colors = DEFAULT_COLORS,
  speed = 1.5,
  twist = 1.0,
  dispersion = 3.0,
  glassOpacity = 0.4,
  className,
}: SiriOrbProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({
    mode,
    colors,
    speed,
    twist,
    dispersion,
    glassOpacity,
  });
  propsRef.current = {
    mode,
    colors,
    speed,
    twist,
    dispersion,
    glassOpacity,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
    });

    // 若浏览器禁用 WebGL，则降级到 Canvas 2D 绘制近似玻璃螺旋球
    if (!gl) {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      let raf = 0;
      const start = performance.now();
      const draw2d = (now: number) => {
        const t = ((now - start) / 1000) * propsRef.current.speed;
        const w = canvas.width;
        const h = canvas.height;
        const cx = w / 2;
        const cy = h / 2;
        const r = w * 0.48;
        ctx.clearRect(0, 0, w, h);
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.clip();
        const bg = ctx.createLinearGradient(0, cy - r, 0, cy + r);
        bg.addColorStop(0, "rgba(6,6,10,0.98)");
        bg.addColorStop(0.5, "rgba(10,12,18,0.92)");
        bg.addColorStop(0.55, `rgba(60,72,88,${propsRef.current.glassOpacity})`);
        bg.addColorStop(1, "rgba(120,136,154,0.55)");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        const grad = ctx.createLinearGradient(cx - r, cy, cx + r, cy);
        propsRef.current.colors.forEach((c, idx) =>
          grad.addColorStop(idx / (propsRef.current.colors.length - 1), c),
        );
        ctx.strokeStyle = grad;
        ctx.lineWidth = r * 0.16;
        ctx.filter = "blur(8px)";
        ctx.beginPath();
        for (let x = -r; x <= r; x += 6) {
          const y = Math.sin((x / r) * 3.2 - t * 1.8) * r * 0.12;
          if (x === -r) ctx.moveTo(cx + x, cy + y);
          else ctx.lineTo(cx + x, cy + y);
        }
        ctx.stroke();
        ctx.restore();
        raf = requestAnimationFrame(draw2d);
      };
      raf = requestAnimationFrame(draw2d);
      return () => cancelAnimationFrame(raf);
    }

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const aPos = gl.getAttribLocation(prog, "a_pos");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uEnergy = gl.getUniformLocation(prog, "u_energy");
    const uTwist = gl.getUniformLocation(prog, "u_twist");
    const uDisp = gl.getUniformLocation(prog, "u_dispersion");
    const uGlass = gl.getUniformLocation(prog, "u_glassOpacity");
    const uConverge = gl.getUniformLocation(prog, "u_converge");
    const uCols = [0, 1, 2, 3, 4, 5].map((i) =>
      gl.getUniformLocation(prog, `u_c${i}`),
    );

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(prog);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    let rafId = 0;
    let simTime = 0;
    let smoothEnergy = 0.25;
    let smoothConverge = 0;
    let lastNow = performance.now();

    const frame = (now: number) => {
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;

      const cur = propsRef.current;
      const tWall = now / 1000;

      let targetEnergy = 0.22;
      let speedMult = 0.72;
      let targetConverge = 0;

      if (cur.mode === "listening") {
        targetEnergy = 0.68 + 0.16 * Math.sin(tWall * 3.8);
        speedMult = 1.25;
      } else if (cur.mode === "thinking") {
        targetEnergy = 0.52 + 0.14 * Math.sin(tWall * 5.2);
        speedMult = 1.55;
        targetConverge = 0.65;
      } else if (cur.mode === "speaking") {
        const speech =
          0.55 +
          0.28 * Math.sin(tWall * 6.4) +
          0.17 * Math.sin(tWall * 11.7 + 0.8);
        targetEnergy = Math.max(0.25, Math.min(1.0, speech));
        speedMult = 1.4;
      }

      smoothEnergy += (targetEnergy - smoothEnergy) * Math.min(1, dt * 6);
      smoothConverge += (targetConverge - smoothConverge) * Math.min(1, dt * 5);
      simTime += dt * cur.speed * speedMult;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.uniform1f(uTime, simTime);
      gl.uniform1f(uEnergy, smoothEnergy);
      gl.uniform1f(uTwist, cur.twist);
      gl.uniform1f(uDisp, cur.dispersion * 0.45);
      gl.uniform1f(uGlass, cur.glassOpacity);
      gl.uniform1f(uConverge, smoothConverge);

      for (let i = 0; i < 6; i++) {
        const [r, g, b] = hexToRgb01(cur.colors[i] ?? DEFAULT_COLORS[i]!);
        gl.uniform3f(uCols[i], r, g, b);
      }

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [size]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className={className}
      aria-hidden="true"
    />
  );
}
