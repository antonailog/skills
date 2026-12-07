// 自建仿制：参考 https://bencho.dev/blocks/thinking-orb，不是原作代码
// 说明：基于 Canvas 2D 三维球面经纬点阵投影实现，支持 Spinning（旋转）与 Weaving（编织）两种风格、
// 静息/思考/聆听/说话四态、鼠标悬停加速唤醒以及音量驱动缩放与律动。

import { useEffect, useRef, useState } from "react";
import { RotateCcwIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";

type OrbStyle = "spinning" | "weaving";
type OrbState = "idle" | "thinking" | "listening" | "speaking";

const STYLE_TABS: readonly { key: OrbStyle; label: string }[] = [
  { key: "spinning", label: "Spinning 旋转" },
  { key: "weaving", label: "Weaving 编织" },
];

const STATE_OPTIONS: readonly { key: OrbState; label: string; caption: string }[] = [
  { key: "idle", label: "静息", caption: "Idle" },
  { key: "thinking", label: "思考", caption: "Thinking" },
  { key: "listening", label: "聆听", caption: "Listening" },
  { key: "speaking", label: "说话", caption: "Speaking" },
];

interface DotPoint {
  x: number;
  y: number;
  z: number;
  r: number;
  alpha: number;
}

function ThinkingOrbCanvas({
  styleMode,
  orbState,
  volume,
  hovered,
  pressed,
}: {
  styleMode: OrbStyle;
  orbState: OrbState;
  volume: number;
  hovered: boolean;
  pressed: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({ styleMode, orbState, volume, hovered, pressed });
  propsRef.current = { styleMode, orbState, volume, hovered, pressed };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const SIZE = 180;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;

    let rafId = 0;
    let phase = 0;
    let weavePhase = 0;
    let smoothSpeed = 0.7;
    let smoothScale = 1;
    let smoothTiltX = 0.22;
    let lastTime = performance.now();

    const meridians = 8;
    const dotsPerMeridian = 11;

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const {
        styleMode: mode,
        orbState: state,
        volume: vol,
        hovered: isHover,
        pressed: isPress,
      } = propsRef.current;

      const volNorm = vol / 100;
      const tSec = now / 1000;

      // 模拟不同语音状态的实时能量包络
      let voiceWave = 0;
      if (state === "speaking") {
        voiceWave =
          (0.45 + 0.32 * Math.sin(tSec * 6.8) + 0.23 * Math.sin(tSec * 12.1 + 0.9)) *
          volNorm;
      } else if (state === "listening") {
        voiceWave = (0.28 + 0.22 * Math.sin(tSec * 3.5)) * volNorm;
      } else if (state === "thinking") {
        voiceWave = (0.14 + 0.1 * Math.sin(tSec * 2.2)) * volNorm;
      }

      // 目标旋转速度：悬停、按压或活跃态平滑提速
      const baseSpeed =
        state === "idle"
          ? 0.28
          : state === "thinking"
            ? 0.85
            : state === "listening"
              ? 1.15
              : 1.45;
      const targetSpeed =
        baseSpeed * (0.55 + 0.65 * volNorm) +
        (isHover ? 0.9 : 0) +
        (isPress ? 0.8 : 0);
      smoothSpeed += (targetSpeed - smoothSpeed) * Math.min(1, dt * 6);

      const targetScale =
        (isPress ? 0.93 : isHover ? 1.04 : 1) * (1 + voiceWave * 0.14);
      smoothScale += (targetScale - smoothScale) * Math.min(1, dt * 9);

      const targetTilt = state === "thinking" ? 0.22 : state === "speaking" ? 0.3 : 0.16;
      smoothTiltX += (targetTilt - smoothTiltX) * Math.min(1, dt * 5);

      phase += dt * smoothSpeed;
      weavePhase += dt * (smoothSpeed * 1.35);

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, SIZE, SIZE);

      const isDark = document.documentElement.classList.contains("dark");
      const dotRgb = isDark ? "244, 244, 245" : "24, 24, 27";

      const cx = SIZE / 2;
      const cy = SIZE / 2;
      const baseRadius = 56 * smoothScale;
      const fov = 260;

      const cosTilt = Math.cos(smoothTiltX);
      const sinTilt = Math.sin(smoothTiltX);
      const rollAngle = Math.sin(phase * 0.45) * 0.14;
      const cosRoll = Math.cos(rollAngle);
      const sinRoll = Math.sin(rollAngle);

      const points: DotPoint[] = [];

      for (let m = 0; m < meridians; m++) {
        const baseLon = (m / meridians) * Math.PI * 2;
        const isOdd = m % 2 === 1;

        // Spinning：整体平滑旋转伴轻微经线弹性摆动
        // Weaving：奇偶经线交错反向编织
        const lon =
          mode === "spinning"
            ? baseLon + phase + Math.sin(phase * 1.4 + m * 0.9) * 0.14
            : baseLon +
              phase * 0.42 +
              (isOdd ? 1 : -1) * Math.sin(weavePhase + m * 0.55) * 0.52;

        for (let i = 0; i < dotsPerMeridian; i++) {
          // 沿经线从北极到南极分布，避开完全重合的极点
          const u = (i + 0.5) / dotsPerMeridian;
          // 让极点略密、赤道舒展，贴合原图的经线弧度感
          const latShift =
            mode === "weaving"
              ? Math.sin(weavePhase * 1.2 + m * 1.1 + i * 0.35) * 0.09
              : Math.sin(phase * 0.9 + m * 0.7) * 0.04;
          const phi = (u - 0.5) * Math.PI * 0.92 + latShift;

          // 说话/聆听时的微幅球面波动
          const radialPulse =
            1 +
            voiceWave *
              0.12 *
              Math.sin(phi * 3.0 + lon * 2.0 - tSec * 7.0);
          const R = baseRadius * radialPulse;

          // 经线在编织模式下沿纬向轻微摆动，增强立体交织感
          const lonWobble =
            mode === "weaving"
              ? Math.sin(phi * 2.2 + weavePhase * (isOdd ? 1 : -1)) * 0.24
              : Math.sin(phi * 2.0 + phase * 1.6 + m) * 0.08;

          const theta = lon + lonWobble;
          const cosPhi = Math.cos(phi);
          const x0 = R * cosPhi * Math.sin(theta);
          const y0 = R * Math.sin(phi);
          const z0 = R * cosPhi * Math.cos(theta);

          // 绕 X 轴微倾，使南北极点呈现自然的椭圆透视
          const y1 = y0 * cosTilt - z0 * sinTilt;
          const z1 = y0 * sinTilt + z0 * cosTilt;

          // 绕 Z 轴轻微摇摆
          const x2 = x0 * cosRoll - y1 * sinRoll;
          const y2 = x0 * sinRoll + y1 * cosRoll;

          const perspective = fov / (fov - z1);
          const sx = cx + x2 * perspective;
          const sy = cy + y2 * perspective;

          // 深度归一化 [0, 1]：0 为最远背面，1 为最近正面
          const depth = Math.max(0, Math.min(1, (z1 + baseRadius) / (2 * baseRadius)));
          const easedDepth = Math.pow(depth, 1.35);

          const dotR = 0.75 + easedDepth * 2.45;
          const alpha = 0.1 + easedDepth * 0.86;

          points.push({ x: sx, y: sy, z: z1, r: dotR, alpha });
        }
      }

      // 按深度由远及近绘制
      points.sort((a, b) => a.z - b.z);
      for (const pt of points) {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${dotRgb}, ${pt.alpha.toFixed(3)})`;
        ctx.fill();
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: 180, height: 180 }}
      className="block select-none"
      aria-hidden="true"
    />
  );
}

export default function BenchoThinkingOrbDemo() {
  const [styleMode, setStyleMode] = useState<OrbStyle>("spinning");
  const [orbState, setOrbState] = useState<OrbState>("thinking");
  const [volume, setVolume] = useState<number>(100);
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);

  const activeOption =
    STATE_OPTIONS.find((item) => item.key === orbState) ?? STATE_OPTIONS[1]!;

  const handleCycleState = () => {
    const idx = STATE_OPTIONS.findIndex((item) => item.key === orbState);
    const next = STATE_OPTIONS[(idx + 1) % STATE_OPTIONS.length]!;
    setOrbState(next.key);
  };

  const handleReset = () => {
    setStyleMode("spinning");
    setOrbState("thinking");
    setVolume(100);
  };

  return (
    <div className="mx-auto flex w-full max-w-[460px] flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          ariaLabel="点阵球运动样式"
          items={STYLE_TABS}
          value={styleMode}
          onChange={setStyleMode}
        />
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <RotateCcwIcon className="size-3.5" />
          重置
        </button>
      </div>

      {/* 还原 Bencho 极简浅灰/深色居中预览舞台 */}
      <button
        type="button"
        onClick={handleCycleState}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => {
          setHovered(false);
          setPressed(false);
        }}
        onPointerDown={() => setPressed(true)}
        onPointerUp={() => setPressed(false)}
        aria-label={`点阵状态球，当前为 ${activeOption.caption}，点击切换状态`}
        className="group relative flex h-[288px] w-full cursor-pointer flex-col items-center justify-center gap-2.5 rounded-2xl border border-border/70 bg-[#f5f5f5] transition-colors select-none dark:bg-[#141416]"
      >
        <ThinkingOrbCanvas
          styleMode={styleMode}
          orbState={orbState}
          volume={volume}
          hovered={hovered}
          pressed={pressed}
        />
        <span className="text-[15px] font-medium tracking-[-0.01em] text-neutral-900 transition-opacity dark:text-neutral-100">
          {activeOption.caption}
        </span>
        <span className="pointer-events-none absolute right-3 bottom-2.5 text-[11px] text-neutral-400 opacity-0 transition-opacity group-hover:opacity-100 dark:text-neutral-500">
          悬停加速 · 点击切状态
        </span>
      </button>

      {/* 状态选择与音量滑块（对应原站右侧参数栏） */}
      <div className="flex w-full flex-col gap-3 rounded-xl border border-border/70 bg-muted/35 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground">状态</span>
          <div className="flex flex-wrap items-center gap-1.5">
            {STATE_OPTIONS.map((item) => {
              const active = item.key === orbState;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setOrbState(item.key)}
                  className={cn(
                    "cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                    active
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-background text-muted-foreground hover:text-foreground",
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <label className="flex items-center gap-3 text-xs">
          <span className="w-16 shrink-0 font-medium text-muted-foreground">
            Volume
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="h-1.5 flex-1 cursor-pointer accent-neutral-900 dark:accent-neutral-100"
          />
          <span className="w-10 text-right font-mono tabular-nums text-foreground">
            {volume}%
          </span>
        </label>
      </div>
    </div>
  );
}
