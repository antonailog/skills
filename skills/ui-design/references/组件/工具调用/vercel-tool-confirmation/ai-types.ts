// 原作从 ai 包取 ToolUIPart，这里只声明用到的 state 字段
export type ToolUIPart = {
  state:
    | "input-streaming"
    | "input-available"
    | "approval-requested"
    | "approval-responded"
    | "output-available"
    | "output-error"
    | "output-denied";
};
