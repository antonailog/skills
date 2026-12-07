// 来源：https://docs.livekit.io/ui/components/audio-visualizer （livekit.io/ui/r/agent-audio-visualizer-aura.json，Apache-2.0；react-shader-toy MIT）
// 移植改动：去掉 @livekit/components-react 的 useTrackVolume 房间音轨耦合，保留完整 WebGL GLSL 极光着色器与状态机，用本地平滑语音模拟音量驱动 speaking 态。

import { useEffect, useState } from 'react';
import { VariantTabs } from '@/lib/variant-tabs';
import { cn } from '@/lib/utils';
import { AgentAudioVisualizerAura } from './agent-audio-visualizer-aura';
import type { AuraAgentState } from './use-agent-audio-visualizer-aura';

const STATES = [
  { key: 'disconnected', label: '断开' },
  { key: 'connecting', label: '连接中' },
  { key: 'initializing', label: '初始化' },
  { key: 'listening', label: '聆听' },
  { key: 'thinking', label: '思考' },
  { key: 'speaking', label: '说话' },
] as const;

type DemoState = (typeof STATES)[number]['key'];

const COLOR_PRESETS: readonly { hex: `#${string}`; label: string }[] = [
  { hex: '#1FD5F9', label: 'LiveKit 青' },
  { hex: '#A855F7', label: '极光紫' },
  { hex: '#10B981', label: '翡翠绿' },
  { hex: '#F97316', label: '琥珀橙' },
];

export default function LivekitVisualizerAuraDemo() {
  const [state, setState] = useState<DemoState>('speaking');
  const [color, setColor] = useState<`#${string}`>('#1FD5F9');
  const [colorShift, setColorShift] = useState(0.3);
  const [volume, setVolume] = useState(0);

  useEffect(() => {
    if (state !== 'speaking') {
      setVolume(0);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      const syllable = Math.max(0, Math.sin(t * 5.2) * 0.5 + 0.5);
      const phrasing = 0.55 + 0.45 * Math.sin(t * 1.35 + 0.6);
      const micro = 0.15 * Math.sin(t * 13.7);
      const next = Math.min(1, Math.max(0.08, syllable * phrasing + micro));
      setVolume(next);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [state]);

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <VariantTabs
        items={STATES}
        value={state}
        onChange={setState}
        ariaLabel="Agent 状态"
      />

      <div className="relative flex h-[280px] w-full max-w-[520px] items-center justify-center overflow-hidden rounded-2xl border border-border/80 bg-background/85 shadow-xs">
        <AgentAudioVisualizerAura
          size="lg"
          state={state as AuraAgentState}
          color={color}
          colorShift={colorShift}
          volume={volume}
        />
        <span className="pointer-events-none absolute right-3 bottom-3 rounded-full border border-border/70 bg-background/80 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground backdrop-blur-xs">
          state: {state}
          {state === 'speaking' ? ` · vol ${volume.toFixed(2)}` : ''}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <span>主色</span>
          {COLOR_PRESETS.map((preset) => (
            <button
              key={preset.hex}
              type="button"
              title={preset.label}
              aria-label={preset.label}
              onClick={() => setColor(preset.hex)}
              className={cn(
                'size-5 cursor-pointer rounded-full border transition-transform',
                color === preset.hex
                  ? 'scale-110 border-foreground ring-2 ring-ring/40'
                  : 'border-border/80 hover:scale-105',
              )}
              style={{ backgroundColor: preset.hex }}
            />
          ))}
        </div>

        <label className="flex items-center gap-2">
          <span>色相偏移</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={colorShift}
            onChange={(e) => setColorShift(Number(e.target.value))}
            className="h-1.5 w-24 cursor-pointer accent-foreground"
          />
          <span className="w-8 tabular-nums">{colorShift.toFixed(2)}</span>
        </label>
      </div>
    </div>
  );
}
