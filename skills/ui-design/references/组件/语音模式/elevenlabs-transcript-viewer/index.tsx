// 来源：https://ui.elevenlabs.io/docs/components/transcript-viewer （elevenlabs/ui，MIT）
// 移植改动：在无真实 MP3 音频时用 requestAnimationFrame 模拟时钟推进 currentTime，完整还原词级三态高亮（spoken/current/unspoken）、点击任意词跳播、进度条拖拽与音频标签隐藏开关。

import { useEffect, useMemo, useState } from "react"
import { RotateCcwIcon } from "lucide-react"
import { VariantTabs } from "@/lib/variant-tabs"
import { Button } from "@/ui/button"
import {
  TranscriptViewerContainer,
  TranscriptViewerPlayPauseButton,
  TranscriptViewerScrubBar,
  TranscriptViewerWord,
  TranscriptViewerWords,
  useTranscriptViewerContext,
  type CharacterAlignmentResponseModel,
} from "./transcript-viewer"

function buildAlignment(
  text: string,
  secondsPerChar = 0.068
): CharacterAlignmentResponseModel {
  const characters = Array.from(text)
  const characterStartTimesSeconds: number[] = []
  const characterEndTimesSeconds: number[] = []

  let cursor = 0
  for (const ch of characters) {
    const step = /[.,!?，。！？]/.test(ch)
      ? secondsPerChar * 3.2
      : /\s/.test(ch)
        ? secondsPerChar * 0.7
        : secondsPerChar
    characterStartTimesSeconds.push(Number(cursor.toFixed(3)))
    cursor += step
    characterEndTimesSeconds.push(Number(cursor.toFixed(3)))
  }

  return {
    characters,
    characterStartTimesSeconds,
    characterEndTimesSeconds,
  }
}

const PRESETS = [
  {
    key: "en",
    label: "英文对话",
    text: "[softly] Welcome back! Voice interfaces feel natural when every single word stays in sync with live audio playback. Click any word below or drag the scrub bar to jump immediately.",
  },
  {
    key: "zh",
    label: "中文对话",
    text: "[微笑] 你好！ 当每一段 实时转写字幕 都能与 语音播放 精确同步， 点击 任意词语 即可跳转 回听， 整个 语音交互 会自然得多。",
  },
] as const

type PresetKey = (typeof PRESETS)[number]["key"]

function InteractiveTranscriptInner({ autoPlayKey }: { autoPlayKey: number }) {
  const { seekToWord, play, seekToTime, isPlaying } =
    useTranscriptViewerContext()

  useEffect(() => {
    seekToTime(0)
    play()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlayKey])

  return (
    <>
      <TranscriptViewerWords
        className="max-h-[170px] overflow-y-auto text-base leading-relaxed sm:text-lg"
        renderWord={({ word, status }) => (
          <TranscriptViewerWord
            word={word}
            status={status}
            onClick={() => seekToWord(word)}
            className="cursor-pointer hover:bg-muted/80 data-[status=current]:hover:bg-primary"
          />
        )}
      />

      <div className="flex items-center gap-3 pt-1">
        <TranscriptViewerPlayPauseButton className="shrink-0" />
        <TranscriptViewerScrubBar className="flex-1" />
      </div>

      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span>点击任意词可立即跳播，或拖动底部进度条</span>
        <span className="font-mono">{isPlaying ? "playing" : "paused"}</span>
      </div>
    </>
  )
}

export default function ElevenlabsTranscriptViewerDemo() {
  const [presetKey, setPresetKey] = useState<PresetKey>("en")
  const [hideAudioTags, setHideAudioTags] = useState(true)
  const [playKey, setPlayKey] = useState(0)

  const activePreset =
    PRESETS.find((p) => p.key === presetKey) ?? PRESETS[0]

  const alignment = useMemo(
    () => buildAlignment(activePreset.text, presetKey === "zh" ? 0.14 : 0.068),
    [activePreset.text, presetKey]
  )

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <VariantTabs
          items={PRESETS.map(({ key, label }) => ({ key, label }))}
          value={presetKey}
          onChange={(next) => {
            setPresetKey(next)
            setPlayKey((k) => k + 1)
          }}
          ariaLabel="文稿样例"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setPlayKey((k) => k + 1)}
          className="h-8 gap-1.5 text-xs"
        >
          <RotateCcwIcon className="size-3.5" />
          重放
        </Button>
      </div>

      <div className="w-full max-w-[560px] rounded-2xl border border-border/80 bg-background/95 shadow-xs">
        <TranscriptViewerContainer
          alignment={alignment}
          hideAudioTags={hideAudioTags}
          simulated
          className="p-5"
        >
          <InteractiveTranscriptInner autoPlayKey={playKey} />
        </TranscriptViewerContainer>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground select-none">
        <input
          type="checkbox"
          checked={hideAudioTags}
          onChange={(e) => setHideAudioTags(e.target.checked)}
          className="size-3.5 accent-foreground"
        />
        隐藏音频情绪标签（hideAudioTags: 如 [softly] / [微笑]）
      </label>
    </div>
  )
}
