"use client";

import { MonitorIcon, PhoneIcon, UserRoundIcon } from "lucide-react";
import { AnimatePresence, motion, type MotionProps } from "motion/react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { AgentChatTranscript } from "./agent-chat-transcript";
import { AgentControlBar } from "./agent-control-bar";
import { AudioVisualizerStage } from "./visualizers";
import type {
  AgentControlBarControls,
  DemoAgentState,
  TranscriptMessage,
  VisualizerType,
} from "./types";

const ANIMATION_TRANSITION: MotionProps["transition"] = {
  type: "spring",
  stiffness: 675,
  damping: 75,
  mass: 1,
};

const CHAT_MOTION_PROPS: MotionProps = {
  variants: {
    hidden: {
      opacity: 0,
      transition: { ease: "easeOut", duration: 0.25 },
    },
    visible: {
      opacity: 1,
      transition: { delay: 0.15, ease: "easeOut", duration: 0.25 },
    },
  },
  initial: "hidden",
  animate: "visible",
  exit: "hidden",
};

function Fade({
  top = false,
  bottom = false,
  className,
}: {
  top?: boolean;
  bottom?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "from-background pointer-events-none h-4 bg-linear-to-b to-transparent",
        top && "bg-linear-to-b",
        bottom && "bg-linear-to-t",
        className
      )}
    />
  );
}

export interface AgentSessionBlockProps {
  visualizerType: VisualizerType;
  agentState: DemoAgentState;
  volume: number;
  volumeBands: number[];
  messages: TranscriptMessage[];
  isConnected: boolean;
  isChatOpen: boolean;
  micEnabled: boolean;
  cameraEnabled: boolean;
  screenShareEnabled: boolean;
  preConnectMessage?: string;
  controls?: AgentControlBarControls;
  onToggleMic: () => void;
  onToggleCamera: () => void;
  onToggleScreenShare: () => void;
  onIsChatOpenChange: (open: boolean) => void;
  onSendMessage: (message: string) => void;
  onDisconnect: () => void;
  onReconnect: () => void;
  className?: string;
}

export function AgentSessionView_01({
  visualizerType,
  agentState,
  volume,
  volumeBands,
  messages,
  isConnected,
  isChatOpen,
  micEnabled,
  cameraEnabled,
  screenShareEnabled,
  preConnectMessage = "Agent is listening, ask it a question",
  controls = {
    leave: true,
    microphone: true,
    camera: true,
    screenShare: true,
    chat: true,
  },
  onToggleMic,
  onToggleCamera,
  onToggleScreenShare,
  onIsChatOpenChange,
  onSendMessage,
  onDisconnect,
  onReconnect,
  className,
}: AgentSessionBlockProps) {
  const hasSecondTile = cameraEnabled || screenShareEnabled;
  const animationDelay = isChatOpen ? 0 : 0.1;

  return (
    <section
      className={cn(
        "@container/agent-session-block bg-background relative z-10 h-full w-full overflow-hidden",
        className
      )}
    >
      <Fade top className="absolute inset-x-4 top-0 z-10 h-24" />

      {/* Disconnected State Overlay */}
      {!isConnected && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-4 bg-background/90 px-6 text-center backdrop-blur-xs">
          <div className="flex size-14 items-center justify-center rounded-full border border-border bg-muted/60 text-muted-foreground">
            <PhoneIcon className="size-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">
              Agent session ended
            </p>
            <p className="text-xs text-muted-foreground">
              Click below to rejoin the simulated LiveKit voice room
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={onReconnect}
            className="rounded-full px-5"
          >
            Reconnect session
          </Button>
        </div>
      )}

      {/* Transcript View */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            {...CHAT_MOTION_PROPS}
            className="absolute inset-x-0 top-0 bottom-[132px] z-10 overflow-hidden"
          >
            <AgentChatTranscript
              agentState={agentState}
              messages={messages}
              className="mx-auto max-w-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tile Layout (Visualizer + Optional Camera/Screen Tile) */}
      <div className="pointer-events-none absolute inset-x-0 top-5 bottom-24 z-20">
        <div className="relative mx-auto h-full max-w-2xl px-4">
          <div className="grid h-full w-full grid-cols-[1fr_1fr] grid-rows-[80px_1fr_80px] place-content-center gap-x-3">
            {/* Agent Visualizer Tile */}
            <div
              className={cn(
                "grid",
                !isChatOpen &&
                  "col-span-2 col-start-1 row-span-3 row-start-1 place-content-center",
                isChatOpen &&
                  hasSecondTile &&
                  "col-start-1 row-start-1 self-center justify-self-end",
                isChatOpen &&
                  !hasSecondTile &&
                  "col-span-2 col-start-1 row-start-1 place-content-center"
              )}
            >
              <motion.div
                layout="position"
                transition={{ ...ANIMATION_TRANSITION, delay: animationDelay }}
                className="relative aspect-square h-[76px]"
              >
                <motion.div
                  initial={false}
                  animate={{ scale: isChatOpen ? 0.3 : 1 }}
                  transition={{ ...ANIMATION_TRANSITION, delay: animationDelay }}
                  className={cn(
                    "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[50px] border border-transparent bg-background/95 transition-[border-color,box-shadow]",
                    isChatOpen && "border-input shadow-xl/15"
                  )}
                >
                  <AudioVisualizerStage
                    type={visualizerType}
                    state={agentState}
                    volume={volume}
                    volumeBands={volumeBands}
                  />
                </motion.div>
              </motion.div>
            </div>

            {/* Second Tile: Camera or Screen Share */}
            <div
              className={cn(
                "grid",
                isChatOpen
                  ? "col-start-2 row-start-1 self-center justify-self-start"
                  : "col-start-2 row-start-3 place-content-end"
              )}
            >
              <AnimatePresence>
                {hasSecondTile && (
                  <motion.div
                    key="second-tile"
                    layout="position"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={{
                      ...ANIMATION_TRANSITION,
                      delay: animationDelay,
                    }}
                    className="relative flex size-[76px] flex-col items-center justify-center gap-1 overflow-hidden rounded-xl border border-border/80 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white shadow-md"
                  >
                    {screenShareEnabled ? (
                      <>
                        <MonitorIcon className="size-5 text-sky-400" />
                        <span className="font-mono text-[9px] tracking-tight text-sky-200">
                          SCREEN
                        </span>
                      </>
                    ) : (
                      <>
                        <UserRoundIcon className="size-6 text-emerald-300" />
                        <span className="font-mono text-[9px] tracking-tight text-emerald-200">
                          CAM ON
                        </span>
                      </>
                    )}
                    <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-emerald-400" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Pre-Connect Message & Control Bar */}
      <div className="absolute inset-x-3 bottom-0 z-30 @md/agent-session-block:inset-x-6">
        <AnimatePresence>
          {messages.length === 0 && isConnected && (
            <motion.p
              key="pre-connect-message"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="lk-asv-shimmer pointer-events-none mx-auto block w-full max-w-2xl pb-3 text-center text-xs font-medium"
            >
              {preConnectMessage}
            </motion.p>
          )}
        </AnimatePresence>

        <div className="bg-background relative mx-auto max-w-2xl pb-3">
          <AgentControlBar
            variant="livekit"
            controls={controls}
            isConnected={isConnected}
            isChatOpen={isChatOpen}
            micEnabled={micEnabled}
            micVolume={micEnabled ? volume : 0}
            cameraEnabled={cameraEnabled}
            screenShareEnabled={screenShareEnabled}
            onToggleMic={onToggleMic}
            onToggleCamera={onToggleCamera}
            onToggleScreenShare={onToggleScreenShare}
            onIsChatOpenChange={onIsChatOpenChange}
            onSendMessage={onSendMessage}
            onDisconnect={onDisconnect}
          />
        </div>
      </div>
    </section>
  );
}
