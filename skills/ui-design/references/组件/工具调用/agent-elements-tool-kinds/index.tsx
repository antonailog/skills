// 来源：https://github.com/21st-dev/agent-elements （public/r/*-tool.json + lib/agent-ui/components/tools/；演示数据取自 app/data/component-showcase.tsx、component-docs.ts） · 许可证：MIT
// 移植：收 Bash / Edit / Search / MCP / Subagent / Tool Group / Todo 七种，VariantTabs 切换；Plan、Thinking、Question、Generic 单独页没收（Generic 在 Tool Group / Subagent 的子行里能看到）
// streamdown、@pierre/diffs 没装：MCP 的代码块和 Edit 的 diff 换成手写组件（code-block.tsx、simple-diff.tsx），高亮用 shiki/core 按需引 tsx、json
// agent-ui.css 的 --an-* 变量收进 .agent-elements-tool-kinds 包裹层，类名、keyframes 加 id 前缀；Demo 用本地计时器把 part.state 从运行中推到完成
import { useEffect, useRef, useState, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { BashTool } from "./bash-tool";
import { EditTool } from "./edit-tool";
import { SearchTool } from "./search-tool";
import { McpTool } from "./mcp-tool";
import { parseMcpToolType } from "./tool-registry";
import { SubagentTool } from "./subagent-tool";
import { ToolGroup } from "./tool-group";
import { TodoTool, type TodoItem } from "./todo-tool";
import "./agent-ui.css";

const VARIANTS = [
  { key: "bash", label: "Bash" },
  { key: "edit", label: "Edit" },
  { key: "search", label: "Search" },
  { key: "mcp", label: "MCP" },
  { key: "subagent", label: "Subagent" },
  { key: "group", label: "Tool Group" },
  { key: "todo", label: "Todo" },
] as const;
type V = (typeof VARIANTS)[number]["key"];

/** 按时间表推进阶段：steps[i] 毫秒后进入第 i+1 阶段 */
function usePhases(steps: number[]) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    let acc = 0;
    const timers = steps.map((ms, i) => {
      acc += ms;
      return window.setTimeout(() => setPhase(i + 1), acc);
    });
    return () => timers.forEach(window.clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return phase;
}

/** 组件卸载时统一清掉的 setTimeout */
function useTimers() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach(window.clearTimeout), []);
  return (fn: () => void, ms: number) => ids.current.push(window.setTimeout(fn, ms));
}

/* ---------------- Bash ---------------- */

function BashDemo() {
  const phase = usePhases([1800]);
  const later = useTimers();
  const [approval, setApproval] = useState<"ask" | "running" | "done" | "skipped">("ask");

  const autoPart =
    phase === 0
      ? { type: "tool-Bash", toolCallId: "ae-bash-1", state: "input-streaming", input: { command: "ls -la" } }
      : {
          type: "tool-Bash",
          toolCallId: "ae-bash-1",
          state: "output-available",
          input: { command: "ls -la" },
          output: { stdout: "app\nlib\nREADME.md" },
        };

  const [approvalInput] = useState(() => ({
    command: "pnpm test --filter ./apps/web -- --runInBand",
    approval: {
      approveLabel: "Run",
      rejectLabel: "Skip",
      onApprove: () => {
        setApproval("running");
        later(() => setApproval("done"), 1600);
      },
      onReject: () => setApproval("skipped"),
    },
  }));
  const approvalPart =
    approval === "done"
      ? {
          type: "tool-Bash",
          toolCallId: "ae-bash-3",
          state: "output-available",
          input: approvalInput,
          output: { stdout: "Test Files  12 passed (12)\n     Tests  86 passed (86)\n  Duration  4.21s" },
        }
      : { type: "tool-Bash", toolCallId: "ae-bash-3", state: "input-available", input: approvalInput };

  return (
    <div className="mx-auto flex w-full max-w-(--an-max-width) flex-col gap-4">
      <BashTool part={autoPart} />
      <BashTool part={approvalPart} />
    </div>
  );
}

/* ---------------- Edit ---------------- */

const OLD_PAGE =
  "export const metadata = { title: 'Old' };\n\nexport default function Page() {\n  return <div>Old content</div>;\n}\n";
const NEW_PAGE =
  "export const metadata = { title: 'Updated' };\n\nexport default function Page() {\n  return (\n    <div>\n      <h1>Release notes</h1>\n      <p>New layout applied.</p>\n    </div>\n  );\n}\n";
const EDIT_PATCH = [
  { lines: ["-export const metadata = { title: 'Old' };", "+export const metadata = { title: 'Updated' };"] },
  {
    lines: [
      "-export default function Page() {",
      "-  return <div>Old content</div>;",
      "-}",
      "+export default function Page() {",
      "+  return (",
      "+    <div>",
      "+      <h1>Release notes</h1>",
      "+      <p>New layout applied.</p>",
      "+    </div>",
      "+  );",
      "+}",
    ],
  },
];
const LONG_OLD =
  "export const metadata = { title: 'Old' };\n\nexport default function Page() {\n  return (\n    <div>\n      <h1>Dashboard</h1>\n      <p>Old copy here.</p>\n      <section>\n        <h2>Highlights</h2>\n        <ul>\n          <li>Shipping ETA</li>\n          <li>Billing status</li>\n          <li>Support inbox</li>\n        </ul>\n      </section>\n      <section>\n        <h2>Activity</h2>\n        <p>Recent items...</p>\n      </section>\n    </div>\n  );\n}\n";
const LONG_NEW =
  "export const metadata = { title: 'Updated' };\n\nexport default function Page() {\n  return (\n    <div>\n      <header>\n        <h1>Release notes</h1>\n        <p>New layout applied.</p>\n      </header>\n      <section>\n        <h2>Highlights</h2>\n        <ul>\n          <li>Sync latency improvements</li>\n          <li>Workspace search redesign</li>\n          <li>Billing transparency</li>\n        </ul>\n      </section>\n      <section>\n        <h2>Activity</h2>\n        <p>Recent items with timestamps...</p>\n      </section>\n      <section>\n        <h2>More</h2>\n        <p>Additional details and links.</p>\n      </section>\n    </div>\n  );\n}\n";

function EditDemo() {
  const phase = usePhases([1200, 1400]);
  const editPart =
    phase === 0
      ? { type: "tool-Edit", toolCallId: "ae-edit-1", state: "input-streaming", input: { file_path: "/app/page.tsx" } }
      : phase === 1
        ? {
            type: "tool-Edit",
            toolCallId: "ae-edit-1",
            state: "input-available",
            input: { file_path: "/app/page.tsx", old_string: OLD_PAGE, new_string: NEW_PAGE },
          }
        : {
            type: "tool-Edit",
            toolCallId: "ae-edit-1",
            state: "output-available",
            input: { file_path: "/app/page.tsx" },
            output: { old_content: OLD_PAGE, content: NEW_PAGE, structuredPatch: EDIT_PATCH },
          };

  const [approvalPart] = useState(() => ({
    type: "tool-Edit",
    toolCallId: "ae-edit-7",
    state: "output-available",
    input: { file_path: "/app/page.tsx", approval: { approveLabel: "Apply", rejectLabel: "Skip" } },
    output: {
      old_content: OLD_PAGE,
      content:
        "export const metadata = { title: 'Updated' };\n\nexport default function Page() {\n  return <div>New content</div>;\n}\n",
    },
  }));
  const longPart = {
    type: "tool-Edit",
    toolCallId: "ae-edit-1b",
    state: "output-available",
    input: { file_path: "/app/page.tsx" },
    output: { old_content: LONG_OLD, content: LONG_NEW },
  };

  return (
    <div className="mx-auto flex w-full max-w-(--an-max-width) flex-col gap-4">
      <EditTool part={editPart} />
      <EditTool part={approvalPart} />
      <EditTool part={longPart} isCollapsible />
    </div>
  );
}

/* ---------------- Search ---------------- */

const SEARCH_RESULTS = {
  results: [
    { source: "google", title: "United UA837 SFO→NRT · $1,105 economy", date: "google.com/flights" },
    { source: "expedia", title: "SFO–Tokyo · 14 results from $1,089", date: "expedia.com" },
    { source: "google", title: "ANA NH7 Direct SFO→NRT · $1,240 rt", date: "google.com/flights" },
  ],
};

function SearchDemo() {
  const phase = usePhases([1800]);
  const part =
    phase === 0
      ? { type: "tool-WebSearch", toolCallId: "ae-search-1", state: "input-streaming", input: { query: "best flights to Tokyo" } }
      : {
          type: "tool-WebSearch",
          toolCallId: "ae-search-1",
          state: "output-available",
          input: { query: "best flights to Tokyo" },
          output: SEARCH_RESULTS,
        };
  return <SearchTool part={part} defaultOpen />;
}

/* ---------------- MCP ---------------- */

const LIST_INFO = parseMcpToolType("tool-ListMcpResources")!;
const LINEAR_INFO = parseMcpToolType("tool-mcp__linear__create_issue")!;
const SLACK_INFO = parseMcpToolType("tool-mcp__slack__send_message")!;

function McpDemo() {
  // 0 准备 → 1 列资源中 → 2 列完、建 issue 中 → 3 建完、发 Slack 中 → 4 对话停了（Slack 那条显示 interrupted）
  const phase = usePhases([700, 1500, 1500, 1600]);
  const chatStatus = phase < 4 ? "streaming" : "ready";

  const list = {
    type: "tool-ListMcpResources",
    toolCallId: "ae-mcp-1",
    state: phase === 0 ? "input-streaming" : phase === 1 ? "input-available" : "output-available",
    input: phase === 0 ? {} : { query: "resources" },
    output:
      phase >= 2
        ? [{ type: "text", text: '[{"id":"res_1","name":"Billing"},{"id":"res_2","name":"Support"}]' }]
        : undefined,
  };
  const linear = {
    type: "tool-mcp__linear__create_issue",
    toolCallId: "ae-mcp-2",
    state: phase >= 3 ? "output-available" : "input-available",
    input: { title: "Fix checkout postcode validation", team: "WEB" },
    output:
      phase >= 3
        ? [{ type: "text", text: '{"id":"WEB-482","url":"https://linear.app/acme/issue/WEB-482","state":"Todo"}' }]
        : undefined,
  };
  const slack = {
    type: "tool-mcp__slack__send_message",
    toolCallId: "ae-mcp-3",
    state: "input-available",
    input: { channel: "#eng-web", body: "Opened WEB-482 for the postcode bug" },
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <McpTool part={list} mcpInfo={LIST_INFO} chatStatus={chatStatus} defaultOpen />
      {phase >= 2 && <McpTool part={linear} mcpInfo={LINEAR_INFO} chatStatus={chatStatus} />}
      {phase >= 3 && <McpTool part={slack} mcpInfo={SLACK_INFO} chatStatus={chatStatus} />}
    </div>
  );
}

/* ---------------- Subagent ---------------- */

const NESTED = [
  { type: "tool-Glob", input: { pattern: "app/**/*.tsx" }, output: { numFiles: 14 } },
  { type: "tool-Grep", input: { pattern: "ComponentPreview", path: "/project/app" }, output: { numFiles: 3 } },
  { type: "tool-Read", input: { file_path: "/project/app/components/component-preview.tsx" }, output: {} },
  { type: "tool-Read", input: { file_path: "/project/app/components/showcase-grid.tsx" }, output: {} },
  { type: "tool-Bash", input: { command: "pnpm lint" }, output: {} },
  { type: "tool-WebFetch", input: { url: "https://agent-elements.21st.dev/docs" }, output: {} },
];

function SubagentDemo() {
  const [startedAt] = useState(() => Date.now());
  const STEP = 900;
  const phase = usePhases(NESTED.map(() => STEP));
  const done = phase >= NESTED.length;
  const nestedTools = NESTED.slice(0, Math.min(phase + 1, NESTED.length)).map((t, i) => ({
    ...t,
    state: !done && i === phase ? "input-available" : "output-available",
    output: !done && i === phase ? undefined : t.output,
  }));
  const part = {
    type: "tool-Task",
    toolCallId: "ae-task-1",
    state: done ? "output-available" : "input-available",
    startedAt,
    input: { description: "Collect previews", subagent_type: "explore" },
    output: done ? { totalDurationMs: NESTED.length * STEP } : undefined,
  };
  return <SubagentTool part={part} nestedTools={nestedTools} chatStatus={done ? "ready" : "streaming"} />;
}

/* ---------------- Tool Group ---------------- */

const GROUP_TOOLS = [
  { type: "tool-Bash", state: "output-available", input: { command: "pnpm lint" } },
  { type: "tool-Grep", state: "output-available", input: { pattern: "InputBar" }, output: { numFiles: 4 } },
  { type: "tool-Read", state: "output-available", input: { file_path: "/lib/agent-ui/components/input-bar.tsx" } },
  { type: "tool-Glob", state: "output-available", input: { pattern: "lib/agent-ui/**/*.css" }, output: { numFiles: 2 } },
  { type: "tool-Read", state: "output-available", input: { file_path: "/lib/agent-ui/agent-ui.css" } },
  { type: "tool-Edit", state: "output-available", input: { file_path: "/lib/agent-ui/components/input-bar.tsx", old_string: "gap-2", new_string: "gap-1.5" } },
];

function ToolGroupDemo() {
  const [startedAt] = useState(() => Date.now());
  const phase = usePhases([GROUP_TOOLS.length * 450 + 900]);
  const done = phase >= 1;
  const part = {
    type: "tool-Task",
    toolCallId: "ae-group-1",
    state: done ? "output-available" : "input-available",
    startedAt,
    input: { description: "Tighten input bar spacing" },
    output: done ? { totalDurationMs: GROUP_TOOLS.length * 450 + 900 } : undefined,
  };
  return (
    <ToolGroup
      part={part}
      nestedTools={GROUP_TOOLS}
      chatStatus={done ? "ready" : "streaming"}
      completeLabel="Task completed"
      shimmerLabel="Running task"
      interruptedLabel="Task interrupted"
      defaultOpen
    />
  );
}

/* ---------------- Todo ---------------- */

const T = (content: string, status: TodoItem["status"]): TodoItem => ({ content, status });
const TODO_STAGES: TodoItem[][] = [
  [T("Audit components", "in_progress"), T("Tighten spacing", "pending"), T("Ship updates", "pending")],
  [T("Audit components", "completed"), T("Tighten spacing", "in_progress"), T("Ship updates", "pending")],
  [T("Audit components", "completed"), T("Tighten spacing", "completed"), T("Ship updates", "completed")],
];

function TodoDemo() {
  const phase = usePhases([1400, 1600, 1600]);
  if (phase === 0) {
    return <TodoTool part={{ type: "tool-TodoWrite", toolCallId: "ae-todo-1", state: "input-streaming", input: {} }} chatStatus="streaming" />;
  }
  const i = phase - 1;
  const part = {
    type: "tool-TodoWrite",
    toolCallId: "ae-todo-1",
    state: "output-available",
    input: { todos: TODO_STAGES[i] },
    output: { oldTodos: i === 0 ? [] : TODO_STAGES[i - 1] },
  };
  return <TodoTool part={part} chatStatus="ready" />;
}

/* ---------------- Demo ---------------- */

const DEMOS: Record<V, () => ReactNode> = {
  bash: BashDemo,
  edit: EditDemo,
  search: SearchDemo,
  mcp: McpDemo,
  subagent: SubagentDemo,
  group: ToolGroupDemo,
  todo: TodoDemo,
};

export default function Demo() {
  const [v, setV] = useState<V>("bash");
  const [run, setRun] = useState(0);
  const Current = DEMOS[v];
  return (
    <div className="agent-elements-tool-kinds flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={v}
          onChange={(k) => {
            setV(k);
            setRun((n) => n + 1);
          }}
        />
        <button
          type="button"
          onClick={() => setRun((n) => n + 1)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <RotateCcw className="size-3.5" />
          重放
        </button>
      </div>
      <div className="min-h-[120px] w-full">
        <Current key={`${v}-${run}`} />
      </div>
    </div>
  );
}
