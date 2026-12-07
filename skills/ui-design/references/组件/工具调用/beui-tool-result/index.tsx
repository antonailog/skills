// 来源：https://beui.dev/components/agents/tool-result （starc007/ui-components，registry tool-result.json + components/previews/agents/tool-result-*.preview.tsx） · 许可证：MIT
// 移植：agent-code 的 shiki 改为 shiki/core 按需引入 bash、json；scrollbar-hide 工具类加前缀放进本目录 css；
// 两个演示照原作 preview（terminal / request）；原作没有 cancelled 的演示，补了第三个「Cancelled」页签走一遍 custom + cancelled
import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { AgentCode } from "./agent-code";
import { ToolResult, ToolResultOutput, type ToolResultStatus } from "./tool-result";
import "./beui-tool-result.css";

const VARIANTS = [
  { key: "terminal", label: "Terminal Output" },
  { key: "request", label: "Request Result" },
  { key: "cancelled", label: "Cancelled" },
] as const;
type V = (typeof VARIANTS)[number]["key"];

// 原作 components/previews/agents/use-tool-result-demo.ts
function useToolResultDemo(
  steps: number,
  interval = 420,
  finalStatus: Exclude<ToolResultStatus, "running"> = "success",
) {
  const [visible, setVisible] = useState(0);
  const [status, setStatus] = useState<ToolResultStatus>("running");

  useEffect(() => {
    const timers = Array.from({ length: steps }, (_, index) =>
      window.setTimeout(() => setVisible(index + 1), index * interval + 180),
    );
    timers.push(window.setTimeout(() => setStatus(finalStatus), steps * interval + 480));
    return () => timers.forEach(window.clearTimeout);
  }, [finalStatus, interval, steps]);

  return { visible, status };
}

const OUTPUT = [
  "$ bun test tests/a11y.test.tsx",
  "bun test v1.3.14",
  "✓ StreamingResponse complete",
  "✓ ToolApproval pending",
  "✓ Citations expanded",
  "49 pass · 0 fail",
] as const;

function TerminalRun({ onReplay }: { onReplay: () => void }) {
  const { visible, status } = useToolResultDemo(OUTPUT.length);
  const output = OUTPUT.slice(0, visible).join("\n");

  return (
    <ToolResult
      tool="terminal.run"
      title={status === "running" ? "Running accessibility tests" : "Tests passed"}
      kind="terminal"
      status={status}
      meta={status === "success" ? "2.9s" : undefined}
      copyText={output}
      onRetry={onReplay}
      maxHeight={150}
    >
      <ToolResultOutput>{output}</ToolResultOutput>
    </ToolResult>
  );
}

const RESPONSE = `{
  "error": "rate_limit_exceeded",
  "retryAfter": 30,
  "requestId": "req_8f21"
}`;

function RequestRun({ onReplay }: { onReplay: () => void }) {
  const { visible, status } = useToolResultDemo(3, 600, "error");

  return (
    <ToolResult
      tool="http.request"
      title={status === "running" ? "Fetching project activity" : "Request failed"}
      kind="request"
      status={status}
      meta={status === "error" ? "429" : "GET /v1/activity"}
      copyText={RESPONSE}
      onRetry={onReplay}
      collapseOnComplete={false}
      maxHeight={150}
    >
      {visible < 3 ? (
        <ToolResultOutput>
          {visible === 0
            ? "Preparing request…"
            : visible === 1
              ? "GET /v1/activity\nConnecting…"
              : "GET /v1/activity\nWaiting for response…"}
        </ToolResultOutput>
      ) : (
        <AgentCode code={RESPONSE} language="json" />
      )}
    </ToolResult>
  );
}

// 移植补充：原作没有 cancelled 演示，照上面两个的写法补一个 custom + cancelled
const INDEX_LINES = ["Scanning 1,284 files…", "Indexed src/components (412)", "Indexed src/lib (96)"] as const;

function CancelledRun({ onReplay }: { onReplay: () => void }) {
  const { visible, status } = useToolResultDemo(INDEX_LINES.length, 520, "cancelled");
  const output = INDEX_LINES.slice(0, visible).join("\n");

  return (
    <ToolResult
      tool="workspace.index"
      title={status === "running" ? "Indexing workspace" : "Indexing stopped"}
      kind="custom"
      status={status}
      meta={status === "cancelled" ? "508 / 1,284" : undefined}
      copyText={output}
      onRetry={onReplay}
      maxHeight={150}
    >
      <ToolResultOutput language="text">{output}</ToolResultOutput>
    </ToolResult>
  );
}

export default function Demo() {
  const [v, setV] = useState<V>("terminal");
  const [run, setRun] = useState(0);
  const replay = () => setRun((value) => value + 1);
  const Run = v === "terminal" ? TerminalRun : v === "request" ? RequestRun : CancelledRun;

  return (
    <div className="flex w-full flex-col gap-4">
      <VariantTabs
        items={VARIANTS}
        value={v}
        onChange={(k) => {
          setV(k);
          replay();
        }}
      />
      <div className="relative h-[330px] w-full max-w-lg">
        <Run key={`${v}-${run}`} onReplay={replay} />
        <button
          type="button"
          onClick={replay}
          className="absolute bottom-0 left-0 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3" />
          Replay
        </button>
      </div>
    </div>
  );
}
