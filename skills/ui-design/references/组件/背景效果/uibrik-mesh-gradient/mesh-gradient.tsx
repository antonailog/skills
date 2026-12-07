import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface MeshGradientProps {
  /** Base hex color used to derive a 6-shade tonal silk palette (overridden by `colors`) */
  color?: string;
  /** Explicit array of 2 to 6 hex colors, one per drifting point */
  colors?: string[];
  /** Scale of each color patch; larger is broader and calmer */
  scale?: number;
  /** Seam softness between colors; lower yields crisper silk folds */
  blend?: number;
  /** Plane wave / curl distortion; 0 keeps seams smooth */
  warp?: number;
  /** Animation speed multiplier */
  speed?: number;
  /** Film grain strength (0 to ~0.18) */
  grain?: number;
  /** Composition offset seed */
  seed?: number;
  /** Continuously animate when true; static frame when false */
  animate?: boolean;
  /** Foreground overlay content */
  children?: ReactNode;
  className?: string;
}

export const DEFAULT_MULTI_COLORS = [
  "#1d1b5e",
  "#6a4cf0",
  "#ffd9c7",
  "#d6528f",
  "#8fb4ff",
  "#fff6ec",
];

type RGB = [number, number, number];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function hexToRgb(hex: string): RGB {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const n = Number.parseInt(full, 16);
  if (Number.isNaN(n)) return [0.486, 0.302, 1.0];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function rgbToHsl([r, g, b]: RGB): [number, number, number] {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h / 6, s, l];
}

function hslToRgb(h: number, s: number, l: number): RGB {
  const hue = ((h % 1) + 1) % 1;
  const sat = clamp01(s);
  const lig = clamp01(l);
  if (sat === 0) return [lig, lig, lig];
  const q = lig < 0.5 ? lig * (1 + sat) : lig + sat - lig * sat;
  const p = 2 * lig - q;
  const channel = (t: number) => {
    let x = t;
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  return [channel(hue + 1 / 3), channel(hue), channel(hue - 1 / 3)];
}

/** Derive 6 harmonious silk shades from one base hex color */
function deriveSixShades(hex: string): RGB[] {
  const [h, s, l] = rgbToHsl(hexToRgb(hex));
  const baseL = Math.max(0.45, Math.min(0.68, l));
  return [
    // 0: Deep velvety shadow (upper-right fold)
    hslToRgb(h + 0.025, Math.min(s * 0.85, 0.72), Math.max(0.18, baseL * 0.39)),
    // 1: Rich primary hue (left sweeping silk panel)
    hslToRgb(h - 0.012, Math.min(s * 0.96, 0.94), Math.min(0.66, baseL + 0.01)),
    // 2: Warm-shifted vivid bloom (top-center fold)
    hslToRgb(h + 0.052, Math.min(s * 0.88, 0.86), Math.max(0.48, baseL - 0.05)),
    // 3: Soft mid-tone wash (center veil)
    hslToRgb(h - 0.022, Math.min(s * 0.76, 0.78), Math.min(0.81, baseL + 0.14)),
    // 4: Luminous pastel ridge (curling highlight seam)
    hslToRgb(h - 0.032, Math.min(s * 0.58, 0.66), 0.86),
    // 5: Frosted pearl silk (bottom-right luminous wash)
    hslToRgb(h - 0.042, Math.min(s * 0.44, 0.54), 0.92),
  ];
}

function resolveSixColors(color: string, colors?: string[]): RGB[] {
  if (colors && colors.length >= 2) {
    const parsed = colors.slice(0, 6).map(hexToRgb);
    while (parsed.length < 6) {
      parsed.push(parsed[parsed.length % colors.length]);
    }
    return parsed;
  }
  return deriveSixShades(color);
}

const VERTEX_SHADER = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

uniform vec2 u_resolution;
uniform float u_time;
uniform float u_scale;
uniform float u_blend;
uniform float u_warp;
uniform float u_grain;
uniform float u_seed;
uniform vec3 u_colors[6];

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187,
    0.366025403784439,
    -0.577350269189626,
    0.024390243902439
  );
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(
    permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0)
  );
  vec3 m = max(
    0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)),
    0.0
  );
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  // Flip Y so y=0 is top, y=1 is bottom for intuitive layout
  vec2 st = vec2(uv.x, 1.0 - uv.y);
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);

  float safeScale = max(u_scale, 0.25);
  vec2 p = (st - 0.5) * vec2(aspect, 1.0) / safeScale;

  float t = u_time;
  float sd = u_seed * 1.6180339;

  // Gentle curling silk-fold domain warp
  vec2 q = p;
  float w = max(u_warp, 0.0);
  if (w > 0.0001) {
    float waveA = q.x * 1.9 + q.y * 1.15 + t * 0.34 + sd;
    float waveB = q.y * 2.1 - q.x * 1.45 - t * 0.29 + sd * 1.37;
    vec2 curl1 = vec2(
      sin(waveB) * 0.65 + cos(q.y * 1.55 + t * 0.22 + sd * 0.7) * 0.35,
      cos(waveA) * 0.65 - sin(q.x * 1.65 - t * 0.19 + sd * 1.1) * 0.35
    );
    q += w * 0.20 * curl1;

    float n1 = snoise(q * 1.05 + vec2(t * 0.11, -t * 0.09) + vec2(sd, sd * 0.6));
    float n2 = snoise(q * 1.05 + vec2(-t * 0.10 + 5.2, t * 0.12 + 1.9) + vec2(sd * 1.4, -sd));
    q += w * 0.19 * vec2(n1, n2);
  }

  // Six drifting colour points arranged for sweeping diagonal silk seams
  vec2 pts[6];
  // 0: deep upper-right anchor
  pts[0] = vec2( 0.56 + 0.22 * sin(t * 0.31 + sd + 0.4),  -0.34 + 0.18 * cos(t * 0.27 + sd + 1.1));
  // 1: vivid left sweeping ribbon
  pts[1] = vec2(-0.56 + 0.20 * cos(t * 0.28 + sd + 2.0),   0.04 + 0.24 * sin(t * 0.33 + sd + 0.7));
  // 2: upper-center warm bloom
  pts[2] = vec2( 0.02 + 0.26 * sin(t * 0.24 + sd + 3.4),  -0.44 + 0.16 * cos(t * 0.30 + sd + 2.3));
  // 3: center silk veil
  pts[3] = vec2( 0.04 + 0.22 * cos(t * 0.26 + sd + 4.6),   0.10 + 0.20 * sin(t * 0.22 + sd + 3.8));
  // 4: curving pale lilac seam ridge
  pts[4] = vec2(-0.14 + 0.20 * sin(t * 0.29 + sd + 5.2),   0.36 + 0.18 * cos(t * 0.25 + sd + 0.2));
  // 5: luminous bottom-right pearl highlight
  pts[5] = vec2( 0.50 + 0.22 * cos(t * 0.23 + sd + 1.5),   0.42 + 0.16 * sin(t * 0.32 + sd + 4.9));

  // Anisotropic stretch along diagonal enhances silky fold creases
  float dists[6];
  float minD = 1e6;
  for (int i = 0; i < 6; i++) {
    vec2 diff = q - pts[i];
    // Slight smooth fold curvature
    diff.x *= 1.12;
    float d = length(diff);
    dists[i] = d;
    minD = min(minD, d);
  }

  // Softmax Voronoi blending: lower blend = sharper silk seams
  float safeBlend = max(u_blend, 0.15);
  float sharpness = clamp(5.8 / pow(safeBlend, 0.85), 1.8, 17.0);

  vec3 accum = vec3(0.0);
  float wSum = 0.0;
  for (int i = 0; i < 6; i++) {
    float weight = exp(-(dists[i] - minD) * sharpness);
    accum += u_colors[i] * weight;
    wSum += weight;
  }

  vec3 col = accum / max(wSum, 1e-5);

  // Subtle tonal depth curve to keep folds creamy and crisp
  col = mix(col, smoothstep(0.0, 1.0, col), 0.10);

  // Fine photographic micro-grain (triangular distribution avoids harsh static)
  if (u_grain > 0.0001) {
    vec2 px = gl_FragCoord.xy;
    float g1 = hash12(px + vec2(11.7, 23.1)) - 0.5;
    float g2 = hash12(px * 1.13 + vec2(47.9, 13.3)) - 0.5;
    float grainNoise = (g1 + g2) * 0.72 * u_grain * 1.45;
    col = clamp(col + grainNoise, 0.0, 1.0);
  }

  gl_FragColor = vec4(col, 1.0);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function MeshGradient({
  color = "#7c4dff",
  colors,
  scale = 1,
  blend = 1,
  warp = 1,
  speed = 1,
  grain = 0.06,
  seed = 0,
  animate = true,
  children,
  className,
}: MeshGradientProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const palette = useMemo(
    () => resolveSixColors(color, colors),
    [color, colors],
  );

  const paramsRef = useRef({
    palette,
    scale,
    blend,
    warp,
    speed,
    grain,
    seed,
    animate,
  });
  paramsRef.current = {
    palette,
    scale,
    blend,
    warp,
    speed,
    grain,
    seed,
    animate,
  };

  // Fallback CSS gradient if WebGL is unavailable
  const fallbackStyle = useMemo(() => {
    const toCss = ([r, g, b]: RGB) =>
      `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`;
    return {
      background: `radial-gradient(circle at 18% 45%, ${toCss(palette[1])} 0%, transparent 55%), radial-gradient(circle at 85% 18%, ${toCss(palette[0])} 0%, transparent 58%), radial-gradient(circle at 75% 86%, ${toCss(palette[5])} 0%, transparent 62%), linear-gradient(135deg, ${toCss(palette[2])}, ${toCss(palette[3])})`,
    };
  }, [palette]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const locs = {
      resolution: gl.getUniformLocation(program, "u_resolution"),
      time: gl.getUniformLocation(program, "u_time"),
      scale: gl.getUniformLocation(program, "u_scale"),
      blend: gl.getUniformLocation(program, "u_blend"),
      warp: gl.getUniformLocation(program, "u_warp"),
      grain: gl.getUniformLocation(program, "u_grain"),
      seed: gl.getUniformLocation(program, "u_seed"),
      colors: gl.getUniformLocation(program, "u_colors"),
    };

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    let prefersReduced = reducedMotionQuery.matches;
    let isVisible = true;
    let rafId = 0;
    let elapsed = 0;
    let lastTs = 0;

    const syncSize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const draw = () => {
      const p = paramsRef.current;
      const flatColors = new Float32Array(18);
      for (let i = 0; i < 6; i++) {
        flatColors[i * 3] = p.palette[i][0];
        flatColors[i * 3 + 1] = p.palette[i][1];
        flatColors[i * 3 + 2] = p.palette[i][2];
      }
      gl.uniform2f(locs.resolution, canvas.width, canvas.height);
      gl.uniform1f(locs.time, elapsed);
      gl.uniform1f(locs.scale, p.scale);
      gl.uniform1f(locs.blend, p.blend);
      gl.uniform1f(locs.warp, p.warp);
      gl.uniform1f(locs.grain, p.grain);
      gl.uniform1f(locs.seed, p.seed);
      gl.uniform3fv(locs.colors, flatColors);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const tick = (ts: number) => {
      rafId = 0;
      if (!isVisible) return;
      const p = paramsRef.current;
      if (lastTs > 0 && p.animate && !prefersReduced) {
        const dt = Math.min((ts - lastTs) / 1000, 0.1);
        elapsed += dt * p.speed;
      }
      lastTs = ts;
      draw();
      if (p.animate && !prefersReduced) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const startOrRenderOnce = () => {
      lastTs = 0;
      if (!rafId && isVisible) {
        rafId = requestAnimationFrame(tick);
      }
    };

    syncSize();
    draw();
    startOrRenderOnce();

    const ro = new ResizeObserver(() => {
      syncSize();
      draw();
    });
    ro.observe(container);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          startOrRenderOnce();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0 },
    );
    io.observe(container);

    const onMotionChange = (e: MediaQueryListEvent) => {
      prefersReduced = e.matches;
      startOrRenderOnce();
    };
    reducedMotionQuery.addEventListener("change", onMotionChange);

    // Expose re-trigger handle on canvas element so prop updates redraw static frames
    (canvas as HTMLCanvasElement & { __redrawMesh?: () => void }).__redrawMesh =
      startOrRenderOnce;

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      reducedMotionQuery.removeEventListener("change", onMotionChange);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current as
      | (HTMLCanvasElement & { __redrawMesh?: () => void })
      | null;
    canvas?.__redrawMesh?.();
  }, [palette, scale, blend, warp, speed, grain, seed, animate]);

  return (
    <div
      ref={containerRef}
      style={fallbackStyle}
      className={cn("relative h-full w-full overflow-hidden", className)}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 block h-full w-full"
      />
      {children ? (
        <div className="relative z-10 flex h-full w-full items-center justify-center">
          {children}
        </div>
      ) : null}
    </div>
  );
}
