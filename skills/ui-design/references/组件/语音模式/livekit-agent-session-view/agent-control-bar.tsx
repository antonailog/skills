"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import {
  CheckIcon,
  ChevronDownIcon,
  Loader,
  MessageSquareTextIcon,
  MicIcon,
  MicOffIcon,
  MonitorUpIcon,
  PhoneOffIcon,
  SendHorizontal,
  VideoIcon,
  VideoOffIcon,
} from "lucide-react";
import { motion, type MotionProps } from "motion/react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import type { AgentControlBarControls } from "./types";

const MOTION_PROPS: MotionProps = {
  variants: {
    hidden: {
      height: 0,
      opacity: 0,
      marginBottom: 0,
    },
    visible: {
      height: "auto",
      opacity: 1,
      marginBottom: 12,
    },
  },
  initial: "hidden",
  transition: {
    duration: 0.3,
    ease: "easeOut",
  },
};

const AUDIO_DEVICES = [
  { id: "macbook-mic", label: "MacBook Pro Microphone" },
  { id: "airpods-pro", label: "AirPods Pro (Hands-Free)" },
  { id: "usb-mic", label: "Shure MV7 USB Mic" },
];

const VIDEO_DEVICES = [
  { id: "facetime-hd", label: "FaceTime HD Camera" },
  { id: "studio-cam", label: "Studio Display Camera" },
];

function MiniMicBars({ active, volume }: { active: boolean; volume: number }) {
  const heights = active
    ? [
        Math.max(4, Math.round(6 + volume * 9)),
        Math.max(5, Math.round(8 + volume * 10)),
        Math.max(4, Math.round(5 + volume * 8)),
      ]
    : [4, 4, 4];

  return (
    <span className="ml-0.5 inline-flex h-4 items-center gap-[2px]" aria-hidden>
      {heights.map((h, i) => (
        <span
          key={i}
          className={cn(
            "w-[2.5px] rounded-full transition-[height,opacity] duration-100",
            active ? "bg-current opacity-80" : "bg-current opacity-30"
          )}
          style={{ height: `${h}px` }}
        />
      ))}
    </span>
  );
}

function SplitDeviceControl({
  kind,
  enabled,
  volume,
  devices,
  selectedDevice,
  onToggle,
  onSelectDevice,
  disabled,
}: {
  kind: "mic" | "camera";
  enabled: boolean;
  volume?: number;
  devices: readonly { id: string; label: string }[];
  selectedDevice: string;
  onToggle: () => void;
  onSelectDevice: (id: string) => void;
  disabled?: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [menuOpen]);

  const offStyle =
    "bg-accent border-border text-destructive hover:bg-foreground/10 hover:border-foreground/12";
  const onStyle =
    "bg-accent/60 border-border/80 text-foreground hover:bg-foreground/10";

  return (
    <div ref={rootRef} className="relative flex items-center">
      <button
        type="button"
        disabled={disabled}
        aria-label={kind === "mic" ? "Toggle microphone" : "Toggle camera"}
        aria-pressed={enabled}
        data-state={enabled ? "on" : "off"}
        onClick={onToggle}
        className={cn(
          "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-l-full border border-r-0 px-3 text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
          enabled ? onStyle : offStyle
        )}
      >
        {kind === "mic" ? (
          <>
            {enabled ? (
              <MicIcon className="size-4" />
            ) : (
              <MicOffIcon className="size-4" />
            )}
            <MiniMicBars active={enabled} volume={volume ?? 0.3} />
          </>
        ) : enabled ? (
          <VideoIcon className="size-4" />
        ) : (
          <VideoOffIcon className="size-4" />
        )}
      </button>

      <button
        type="button"
        disabled={disabled}
        aria-label={
          kind === "mic" ? "Select audio input device" : "Select camera device"
        }
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((o) => !o)}
        className={cn(
          "inline-flex h-9 cursor-pointer items-center justify-center rounded-r-full border px-2 transition-colors disabled:pointer-events-none disabled:opacity-50",
          enabled ? onStyle : offStyle
        )}
      >
        <ChevronDownIcon
          className={cn(
            "size-3.5 transition-transform duration-150",
            menuOpen && "rotate-180"
          )}
        />
      </button>

      {menuOpen && (
        <div
          role="menu"
          className="absolute bottom-full left-0 z-50 mb-2 w-56 rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg"
        >
          <div className="px-2 py-1 text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
            {kind === "mic" ? "Microphone" : "Camera"}
          </div>
          {devices.map((dev) => {
            const active = dev.id === selectedDevice;
            return (
              <button
                key={dev.id}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  onSelectDevice(dev.id);
                  setMenuOpen(false);
                }}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors hover:bg-accent",
                  active && "bg-accent/70 font-medium"
                )}
              >
                <span className="truncate">{dev.label}</span>
                {active && <CheckIcon className="size-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function AgentChatInput({
  chatOpen,
  onSend,
  className,
}: {
  chatOpen: boolean;
  onSend: (message: string) => void;
  className?: string;
}) {
  const [isSending, setIsSending] = useState(false);
  const [message, setMessage] = useState("");
  const isDisabled = isSending || message.trim().length === 0;

  const handleSend = () => {
    if (isDisabled) return;
    setIsSending(true);
    const text = message.trim();
    onSend(text);
    setMessage("");
    window.setTimeout(() => setIsSending(false), 180);
  };

  return (
    <div
      className={cn(
        "mb-3 flex grow items-end gap-2 rounded-md pl-1 text-sm",
        className
      )}
    >
      <textarea
        value={message}
        disabled={!chatOpen || isSending}
        placeholder="Type something..."
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
          }
        }}
        onChange={(e) => setMessage(e.target.value)}
        className="field-sizing-content max-h-16 min-h-8 flex-1 resize-none bg-transparent py-2 [scrollbar-width:thin] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
      />
      <Button
        size="icon"
        type="button"
        disabled={isDisabled}
        variant={isDisabled ? "secondary" : "default"}
        title={isSending ? "Sending..." : "Send"}
        aria-label="Send message"
        onClick={handleSend}
        className="self-end rounded-full disabled:cursor-not-allowed"
      >
        {isSending ? <Loader className="animate-spin" /> : <SendHorizontal />}
      </Button>
    </div>
  );
}

export interface AgentControlBarProps extends ComponentProps<"div"> {
  variant?: "default" | "outline" | "livekit";
  controls?: AgentControlBarControls;
  isConnected: boolean;
  isChatOpen: boolean;
  micEnabled: boolean;
  micVolume: number;
  cameraEnabled: boolean;
  screenShareEnabled: boolean;
  onToggleMic: () => void;
  onToggleCamera: () => void;
  onToggleScreenShare: () => void;
  onIsChatOpenChange: (open: boolean) => void;
  onSendMessage: (message: string) => void;
  onDisconnect: () => void;
}

export function AgentControlBar({
  variant = "livekit",
  controls,
  isConnected,
  isChatOpen,
  micEnabled,
  micVolume,
  cameraEnabled,
  screenShareEnabled,
  onToggleMic,
  onToggleCamera,
  onToggleScreenShare,
  onIsChatOpenChange,
  onSendMessage,
  onDisconnect,
  className,
  ...props
}: AgentControlBarProps) {
  const [audioDevice, setAudioDevice] = useState(AUDIO_DEVICES[0]!.id);
  const [videoDevice, setVideoDevice] = useState(VIDEO_DEVICES[0]!.id);

  const visible = {
    leave: controls?.leave ?? true,
    microphone: controls?.microphone ?? true,
    camera: controls?.camera ?? true,
    screenShare: controls?.screenShare ?? true,
    chat: controls?.chat ?? true,
  };

  const toggleVariant2Class = (active: boolean) =>
    cn(
      "inline-flex size-9 cursor-pointer items-center justify-center rounded-full border transition-colors disabled:pointer-events-none disabled:opacity-50",
      active
        ? "border-blue-700/15 bg-blue-500/20 text-blue-700 hover:bg-blue-500/30 dark:bg-blue-500/20 dark:text-blue-300"
        : "border-border bg-accent text-foreground hover:border-foreground/12 hover:bg-foreground/10"
    );

  return (
    <div
      aria-label="Voice assistant controls"
      className={cn(
        "@container/agent-control-bar bg-background border-input/50 dark:border-muted flex flex-col border p-3 shadow-md",
        variant === "livekit" ? "rounded-[31px]" : "rounded-lg",
        className
      )}
      {...props}
    >
      <motion.div
        {...MOTION_PROPS}
        animate={isChatOpen ? "visible" : "hidden"}
        className={cn(
          "border-input/50 flex w-full items-start overflow-hidden",
          isChatOpen && "border-b"
        )}
      >
        <AgentChatInput chatOpen={isChatOpen} onSend={onSendMessage} />
      </motion.div>

      <div className="flex items-center gap-1.5">
        <div className="flex grow flex-wrap items-center gap-1.5">
          {visible.microphone && (
            <SplitDeviceControl
              kind="mic"
              enabled={micEnabled}
              volume={micVolume}
              devices={AUDIO_DEVICES}
              selectedDevice={audioDevice}
              onToggle={onToggleMic}
              onSelectDevice={setAudioDevice}
              disabled={!isConnected}
            />
          )}

          {visible.camera && (
            <SplitDeviceControl
              kind="camera"
              enabled={cameraEnabled}
              devices={VIDEO_DEVICES}
              selectedDevice={videoDevice}
              onToggle={onToggleCamera}
              onSelectDevice={setVideoDevice}
              disabled={!isConnected}
            />
          )}

          {visible.screenShare && (
            <button
              type="button"
              disabled={!isConnected}
              aria-label="Toggle screen share"
              aria-pressed={screenShareEnabled}
              data-state={screenShareEnabled ? "on" : "off"}
              onClick={onToggleScreenShare}
              className={toggleVariant2Class(screenShareEnabled)}
            >
              <MonitorUpIcon className="size-4" />
            </button>
          )}

          {visible.chat && (
            <button
              type="button"
              disabled={!isConnected}
              aria-label="Toggle transcript"
              aria-pressed={isChatOpen}
              data-state={isChatOpen ? "on" : "off"}
              onClick={() => onIsChatOpenChange(!isChatOpen)}
              className={toggleVariant2Class(isChatOpen)}
            >
              <MessageSquareTextIcon className="size-4" />
            </button>
          )}
        </div>

        {visible.leave && (
          <Button
            type="button"
            variant="ghost"
            onClick={onDisconnect}
            disabled={!isConnected}
            aria-label="End call"
            className="h-9 gap-1.5 rounded-full bg-destructive/10 px-3.5 font-mono text-xs font-bold tracking-wider text-destructive hover:bg-destructive/20 hover:text-destructive dark:bg-destructive/15 dark:hover:bg-destructive/25"
          >
            <PhoneOffIcon className="size-4" />
            <span className="hidden uppercase @sm/agent-control-bar:inline">
              End{" "}
              <span className="hidden @md/agent-control-bar:inline">call</span>
            </span>
          </Button>
        )}
      </div>
    </div>
  );
}
