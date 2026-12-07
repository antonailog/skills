// 来源：https://elements.ai-sdk.dev/components/tool（vercel/ai-elements，tool.tsx 取 GitHub main） · 许可证：Apache-2.0
// 移植：tool.tsx / confirmation.tsx 组件代码原样，只换 import；CodeBlock 改成 shiki/core + json 单语言；ai 包类型自声明。
// Demo：「七种状态」照官方 example-tool.tsx 逐张排开；另加两条用本地计时器走完整生命周期的演示（需批准、出错），批准 / 拒绝按钮可点。
import { useEffect, useRef, useState } from "react";
import { CheckIcon, RotateCcw, XIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Tool, ToolContent, ToolHeader, ToolInput, ToolOutput } from "./tool";
import {
  Confirmation,
  ConfirmationAccepted,
  ConfirmationAction,
  ConfirmationActions,
  ConfirmationRejected,
  ConfirmationRequest,
  ConfirmationTitle,
} from "./confirmation";
import type { ToolState, ToolUIPart } from "./types";

const VARIANTS = [
  { key: "approve", label: "走一遍：需批准" },
  { key: "error", label: "走一遍：出错" },
  { key: "all", label: "七种状态" },
] as const;
type Variant = (typeof VARIANTS)[number]["key"];

const QUERY_INPUT = {
  database: "analytics",
  params: ["2024-01-01"],
  query: "SELECT COUNT(*) FROM users WHERE created_at >= ?",
};

const TABLE_OUTPUT = `| User ID | Name | Email | Created At |
|---------|------|-------|------------|
| 1 | John Doe | john@example.com | 2024-01-15 |
| 2 | Jane Smith | jane@example.com | 2024-01-20 |
| 3 | Bob Wilson | bob@example.com | 2024-02-01 |
| 4 | Alice Brown | alice@example.com | 2024-02-10 |
| 5 | Charlie Davis | charlie@example.com | 2024-02-15 |`;

const API_INPUT = {
  headers: {
    Authorization: "Bearer <YOUR_TOKEN_HERE>",
    "Content-Type": "application/json",
  },
  method: "GET",
  timeout: 5000,
  url: "https://api.example.com/data",
};
const API_ERROR =
  "Connection timeout: The request took longer than 5000ms to complete. Please check your network connection and try again.";

const REQUEST_TEXT = "This tool will execute a query on the production database.";

/** 参数「流式」写进来：按 key 逐个出现 */
function partialInput<T extends Record<string, unknown>>(input: T, n: number) {
  return Object.fromEntries(Object.entries(input).slice(0, n));
}

function ApprovalTitle({ reason }: { reason?: string }) {
  return (
    <ConfirmationTitle>
      <ConfirmationRequest>{REQUEST_TEXT}</ConfirmationRequest>
      <ConfirmationAccepted>
        <CheckIcon className="size-4 text-green-600 dark:text-green-400" />
        <span>Accepted</span>
      </ConfirmationAccepted>
      <ConfirmationRejected>
        <XIcon className="size-4 text-destructive" />
        <span>Rejected{reason ? `: ${reason}` : ""}</span>
      </ConfirmationRejected>
    </ConfirmationTitle>
  );
}

/** 需批准：input-streaming → approval-requested（等点击）→ approval-responded → input-available → output-available；拒绝则 output-denied */
function ApprovalFlow() {
  const [state, setState] = useState<ToolState>("input-streaming");
  const [keys, setKeys] = useState(0);
  const [approved, setApproved] = useState<boolean | undefined>(undefined);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));

  useEffect(() => {
    const total = Object.keys(QUERY_INPUT).length;
    for (let i = 1; i <= total; i++) later(i * 450, () => setKeys(i));
    later(total * 450 + 500, () => setState("approval-requested"));
    return () => timers.current.forEach(clearTimeout);
  }, []);

  const respond = (ok: boolean) => {
    setApproved(ok);
    if (!ok) {
      setState("output-denied");
      return;
    }
    setState("approval-responded");
    later(700, () => setState("input-available"));
    later(2400, () => setState("output-available"));
  };

  const approval =
    approved === undefined
      ? { id: "approval-1" }
      : approved
        ? { id: "approval-1", approved: true as const }
        : { id: "approval-1", approved: false as const, reason: "Query could impact production performance" };

  return (
    <Tool defaultOpen>
      <ToolHeader state={state} title="database_query" type="tool-database_query" />
      <ToolContent>
        <ToolInput input={state === "input-streaming" ? partialInput(QUERY_INPUT, keys) : QUERY_INPUT} />
        <Confirmation approval={approval} state={state as ToolUIPart["state"]}>
          <ApprovalTitle reason={approved === false ? "Query could impact production performance" : undefined} />
          <ConfirmationActions>
            <ConfirmationAction onClick={() => respond(false)} variant="outline">
              Reject
            </ConfirmationAction>
            <ConfirmationAction onClick={() => respond(true)} variant="default">
              Accept
            </ConfirmationAction>
          </ConfirmationActions>
        </Confirmation>
        {state === "output-available" && <ToolOutput errorText={undefined} output={TABLE_OUTPUT} />}
      </ToolContent>
    </Tool>
  );
}

/** 出错：input-streaming → input-available → output-error */
function ErrorFlow() {
  const [state, setState] = useState<ToolState>("input-streaming");
  const [keys, setKeys] = useState(0);

  useEffect(() => {
    const total = Object.keys(API_INPUT).length;
    const ts: ReturnType<typeof setTimeout>[] = [];
    for (let i = 1; i <= total; i++) ts.push(setTimeout(() => setKeys(i), i * 400));
    ts.push(setTimeout(() => setState("input-available"), total * 400 + 400));
    ts.push(setTimeout(() => setState("output-error"), total * 400 + 2800));
    return () => ts.forEach(clearTimeout);
  }, []);

  return (
    <Tool defaultOpen>
      <ToolHeader state={state} type="tool-api_request" />
      <ToolContent>
        <ToolInput input={state === "input-streaming" ? partialInput(API_INPUT, keys) : API_INPUT} />
        {state === "output-error" && <ToolOutput errorText={API_ERROR} output={undefined} />}
      </ToolContent>
    </Tool>
  );
}

/** 官方 example-tool.tsx：七种状态各一张（按钮在静态示例里是空操作） */
function AllStates() {
  const noop = () => {};
  return (
    <div className="space-y-4">
      {/* 1. input-streaming: Pending */}
      <Tool defaultOpen>
        <ToolHeader state="input-streaming" title="database_query" type="tool-database_query" />
        <ToolContent>
          <ToolInput input={{}} />
        </ToolContent>
      </Tool>

      {/* 2. approval-requested: Awaiting Approval */}
      <Tool>
        <ToolHeader state="approval-requested" title="database_query" type="tool-database_query" />
        <ToolContent>
          <ToolInput input={QUERY_INPUT} />
          <Confirmation approval={{ id: "a2" }} state="approval-requested">
            <ApprovalTitle />
            <ConfirmationActions>
              <ConfirmationAction onClick={noop} variant="outline">
                Reject
              </ConfirmationAction>
              <ConfirmationAction onClick={noop} variant="default">
                Accept
              </ConfirmationAction>
            </ConfirmationActions>
          </Confirmation>
        </ToolContent>
      </Tool>

      {/* 3. approval-responded: Responded */}
      <Tool>
        <ToolHeader state="approval-responded" title="database_query" type="tool-database_query" />
        <ToolContent>
          <ToolInput input={QUERY_INPUT} />
          <Confirmation approval={{ approved: true, id: "a3" }} state="approval-responded">
            <ApprovalTitle />
          </Confirmation>
        </ToolContent>
      </Tool>

      {/* 4. input-available: Running */}
      <Tool>
        <ToolHeader state="input-available" title="database_query" type="tool-database_query" />
        <ToolContent>
          <ToolInput input={QUERY_INPUT} />
        </ToolContent>
      </Tool>

      {/* 5. output-available: Completed */}
      <Tool>
        <ToolHeader state="output-available" type="tool-database_query" />
        <ToolContent>
          <ToolInput input={QUERY_INPUT} />
          <Confirmation approval={{ approved: true, id: "a5" }} state="output-available">
            <ApprovalTitle />
          </Confirmation>
          <ToolOutput errorText={undefined} output={TABLE_OUTPUT} />
        </ToolContent>
      </Tool>

      {/* 6. output-error: Error */}
      <Tool>
        <ToolHeader state="output-error" title="database_query" type="tool-database_query" />
        <ToolContent>
          <ToolInput input={QUERY_INPUT} />
          <ToolOutput errorText="Connection timeout: Unable to reach database server" output={undefined} />
        </ToolContent>
      </Tool>

      {/* 7. output-denied: Denied */}
      <Tool>
        <ToolHeader state="output-denied" title="database_query" type="tool-database_query" />
        <ToolContent>
          <ToolInput input={QUERY_INPUT} />
          <Confirmation
            approval={{ approved: false, id: "a7", reason: "Query could impact production performance" }}
            state="output-denied"
          >
            <ApprovalTitle reason="Query could impact production performance" />
          </Confirmation>
        </ToolContent>
      </Tool>
    </div>
  );
}

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("approve");
  const [run, setRun] = useState(0);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={(k) => {
            setVariant(k);
            setRun((r) => r + 1);
          }}
        />
        {variant !== "all" && (
          <button
            type="button"
            onClick={() => setRun((r) => r + 1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <RotateCcw className="size-3.5" />
            重放
          </button>
        )}
      </div>
      <div className="w-full rounded-xl border border-border bg-background p-4">
        {variant === "approve" && <ApprovalFlow key={run} />}
        {variant === "error" && <ErrorFlow key={run} />}
        {variant === "all" && <AllStates />}
      </div>
    </div>
  );
}
