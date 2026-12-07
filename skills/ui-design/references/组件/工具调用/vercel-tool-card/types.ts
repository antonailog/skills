// 原作从 "ai" 包引入 ToolUIPart / DynamicToolUIPart，这里只声明 Tool / Confirmation 用到的字段
export type ToolState =
  | "input-streaming"
  | "input-available"
  | "approval-requested"
  | "approval-responded"
  | "output-available"
  | "output-error"
  | "output-denied";

type ToolPartBase = {
  toolCallId: string;
  state: ToolState;
  input?: unknown;
  output?: unknown;
  errorText?: string;
};

export type ToolUIPart = ToolPartBase & { type: `tool-${string}` };
export type DynamicToolUIPart = ToolPartBase & { type: "dynamic-tool"; toolName: string };
