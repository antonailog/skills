"use client"

import { Button } from "@/ui/button"
import { cn } from "@/lib/utils"
import { Loader2Icon, MicIcon, SquareIcon } from "lucide-react"
import type { ComponentProps } from "react"
import { useCallback, useEffect, useRef, useState } from "react"

function Spinner({ className, ...props }: ComponentProps<"svg">) {
  return (
    <Loader2Icon
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  )
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  start(): void
  stop(): void
  onstart: ((this: SpeechRecognition, ev: Event) => void) | null
  onend: ((this: SpeechRecognition, ev: Event) => void) | null
  onresult:
    | ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => void)
    | null
  onerror:
    | ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => void)
    | null
}

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList
  resultIndex: number
}

interface SpeechRecognitionResultList {
  readonly length: number
  item(index: number): SpeechRecognitionResult
  [index: number]: SpeechRecognitionResult
}

interface SpeechRecognitionResult {
  readonly length: number
  item(index: number): SpeechRecognitionAlternative
  [index: number]: SpeechRecognitionAlternative
  isFinal: boolean
}

interface SpeechRecognitionAlternative {
  transcript: string
  confidence: number
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition
    webkitSpeechRecognition: new () => SpeechRecognition
  }
}

export type SpeechInputMode = "speech-recognition" | "media-recorder" | "none"

export type SpeechInputProps = ComponentProps<typeof Button> & {
  onTranscriptionChange?: (text: string) => void
  onAudioRecorded?: (audioBlob: Blob) => Promise<string>
  lang?: string
  /** Demo 模式下不申请真实麦克风权限，改用本地模拟双引擎 */
  simulatedMode?: SpeechInputMode
  simulatedPhrases?: string[]
  onStateChange?: (state: { isListening: boolean; isProcessing: boolean }) => void
}

const detectSpeechInputMode = (): SpeechInputMode => {
  if (typeof window === "undefined") {
    return "none"
  }

  if ("SpeechRecognition" in window || "webkitSpeechRecognition" in window) {
    return "speech-recognition"
  }

  if ("MediaRecorder" in window && "mediaDevices" in navigator) {
    return "media-recorder"
  }

  return "none"
}

const DEFAULT_SIMULATED_PHRASES = [
  "请帮我整理",
  "今天下午的产品评审纪要，",
  "重点列出下周要交付的三项需求。",
]

export const SpeechInput = ({
  className,
  onTranscriptionChange,
  onAudioRecorded,
  lang = "en-US",
  simulatedMode,
  simulatedPhrases = DEFAULT_SIMULATED_PHRASES,
  onStateChange,
  ...props
}: SpeechInputProps) => {
  const [isListening, setIsListening] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [detectedMode] = useState<SpeechInputMode>(detectSpeechInputMode)
  const mode = simulatedMode ?? detectedMode
  const isSimulated = simulatedMode !== undefined
  const [isRecognitionReady, setIsRecognitionReady] = useState(isSimulated)
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const simTimersRef = useRef<number[]>([])
  const onTranscriptionChangeRef = useRef<
    SpeechInputProps["onTranscriptionChange"]
  >(onTranscriptionChange)
  const onAudioRecordedRef =
    useRef<SpeechInputProps["onAudioRecorded"]>(onAudioRecorded)

  onTranscriptionChangeRef.current = onTranscriptionChange
  onAudioRecordedRef.current = onAudioRecorded

  useEffect(() => {
    onStateChange?.({ isListening, isProcessing })
  }, [isListening, isProcessing, onStateChange])

  const clearSimTimers = useCallback(() => {
    for (const id of simTimersRef.current) {
      window.clearTimeout(id)
    }
    simTimersRef.current = []
  }, [])

  // Reset simulated state when simulatedMode changes
  useEffect(() => {
    if (!isSimulated) return
    clearSimTimers()
    setIsListening(false)
    setIsProcessing(false)
    setIsRecognitionReady(simulatedMode === "speech-recognition")
    return clearSimTimers
  }, [isSimulated, simulatedMode, clearSimTimers])

  // Initialize real Speech Recognition when not simulated
  useEffect(() => {
    if (isSimulated || mode !== "speech-recognition") {
      return
    }

    const SpeechRecognitionCtor =
      window.SpeechRecognition || window.webkitSpeechRecognition
    const speechRecognition = new SpeechRecognitionCtor()

    speechRecognition.continuous = true
    speechRecognition.interimResults = true
    speechRecognition.lang = lang

    const handleStart = () => setIsListening(true)
    const handleEnd = () => setIsListening(false)

    const handleResult = (event: Event) => {
      const speechEvent = event as SpeechRecognitionEvent
      let finalTranscript = ""

      for (
        let i = speechEvent.resultIndex;
        i < speechEvent.results.length;
        i += 1
      ) {
        const result = speechEvent.results[i]
        if (result.isFinal) {
          finalTranscript += result[0]?.transcript ?? ""
        }
      }

      if (finalTranscript) {
        onTranscriptionChangeRef.current?.(finalTranscript)
      }
    }

    const handleError = () => setIsListening(false)

    speechRecognition.addEventListener("start", handleStart)
    speechRecognition.addEventListener("end", handleEnd)
    speechRecognition.addEventListener("result", handleResult)
    speechRecognition.addEventListener("error", handleError)

    recognitionRef.current = speechRecognition
    setIsRecognitionReady(true)

    return () => {
      speechRecognition.removeEventListener("start", handleStart)
      speechRecognition.removeEventListener("end", handleEnd)
      speechRecognition.removeEventListener("result", handleResult)
      speechRecognition.removeEventListener("error", handleError)
      speechRecognition.stop()
      recognitionRef.current = null
      setIsRecognitionReady(false)
    }
  }, [isSimulated, mode, lang])

  // Cleanup MediaRecorder and stream on unmount
  useEffect(
    () => () => {
      clearSimTimers()
      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.stop()
      }
      if (streamRef.current) {
        for (const track of streamRef.current.getTracks()) {
          track.stop()
        }
      }
    },
    [clearSimTimers]
  )

  const startMediaRecorder = useCallback(async () => {
    if (!onAudioRecordedRef.current) {
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const mediaRecorder = new MediaRecorder(stream)
      audioChunksRef.current = []

      const handleDataAvailable = (event: BlobEvent) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      const handleStop = async () => {
        for (const track of stream.getTracks()) {
          track.stop()
        }
        streamRef.current = null

        const audioBlob = new Blob(audioChunksRef.current, {
          type: "audio/webm",
        })

        if (audioBlob.size > 0 && onAudioRecordedRef.current) {
          setIsProcessing(true)
          try {
            const transcript = await onAudioRecordedRef.current(audioBlob)
            if (transcript) {
              onTranscriptionChangeRef.current?.(transcript)
            }
          } catch {
            // Error handling delegated to caller
          } finally {
            setIsProcessing(false)
          }
        }
      }

      const handleError = () => {
        setIsListening(false)
        for (const track of stream.getTracks()) {
          track.stop()
        }
        streamRef.current = null
      }

      mediaRecorder.addEventListener("dataavailable", handleDataAvailable)
      mediaRecorder.addEventListener("stop", handleStop)
      mediaRecorder.addEventListener("error", handleError)

      mediaRecorderRef.current = mediaRecorder
      mediaRecorder.start()
      setIsListening(true)
    } catch {
      setIsListening(false)
    }
  }, [])

  const stopMediaRecorder = useCallback(() => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop()
    }
    setIsListening(false)
  }, [])

  const toggleListening = useCallback(() => {
    if (isSimulated) {
      if (mode === "speech-recognition") {
        if (isListening) {
          clearSimTimers()
          setIsListening(false)
        } else {
          clearSimTimers()
          setIsListening(true)
          simulatedPhrases.forEach((phrase, idx) => {
            const id = window.setTimeout(() => {
              onTranscriptionChangeRef.current?.(phrase)
            }, (idx + 1) * 750)
            simTimersRef.current.push(id)
          })
          const doneId = window.setTimeout(() => {
            setIsListening(false)
          }, (simulatedPhrases.length + 1) * 750)
          simTimersRef.current.push(doneId)
        }
      } else if (mode === "media-recorder") {
        if (isListening) {
          clearSimTimers()
          setIsListening(false)
          setIsProcessing(true)
          const fakeBlob = new Blob(["simulated-audio"], { type: "audio/webm" })
          const run = async () => {
            try {
              const transcript = onAudioRecordedRef.current
                ? await onAudioRecordedRef.current(fakeBlob)
                : simulatedPhrases.join("")
              if (transcript) {
                onTranscriptionChangeRef.current?.(transcript)
              }
            } finally {
              setIsProcessing(false)
            }
          }
          void run()
        } else {
          setIsListening(true)
        }
      }
      return
    }

    if (mode === "speech-recognition" && recognitionRef.current) {
      if (isListening) {
        recognitionRef.current.stop()
      } else {
        recognitionRef.current.start()
      }
    } else if (mode === "media-recorder") {
      if (isListening) {
        stopMediaRecorder()
      } else {
        void startMediaRecorder()
      }
    }
  }, [
    isSimulated,
    mode,
    isListening,
    clearSimTimers,
    simulatedPhrases,
    startMediaRecorder,
    stopMediaRecorder,
  ])

  const isDisabled =
    mode === "none" ||
    (mode === "speech-recognition" && !isRecognitionReady) ||
    (mode === "media-recorder" && !onAudioRecorded) ||
    isProcessing

  return (
    <div className="relative inline-flex items-center justify-center">
      {isListening &&
        [0, 1, 2].map((index) => (
          <div
            className="pointer-events-none absolute inset-0 animate-ping rounded-full border-2 border-red-400/30"
            key={index}
            style={{
              animationDelay: `${index * 0.3}s`,
              animationDuration: "2s",
            }}
          />
        ))}

      <Button
        className={cn(
          "relative z-10 rounded-full transition-all duration-300",
          isListening
            ? "bg-destructive text-white hover:bg-destructive/80 hover:text-white"
            : "bg-primary text-primary-foreground hover:bg-primary/80 hover:text-primary-foreground",
          className
        )}
        disabled={isDisabled}
        onClick={toggleListening}
        aria-label={isListening ? "停止语音听写" : "开始语音听写"}
        {...props}
      >
        {isProcessing && <Spinner />}
        {!isProcessing && isListening && <SquareIcon className="size-4" />}
        {!(isProcessing || isListening) && <MicIcon className="size-4" />}
      </Button>
    </div>
  )
}
