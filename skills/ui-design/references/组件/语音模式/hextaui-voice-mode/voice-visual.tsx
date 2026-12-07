// 自建仿制：参考 https://hextaui.com/blocks/voice-mode，不是原作代码
// 多风格实时语音可视化核心：支持 Sky（蓝天流云 WebGL 着色器）、Aura、Ferrofluid、
// Ring、Dither、Halftone、CRT、ASCII 以及 Four dots 共 9 种视觉形态。

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export type VoiceVisualStyle =
  | "sky"
  | "aura"
  | "ferrofluid"
  | "ring"
  | "dither"
  | "halftone"
  | "crt"
  | "ascii"
  | "dots";

export type VoicePhase = "idle" | "listening" | "thinking" | "speaking" | "muted";

export const VOICE_STYLE_OPTIONS: readonly { key: VoiceVisualStyle; label: string }[] = [
  { key: "sky", label: "Sky" },
  { key: "aura", label: "Aura" },
  { key: "ferrofluid", label: "Ferrofluid" },
  { key: "ring", label: "Ring" },
  { key: "dither", label: "Dither" },
  { key: "halftone", label: "Halftone" },
  { key: "crt", label: "CRT" },
  { key: "ascii", label: "ASCII" },
  { key: "dots", label: "Four dots" },
];

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;
varying vec2 v_uv;

uniform float u_time;
uniform float u_level;
uniform float u_mode;    // 0:idle 1:listening 2:thinking 3:speaking 4:muted
uniform float u_style;   // 0:sky 1:aura 2:ferrofluid 3:ring 4:dither 5:halftone 6:crt
uniform float u_dark;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.52;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.04 + vec2(1.3, 0.7);
    a *= 0.5;
  }
  return v;
}

float bayer4(vec2 coord) {
  vec2 c = mod(floor(coord), 4.0);
  int x = int(c.x);
  int y = int(c.y);
  int idx = y * 4 + x;
  if (idx == 0) return 0.0 / 16.0;
  if (idx == 1) return 8.0 / 16.0;
  if (idx == 2) return 2.0 / 16.0;
  if (idx == 3) return 10.0 / 16.0;
  if (idx == 4) return 12.0 / 16.0;
  if (idx == 5) return 4.0 / 16.0;
  if (idx == 6) return 14.0 / 16.0;
  if (idx == 7) return 6.0 / 16.0;
  if (idx == 8) return 3.0 / 16.0;
  if (idx == 9) return 11.0 / 16.0;
  if (idx == 10) return 1.0 / 16.0;
  if (idx == 11) return 9.0 / 16.0;
  if (idx == 12) return 15.0 / 16.0;
  if (idx == 13) return 7.0 / 16.0;
  if (idx == 14) return 13.0 / 16.0;
  return 5.0 / 16.0;
}

void main() {
  vec2 p = v_uv * 2.0 - 1.0;
  float r = length(p);
  float mask = 1.0 - smoothstep(0.96, 1.0, r);
  if (mask <= 0.001) {
    gl_FragColor = vec4(0.0);
    return;
  }

  float z = sqrt(max(0.0, 1.0 - r * r));
  float t = u_time;
  float lvl = u_level;
  float isThink = step(1.5, u_mode) * step(u_mode, 2.5);
  float isMuted = step(3.5, u_mode);

  // 球面坐标 + 思考态轻微漩涡扭曲
  vec2 sp = p / (0.65 + 0.55 * z);
  float angle = atan(sp.y, sp.x);
  float swirlAmt = isThink * (1.35 * exp(-r * 1.15)) + lvl * 0.25;
  float cs = cos(swirlAmt * sin(t * 0.9) + swirlAmt * (1.0 - r));
  float sn = sin(swirlAmt * sin(t * 0.9) + swirlAmt * (1.0 - r));
  vec2 wp = mat2(cs, -sn, sn, cs) * sp;

  vec3 col = vec3(0.0);

  if (u_style < 0.5) {
    // 0: Sky（蓝天流云，高还原 HextaUI 招牌形态）
    float n1 = fbm(wp * 2.1 + vec2(t * 0.26, -t * 0.14));
    float n2 = fbm(wp * 3.8 + vec2(-t * 0.22, t * 0.18) + n1 * 1.15);
    float cloud = smoothstep(0.32, 0.78, n2);

    // 上部明亮白云向底部深湛蓝天空过渡
    float horizon = smoothstep(-0.62, 0.42, p.y + (n1 - 0.5) * (0.48 + lvl * 0.25));
    float swirlEye = isThink * smoothstep(0.68, 0.08, r) * (0.45 + 0.35 * n2);

    vec3 deepBlue = vec3(0.08, 0.27, 0.85);
    vec3 skyBlue = vec3(0.27, 0.52, 0.96);
    vec3 softWhite = vec3(0.985, 0.992, 1.0);

    vec3 skyGrad = mix(deepBlue, skyBlue, smoothstep(-0.95, 0.25, p.y + n1 * 0.25));
    // 云朵高光纹理
    vec3 withClouds = mix(skyGrad, softWhite, clamp(horizon * 0.92 + cloud * 0.48 + swirlEye, 0.0, 1.0));
    // 顶部柔和白雾与边缘微妙天蓝折射
    float topMist = smoothstep(0.05, 0.88, p.y) * 0.72;
    col = mix(withClouds, softWhite, topMist);
    float rim = smoothstep(0.75, 0.99, r);
    col = mix(col, vec3(0.84, 0.89, 0.98), rim * 0.28);
    if (isMuted > 0.5) {
      float gray = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(col, vec3(gray), 0.72);
    }
  } else if (u_style < 1.5) {
    // 1: Aura（流动多色极光球）
    float n1 = fbm(wp * 2.3 + vec2(t * 0.3, t * 0.18));
    float n2 = fbm(wp * 3.1 - vec2(t * 0.25, -t * 0.22) + n1);
    vec3 c1 = vec3(0.24, 0.52, 0.98);
    vec3 c2 = vec3(0.56, 0.30, 0.96);
    vec3 c3 = vec3(0.14, 0.82, 0.76);
    vec3 c4 = vec3(0.98, 0.46, 0.68);
    col = mix(c1, c2, smoothstep(0.2, 0.8, n1));
    col = mix(col, c3, smoothstep(0.35, 0.85, n2) * 0.7);
    col = mix(col, c4, smoothstep(0.55, 0.95, sin(angle + t + n1 * 3.0) * 0.5 + 0.5) * 0.45);
    col += vec3(0.95) * pow(max(0.0, z), 3.0) * (0.28 + lvl * 0.25);
  } else if (u_style < 2.5) {
    // 2: Ferrofluid（铁磁流体金属球）
    float wave = fbm(wp * 3.5 + vec2(t * 0.45, -t * 0.35));
    float spikes = sin(angle * 7.0 + t * 2.4 + wave * 5.0) * (0.06 + lvl * 0.14);
    float nr = r + spikes;
    float sheen = smoothstep(0.35, 0.72, fbm(wp * 4.5 + wave * 2.0 + t * 0.3));
    vec3 darkMetal = u_dark > 0.5 ? vec3(0.12, 0.13, 0.16) : vec3(0.08, 0.09, 0.11);
    vec3 silverHi = u_dark > 0.5 ? vec3(0.86, 0.89, 0.95) : vec3(0.76, 0.80, 0.86);
    float spec = pow(max(0.0, dot(normalize(vec3(wp.x + (wave - 0.5) * 0.8, wp.y + (sheen - 0.5) * 0.8, z)), normalize(vec3(-0.4, 0.65, 0.75)))), 14.0);
    col = mix(darkMetal, silverHi, sheen * 0.42 + smoothstep(0.65, 0.96, nr) * 0.38) + vec3(1.0) * spec * 0.85;
  } else if (u_style < 3.5) {
    // 3: Ring（呼吸声波光环）
    vec3 bg = u_dark > 0.5 ? vec3(0.09, 0.09, 0.11) : vec3(0.97, 0.97, 0.98);
    vec3 fg = u_dark > 0.5 ? vec3(0.94, 0.95, 0.98) : vec3(0.11, 0.12, 0.15);
    float wobble = sin(angle * 4.0 + t * 2.5) * (0.018 + lvl * 0.045)
                 + cos(angle * 7.0 - t * 3.1) * (0.01 + lvl * 0.025);
    float ringR = 0.58 + lvl * 0.09 + wobble;
    float dRing = abs(r - ringR);
    float ring1 = exp(-pow(dRing / (0.045 + lvl * 0.03), 2.0));
    float ring2 = exp(-pow(abs(r - (ringR - 0.16)) / 0.035, 2.0)) * 0.35;
    vec3 accent = mix(fg, vec3(0.24, 0.51, 0.96), 0.35 + 0.35 * sin(angle + t));
    col = mix(bg, accent, clamp(ring1 + ring2, 0.0, 1.0));
  } else if (u_style < 4.5) {
    // 4: Dither（复古有序抖动网点）
    float n = fbm(wp * 2.6 + vec2(t * 0.35, -t * 0.2));
    float lum = clamp(0.28 + z * 0.45 + (n - 0.45) * (0.65 + lvl * 0.45), 0.0, 1.0);
    float threshold = bayer4(gl_FragCoord.xy * 0.32);
    float bit = step(threshold, lum);
    vec3 lo = u_dark > 0.5 ? vec3(0.10, 0.10, 0.12) : vec3(0.96, 0.96, 0.97);
    vec3 hi = u_dark > 0.5 ? vec3(0.94, 0.94, 0.96) : vec3(0.12, 0.12, 0.14);
    col = mix(lo, hi, bit);
  } else if (u_style < 5.5) {
    // 5: Halftone（半调圆点渐变）
    float n = fbm(wp * 2.5 + vec2(t * 0.3, t * 0.18));
    float lum = clamp(0.2 + z * 0.55 + (n - 0.45) * (0.6 + lvl * 0.4), 0.0, 1.0);
    vec2 cell = fract(v_uv * 16.0) - 0.5;
    float dotMask = 1.0 - smoothstep(lum * 0.44 - 0.05, lum * 0.44 + 0.05, length(cell));
    vec3 bg = u_dark > 0.5 ? vec3(0.11, 0.11, 0.13) : vec3(0.96, 0.96, 0.97);
    vec3 ink = u_dark > 0.5 ? vec3(0.92, 0.93, 0.96) : vec3(0.12, 0.13, 0.16);
    col = mix(bg, ink, dotMask);
  } else {
    // 6: CRT（扫描线荧光球）
    float n = fbm(wp * 2.8 + vec2(t * 0.4, -t * 0.25));
    float scan = 0.72 + 0.28 * sin(v_uv.y * 120.0 + t * 5.0);
    float glow = clamp(0.35 + (n - 0.35) * (0.9 + lvl * 0.5) + z * 0.35, 0.0, 1.0);
    vec3 crtCol = vec3(0.15, 0.92, 0.58) * glow * scan;
    col = mix(vec3(0.03, 0.08, 0.06), crtCol, smoothstep(0.1, 0.9, glow));
  }

  gl_FragColor = vec4(col * mask, mask);
}
`;

function styleIndex(style: VoiceVisualStyle): number {
  switch (style) {
    case "sky":
      return 0;
    case "aura":
      return 1;
    case "ferrofluid":
      return 2;
    case "ring":
      return 3;
    case "dither":
      return 4;
    case "halftone":
      return 5;
    case "crt":
      return 6;
    default:
      return 0;
  }
}

function phaseIndex(phase: VoicePhase): number {
  switch (phase) {
    case "idle":
      return 0;
    case "listening":
      return 1;
    case "thinking":
      return 2;
    case "speaking":
      return 3;
    case "muted":
      return 4;
  }
}

function AsciiVisual({
  size,
  phase,
  level,
}: {
  size: number;
  phase: VoicePhase;
  level: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ phase, level });
  stateRef.current = { phase, level };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);

    const chars = " .:-=+*#%@";
    let rafId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      const { phase: ph, level: lv } = stateRef.current;
      const isDark = document.documentElement.classList.contains("dark");

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      const cols = size < 60 ? 7 : 17;
      const step = size / cols;
      ctx.font = `600 ${Math.max(7, Math.round(step * 0.82))}px ui-monospace, SFMono-Regular, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = isDark ? "#f4f4f5" : "#18181b";

      const half = size / 2;
      const maxR = half * 0.94;
      const speed = ph === "thinking" ? 2.4 : ph === "speaking" ? 2.0 : 1.0;

      for (let r = 0; r < cols; r++) {
        for (let c = 0; c < cols; c++) {
          const x = (c + 0.5) * step;
          const y = (r + 0.5) * step;
          const dx = (x - half) / maxR;
          const dy = (y - half) / maxR;
          const dist = Math.hypot(dx, dy);
          if (dist > 1) continue;

          const wave =
            0.5 +
            0.5 *
              Math.sin(
                dx * 3.4 - t * speed * 2.1 + Math.cos(dy * 3.1 + t * speed * 1.4),
              );
          const intensity = Math.max(
            0,
            Math.min(
              1,
              (1 - dist * 0.55) * (0.45 + 0.55 * wave) * (0.65 + lv * 0.65),
            ),
          );
          const idx = Math.min(chars.length - 1, Math.floor(intensity * chars.length));
          ctx.globalAlpha = 0.25 + intensity * 0.75;
          ctx.fillText(chars[idx]!, x, y);
        }
      }

      ctx.restore();
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [size]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className="block rounded-full"
      aria-hidden="true"
    />
  );
}

function FourDotsVisual({
  size,
  phase,
  level,
}: {
  size: number;
  phase: VoicePhase;
  level: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ phase, level });
  stateRef.current = { phase, level };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);

    let rafId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      const { phase: ph, level: lv } = stateRef.current;
      const isDark = document.documentElement.classList.contains("dark");

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      const dotW = Math.max(4, size * 0.14);
      const gap = Math.max(3, size * 0.08);
      const totalW = dotW * 4 + gap * 3;
      const startX = (size - totalW) / 2 + dotW / 2;
      const cy = size / 2;

      ctx.fillStyle =
        ph === "muted"
          ? isDark
            ? "#52525b"
            : "#a1a1aa"
          : isDark
            ? "#fafafa"
            : "#18181b";

      for (let i = 0; i < 4; i++) {
        const x = startX + i * (dotW + gap);
        let h = dotW;
        let offsetY = 0;

        if (ph === "thinking") {
          offsetY = Math.sin(t * 5.2 - i * 0.75) * (size * 0.09);
        } else if (ph === "speaking") {
          const amp = 0.5 + 0.5 * Math.sin(t * 7.8 + i * 1.45);
          h = dotW + (size * 0.36) * (0.25 + lv * 0.75) * amp;
        } else if (ph === "listening") {
          const amp = 0.5 + 0.5 * Math.sin(t * 4.2 + i * 1.1);
          h = dotW + (size * 0.2) * (0.2 + lv * 0.8) * amp;
        } else if (ph === "idle") {
          offsetY = Math.sin(t * 2.0 + i * 0.6) * (size * 0.025);
        }

        const radius = dotW / 2;
        const yTop = cy + offsetY - h / 2;
        ctx.beginPath();
        ctx.roundRect(x - radius, yTop, dotW, h, radius);
        ctx.fill();
      }

      ctx.restore();
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [size]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className="block"
      aria-hidden="true"
    />
  );
}

function ShaderVisual({
  size,
  style,
  phase,
  level,
}: {
  size: number;
  style: VoiceVisualStyle;
  phase: VoicePhase;
  level: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ style, phase, level });
  stateRef.current = { style, phase, level };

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
    if (!gl) return;

    const makeShader = (type: number, src: string) => {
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

    const vs = makeShader(gl.VERTEX_SHADER, VERT);
    const fs = makeShader(gl.FRAGMENT_SHADER, FRAG);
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
    const uLevel = gl.getUniformLocation(prog, "u_level");
    const uMode = gl.getUniformLocation(prog, "u_mode");
    const uStyle = gl.getUniformLocation(prog, "u_style");
    const uDark = gl.getUniformLocation(prog, "u_dark");

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(prog);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    let rafId = 0;
    let simTime = 0;
    let smoothLevel = 0.15;
    let lastNow = performance.now();

    const frame = (now: number) => {
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      const cur = stateRef.current;

      const targetSpeed =
        cur.phase === "thinking"
          ? 1.85
          : cur.phase === "speaking"
            ? 1.55
            : cur.phase === "listening"
              ? 1.15
              : cur.phase === "muted"
                ? 0.2
                : 0.65;

      simTime += dt * targetSpeed;
      smoothLevel += (cur.level - smoothLevel) * Math.min(1, dt * 8);

      const isDark = document.documentElement.classList.contains("dark") ? 1 : 0;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, simTime);
      gl.uniform1f(uLevel, smoothLevel);
      gl.uniform1f(uMode, phaseIndex(cur.phase));
      gl.uniform1f(uStyle, styleIndex(cur.style));
      gl.uniform1f(uDark, isDark);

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
      className="block rounded-full"
      aria-hidden="true"
    />
  );
}

export function VoiceVisual({
  size = 176,
  style = "sky",
  phase = "idle",
  level = 0.2,
  className,
}: {
  size?: number;
  style?: VoiceVisualStyle;
  phase?: VoicePhase;
  level?: number;
  className?: string;
}) {
  return (
    <div
      style={{ width: size, height: size }}
      className={cn("relative flex items-center justify-center rounded-full", className)}
    >
      {style === "ascii" ? (
        <AsciiVisual size={size} phase={phase} level={level} />
      ) : style === "dots" ? (
        <FourDotsVisual size={size} phase={phase} level={level} />
      ) : (
        <ShaderVisual size={size} style={style} phase={phase} level={level} />
      )}
    </div>
  );
}
