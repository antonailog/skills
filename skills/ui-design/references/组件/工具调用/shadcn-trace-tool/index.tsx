// 来源：https://ui.shadcn.com/docs/ai-elements/base/tool 、/terminal 、/subagent（底层 https://ui.shadcn.com/docs/components/base/trace） · 许可证：MIT（shadcn-ui/ui）
// 移植：Trace / CodeBlock / Item / Button / Collapsible 取 base-rhea 风格原码；shimmer 展开进 trace.css。
// 原 demo 用 useChat + createChat 的模拟流，这里换成本地计时器按同样的脚本（sleep 900、输出逐行 200ms、文字逐词）推进 part 状态，
// 渲染逻辑（ToolRow / CommandRow / SubagentRow / 审批 Item / ReasoningLine）照文档原样。Bubble / Message 只搬了 rhea 的样式类。
import "./trace.css";
import * as React from "react";
import {
  CircleAlertIcon,
  CircleCheckIcon,
  LoaderCircleIcon,
  TerminalIcon,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import {
  CodeBlock,
  CodeBlockContent,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "./parts";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "./trace";

/* ---------- Message / Bubble：rhea 风格（cn-message、cn-bubble 等）展开后的类 ---------- */

function Message({ align = "start", className, ...props }: React.ComponentProps<"div"> & { align?: "start" | "end" }) {
  return (
    <div
      data-slot="message"
      data-align={align}
      className={cn(
        "group/message relative flex w-full min-w-0 gap-2 text-sm data-[align=end]:flex-row-reverse",
        className,
      )}
      {...props}
    />
  );
}

function MessageContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="message-content"
      className={cn(
        "flex w-full min-w-0 flex-col gap-2.5 wrap-break-word group-data-[align=end]/message:*:data-slot:self-end",
        className,
      )}
      {...props}
    />
  );
}

function UserBubble({ children }: { children: React.ReactNode }) {
  return (
    <Message align="end">
      <MessageContent>
        <div
          data-slot="bubble"
          data-variant="muted"
          data-align="end"
          className="group/bubble relative flex w-fit max-w-[80%] min-w-0 flex-col gap-1 self-end"
        >
          <div
            data-slot="bubble-content"
            className="w-fit max-w-full min-w-0 self-end overflow-hidden rounded-3xl border border-transparent bg-muted px-3 py-2.5 text-sm leading-relaxed wrap-break-word"
          >
            {children}
          </div>
        </div>
      </MessageContent>
    </Message>
  );
}

/* ---------- 本地「流」：按脚本排计时器，代替 useChat + createChat().transport ---------- */

type Step = [delay: number, run: () => void];

function useScript() {
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([]);
  const [busy, setBusy] = React.useState(false);
  const stop = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  React.useEffect(() => stop, []);
  const play = (steps: Step[]) => {
    stop();
    setBusy(true);
    let at = 0;
    for (const [delay, run] of steps) {
      at += delay;
      timers.current.push(setTimeout(run, at));
    }
    timers.current.push(setTimeout(() => setBusy(false), at));
  };
  return { busy, play, stop, setBusy };
}

/** 文字按词流出，20ms 一块（原 transport delayMs: 20） */
function streamWords(text: string, set: (t: string) => void): Step[] {
  const words = text.split(/(?<= )/);
  return words.map((_, i) => [20, () => set(words.slice(0, i + 1).join(""))] as Step);
}

function Frame({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">{children}</div>;
}

function ReplayButton({ onClick, children = "Replay" }: { onClick: () => void; children?: React.ReactNode }) {
  return (
    <Button variant="outline" size="sm" className="mt-auto self-start" onClick={onClick}>
      {children}
    </Button>
  );
}

/* ---------- Tool ---------- */

type CmdState = "input-available" | "output-available" | "output-error";
type CmdPart = { id: string; command: string; state: CmdState; stdout?: string; errorText?: string };

const TOOL_QUESTION = "Which package managers are installed?";
const TOOL_SCRIPT = [
  { command: "node --version", stdout: "v24.18.0" },
  { command: "npm --version", stdout: "11.6.2" },
  { command: "pnpm --version", error: "command not found: pnpm" },
];
const TOOL_ANSWER = "Node 24 and npm 11 are installed. pnpm is not.";
const TOOL_DONE: CmdPart[] = TOOL_SCRIPT.map((s, i) => ({
  id: `t${i}`,
  command: s.command,
  state: s.error ? "output-error" : "output-available",
  stdout: s.stdout,
  errorText: s.error,
}));

function ToolRow({ part, streaming, defaultOpen }: { part: CmdPart; streaming: boolean; defaultOpen?: boolean }) {
  const command = part.command;

  if (part.state === "output-available" || part.state === "output-error") {
    const failed = part.state === "output-error";

    return (
      <TraceCollapsible defaultOpen={defaultOpen}>
        <TraceCollapsibleTrigger>
          <TraceLine status={failed ? "error" : undefined}>
            <TraceIcon>
              <TerminalIcon />
            </TraceIcon>
            <TraceTitle>
              {failed ? "Failed to run" : "Ran"} {command}
            </TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <CodeBlock size="sm">
            <CodeBlockContent wrap className="max-h-64">
              {failed ? part.errorText : part.stdout}
            </CodeBlockContent>
          </CodeBlock>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    );
  }

  return (
    <TraceLine status={streaming ? "running" : "error"}>
      <TraceIcon>
        <TerminalIcon />
      </TraceIcon>
      <TraceTitle>
        {streaming ? "Running" : "Failed to run"} {command}
      </TraceTitle>
    </TraceLine>
  );
}

function ToolDemo() {
  const { busy, play } = useScript();
  const [tools, setTools] = React.useState<CmdPart[]>(TOOL_DONE);
  const [text, setText] = React.useState(TOOL_ANSWER);
  const [run, setRun] = React.useState(0);

  const replay = () => {
    setTools([]);
    setText("");
    setRun((r) => r + 1);
    const steps: Step[] = [[300, () => {}]];
    TOOL_SCRIPT.forEach((s, i) => {
      const id = `t${i}`;
      steps.push([20, () => setTools((ts) => [...ts, { id, command: s.command, state: "input-available" }])]);
      steps.push([
        900,
        () =>
          setTools((ts) =>
            ts.map((t) =>
              t.id === id
                ? { ...t, state: s.error ? "output-error" : "output-available", stdout: s.stdout, errorText: s.error }
                : t,
            ),
          ),
      ]);
    });
    steps.push(...streamWords(TOOL_ANSWER, setText));
    play(steps);
  };

  return (
    <Frame>
      <UserBubble>{TOOL_QUESTION}</UserBubble>
      {(tools.length > 0 || text) && (
        <Message>
          <MessageContent className="gap-4">
            {tools.length > 0 && (
              <Trace>
                {tools.map((part) => (
                  <ToolRow
                    key={`${run}-${part.id}`}
                    part={part}
                    streaming={busy}
                    defaultOpen={busy ? undefined : part.state === "output-error"}
                  />
                ))}
              </Trace>
            )}
            {text && <p>{text}</p>}
          </MessageContent>
        </Message>
      )}
      {!busy && <ReplayButton onClick={replay} />}
    </Frame>
  );
}

/* ---------- Terminal ---------- */

const COMMANDS = [
  { id: "lint", command: "pnpm lint", output: ["> acme-chat@0.1.0 lint", "> eslint ."] },
  {
    id: "test",
    command: "pnpm test",
    output: [
      "> acme-chat@0.1.0 test",
      "> vitest run",
      "",
      " ✓ lib/ai.test.ts (6 tests) 41ms",
      " ✓ components/chat.test.tsx (9 tests) 212ms",
      "",
      " Test Files  2 passed (2)",
      "      Tests  15 passed (15)",
    ],
  },
  {
    id: "build",
    command: "pnpm build",
    output: [
      "> acme-chat@0.1.0 build",
      "> next build",
      "",
      "   ▲ Next.js 16.3.0",
      "   Creating an optimized production build ...",
      " ✓ Compiled successfully in 4.2s",
      " ✓ Generating static pages (12/12)",
      "",
      "Route (app)                Size  First Load JS",
      "┌ ○ /                     1.9 kB       112 kB",
      "└ ƒ /api/chat              141 B       102 kB",
    ],
  },
];
const TERMINAL_QUESTION = "Run the checks, then build the app.";
const TERMINAL_ANSWER = "Lint and tests pass, and the build compiled both routes.";

type TermPart = { id: string; command: string; state: "input-available" | "output-available"; exitCode?: number };

function getTitle(part: TermPart, running: boolean) {
  const command = part.command;

  if (part.state === "output-available") {
    return part.exitCode === 0 ? `Ran ${command}` : `${command} exited with code ${part.exitCode}`;
  }

  return running ? `Running ${command}` : `Failed to run ${command}`;
}

function CommandRow({
  part,
  output,
  streaming,
  defaultOpen,
}: {
  part: TermPart;
  output: string;
  streaming: boolean;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = React.useState(defaultOpen);
  const running = streaming && part.state === "input-available";
  const failed = !running && (part.state !== "output-available" || part.exitCode !== 0);

  return (
    <TraceCollapsible open={open ?? (running && output.length > 0)} onOpenChange={setOpen}>
      <TraceCollapsibleTrigger>
        <TraceLine status={running ? "running" : failed ? "error" : undefined}>
          <TraceIcon>
            <TerminalIcon />
          </TraceIcon>
          <TraceTitle>{getTitle(part, running)}</TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <CodeBlock size="sm">
          <CodeBlockContent wrap className="max-h-64">
            {output}
          </CodeBlockContent>
        </CodeBlock>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  );
}

function TerminalDemo() {
  const { busy, play } = useScript();
  const [tools, setTools] = React.useState<TermPart[]>(
    COMMANDS.map((c) => ({ id: c.id, command: c.command, state: "output-available", exitCode: 0 })),
  );
  const [outputs, setOutputs] = React.useState<Record<string, string>>(
    Object.fromEntries(COMMANDS.map((c) => [c.id, c.output.join("\n")])),
  );
  const [text, setText] = React.useState(TERMINAL_ANSWER);
  const [run, setRun] = React.useState(0);

  const replay = () => {
    setTools([]);
    setOutputs({});
    setText("");
    setRun((r) => r + 1);
    const steps: Step[] = [[300, () => {}]];
    for (const { id, command, output } of COMMANDS) {
      steps.push([20, () => setTools((ts) => [...ts, { id, command, state: "input-available" }])]);
      // The tool streams its output as a data part with the tool call's id.
      output.forEach((_, index) => {
        steps.push([index === 0 ? 0 : 200, () => setOutputs((o) => ({ ...o, [id]: output.slice(0, index + 1).join("\n") }))]);
      });
      steps.push([200, () => setTools((ts) => ts.map((t) => (t.id === id ? { ...t, state: "output-available", exitCode: 0 } : t)))]);
    }
    steps.push(...streamWords(TERMINAL_ANSWER, setText));
    play(steps);
  };

  return (
    <Frame>
      <UserBubble>{TERMINAL_QUESTION}</UserBubble>
      {(tools.length > 0 || text) && (
        <Message>
          <MessageContent className="gap-4">
            {tools.length > 0 && (
              <Trace>
                {tools.map((part) => (
                  <CommandRow
                    key={`${run}-${part.id}`}
                    part={part}
                    output={outputs[part.id] ?? ""}
                    streaming={busy}
                    defaultOpen={busy ? undefined : part === tools.at(-1)}
                  />
                ))}
              </Trace>
            )}
            {text && <p>{text}</p>}
          </MessageContent>
        </Message>
      )}
      {!busy && <ReplayButton onClick={replay} />}
    </Frame>
  );
}

/* ---------- Subagent ---------- */

const SUB_STEPS = [
  { command: "grep -rn cacheKey scripts", stdout: "scripts/optimize-images.ts:14:  const cacheKey = process.env.COMMIT_SHA" },
  {
    command: "sed -n 13,15p scripts/optimize-images.ts",
    stdout:
      'const cacheDir = ".next/cache/images"\nconst cacheKey = process.env.COMMIT_SHA\nconst cached = await restoreCache(cacheDir, cacheKey)',
  },
  { command: "ls public/images | wc -l", stdout: "1240" },
];
const SUB_REPORT =
  "The cache is keyed on the commit SHA, so every deploy misses it and optimizes all 1,240 images again.";
const SUB_QUESTION = "Why does image optimization rerun on every deploy?";
const SUB_ANSWER =
  "Image optimization reruns because its cache is keyed on the commit SHA, which changes on every deploy. Key the cache on a hash of public/images instead, and unchanged images will be skipped.";

type SubStep = { id: string; command: string; state: "input-available" | "output-available"; stdout?: string };
type AgentPart = { state: "input-available" | "output-available"; preliminary: boolean; steps: SubStep[]; report: string };

function getSubagentOutput(done: number, report?: string): AgentPart {
  const steps: SubStep[] = SUB_STEPS.slice(0, done).map((s, i) => ({
    id: `step-${i}`,
    command: s.command,
    state: "output-available",
    stdout: s.stdout,
  }));
  if (done < SUB_STEPS.length) {
    steps.push({ id: `step-${done}`, command: SUB_STEPS[done].command, state: "input-available" });
  }
  return { state: "output-available", preliminary: !report, steps, report: report ?? "" };
}

function StepRow({ part, running }: { part: SubStep; running: boolean }) {
  const command = part.command;

  if (part.state === "output-available") {
    return (
      <TraceCollapsible>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <CircleCheckIcon />
            </TraceIcon>
            <TraceTitle>Ran {command}</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <CodeBlock size="sm">
            <CodeBlockContent wrap className="max-h-64">
              {part.stdout}
            </CodeBlockContent>
          </CodeBlock>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    );
  }

  return (
    <TraceLine status={running ? "running" : "error"}>
      <TraceIcon>{running ? <LoaderCircleIcon className="animate-spin" /> : <CircleAlertIcon />}</TraceIcon>
      <TraceTitle>
        {running ? "Running" : "Failed to run"} {command}
      </TraceTitle>
    </TraceLine>
  );
}

function SubagentRow({ part, streaming }: { part: AgentPart; streaming: boolean }) {
  const done = part.state === "output-available" && !part.preliminary;
  const running = !done && streaming;
  const parts = part.state === "output-available" ? part.steps : [];
  const report = part.report;

  const line = (
    <TraceLine status={done ? undefined : running ? "running" : "error"}>
      <TraceIcon>
        {done ? (
          <CircleCheckIcon />
        ) : running ? (
          <LoaderCircleIcon className="animate-spin" />
        ) : (
          <CircleAlertIcon />
        )}
      </TraceIcon>
      <TraceTitle>{done ? "Ran" : running ? "Running" : "Failed to run"} the research subagent</TraceTitle>
    </TraceLine>
  );

  if (parts.length === 0) {
    return line;
  }

  return (
    <TraceCollapsible defaultOpen>
      <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
      <TraceCollapsibleContent keepMounted className="flex flex-col gap-3">
        <Trace>
          {parts.map((agentPart) => (
            <StepRow key={agentPart.id} part={agentPart} running={running} />
          ))}
        </Trace>
        {report && <p>{report}</p>}
      </TraceCollapsibleContent>
    </TraceCollapsible>
  );
}

function SubagentDemo() {
  const { busy, play } = useScript();
  const [agent, setAgent] = React.useState<AgentPart | null>(getSubagentOutput(SUB_STEPS.length, SUB_REPORT));
  const [text, setText] = React.useState(SUB_ANSWER);
  const [run, setRun] = React.useState(0);

  const replay = () => {
    setAgent(null);
    setText("");
    setRun((r) => r + 1);
    const steps: Step[] = [
      [300, () => setAgent({ state: "input-available", preliminary: false, steps: [], report: "" })],
      [600, () => {}],
    ];
    SUB_STEPS.forEach((_, index) => {
      steps.push([index === 0 ? 0 : 1000, () => setAgent(getSubagentOutput(index))]);
    });
    steps.push([1000, () => setAgent(getSubagentOutput(SUB_STEPS.length, SUB_REPORT))]);
    steps.push([400, () => {}]);
    steps.push(...streamWords(SUB_ANSWER, setText));
    play(steps);
  };

  return (
    <Frame>
      <UserBubble>{SUB_QUESTION}</UserBubble>
      {(agent || text) && (
        <Message>
          <MessageContent className="gap-4">
            {agent && (
              <Trace>
                <SubagentRow key={run} part={agent} streaming={busy} />
              </Trace>
            )}
            {text && <p>{text}</p>}
          </MessageContent>
        </Message>
      )}
      {!busy && <ReplayButton onClick={replay} />}
    </Frame>
  );
}

/* ---------- Approval ---------- */

const APPROVAL_QUESTION = "Clean up the build folder.";
const REASONING =
  "The build output lives in dist. Deleting it cannot be undone, so I should ask before I run the command.";

type ApprovalState = "approval-requested" | "approval-responded" | "output-available" | "output-denied";

function ReasoningLine({ text, running }: { text: string; running: boolean }) {
  const [open, setOpen] = React.useState<boolean>();

  return (
    <TraceCollapsible open={open ?? running} onOpenChange={setOpen}>
      <TraceCollapsibleTrigger>
        <TraceLine status={running ? "running" : undefined}>
          <TraceIcon>{running ? <LoaderCircleIcon className="animate-spin" /> : <CircleCheckIcon />}</TraceIcon>
          <TraceTitle>{running ? "Thinking" : "Thought"}</TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent className="whitespace-pre-wrap">{text}</TraceCollapsibleContent>
    </TraceCollapsible>
  );
}

function ApprovalDemo() {
  const { busy, play } = useScript();
  const [sent, setSent] = React.useState(false);
  const [reasoning, setReasoning] = React.useState<{ text: string; running: boolean } | null>(null);
  const [tool, setTool] = React.useState<{ state: ApprovalState; approved?: boolean } | null>(null);
  const [text, setText] = React.useState("");
  const [run, setRun] = React.useState(0);

  const reset = () => {
    setSent(false);
    setReasoning(null);
    setTool(null);
    setText("");
    setRun((r) => r + 1);
  };

  const send = () => {
    setSent(true);
    play([
      [600, () => setReasoning({ text: "", running: true })],
      ...streamWords(REASONING, (t) => setReasoning({ text: t, running: true })),
      [0, () => setReasoning({ text: REASONING, running: false })],
      [400, () => setTool({ state: "approval-requested" })],
    ]);
  };

  const respond = (approved: boolean) => {
    setTool({ state: "approval-responded", approved });
    const reply = approved ? "Removed the dist folder." : "Okay, I left the dist folder in place.";
    play([
      [600, () => setTool({ state: approved ? "output-available" : "output-denied", approved })],
      ...streamWords(reply, setText),
    ]);
  };

  return (
    <Frame>
      {sent && <UserBubble>{APPROVAL_QUESTION}</UserBubble>}
      {(reasoning || tool) && (
        <Message>
          <MessageContent className="gap-4">
            {reasoning && (
              <Trace>
                <ReasoningLine key={run} text={reasoning.text} running={reasoning.running} />
              </Trace>
            )}
            {tool?.state === "approval-requested" ? (
              // A pending approval is a prompt, not activity, so it sits outside Trace.
              <Item variant="outline" size="sm">
                <ItemMedia variant="icon">
                  <TerminalIcon />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>Run rm -rf dist?</ItemTitle>
                  <ItemDescription>The command runs in this project.</ItemDescription>
                </ItemContent>
                <ItemActions>
                  <Button size="sm" variant="outline" onClick={() => respond(false)}>
                    Deny
                  </Button>
                  <Button size="sm" onClick={() => respond(true)}>
                    Approve
                  </Button>
                </ItemActions>
              </Item>
            ) : tool ? (
              <Trace>
                {(() => {
                  const denied =
                    tool.state === "output-denied" || (tool.state === "approval-responded" && !tool.approved);
                  return (
                    <TraceLine status={!denied && tool.state !== "output-available" ? "running" : undefined}>
                      <TraceIcon>
                        <TerminalIcon />
                      </TraceIcon>
                      <TraceTitle>
                        {denied ? "Denied" : tool.state === "output-available" ? "Ran" : "Running"} rm -rf dist
                      </TraceTitle>
                    </TraceLine>
                  );
                })()}
              </Trace>
            ) : null}
            {text && <p>{text}</p>}
          </MessageContent>
        </Message>
      )}
      {!busy && (
        <ReplayButton onClick={sent ? reset : send}>{sent ? "Reset" : "Send message"}</ReplayButton>
      )}
    </Frame>
  );
}

/* ---------- States（文档 States 一节的静态示例） ---------- */

function ToolStates() {
  return (
    <Trace className="max-w-sm py-6">
      <TraceCollapsible>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <TerminalIcon />
            </TraceIcon>
            <TraceTitle>Ran git status --short</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <CodeBlock size="sm">
            <CodeBlockContent wrap className="max-h-64">
              {` M app/api/chat/route.ts
 M components/chat.tsx`}
            </CodeBlockContent>
          </CodeBlock>
        </TraceCollapsibleContent>
      </TraceCollapsible>
      <TraceCollapsible>
        <TraceCollapsibleTrigger>
          <TraceLine status="error">
            <TraceIcon>
              <TerminalIcon />
            </TraceIcon>
            <TraceTitle>Failed to run pnpm dev</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <CodeBlock size="sm">
            <CodeBlockContent wrap className="max-h-64">
              Command timed out after 120 seconds.
            </CodeBlockContent>
          </CodeBlock>
        </TraceCollapsibleContent>
      </TraceCollapsible>
      <TraceLine>
        <TraceIcon>
          <TerminalIcon />
        </TraceIcon>
        <TraceTitle>Denied rm -rf dist</TraceTitle>
      </TraceLine>
      <TraceLine status="running">
        <TraceIcon>
          <TerminalIcon />
        </TraceIcon>
        <TraceTitle>Running pnpm test</TraceTitle>
      </TraceLine>
    </Trace>
  );
}

const VARIANTS = [
  { key: "tool", label: "Tool" },
  { key: "terminal", label: "Terminal" },
  { key: "subagent", label: "Subagent" },
  { key: "approval", label: "Approval" },
  { key: "states", label: "States" },
] as const;
type Variant = (typeof VARIANTS)[number]["key"];

export default function Demo() {
  const [variant, setVariant] = React.useState<Variant>("tool");
  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <div className="flex w-full justify-center rounded-xl border border-border bg-background px-4">
        {variant === "tool" && <ToolDemo />}
        {variant === "terminal" && <TerminalDemo />}
        {variant === "subagent" && <SubagentDemo />}
        {variant === "approval" && <ApprovalDemo />}
        {variant === "states" && <ToolStates />}
      </div>
    </div>
  );
}
