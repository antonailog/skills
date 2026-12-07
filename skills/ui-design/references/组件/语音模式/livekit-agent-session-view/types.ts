export type DemoAgentState =
  | "disconnected"
  | "connecting"
  | "initializing"
  | "listening"
  | "thinking"
  | "speaking";

export type VisualizerType = "aura" | "bar" | "radial" | "wave" | "grid";

export interface TranscriptMessage {
  id: string;
  timestamp: number;
  isUser: boolean;
  message: string;
}

export interface AgentControlBarControls {
  leave?: boolean;
  camera?: boolean;
  microphone?: boolean;
  screenShare?: boolean;
  chat?: boolean;
}
