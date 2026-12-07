"use client"

import * as React from "react"
import {
  ArrowUpIcon,
  ChevronDown,
  Keyboard,
  Mic,
  MicOff,
  PhoneIcon,
  XIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/ui/button"
import { Separator } from "@/ui/separator"
import { Textarea } from "@/ui/textarea"
import { LiveWaveform } from "./live-waveform"

export type ConversationBarStatus =
  | "disconnected"
  | "connecting"
  | "connected"
  | "error"

export interface ConversationBarProps {
  status: ConversationBarStatus
  isMuted: boolean
  keyboardOpen: boolean
  onStartOrEnd: () => void
  onToggleMute: () => void
  onKeyboardOpenChange: (open: boolean) => void
  onSendMessage?: (message: string) => void
  onContextualUpdate?: (draft: string) => void
  idleLabel?: string
  className?: string
  waveformClassName?: string
}

export const ConversationBar = React.forwardRef<
  HTMLDivElement,
  ConversationBarProps
>(
  (
    {
      status,
      isMuted,
      keyboardOpen,
      onStartOrEnd,
      onToggleMute,
      onKeyboardOpenChange,
      onSendMessage,
      onContextualUpdate,
      idleLabel = "Customer Support",
      className,
      waveformClassName,
    },
    ref
  ) => {
    const [textInput, setTextInput] = React.useState("")
    const isConnected = status === "connected"

    const handleSendText = React.useCallback(() => {
      if (!textInput.trim() || !isConnected) return
      const messageToSend = textInput.trim()
      setTextInput("")
      onSendMessage?.(messageToSend)
    }, [textInput, isConnected, onSendMessage])

    const handleTextChange = React.useCallback(
      (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value
        setTextInput(value)
        if (value.trim() && isConnected) {
          onContextualUpdate?.(value)
        }
      },
      [isConnected, onContextualUpdate]
    )

    const handleKeyDown = React.useCallback(
      (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault()
          handleSendText()
        }
      },
      [handleSendText]
    )

    return (
      <div
        ref={ref}
        className={cn("flex w-full items-end justify-center p-4", className)}
      >
        <div
          data-slot="card"
          className="bg-card text-card-foreground m-0 flex w-full flex-col gap-0 overflow-hidden rounded-xl border p-0 shadow-lg"
        >
          <div className="flex flex-col-reverse">
            <div>
              {keyboardOpen && <Separator />}
              <div className="flex items-center justify-between gap-2 p-2">
                <div className="h-8 w-[120px] md:h-10">
                  <div
                    className={cn(
                      "flex h-full items-center gap-2 rounded-md py-1",
                      "bg-foreground/5 text-foreground/70"
                    )}
                  >
                    <div className="h-full flex-1">
                      <div
                        className={cn(
                          "relative flex h-full w-full shrink-0 items-center justify-center overflow-hidden rounded-sm",
                          waveformClassName
                        )}
                      >
                        <LiveWaveform
                          key={
                            status === "disconnected" || status === "error"
                              ? "idle"
                              : "active"
                          }
                          demo={true}
                          active={isConnected && !isMuted}
                          processing={status === "connecting"}
                          barWidth={3}
                          barGap={1}
                          barRadius={4}
                          fadeEdges={true}
                          fadeWidth={24}
                          sensitivity={1.8}
                          smoothingTimeConstant={0.85}
                          height={20}
                          mode="static"
                          className={cn(
                            "h-full w-full transition-opacity duration-300",
                            (status === "disconnected" ||
                              status === "error") &&
                              "opacity-0"
                          )}
                        />
                        {(status === "disconnected" || status === "error") && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-foreground/50 text-[10px] font-medium">
                              {idleLabel}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={onToggleMute}
                    aria-label={isMuted ? "Unmute microphone" : "Mute microphone"}
                    aria-pressed={isMuted}
                    className={cn(isMuted ? "bg-foreground/5" : "")}
                    disabled={!isConnected}
                  >
                    {isMuted ? <MicOff /> : <Mic />}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onKeyboardOpenChange(!keyboardOpen)}
                    aria-label={
                      keyboardOpen ? "Hide text input" : "Show text input"
                    }
                    aria-pressed={keyboardOpen}
                    className="relative"
                    disabled={!isConnected}
                  >
                    <Keyboard
                      className={
                        "h-5 w-5 transform-gpu transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] " +
                        (keyboardOpen
                          ? "scale-75 opacity-0"
                          : "scale-100 opacity-100")
                      }
                    />
                    <ChevronDown
                      className={
                        "absolute inset-0 m-auto h-5 w-5 transform-gpu transition-all delay-50 duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] " +
                        (keyboardOpen
                          ? "scale-100 opacity-100"
                          : "scale-75 opacity-0")
                      }
                    />
                  </Button>
                  <Separator
                    orientation="vertical"
                    className="mx-1 data-[orientation=vertical]:h-5"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={onStartOrEnd}
                    aria-label={
                      isConnected || status === "connecting"
                        ? "End conversation"
                        : "Start conversation"
                    }
                  >
                    {isConnected || status === "connecting" ? (
                      <XIcon className="h-5 w-5" />
                    ) : (
                      <PhoneIcon className="h-5 w-5" />
                    )}
                  </Button>
                </div>
              </div>
            </div>

            <div
              className={cn(
                "overflow-hidden transition-all duration-300 ease-out",
                keyboardOpen ? "max-h-[120px]" : "max-h-0"
              )}
            >
              <div className="relative px-2 pt-2 pb-2">
                <Textarea
                  value={textInput}
                  onChange={handleTextChange}
                  onKeyDown={handleKeyDown}
                  placeholder="Enter your message..."
                  className="min-h-[100px] resize-none border-0 pr-12 shadow-none focus-visible:ring-0"
                  disabled={!isConnected}
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={handleSendText}
                  disabled={!textInput.trim() || !isConnected}
                  aria-label="Send message"
                  className="absolute right-3 bottom-3 h-8 w-8"
                >
                  <ArrowUpIcon className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }
)

ConversationBar.displayName = "ConversationBar"
