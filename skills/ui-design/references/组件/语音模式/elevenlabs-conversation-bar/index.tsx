// 来源：https://ui.elevenlabs.io/docs/components/conversation-bar （elevenlabs/ui，MIT）
// 移植改动：去掉 @elevenlabs/react 的 WebRTC 连接钩子与真实麦克风申请，改为本地状态机 + LiveWaveform 模拟对称声波，完整还原待拨通、连接中、通话中实时波形、静音、键盘抽屉展开与混合文字插话交互。

import { useCallback, useEffect, useRef, useState } from "react"
import { VariantTabs } from "@/lib/variant-tabs"
import { cn } from "@/lib/utils"
import {
  ConversationBar,
  type ConversationBarStatus,
} from "./conversation-bar"

const PRESETS = [
  { key: "connected", label: "通话中" },
  { key: "keyboard", label: "语音+文字双模" },
  { key: "connecting", label: "连接中" },
  { key: "disconnected", label: "待拨通" },
] as const

type PresetKey = (typeof PRESETS)[number]["key"]

interface LogMessage {
  id: string
  role: "user" | "agent" | "system"
  text: string
}

const AGENT_REPLIES = [
  "Got it — I've pulled up your order #4821 and queued a priority replacement.",
  "Sure thing! Switching your delivery address now. Anything else I can help with?",
  "Confirmed. I just emailed the updated invoice to your account address.",
]

export default function ElevenlabsConversationBarDemo() {
  const [preset, setPreset] = useState<PresetKey>("connected")
  const [status, setStatus] = useState<ConversationBarStatus>("connected")
  const [isMuted, setIsMuted] = useState(false)
  const [keyboardOpen, setKeyboardOpen] = useState(false)
  const [messages, setMessages] = useState<LogMessage[]>([
    {
      id: "m-1",
      role: "agent",
      text: "Hi! I'm connected over voice. Speak anytime, or tap the keyboard icon to type a note.",
    },
  ])
  const connectTimerRef = useRef<number | null>(null)
  const replyTimerRef = useRef<number | null>(null)
  const replyIdxRef = useRef(0)

  const clearTimers = useCallback(() => {
    if (connectTimerRef.current !== null) {
      window.clearTimeout(connectTimerRef.current)
      connectTimerRef.current = null
    }
    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current)
      replyTimerRef.current = null
    }
  }, [])

  useEffect(() => clearTimers, [clearTimers])

  const applyPreset = (next: PresetKey) => {
    clearTimers()
    setPreset(next)
    if (next === "connected") {
      setStatus("connected")
      setIsMuted(false)
      setKeyboardOpen(false)
    } else if (next === "keyboard") {
      setStatus("connected")
      setIsMuted(false)
      setKeyboardOpen(true)
    } else if (next === "connecting") {
      setStatus("connecting")
      setIsMuted(false)
      setKeyboardOpen(false)
    } else {
      setStatus("disconnected")
      setIsMuted(false)
      setKeyboardOpen(false)
    }
  }

  const handleStartOrEnd = useCallback(() => {
    clearTimers()
    if (status === "connected" || status === "connecting") {
      setStatus("disconnected")
      setKeyboardOpen(false)
      setIsMuted(false)
      setPreset("disconnected")
      setMessages((prev) => [
        ...prev.slice(-3),
        { id: `sys-${Date.now()}`, role: "system", text: "Call disconnected." },
      ])
    } else {
      setStatus("connecting")
      setPreset("connecting")
      setMessages((prev) => [
        ...prev.slice(-3),
        {
          id: `sys-${Date.now()}`,
          role: "system",
          text: "Connecting to Customer Support…",
        },
      ])
      connectTimerRef.current = window.setTimeout(() => {
        setStatus("connected")
        setPreset("connected")
        setMessages((prev) => [
          ...prev.slice(-3),
          {
            id: `a-${Date.now()}`,
            role: "agent",
            text: "Connected! How can I help you today?",
          },
        ])
      }, 1100)
    }
  }, [status, clearTimers])

  const handleSendMessage = useCallback((text: string) => {
    setMessages((prev) => [
      ...prev.slice(-3),
      { id: `u-${Date.now()}`, role: "user", text },
    ])
    const reply = AGENT_REPLIES[replyIdxRef.current % AGENT_REPLIES.length]!
    replyIdxRef.current += 1
    replyTimerRef.current = window.setTimeout(() => {
      setMessages((prev) => [
        ...prev.slice(-3),
        { id: `a-${Date.now()}`, role: "agent", text: reply },
      ])
    }, 650)
  }, [])

  return (
    <div className="flex w-full max-w-[460px] flex-col items-center gap-4">
      <VariantTabs
        items={PRESETS}
        value={preset}
        onChange={applyPreset}
        ariaLabel="通话状态"
      />

      <div className="flex w-full flex-col justify-between overflow-hidden rounded-2xl border border-border/80 bg-background/80 shadow-xs">
        <div className="flex min-h-[124px] flex-col justify-end gap-2 px-4 pt-4 pb-1">
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span
                className={cn(
                  "size-2 rounded-full",
                  status === "connected" && !isMuted && "bg-emerald-500",
                  status === "connected" && isMuted && "bg-amber-500",
                  status === "connecting" && "animate-pulse bg-blue-500",
                  status === "disconnected" && "bg-muted-foreground/40"
                )}
              />
              {status === "connected"
                ? isMuted
                  ? "Connected · Muted"
                  : "Connected · Voice live"
                : status === "connecting"
                  ? "Connecting…"
                  : "Disconnected"}
            </span>
            <span className="font-mono text-[10px]">
              {keyboardOpen ? "hybrid text" : "voice bar"}
            </span>
          </div>

          <div className="flex flex-col gap-1.5 py-1">
            {messages.map((m) => (
              <div
                key={m.id}
                className={cn(
                  "text-xs leading-relaxed",
                  m.role === "system" &&
                    "text-center font-mono text-[11px] text-muted-foreground/75",
                  m.role === "user" &&
                    "ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3 py-1.5 text-primary-foreground",
                  m.role === "agent" &&
                    "mr-auto max-w-[88%] rounded-2xl rounded-bl-sm bg-muted px-3 py-1.5 text-foreground"
                )}
              >
                {m.text}
              </div>
            ))}
          </div>
        </div>

        <ConversationBar
          status={status}
          isMuted={isMuted}
          keyboardOpen={keyboardOpen}
          onStartOrEnd={handleStartOrEnd}
          onToggleMute={() => setIsMuted((m) => !m)}
          onKeyboardOpenChange={(open) => {
            setKeyboardOpen(open)
            if (status === "connected") {
              setPreset(open ? "keyboard" : "connected")
            }
          }}
          onSendMessage={handleSendMessage}
        />
      </div>
    </div>
  )
}
