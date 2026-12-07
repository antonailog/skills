// 来源：https://docs.livekit.io/ui/components/audio-visualizer （livekit.io/ui/r/agent-audio-visualizer-radial.json，Apache-2.0）
// 移植改动：去掉 @livekit/components-react 的 useMultibandTrackVolume 音轨依赖，保留完整 360° 放射排布与状态序列化动画，用 60fps 本地多频段模拟数据驱动 speaking 态。

import { useEffect, useState } from 'react';
import { VariantTabs } from '@/lib/variant-tabs';
import { cn } from '@/lib/utils';
import { AgentAudioVisualizerRadial } from './agent-audio-visualizer-radial';
import type { RadialAgentState } from './use-agent-audio-visualizer-radial';

const STATES = [
  { key: 'idle', label: '空闲' },
  { key: 'connecting', label: '连接中' },
  { key: 'initializing', label: '初始化' },
  { key: 'listening', label: '聆听' },
  { key: 'thinking', label: '思考' },
  { key: 'speaking', label: '说话' },
] as const;

type DemoState = (typeof STATES)[number]['key'];
type DemoSize = 'sm' | 'md' | 'lg';

const SIZES: readonly { key: DemoSize; label: string }[] = [
  { key: 'sm', label: 'SM' },
  { key: 'md', label: 'MD' },
  { key: 'lg', label: 'LG' },
];

const COLORS: readonly { hex?: `#${string}`; label: string; swatch: string }[] = [
  { hex: undefined, label: '跟随前景色', swatch: 'currentColor' },
  { hex: '#1FD5F9', label: 'LiveKit 青', swatch: '#1FD5F9' },
  { hex: '#A855F7', label: '极光紫', swatch: '#A855F7' },
  { hex: '#10B981', label: '翡翠绿', swatch: '#10B981' },
];

export default function LivekitVisualizerRadialDemo() {
  const [state, setState] = useState<DemoState>('speaking');
  const [size, setSize] = useState<DemoSize>('lg');
  const [barCount, setBarCount] = useState<12 | 24 | 36>(24);
  const [color, setColor] = useState<`#${string}` | undefined>(undefined);
  const [volumeBands, setVolumeBands] = useState<number[]>(() =>
    new Array(24).fill(0),
  );

  useEffect(() => {
    if (state !== 'speaking') {
      setVolumeBands(new Array(barCount).fill(0));
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      const envelope = 0.45 + 0.45 * Math.sin(t * 2.4) * Math.cos(t * 0.9);
      const bands = Array.from({ length: barCount }, (_, i) => {
        const theta = (i / barCount) * Math.PI * 2;
        const waveA = Math.sin(theta * 3 + t * 5.2) * 0.35 + 0.35;
        const waveB = Math.cos(theta * 5 - t * 3.8) * 0.25 + 0.25;
        const jitter = Math.sin(t * 9.5 + i * 1.7) * 0.12;
        return Math.min(0.75, Math.max(0.04, (waveA * 0.65 + waveB * 0.35 + jitter) * (0.55 + envelope * 0.65)));
      });
      setVolumeBands(bands);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [state, barCount]);

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <VariantTabs
        items={STATES}
        value={state}
        onChange={setState}
        ariaLabel="Agent 状态"
      />

      <div className="relative flex h-[280px] w-full max-w-[520px] items-center justify-center overflow-hidden rounded-2xl border border-border/80 bg-background/85 text-foreground shadow-xs">
        <AgentAudioVisualizerRadial
          size={size}
          state={state as RadialAgentState}
          barCount={barCount}
          color={color}
          volumeBands={volumeBands}
        />
        <span className="pointer-events-none absolute right-3 bottom-3 rounded-full border border-border/70 bg-background/80 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground backdrop-blur-xs">
          {state} · {size} · {barCount} bars
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-1">
          <span className="mr-1">尺寸</span>
          {SIZES.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setSize(item.key)}
              className={cn(
                'cursor-pointer rounded-md border px-2 py-0.5 font-medium transition-colors',
                size === item.key
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border bg-background hover:bg-muted',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <span className="mr-1">柱数</span>
          {([12, 24, 36] as const).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setBarCount(n)}
              className={cn(
                'cursor-pointer rounded-md border px-2 py-0.5 font-medium tabular-nums transition-colors',
                barCount === n
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border bg-background hover:bg-muted',
              )}
            >
              {n}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <span>颜色</span>
          {COLORS.map((c) => (
            <button
              key={c.label}
              type="button"
              title={c.label}
              aria-label={c.label}
              onClick={() => setColor(c.hex)}
              className={cn(
                'size-5 cursor-pointer rounded-full border transition-transform',
                color === c.hex
                  ? 'scale-110 border-foreground ring-2 ring-ring/40'
                  : 'border-border/80 hover:scale-105',
              )}
              style={{
                backgroundColor:
                  c.swatch === 'currentColor' ? 'var(--foreground)' : c.swatch,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
