// 来源：https://ui.watermelon.sh/animated-components/voice-transcribe （WatermelonCorp/watermelon-platform，MIT）
// 移植改动：完整保留弹簧展开转写气泡、clip-path 波形进度与倒计时数字动效；将气泡宽度由 100vw 约束为卡片内自适应尺寸，并支持一键重放与中英文样例切换。

import { useState } from 'react';
import { RotateCcwIcon } from 'lucide-react';
import { VariantTabs } from '@/lib/variant-tabs';
import { Button } from '@/ui/button';
import { TranscribeVoiceMessage } from './voice-transcribe';

const SAMPLES = [
  {
    key: 'en',
    label: '英文原版 (6s)',
    duration: 6,
    transcription:
      'Hey! Just finished reviewing the prototype, the spring motion feels super crisp.',
  },
  {
    key: 'zh',
    label: '中文语音 (8s)',
    duration: 8,
    transcription:
      '嗨， 刚看完 语音转写 的 交互原型， 气泡展开 和 声波进度 非常顺滑！',
  },
] as const;

type SampleKey = (typeof SAMPLES)[number]['key'];

export default function WatermelonVoiceTranscribeDemo() {
  const [sampleKey, setSampleKey] = useState<SampleKey>('en');
  const [replaySeed, setReplaySeed] = useState(0);

  const activeSample =
    SAMPLES.find((s) => s.key === sampleKey) ?? SAMPLES[0];

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <VariantTabs
          items={SAMPLES.map(({ key, label }) => ({ key, label }))}
          value={sampleKey}
          onChange={(next) => {
            setSampleKey(next);
            setReplaySeed((n) => n + 1);
          }}
          ariaLabel="语音样例"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setReplaySeed((n) => n + 1)}
          className="h-8 gap-1.5 text-xs"
        >
          <RotateCcwIcon className="size-3.5" />
          重放
        </Button>
      </div>

      <div className="relative flex min-h-[300px] w-full max-w-[520px] flex-col items-center justify-end rounded-2xl border border-border/80 bg-background/90 px-4 pt-44 pb-6 shadow-xs">
        <TranscribeVoiceMessage
          key={`${sampleKey}-${replaySeed}`}
          duration={activeSample.duration}
          transcription={activeSample.transcription}
          defaultShowTranscription
          defaultPlaying
        />
        <p className="mt-2 text-xs text-muted-foreground">
          点击左侧消息气泡图标可收起/展开转写，点击播放键可暂停或重播
        </p>
      </div>
    </div>
  );
}
