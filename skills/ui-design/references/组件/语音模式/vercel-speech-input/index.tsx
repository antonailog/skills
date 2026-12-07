// 来源：https://elements.ai-sdk.dev/components/speech-input （vercel/ai-elements，Apache-2.0）
// 移植改动：内置 shadcn Spinner 避免缺组件，增加 simulatedMode 在无麦克风权限下演示 Web Speech 实时吐字、MediaRecorder 录音+转写加载、不支持环境禁用三态。

import { useCallback, useState } from "react"
import { Trash2Icon } from "lucide-react"
import { VariantTabs } from "@/lib/variant-tabs"
import { Button } from "@/ui/button"
import { SpeechInput, type SpeechInputMode } from "./speech-input"

const MODES = [
  { key: "speech-recognition", label: "Web Speech 实时听写" },
  { key: "media-recorder", label: "MediaRecorder 录音转写" },
  { key: "none", label: "不支持禁用态" },
] as const

export default function VercelSpeechInputDemo() {
  const [mode, setMode] = useState<SpeechInputMode>("speech-recognition")
  const [transcript, setTranscript] = useState("")
  const [status, setStatus] = useState({ isListening: false, isProcessing: false })

  const handleTranscriptionChange = useCallback((chunk: string) => {
    setTranscript((prev) => (prev ? `${prev}${chunk}` : chunk))
  }, [])

  const handleAudioRecorded = useCallback(async (_blob: Blob) => {
    await new Promise((resolve) => window.setTimeout(resolve, 1300))
    return "已完成 MediaRecorder 录音并上传至转写接口：语音输入已转为文本。"
  }, [])

  const statusText = status.isProcessing
    ? "正在调用 onAudioRecorded 转写音频..."
    : status.isListening
      ? mode === "speech-recognition"
        ? "聆听中 · 实时分段吐字（再次点击停止）"
        : "录音中 · 再次点击停止并触发转写"
      : mode === "none"
        ? "当前环境不支持语音 API，按钮自动禁用"
        : "点击麦克风按钮开始听写"

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <VariantTabs
        items={MODES}
        value={mode}
        onChange={(next) => {
          setMode(next)
          setTranscript("")
        }}
        ariaLabel="听写引擎模式"
      />

      <div className="flex w-full max-w-[520px] flex-col items-center gap-5 rounded-2xl border border-border/80 bg-background/90 p-6 shadow-xs">
        <div className="flex h-20 items-center justify-center">
          <SpeechInput
            size="icon"
            className="size-12"
            simulatedMode={mode}
            onTranscriptionChange={handleTranscriptionChange}
            onAudioRecorded={handleAudioRecorded}
            onStateChange={setStatus}
          />
        </div>

        <p className="text-center text-xs text-muted-foreground">{statusText}</p>

        <div className="w-full rounded-xl border border-border/70 bg-muted/35 p-3.5">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[11px] font-medium text-muted-foreground">
              转写输出
            </span>
            {transcript && (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => setTranscript("")}
                className="h-5 gap-1 px-1.5 text-[11px] text-muted-foreground"
              >
                <Trash2Icon className="size-3" />
                清空
              </Button>
            )}
          </div>
          <p className="min-h-[44px] text-sm leading-relaxed text-foreground">
            {transcript || (
              <span className="text-muted-foreground/70">
                点击上方麦克风开始体验三层扩散脉冲环与转写输出...
              </span>
            )}
          </p>
        </div>
      </div>
    </div>
  )
}
