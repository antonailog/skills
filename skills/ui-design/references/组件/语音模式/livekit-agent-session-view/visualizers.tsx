"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { cva } from "class-variance-authority";
import {
  animate,
  useMotionValue,
  useMotionValueEvent,
  type AnimationPlaybackControlsWithThen,
  type ValueAnimationTransition,
} from "motion/react";
import { cn } from "@/lib/utils";
import { ReactShaderToy } from "./react-shader-toy";
import type { DemoAgentState } from "./types";

/* -------------------------------------------------------------------------- */
/*                                 AURA SHADER                                */
/* -------------------------------------------------------------------------- */

const DEFAULT_AURA_COLOR = "#1FD5F9";
const MAX_SHADER_PIXEL_RATIO = 2;

function hexToRgb(hexColor: string): number[] {
  const m = hexColor.match(/^#([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/);
  if (m) {
    return [m[1]!, m[2]!, m[3]!].map((c) => parseInt(c, 16) / 255);
  }
  return [0.12, 0.84, 0.98];
}

const AURA_SHADER_SOURCE = `
const float TAU = 6.283185;

vec2 randFibo(vec2 p) {
  p = fract(p * vec2(443.897, 441.423));
  p += dot(p, p.yx + 19.19);
  return fract((p.xx + p.yx) * p.xy);
}

vec3 Tonemap(vec3 x) {
  x *= 4.0;
  return x / (1.0 + x);
}

float luma(vec3 color) {
  return dot(color, vec3(0.299, 0.587, 0.114));
}

vec3 rgb2hsv(vec3 c) {
  vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
  vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
  vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
  float d = q.x - min(q.w, q.y);
  float e = 1.0e-10;
  return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x);
}

vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

float sdCircle(vec2 st, float r) {
  return length(st) - r;
}

float getSdf(vec2 st) {
  return sdCircle(st, uScale);
}

vec2 turb(vec2 pos, float t, float it) {
  mat2 rotation = mat2(0.6, -0.25, 0.25, 0.9);
  mat2 layerRotation = mat2(0.6, -0.8, 0.8, 0.6);

  float frequency = mix(2.0, 15.0, uFrequency);
  float amplitude = uAmplitude;
  float frequencyGrowth = 1.4;
  float animTime = t * 0.1 * uSpeed;

  const int LAYERS = 4;
  for(int i = 0; i < LAYERS; i++) {
    vec2 rotatedPos = pos * rotation;
    vec2 wave = sin(frequency * rotatedPos + float(i) * animTime + it);
    pos += (amplitude / frequency) * rotation[0] * wave;
    rotation *= layerRotation;
    amplitude *= mix(1.0, max(wave.x, wave.y), uVariance);
    frequency *= frequencyGrowth;
  }

  return pos;
}

const float ITERATIONS = 36.0;
const float LIGHT_MODE_OPACITY = 1.5;
const float LIGHT_MODE_MIN_FADE = 0.5;

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 uv = fragCoord / iResolution.xy;
  vec3 pp = vec3(0.0);
  vec3 bloom = vec3(0.0);
  float t = iTime * 0.5;
  vec2 pos = uv - 0.5;

  vec2 prevPos = turb(pos, t, 0.0 - 1.0 / ITERATIONS);
  float spacing = mix(1.0, TAU, uSpacing);

  for(float i = 1.0; i < ITERATIONS + 1.0; i++) {
    float iter = i / ITERATIONS;
    vec2 st = turb(pos, t, iter * spacing);
    float d = abs(getSdf(st));
    float pd = distance(st, prevPos);
    prevPos = st;
    float dynamicBlur = exp2(pd * 2.0 * 1.4426950408889634) - 1.0;
    float ds = smoothstep(0.0, uBlur * 0.05 + max(dynamicBlur * uSmoothing, 0.001), d);

    vec3 color = uColor;
    if(uColorShift > 0.01) {
      vec3 hsv = rgb2hsv(color);
      hsv.x = fract(hsv.x + (1.0 - iter) * uColorShift * 0.3);
      color = hsv2rgb(hsv);
    }

    float invd = 1.0 / max(d + dynamicBlur, 0.001);
    pp += (ds - 1.0) * color;
    bloom += clamp(invd, 0.0, 250.0) * color;
  }

  pp *= 1.0 / ITERATIONS;
  vec3 color;

  if(uMode < 0.5) {
    bloom = bloom / (bloom + 2e4);
    color = (-pp + bloom * 3.0 * uBloom) * 1.2;
    color += (randFibo(fragCoord).x - 0.5) / 255.0;
    color = Tonemap(color);
    float alpha = luma(color) * uMix;
    fragColor = vec4(color * uMix, alpha);
  } else {
    color = -pp;
    color += (randFibo(fragCoord).x - 0.5) / 255.0;
    float brightness = length(color);
    vec3 direction = brightness > 0.0 ? color / brightness : color;
    float factor = 2.0;
    float mappedBrightness = (brightness * factor) / (1.0 + brightness * factor);
    color = direction * mappedBrightness;
    float gray = dot(color, vec3(0.2, 0.5, 0.1));
    color = mix(vec3(gray), color, 3.0);
    color = clamp(color, 0.0, 1.0);
    float alpha = mappedBrightness * LIGHT_MODE_OPACITY;
    float fade = mix(LIGHT_MODE_MIN_FADE, 1.0, smoothstep(0.5, 1.0, uMix));
    fragColor = vec4(color * fade, alpha * fade);
  }
}`;

function subscribeToDocumentTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function getDocumentThemeMode(): "dark" | "light" {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function useDocumentThemeMode() {
  return useSyncExternalStore(
    subscribeToDocumentTheme,
    getDocumentThemeMode,
    () => "light" as const
  );
}

const DEFAULT_TRANSITION: ValueAnimationTransition = {
  duration: 0.5,
  ease: "easeOut",
};
const DEFAULT_PULSE_TRANSITION: ValueAnimationTransition = {
  duration: 0.35,
  ease: "easeOut",
  repeat: Infinity,
  repeatType: "mirror",
};

function useAnimatedValue<T>(initialValue: T) {
  const [value, setValue] = useState(initialValue);
  const motionValue = useMotionValue(initialValue);
  const controlsRef = useRef<AnimationPlaybackControlsWithThen | null>(null);
  useMotionValueEvent(motionValue, "change", (v) => setValue(v as T));

  const animateFn = useCallback(
    (targetValue: T | T[], transition: ValueAnimationTransition) => {
      controlsRef.current?.stop();
      controlsRef.current = animate(motionValue, targetValue, transition);
    },
    [motionValue]
  );

  useEffect(() => () => controlsRef.current?.stop(), []);

  return { value, motionValue, animate: animateFn };
}

export function AuraVisualizer({
  state,
  volume,
  color = DEFAULT_AURA_COLOR,
  colorShift = 0.25,
  themeMode: themeModeProp,
  className,
}: {
  state: DemoAgentState;
  volume: number;
  color?: `#${string}`;
  colorShift?: number;
  themeMode?: "dark" | "light";
  className?: string;
}) {
  const documentThemeMode = useDocumentThemeMode();
  const themeMode = themeModeProp ?? documentThemeMode;
  const [speed, setSpeed] = useState(20);
  const {
    value: scale,
    animate: animateScale,
    motionValue: scaleMotionValue,
  } = useAnimatedValue(0.28);
  const { value: amplitude, animate: animateAmplitude } = useAnimatedValue(1.0);
  const { value: frequency, animate: animateFrequency } = useAnimatedValue(0.7);
  const { value: brightness, animate: animateBrightness } = useAnimatedValue(1.5);

  useEffect(() => {
    switch (state) {
      case "disconnected":
        setSpeed(10);
        animateScale(0.2, DEFAULT_TRANSITION);
        animateAmplitude(1.2, DEFAULT_TRANSITION);
        animateFrequency(0.4, DEFAULT_TRANSITION);
        animateBrightness(1.0, DEFAULT_TRANSITION);
        return;
      case "listening":
        setSpeed(20);
        animateScale(0.3, { type: "spring", duration: 1.0, bounce: 0.35 });
        animateAmplitude(1.0, DEFAULT_TRANSITION);
        animateFrequency(0.7, DEFAULT_TRANSITION);
        animateBrightness([1.5, 2.0], DEFAULT_PULSE_TRANSITION);
        return;
      case "thinking":
      case "connecting":
      case "initializing":
        setSpeed(30);
        animateScale(0.3, DEFAULT_TRANSITION);
        animateAmplitude(0.5, DEFAULT_TRANSITION);
        animateFrequency(1.0, DEFAULT_TRANSITION);
        animateBrightness([0.5, 2.5], DEFAULT_PULSE_TRANSITION);
        return;
      case "speaking":
        setSpeed(70);
        animateScale(0.3, DEFAULT_TRANSITION);
        animateAmplitude(0.75, DEFAULT_TRANSITION);
        animateFrequency(1.25, DEFAULT_TRANSITION);
        animateBrightness(1.5, DEFAULT_TRANSITION);
        return;
    }
  }, [state, animateScale, animateAmplitude, animateFrequency, animateBrightness]);

  useEffect(() => {
    if (state === "speaking" && volume > 0 && !scaleMotionValue.isAnimating()) {
      animateScale(0.2 + 0.2 * volume, { duration: 0 });
    }
  }, [state, volume, scaleMotionValue, animateScale]);

  const rgbColor = useMemo(() => hexToRgb(color), [color]);
  const dpr = Math.min(globalThis.devicePixelRatio ?? 1, MAX_SHADER_PIXEL_RATIO);

  return (
    <div data-lk-state={state} className={cn("aspect-square", className)}>
      <ReactShaderToy
        fs={AURA_SHADER_SOURCE}
        devicePixelRatio={dpr}
        uniforms={{
          uSpeed: { type: "1f", value: speed },
          uBlur: { type: "1f", value: 0.2 },
          uScale: { type: "1f", value: scale },
          uShape: { type: "1f", value: 1.0 },
          uFrequency: { type: "1f", value: frequency },
          uAmplitude: { type: "1f", value: amplitude },
          uBloom: { type: "1f", value: 0.0 },
          uMix: { type: "1f", value: brightness },
          uSpacing: { type: "1f", value: 0.5 },
          uColorShift: { type: "1f", value: colorShift },
          uVariance: { type: "1f", value: 0.1 },
          uSmoothing: { type: "1f", value: 1.0 },
          uMode: { type: "1f", value: themeMode === "light" ? 1.0 : 0.0 },
          uColor: { type: "3fv", value: rgbColor },
        }}
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               BAR VISUALIZER                               */
/* -------------------------------------------------------------------------- */

export function BarVisualizerLK({
  state,
  volumeBands,
  barCount = 5,
  className,
}: {
  state: DemoAgentState;
  volumeBands: number[];
  barCount?: number;
  className?: string;
}) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const intervalMs =
      state === "connecting" || state === "initializing"
        ? 260
        : state === "thinking"
          ? 220
          : state === "listening"
            ? 520
            : 1000;
    const id = window.setInterval(() => setStep((s) => s + 1), intervalMs);
    return () => window.clearInterval(id);
  }, [state]);

  const highlighted = useMemo(() => {
    if (state === "speaking") {
      return new Set(Array.from({ length: barCount }, (_, i) => i));
    }
    if (state === "connecting" || state === "initializing") {
      const idx = step % barCount;
      return new Set([idx, barCount - 1 - idx]);
    }
    if (state === "thinking") {
      const idx = step % barCount;
      return new Set([idx]);
    }
    if (state === "listening") {
      return step % 2 === 0 ? new Set([Math.floor(barCount / 2)]) : new Set<number>();
    }
    return new Set<number>();
  }, [state, step, barCount]);

  return (
    <div
      data-lk-state={state}
      className={cn(
        "flex items-center justify-center gap-3 text-foreground",
        className
      )}
    >
      {Array.from({ length: barCount }, (_, i) => {
        const band = volumeBands[i % volumeBands.length] ?? 0.2;
        const isHi = highlighted.has(i);
        const heightPct =
          state === "speaking"
            ? Math.max(18, Math.min(82, 18 + band * 68))
            : state === "listening" && isHi
              ? 30
              : state === "thinking" && isHi
                ? 36
                : 18;
        return (
          <span
            key={i}
            data-lk-highlighted={isHi}
            className="w-8 rounded-full bg-current/12 transition-[height,background-color] duration-150 ease-linear data-[lk-highlighted=true]:bg-current"
            style={{ height: `${heightPct}%`, minHeight: "32px" }}
          />
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              RADIAL VISUALIZER                             */
/* -------------------------------------------------------------------------- */

const RadialVariants = cva([
  "relative flex items-center justify-center text-foreground",
  "**:data-lk-index:bg-current/12",
  "**:data-lk-index:absolute **:data-lk-index:top-1/2 **:data-lk-index:left-1/2 **:data-lk-index:origin-bottom **:data-lk-index:-translate-x-1/2",
  "**:data-lk-index:rounded-full **:data-lk-index:transition-colors **:data-lk-index:duration-150 **:data-lk-index:ease-linear **:data-lk-index:data-[lk-highlighted=true]:bg-current",
  "has-data-[lk-state=thinking]:animate-spin has-data-[lk-state=thinking]:[animation-duration:5s] has-data-[lk-state=thinking]:**:data-lk-index:bg-current",
]);

function findGcdLessThan(columns: number, max: number = columns): number {
  const gcd = (a: number, b: number) => {
    while (b !== 0) {
      const t = b;
      b = a % b;
      a = t;
    }
    return a;
  };
  for (let i = max; i >= 1; i--) {
    if (gcd(columns, i) === i) return i;
  }
  return 1;
}

export function RadialVisualizerLK({
  state,
  volumeBands,
  barCount = 24,
  radius = 68,
  className,
}: {
  state: DemoAgentState;
  volumeBands: number[];
  barCount?: number;
  radius?: number;
  className?: string;
}) {
  const [seqIndex, setSeqIndex] = useState(0);

  const sequence = useMemo(() => {
    if (state === "connecting" || state === "initializing") {
      const center = Math.floor(barCount / 2);
      return Array.from({ length: barCount }, (_, x) => [x, (x + center) % barCount]);
    }
    if (state === "listening" || state === "thinking") {
      const divisor =
        barCount > 8
          ? barCount / findGcdLessThan(barCount, 4)
          : findGcdLessThan(barCount, 2);
      return Array.from({ length: divisor }, (_, idx) =>
        Array.from(
          { length: Math.floor(barCount / divisor) },
          (_, idx2) => idx2 * divisor + idx
        )
      );
    }
    if (state === "speaking") {
      return [Array.from({ length: barCount }, (_, i) => i)];
    }
    return [[]];
  }, [state, barCount]);

  useEffect(() => {
    setSeqIndex(0);
    if (state === "thinking" || state === "speaking" || state === "disconnected") {
      return;
    }
    const interval = state === "initializing" ? 250 : 420;
    const id = window.setInterval(() => setSeqIndex((i) => i + 1), interval);
    return () => window.clearInterval(id);
  }, [state, barCount]);

  const highlighted = sequence[seqIndex % sequence.length] ?? [];
  const dotSize = (radius * Math.PI) / barCount;

  return (
    <div
      data-lk-state={state}
      className={cn(RadialVariants(), className)}
      style={{} as CSSProperties}
    >
      {Array.from({ length: barCount }, (_, idx) => {
        const angle = (idx / barCount) * Math.PI * 2;
        const band = volumeBands[idx % volumeBands.length] ?? 0.15;
        return (
          <div
            key={idx}
            data-lk-state={state}
            className="absolute top-1/2 left-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2"
            style={{
              transformOrigin: "center",
              transform: `rotate(${angle}rad) translateY(${radius}px)`,
            }}
          >
            <div
              data-lk-index={idx}
              data-lk-highlighted={highlighted.includes(idx)}
              style={{
                width: dotSize,
                minHeight: dotSize,
                height: state === "speaking" ? `${dotSize * 6.5 * band}px` : 0,
              }}
            />
          </div>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               WAVE VISUALIZER                              */
/* -------------------------------------------------------------------------- */

export function WaveVisualizerLK({
  state,
  volume,
  className,
}: {
  state: DemoAgentState;
  volume: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const volRef = useRef(volume);
  volRef.current = volume;
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const dpr = window.devicePixelRatio || 1;
        const w = Math.round(rect.width * dpr);
        const h = Math.round(rect.height * dpr);
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, rect.width, rect.height);

        const t = (now - start) / 1000;
        const st = stateRef.current;
        const vol = volRef.current;
        const color = getComputedStyle(canvas).color || "#1FD5F9";
        const midY = rect.height / 2;

        const baseAmp =
          st === "speaking"
            ? rect.height * (0.14 + vol * 0.24)
            : st === "listening"
              ? rect.height * 0.08
              : st === "thinking" || st === "connecting"
                ? rect.height * 0.1
                : rect.height * 0.02;
        const freq = st === "speaking" ? 3.2 : st === "thinking" ? 4.5 : 2.2;
        const speed = st === "speaking" ? 6.0 : st === "thinking" ? 4.8 : 2.2;

        const layers = [
          { opacity: 0.95, phase: 0, width: 3.5, scale: 1 },
          { opacity: 0.35, phase: 1.4, width: 2, scale: 0.72 },
        ];

        for (const layer of layers) {
          ctx.beginPath();
          ctx.strokeStyle = color;
          ctx.globalAlpha = layer.opacity;
          ctx.lineWidth = layer.width;
          ctx.lineCap = "round";

          const steps = 80;
          for (let i = 0; i <= steps; i++) {
            const xNorm = i / steps;
            const x = xNorm * rect.width;
            const envelope = Math.sin(xNorm * Math.PI);
            const y =
              midY +
              Math.sin(xNorm * Math.PI * 2 * freq - t * speed + layer.phase) *
                baseAmp *
                layer.scale *
                Math.pow(envelope, 1.35);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      data-lk-state={state}
      className={cn("relative flex items-center justify-center text-[#1FD5F9]", className)}
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               GRID VISUALIZER                              */
/* -------------------------------------------------------------------------- */

export function GridVisualizerLK({
  state,
  volume,
  rows = 9,
  cols = 9,
  className,
}: {
  state: DemoAgentState;
  volume: number;
  rows?: number;
  cols?: number;
  className?: string;
}) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      setPhase((now - start) / 1000);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const cx = (cols - 1) / 2;
  const cy = (rows - 1) / 2;
  const maxDist = Math.hypot(cx, cy) || 1;

  return (
    <div
      data-lk-state={state}
      className={cn("grid place-items-center gap-2.5 p-6 text-foreground", className)}
      style={{
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
      }}
    >
      {Array.from({ length: rows * cols }, (_, idx) => {
        const r = Math.floor(idx / cols);
        const c = idx % cols;
        const dist = Math.hypot(c - cx, r - cy) / maxDist;
        let active = false;

        if (state === "speaking") {
          const radius = 0.25 + volume * 0.85;
          active = dist <= radius + 0.14 * Math.sin(phase * 7 - dist * 6);
        } else if (state === "listening") {
          const pulse = 0.22 + 0.18 * (Math.sin(phase * 2.6) * 0.5 + 0.5);
          active = dist <= pulse;
        } else if (state === "thinking") {
          const ring = (phase * 0.9) % 1.2;
          active = Math.abs(dist - ring) < 0.18;
        } else if (state === "connecting" || state === "initializing") {
          const sweep = Math.floor((phase * 8) % cols);
          active = c === sweep || c === cols - 1 - sweep;
        }

        return (
          <span
            key={idx}
            data-lk-highlighted={active}
            className="size-2.5 rounded-full bg-current/12 transition-[background-color,transform] duration-150 data-[lk-highlighted=true]:scale-115 data-[lk-highlighted=true]:bg-current"
          />
        );
      })}
    </div>
  );
}

export type VisualizerStageProps = ComponentProps<"div"> & {
  type: "aura" | "bar" | "radial" | "wave" | "grid";
  state: DemoAgentState;
  volume: number;
  volumeBands: number[];
  themeMode?: "dark" | "light";
};

export function AudioVisualizerStage({
  type,
  state,
  volume,
  volumeBands,
  themeMode,
  className,
  ...props
}: VisualizerStageProps) {
  return (
    <div
      className={cn("flex items-center justify-center", className)}
      {...props}
    >
      {type === "aura" && (
        <AuraVisualizer
          state={state}
          volume={volume}
          themeMode={themeMode}
          className="size-[250px]"
        />
      )}
      {type === "bar" && (
        <BarVisualizerLK
          state={state}
          volumeBands={volumeBands}
          className="size-[230px]"
        />
      )}
      {type === "radial" && (
        <RadialVisualizerLK
          state={state}
          volumeBands={volumeBands}
          className="size-[240px]"
        />
      )}
      {type === "wave" && (
        <WaveVisualizerLK
          state={state}
          volume={volume}
          className="h-[220px] w-[250px]"
        />
      )}
      {type === "grid" && (
        <GridVisualizerLK
          state={state}
          volume={volume}
          className="size-[230px]"
        />
      )}
    </div>
  );
}
