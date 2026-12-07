// 来源：https://ui.elevenlabs.io/docs/components/voice-button （elevenlabs/ui，MIT）
// 移植改动：为内嵌 LiveWaveform 增加 simulated 波形模式，在无麦克风权限时也能完整演示录音实时对称声波；不绑定全局快捷键以免与其他候选冲突。

import { useEffect, useRef, useState } from "react"
import { MicIcon, RotateCcwIcon } from "lucide-react"
import { VariantTabs } from "@/lib/variant-tabs"
import { Button } from "@/ui/button"
import { VoiceButton, type VoiceButtonState } from "./voice-button"

const MODES = [
  { key: "interactive", label: "交互体验" },
  { key: "states", label: "五态一览" },
] as const

type DemoMode = (typeof MODES)[number]["key"]

const STATE_META: Record<VoiceButtonState, { label: string; hint: string }> = {
  idle: { label: "待机 (idle)", hint: "点击按钮开始录音，再次点击结束并转写" },
  recording: { label: "录音中 (recording)", hint: "正在采集语音，再次点击停止录音" },
  processing: { label: "处理中 (processing)", hint: "正在识别并生成转写文本..." },
  success: { label: "完成 (success)", hint: "已转写：\"帮我总结今天的会议要点\"" },
  error: { label: "失败 (error)", hint: "模拟网络超时，请重试" },
}

export default function ElevenlabsVoiceButtonDemo() {
  const [mode, setMode] = useState<DemoMode>("interactive")
  const [state, setState] = useState<VoiceButtonState>("idle")
  const [simulateError, setSimulateError] = useState(false)
  const timersRef = useRef<number[]>([])

  const clearTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id)
    }
    timersRef.current = []
  }

  useEffect(() => clearTimers, [])

  const triggerFinish = (fail: boolean) => {
    clearTimers()
    setState("processing")
    const t1 = window.setTimeout(() => {
      setState(fail ? "error" : "success")
      const t2 = window.setTimeout(() => {
        setState("idle")
      }, 1500)
      timersRef.current.push(t2)
    }, 1200)
    timersRef.current.push(t1)
  }

  const handlePress = () => {
    if (state === "idle") {
      clearTimers()
      setState("recording")
    } else if (state === "recording") {
      triggerFinish(simulateError)
    }
  }

  const handleReplay = () => {
    clearTimers()
    setState("recording")
    const t0 = window.setTimeout(() => {
      triggerFinish(simulateError)
    }, 1800)
    timersRef.current.push(t0)
  }

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <VariantTabs
          items={MODES}
          value={mode}
          onChange={setMode}
          ariaLabel="演示模式"
        />
        {mode === "interactive" && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleReplay}
            className="h-8 gap-1.5 text-xs"
          >
            <RotateCcwIcon className="size-3.5" />
            重放全流程
          </Button>
        )}
      </div>

      {mode === "interactive" ? (
        <div className="flex w-full max-w-[520px] flex-col items-center gap-5 rounded-2xl border border-border/80 bg-background/90 px-6 py-8 shadow-xs">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <VoiceButton
              state={state}
              onPress={handlePress}
              label="Voice"
              trailing="⌥Space"
              simulatedWaveform
            />
            <VoiceButton
              state={state}
              onPress={handlePress}
              size="icon"
              variant="outline"
              icon={<MicIcon className="size-4" />}
              simulatedWaveform
              aria-label="Icon Voice Button"
            />
          </div>

          <div className="flex flex-col items-center gap-1 text-center">
            <span className="font-mono text-xs font-medium text-foreground">
              {STATE_META[state].label}
            </span>
            <p className="text-xs text-muted-foreground">
              {STATE_META[state].hint}
            </p>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground select-none">
            <input
              type="checkbox"
              checked={simulateError}
              onChange={(e) => setSimulateError(e.target.checked)}
              className="size-3.5 accent-foreground"
            />
            停止录音后模拟错误反馈 (error)
          </label>
        </div>
      ) : (
        <div className="grid w-full max-w-[560px] grid-cols-1 gap-3 rounded-2xl border border-border/80 bg-background/90 p-5 shadow-xs sm:grid-cols-2">
          {(
            [
              { s: "idle", desc: "待机 · 展示快捷键" },
              { s: "recording", desc: "录音中 · 实时内嵌波形" },
              { s: "processing", desc: "处理中 · 平滑波浪" },
              { s: "success", desc: "成功 · 对勾反馈" },
              { s: "error", desc: "错误 · 红色叉号" },
            ] as const
          ).map(({ s, desc }) => (
            <div
              key={s}
              className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/25 px-3.5 py-2.5"
            >
              <span className="text-xs text-muted-foreground">{desc}</span>
              <VoiceButton
                state={s}
                label="Voice"
                trailing="⌥Space"
                feedbackDuration={60_000_000}
                simulatedWaveform
              />
            </div>
          ))}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/25 px-3.5 py-2.5">
            <span className="text-xs text-muted-foreground">图标按钮 · 录音态</span>
            <div className="flex items-center gap-2">
              <VoiceButton
                state="idle"
                size="icon"
                icon={<MicIcon className="size-4" />}
                simulatedWaveform
              />
              <VoiceButton
                state="recording"
                size="icon"
                icon={<MicIcon className="size-4" />}
                simulatedWaveform
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
